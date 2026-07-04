"use client";

import { useEffect, useRef, useState } from "react";
import {
  downloadBackup,
  exportBackup,
  getBackupSummary,
  parseBackupFile,
  restoreBackup,
  validateBackup,
  type BackupData,
  type BackupSummary,
} from "@/lib/backup";
import {
  GIS_SRC,
  clearToken,
  downloadFromDrive,
  findBackupFile,
  getStoredToken,
  isConfigured,
  requestGoogleToken,
  uploadToDrive,
  type DriveFileInfo,
} from "@/lib/googleDrive";
import { LOCALE } from "@/lib/i18n";
import { reloadMeasurements } from "@/components/useMeasurements";
import { useSettings } from "@/components/settings";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  CloudDownIcon,
  CloudUpIcon,
  DownloadIcon,
  GoogleDriveIcon,
  SpinnerIcon,
} from "@/components/icons";

export default function SyncSection() {
  const { t, lang } = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);
  const configured = isConfigured();

  // Google Drive state
  const [gisReady, setGisReady] = useState(
    () => typeof window !== "undefined" && !!window.google?.accounts?.oauth2,
  );
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [driveFile, setDriveFile] = useState<DriveFileInfo | null>(null);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveMsg, setDriveMsg] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  // Local file restore state
  const [pending, setPending] = useState<BackupData | null>(null);
  const [summary, setSummary] = useState<BackupSummary | null>(null);
  const [fileError, setFileError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString(LOCALE[lang], { dateStyle: "medium" });

  // Load the Google Identity Services script once.
  useEffect(() => {
    if (!configured || typeof window === "undefined") return;
    if (window.google?.accounts?.oauth2) return; // already ready
    const existing = document.getElementById("gis-script");
    if (existing) {
      existing.addEventListener("load", () => setGisReady(true), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = "gis-script";
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => setGisReady(true);
    document.body.appendChild(script);
  }, [configured]);

  // Reuse an existing session token if still valid. State is set inside the
  // async callbacks (not synchronously in the effect body).
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;
    findBackupFile(token)
      .then((file) => {
        setDriveToken(token);
        setDriveFile(file);
      })
      .catch(() => setDriveToken(token));
  }, []);

  function flash(ok: boolean, text: string) {
    setDriveMsg({ ok, text });
    setTimeout(() => setDriveMsg(null), 4000);
  }

  async function handleConnect() {
    if (!gisReady) return;
    setDriveLoading(true);
    try {
      const token = await requestGoogleToken();
      setDriveToken(token);
      const file = await findBackupFile(token);
      setDriveFile(file);
      flash(true, file ? t("sync.connectedFound") : t("sync.connectedNone"));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("popup_closed")) flash(false, msg);
    } finally {
      setDriveLoading(false);
    }
  }

  async function handleSaveToDrive() {
    if (!driveToken) return;
    setDriveLoading(true);
    try {
      const info = await uploadToDrive(
        driveToken,
        JSON.stringify(exportBackup(), null, 2),
      );
      setDriveFile(info);
      flash(true, t("sync.saved"));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === "auth_expired" || msg.toLowerCase().includes("failed to fetch")) {
        setDriveToken(null);
        flash(false, t("sync.sessionExpired"));
      } else {
        flash(false, t("sync.saveFailed", { msg }));
      }
    } finally {
      setDriveLoading(false);
    }
  }

  async function handleRestoreFromDrive() {
    if (!driveToken || !driveFile) return;
    setDriveLoading(true);
    setFileError("");
    setSuccessMsg("");
    try {
      const raw = await downloadFromDrive(driveToken, driveFile.id);
      const parsed = JSON.parse(raw);
      if (!validateBackup(parsed)) {
        flash(false, t("sync.invalidFile"));
        return;
      }
      setPending(parsed);
      setSummary(getBackupSummary(parsed));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === "auth_expired") {
        setDriveToken(null);
        flash(false, t("sync.sessionExpired"));
      } else {
        flash(false, t("sync.downloadFailed", { msg }));
      }
    } finally {
      setDriveLoading(false);
    }
  }

  function handleDisconnect() {
    clearToken();
    setDriveToken(null);
    setDriveFile(null);
    setDriveMsg(null);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError("");
    setSuccessMsg("");
    setPending(null);
    setSummary(null);
    try {
      const parsed = await parseBackupFile(file);
      setPending(parsed);
      setSummary(getBackupSummary(parsed));
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setFileError(code === "invalid_backup" ? t("backup.invalid") : t("backup.parseError"));
    }
  }

  function handleRestore(mode: "replace" | "merge") {
    if (!pending) return;
    restoreBackup(pending, mode);
    reloadMeasurements();
    setPending(null);
    setSummary(null);
    setSuccessMsg(mode === "replace" ? t("backup.replacedMsg") : t("backup.mergedMsg"));
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleCancel() {
    setPending(null);
    setSummary(null);
    setFileError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  const connected = !!driveToken;

  return (
    <div className="space-y-4">
      {/* Google Drive sync card */}
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-2">
            <GoogleDriveIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-ink">{t("sync.title")}</h2>
            <p className="mt-0.5 text-xs text-muted">
              {!configured
                ? t("sync.notConfigured")
                : connected && driveFile
                  ? t("sync.lastSaved", { date: fmtDate(driveFile.modifiedTime) })
                  : connected
                    ? t("sync.connectedNoFile")
                    : t("sync.subtitle")}
            </p>
          </div>
          {configured &&
            (connected ? (
              <button
                onClick={handleDisconnect}
                className="shrink-0 text-xs font-medium text-muted transition-colors hover:text-status-risk"
              >
                {t("sync.disconnect")}
              </button>
            ) : (
              <button
                onClick={handleConnect}
                disabled={driveLoading || !gisReady}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-2 disabled:opacity-50"
              >
                {driveLoading && <SpinnerIcon className="h-3.5 w-3.5 animate-spin" />}
                {t("sync.connect")}
              </button>
            ))}
        </div>

        {configured && connected && (
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleSaveToDrive}
              disabled={driveLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-teal py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal/90 disabled:opacity-50"
            >
              {driveLoading ? (
                <SpinnerIcon className="h-4 w-4 animate-spin" />
              ) : (
                <CloudUpIcon className="h-4 w-4" />
              )}
              {t("sync.save")}
            </button>
            {driveFile && (
              <button
                onClick={handleRestoreFromDrive}
                disabled={driveLoading}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-2 disabled:opacity-50"
              >
                <CloudDownIcon className="h-4 w-4" />
                {t("sync.restore")}
              </button>
            )}
          </div>
        )}

        {driveMsg && <StatusMessage ok={driveMsg.ok} text={driveMsg.text} />}
      </section>

      {/* Export card */}
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-ink">
              {t("backup.exportTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {t("backup.exportSubtitle")}
            </p>
          </div>
          <button
            onClick={downloadBackup}
            className="flex shrink-0 items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90"
          >
            <DownloadIcon className="h-4 w-4" />
            {t("backup.exportButton")}
          </button>
        </div>
      </section>

      {/* Import / restore-from-file card */}
      <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-ink">{t("backup.importTitle")}</h2>
        <p className="mt-0.5 text-xs text-muted">{t("backup.importSubtitle")}</p>

        {!pending && (
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line px-6 py-8 text-center transition-colors hover:border-teal">
            <DownloadIcon className="h-7 w-7 rotate-180 text-faint" />
            <span className="text-sm text-muted">{t("backup.dropzone")}</span>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        )}

        {fileError && <StatusMessage ok={false} text={fileError} />}
        {successMsg && <StatusMessage ok text={successMsg} />}

        {pending && summary && (
          <div className="mt-4 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-line">
              <div className="flex items-center gap-2 bg-surface-2 px-4 py-2.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {t("backup.contents")}
                </span>
                <span className="ml-auto text-xs text-faint">
                  {fmtDate(summary.exportedAt)}
                </span>
              </div>
              <div className="bg-surface px-4 py-3">
                <p className="text-2xl font-bold text-ink">{summary.total}</p>
                <p className="mt-0.5 text-xs text-muted">{t("backup.records")}</p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-2xl bg-status-watch-bg px-4 py-3">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-status-watch" />
              <p className="text-xs leading-relaxed text-status-watch">
                {t("backup.warning")}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleRestore("merge")}
                className="flex-1 rounded-full border border-teal py-2.5 text-sm font-medium text-teal transition-colors hover:bg-teal/10"
              >
                {t("backup.merge")}
              </button>
              <button
                onClick={() => handleRestore("replace")}
                className="flex-1 rounded-full bg-status-risk py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90"
              >
                {t("backup.replace")}
              </button>
              <button
                onClick={handleCancel}
                className="rounded-full border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:bg-surface-2"
              >
                {t("backup.cancel")}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StatusMessage({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div
      className={`mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 ${
        ok ? "bg-status-normal-bg" : "bg-status-risk-bg"
      }`}
    >
      {ok ? (
        <CheckCircleIcon className="h-4 w-4 shrink-0 text-status-normal" />
      ) : (
        <AlertCircleIcon className="h-4 w-4 shrink-0 text-status-risk" />
      )}
      <p
        className={`text-sm font-medium ${
          ok ? "text-status-normal" : "text-status-risk"
        }`}
      >
        {text}
      </p>
    </div>
  );
}
