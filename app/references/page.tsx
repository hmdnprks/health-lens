"use client";

import PageHeader from "@/components/PageHeader";
import { MeasurementIcon } from "@/components/icons";
import { useSettings } from "@/components/settings";
import type { MeasurementType, StatusLevel } from "@/lib/health";

type Row = {
  labelKey: string;
  range?: string; // literal (numeric ranges are language-neutral)
  rangeKey?: string; // translated range text
  level: StatusLevel;
};

type RefGroup = {
  type: MeasurementType;
  subtitleKey?: string;
  rows: Row[];
};

const GROUPS: RefGroup[] = [
  {
    type: "glucose",
    subtitleKey: "references.glucose.fasting",
    rows: [
      { labelKey: "status.low", range: "< 70 mg/dL", level: "risk" },
      { labelKey: "status.normal", range: "70–99 mg/dL", level: "normal" },
      { labelKey: "status.prediabetes", range: "100–125 mg/dL", level: "watch" },
      { labelKey: "status.diabetes", range: "≥ 126 mg/dL", level: "risk" },
    ],
  },
  {
    type: "glucose",
    subtitleKey: "references.glucose.postmeal",
    rows: [
      { labelKey: "status.normal", range: "< 140 mg/dL", level: "normal" },
      { labelKey: "status.prediabetes", range: "140–199 mg/dL", level: "watch" },
      { labelKey: "status.diabetes", range: "≥ 200 mg/dL", level: "risk" },
    ],
  },
  {
    type: "uric_acid",
    subtitleKey: "references.uric.subtitle",
    rows: [
      { labelKey: "references.row.maleNormal", range: "3.5–7.2 mg/dL", level: "normal" },
      { labelKey: "references.row.femaleNormal", range: "2.6–6.0 mg/dL", level: "normal" },
    ],
  },
  {
    type: "cholesterol",
    rows: [
      { labelKey: "status.good", range: "< 200 mg/dL", level: "normal" },
      { labelKey: "status.borderline_high", range: "200–239 mg/dL", level: "watch" },
      { labelKey: "status.high", range: "≥ 240 mg/dL", level: "risk" },
    ],
  },
  {
    type: "blood_pressure",
    rows: [
      { labelKey: "status.normal", rangeKey: "references.bp.normal", level: "normal" },
      { labelKey: "status.elevated", rangeKey: "references.bp.elevated", level: "watch" },
      { labelKey: "status.high", rangeKey: "references.bp.high", level: "risk" },
    ],
  },
  {
    type: "weight",
    rows: [
      {
        labelKey: "references.row.trackingOnly",
        rangeKey: "references.row.trackingOnlyRange",
        level: "none",
      },
    ],
  },
];

const DOT: Record<StatusLevel, string> = {
  normal: "bg-status-normal",
  watch: "bg-status-watch",
  risk: "bg-status-risk",
  none: "bg-faint",
};

export default function ReferencesPage() {
  const { t } = useSettings();

  return (
    <main>
      <PageHeader
        title={t("references.title")}
        subtitle={t("references.subtitle")}
      />

      <div className="space-y-4">
        {GROUPS.map((group, i) => (
          <section
            key={`${group.type}-${i}`}
            className="rounded-3xl border border-line bg-surface p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal/10 text-teal">
                <MeasurementIcon type={group.type} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  {t(`type.${group.type}`)}
                </h2>
                {group.subtitleKey && (
                  <p className="text-xs text-muted">{t(group.subtitleKey)}</p>
                )}
              </div>
            </div>

            <ul className="mt-4 divide-y divide-line">
              {group.rows.map((row) => (
                <li
                  key={row.labelKey}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="flex items-center gap-2 text-sm text-ink">
                    <span className={`h-2 w-2 rounded-full ${DOT[row.level]}`} />
                    {t(row.labelKey)}
                  </span>
                  <span className="text-right text-sm font-medium text-muted">
                    {row.rangeKey ? t(row.rangeKey) : row.range}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-6 rounded-2xl bg-surface-2 px-4 py-3 text-xs leading-relaxed text-muted">
        {t("disclaimer")}
      </p>
    </main>
  );
}
