"use client";

import type { StatusInfo, StatusLevel } from "@/lib/health";
import { useSettings } from "./settings";

const STYLES: Record<StatusLevel, string> = {
  normal: "bg-status-normal-bg text-status-normal",
  watch: "bg-status-watch-bg text-status-watch",
  risk: "bg-status-risk-bg text-status-risk",
  none: "bg-surface-2 text-muted",
};

const DOT: Record<StatusLevel, string> = {
  normal: "bg-status-normal",
  watch: "bg-status-watch",
  risk: "bg-status-risk",
  none: "bg-faint",
};

export default function StatusBadge({
  status,
  className = "",
}: {
  status: StatusInfo;
  className?: string;
}) {
  const { t } = useSettings();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STYLES[status.level]} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[status.level]}`} />
      {t(`status.${status.key}`)}
    </span>
  );
}
