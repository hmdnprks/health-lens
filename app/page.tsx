"use client";

import Link from "next/link";
import { SUMMARY_TYPES, latestByType } from "@/lib/health";
import { useMeasurements } from "@/components/useMeasurements";
import { useSettings } from "@/components/settings";
import SummaryCard from "@/components/SummaryCard";
import InsightsPanel from "@/components/InsightsPanel";
import { AddIcon } from "@/components/icons";

export default function DashboardPage() {
  const { measurements, ready } = useMeasurements();
  const { t } = useSettings();
  const latest = latestByType(measurements);

  return (
    <main className="space-y-6">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            HealthLens
          </h1>
          <p className="mt-1 text-sm text-muted">{t("app.tagline")}</p>
        </div>
        <Link
          href="/add"
          className="flex h-11 items-center gap-1.5 rounded-full bg-teal px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-teal/90"
        >
          <AddIcon className="h-4 w-4" />
          {t("action.add")}
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-3">
        {SUMMARY_TYPES.map((type) => (
          <SummaryCard key={type} type={type} measurement={latest[type]} />
        ))}
      </section>

      {ready && <InsightsPanel measurements={measurements} />}
    </main>
  );
}
