"use client";

import PageHeader from "@/components/PageHeader";
import SyncSection from "@/components/SyncSection";
import { useSettings } from "@/components/settings";

export default function SettingsPage() {
  const { t } = useSettings();
  return (
    <main>
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <SyncSection />
    </main>
  );
}
