"use client";

import { getInsights, type Measurement } from "@/lib/health";
import { useSettings } from "./settings";

export default function InsightsPanel({
  measurements,
}: {
  measurements: Measurement[];
}) {
  const { t } = useSettings();
  const insights = getInsights(measurements);

  return (
    <section className="rounded-3xl bg-navy p-6 text-white shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-soft">
        {t("insights.heading")}
      </h2>

      {insights.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {insights.map((item, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-soft" />
              <span className="text-slate-100">
                {t(
                  item.key,
                  item.rangeKey ? { range: t(item.rangeKey) } : undefined,
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-300">{t("insight.empty")}</p>
      )}

      <p className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-400">
        {t("disclaimer")}
      </p>
    </section>
  );
}
