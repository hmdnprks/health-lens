// Backup format + local file export/import + restore logic for HealthLens.
// The backup is a single JSON document containing all measurements. It is used
// both for the downloadable file and the Google Drive sync payload.

import {
  loadMeasurements,
  saveMeasurements,
  type Measurement,
  type MeasurementType,
} from "./health";

const APP_ID = "healthlens";
const BACKUP_VERSION = 1;

export type BackupData = {
  app: typeof APP_ID;
  version: number;
  exportedAt: string;
  measurements: Measurement[];
};

export type BackupSummary = {
  exportedAt: string;
  total: number;
};

export function exportBackup(): BackupData {
  return {
    app: APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    measurements: loadMeasurements(),
  };
}

export function serializeBackup(): string {
  return JSON.stringify(exportBackup(), null, 2);
}

// Triggers a browser download of the backup file.
export function downloadBackup() {
  const blob = new Blob([serializeBackup()], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `healthlens-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const VALID_TYPES: MeasurementType[] = [
  "glucose",
  "uric_acid",
  "cholesterol",
  "weight",
  "blood_pressure",
];

function isMeasurement(x: unknown): x is Measurement {
  if (typeof x !== "object" || x === null) return false;
  const m = x as Record<string, unknown>;
  return (
    typeof m.id === "string" &&
    typeof m.type === "string" &&
    VALID_TYPES.includes(m.type as MeasurementType) &&
    typeof m.value === "number" &&
    typeof m.unit === "string" &&
    typeof m.context === "string" &&
    typeof m.measuredAt === "string"
  );
}

export function validateBackup(raw: unknown): raw is BackupData {
  if (typeof raw !== "object" || raw === null) return false;
  const b = raw as Record<string, unknown>;
  return (
    b.app === APP_ID &&
    typeof b.version === "number" &&
    Array.isArray(b.measurements) &&
    b.measurements.every(isMeasurement)
  );
}

export function getBackupSummary(backup: BackupData): BackupSummary {
  return { exportedAt: backup.exportedAt, total: backup.measurements.length };
}

// "replace" overwrites all local data with the backup.
// "merge" keeps existing records and adds any from the backup not already
// present (matched by id).
export function restoreBackup(backup: BackupData, mode: "replace" | "merge") {
  if (mode === "replace") {
    saveMeasurements(backup.measurements);
    return;
  }

  const existing = loadMeasurements();
  const seen = new Set(existing.map((m) => m.id));
  const merged = [...existing];
  for (const m of backup.measurements) {
    if (!seen.has(m.id)) {
      merged.push(m);
      seen.add(m.id);
    }
  }
  saveMeasurements(merged);
}

export function parseBackupFile(file: File): Promise<BackupData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const raw = JSON.parse(ev.target?.result as string);
        if (!validateBackup(raw)) {
          reject(new Error("invalid_backup"));
          return;
        }
        resolve(raw);
      } catch {
        reject(new Error("parse_error"));
      }
    };
    reader.onerror = () => reject(new Error("read_error"));
    reader.readAsText(file);
  });
}
