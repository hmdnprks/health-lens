"use client";

import {
  MEASUREMENT_META,
  formatDate,
  formatNumber,
  formatValue,
  getReference,
  getStatus,
  type Measurement,
  type MeasurementType,
} from "@/lib/health";
import { LOCALE } from "@/lib/i18n";
import { MeasurementIcon } from "./icons";
import StatusBadge from "./StatusBadge";
import { useSettings } from "./settings";

export default function SummaryCard({
  type,
  measurement,
}: {
  type: MeasurementType;
  measurement?: Measurement;
}) {
  const meta = MEASUREMENT_META[type];
  const { t, lang } = useSettings();

  // Reference hint: for a normal reading show how much headroom is left to
  // the upper limit; for an out-of-range reading show the normal range.
  const status = measurement && meta.hasStatus ? getStatus(measurement) : null;
  const ref = measurement && meta.hasStatus ? getReference(measurement) : null;

  let hint: string | null = null;
  let hintNormal = false;
  if (measurement && status && ref) {
    if (status.level === "normal") {
      hintNormal = true;
      const gap = Math.max(ref.normalUpper - measurement.value, 0);
      hint = t("card.headroom", {
        gap: formatNumber(gap),
        unit: ref.unit,
        limit: formatNumber(ref.normalUpper),
      });
    } else {
      hint = t("card.normalRange", { range: ref.normalRange });
    }
  }

  return (
    <div className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal/10 text-teal">
          <MeasurementIcon type={type} className="h-5 w-5" />
        </span>
        {status && <StatusBadge status={status} />}
      </div>

      <p className="mt-4 text-sm font-medium text-muted">{t(`type.${type}`)}</p>

      {measurement ? (
        <>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold tracking-tight text-ink">
              {formatValue(measurement)}
            </span>
            <span className="text-sm font-medium text-muted">
              {measurement.unit}
            </span>
          </p>
          {hint && (
            <p
              className={`mt-1.5 text-xs font-medium ${
                hintNormal ? "text-status-normal" : "text-muted"
              }`}
            >
              {hint}
            </p>
          )}
          <p className="mt-1.5 text-xs text-faint">
            {formatDate(measurement.measuredAt, LOCALE[lang])}
          </p>
        </>
      ) : (
        <>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-faint">
            —
          </p>
          <p className="mt-2 text-xs text-faint">{t("summary.noData")}</p>
        </>
      )}
    </div>
  );
}
