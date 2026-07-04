"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MEASUREMENT_TYPES,
  formatDateTime,
  formatValue,
  getStatus,
  MEASUREMENT_META,
  type MeasurementType,
} from "@/lib/health";
import { LOCALE } from "@/lib/i18n";
import { useMeasurements } from "@/components/useMeasurements";
import { useSettings } from "@/components/settings";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { MeasurementIcon, TrashIcon } from "@/components/icons";

type Filter = "all" | MeasurementType;

export default function HistoryPage() {
  const { measurements, ready, removeMeasurement } = useMeasurements();
  const { t, lang } = useSettings();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered =
    filter === "all"
      ? measurements
      : measurements.filter((m) => m.type === filter);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: t("history.filter.all") },
    ...MEASUREMENT_TYPES.map((ty) => ({
      key: ty as Filter,
      label: t(`typeShort.${ty}`),
    })),
  ];

  return (
    <main>
      <PageHeader title={t("history.title")} subtitle={t("history.subtitle")} />

      {/* Filter chips */}
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === key
                ? "bg-navy text-white"
                : "bg-surface text-muted hover:bg-surface-2"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!ready ? null : filtered.length === 0 ? (
        <EmptyState hasAny={measurements.length > 0} />
      ) : (
        <ul className="space-y-3">
          {filtered.map((m) => {
            const meta = MEASUREMENT_META[m.type];
            return (
              <li
                key={m.id}
                className="rounded-2xl border border-line bg-surface p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal/10 text-teal">
                    <MeasurementIcon type={m.type} className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {t(`type.${m.type}`)}
                      </p>
                      <button
                        onClick={() => removeMeasurement(m.id)}
                        aria-label={t("history.deleteAria")}
                        className="shrink-0 rounded-full p-1.5 text-faint transition-colors hover:bg-status-risk-bg hover:text-status-risk"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-0.5 flex items-baseline gap-1">
                      <span className="text-xl font-semibold text-ink">
                        {formatValue(m)}
                      </span>
                      <span className="text-xs font-medium text-muted">
                        {m.unit}
                      </span>
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {meta.hasStatus && <StatusBadge status={getStatus(m)} />}
                      <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-muted">
                        {t(`context.${m.context}`)}
                      </span>
                      <span className="text-xs text-faint">
                        {formatDateTime(m.measuredAt, LOCALE[lang])}
                      </span>
                    </div>

                    {m.notes && (
                      <p className="mt-2 rounded-xl bg-surface-2 px-3 py-2 text-xs leading-relaxed text-muted">
                        {m.notes}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

function EmptyState({ hasAny }: { hasAny: boolean }) {
  const { t } = useSettings();
  const prefix = hasAny ? "history.emptyFiltered" : "history.emptyAll";
  return (
    <div className="rounded-3xl border border-dashed border-line bg-surface px-6 py-12 text-center">
      <p className="text-sm font-medium text-ink">{t(`${prefix}.title`)}</p>
      <p className="mt-1 text-sm text-muted">{t(`${prefix}.subtitle`)}</p>
      <Link
        href="/add"
        className="mt-4 inline-flex rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal/90"
      >
        {t("action.addMeasurement")}
      </Link>
    </div>
  );
}
