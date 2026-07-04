// HealthLens core domain: types, reference ranges, status logic,
// insights, and localStorage persistence. No backend required.
//
// Display strings are NOT stored here — status and insight logic return
// stable *keys* that the i18n layer (lib/i18n.ts) translates. This keeps
// the domain logic language-agnostic.

export type MeasurementType =
  | "glucose"
  | "uric_acid"
  | "cholesterol"
  | "weight"
  | "blood_pressure";

export type MeasurementContext = "general" | "fasting" | "after_meal";

export type Measurement = {
  id: string;
  type: MeasurementType;
  value: number;
  secondaryValue?: number; // for blood pressure diastolic
  unit: string;
  context: MeasurementContext;
  measuredAt: string; // ISO string
  notes?: string;
};

// Status severity used for color coding across the app.
// "none" is used for measurements without a defined status (e.g. weight).
export type StatusLevel = "normal" | "watch" | "risk" | "none";

// `key` maps to an i18n entry under `status.*`.
export type StatusInfo = {
  level: StatusLevel;
  key: string;
};

export const STORAGE_KEY = "healthlens.measurements";

// ---------------------------------------------------------------------------
// Metadata for each measurement type (units, structural flags)
// Human-readable labels live in the i18n dictionary under `type.*`.
// ---------------------------------------------------------------------------

export type MeasurementMeta = {
  type: MeasurementType;
  units: string[];
  defaultUnit: string;
  hasSecondary: boolean; // true for blood pressure (systolic/diastolic)
  hasStatus: boolean;
};

export const MEASUREMENT_META: Record<MeasurementType, MeasurementMeta> = {
  glucose: {
    type: "glucose",
    units: ["mg/dL", "mmol/L"],
    defaultUnit: "mg/dL",
    hasSecondary: false,
    hasStatus: true,
  },
  uric_acid: {
    type: "uric_acid",
    units: ["mg/dL"],
    defaultUnit: "mg/dL",
    hasSecondary: false,
    hasStatus: true,
  },
  cholesterol: {
    type: "cholesterol",
    units: ["mg/dL"],
    defaultUnit: "mg/dL",
    hasSecondary: false,
    hasStatus: true,
  },
  weight: {
    type: "weight",
    units: ["kg", "lb"],
    defaultUnit: "kg",
    hasSecondary: false,
    hasStatus: false,
  },
  blood_pressure: {
    type: "blood_pressure",
    units: ["mmHg"],
    defaultUnit: "mmHg",
    hasSecondary: true,
    hasStatus: true,
  },
};

export const MEASUREMENT_TYPES: MeasurementType[] = [
  "glucose",
  "uric_acid",
  "cholesterol",
  "weight",
  "blood_pressure",
];

export const MEASUREMENT_CONTEXTS: MeasurementContext[] = [
  "general",
  "fasting",
  "after_meal",
];

// The dashboard highlights these four metrics as summary cards.
export const SUMMARY_TYPES: MeasurementType[] = [
  "glucose",
  "uric_acid",
  "cholesterol",
  "weight",
];

// ---------------------------------------------------------------------------
// Status calculation based on default reference ranges
// ---------------------------------------------------------------------------

export function getStatus(m: Measurement): StatusInfo {
  switch (m.type) {
    case "glucose":
      return glucoseStatus(m.value, m.context);
    case "uric_acid":
      return uricAcidStatus(m.value);
    case "cholesterol":
      return cholesterolStatus(m.value);
    case "blood_pressure":
      return bloodPressureStatus(m.value, m.secondaryValue ?? 0);
    case "weight":
    default:
      return { level: "none", key: "recorded" };
  }
}

function glucoseStatus(value: number, context: MeasurementContext): StatusInfo {
  // "2 hours after meal" uses the post-meal range.
  if (context === "after_meal") {
    if (value < 140) return { level: "normal", key: "normal" };
    if (value < 200) return { level: "watch", key: "prediabetes" };
    return { level: "risk", key: "diabetes" };
  }

  // General and fasting/before meal use the fasting range.
  if (value < 70) return { level: "risk", key: "low" };
  if (value <= 99) return { level: "normal", key: "normal" };
  if (value <= 125) return { level: "watch", key: "prediabetes" };
  return { level: "risk", key: "diabetes" };
}

function uricAcidStatus(value: number): StatusInfo {
  // Male reference range used as default: 3.5–7.2 mg/dL
  if (value < 3.5) return { level: "watch", key: "low" };
  if (value <= 7.2) return { level: "normal", key: "normal" };
  return { level: "risk", key: "high" };
}

function cholesterolStatus(value: number): StatusInfo {
  if (value < 200) return { level: "normal", key: "good" };
  if (value < 240) return { level: "watch", key: "borderline_high" };
  return { level: "risk", key: "high" };
}

function bloodPressureStatus(systolic: number, diastolic: number): StatusInfo {
  if (systolic >= 130 || diastolic >= 80)
    return { level: "risk", key: "high" };
  if (systolic >= 120) return { level: "watch", key: "elevated" };
  return { level: "normal", key: "normal" };
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

// Reference info for the dashboard cards: the normal upper limit (so a
// normal reading can show its headroom/gap) and the normal range text (so an
// out-of-range reading can show what "normal" looks like). Range text is
// language-neutral (numbers + units). Returns null for types without a range.
export type ReferenceHint = {
  normalUpper: number;
  normalRange: string;
  unit: string;
};

export function getReference(m: Measurement): ReferenceHint | null {
  switch (m.type) {
    case "glucose":
      return m.context === "after_meal"
        ? { normalUpper: 140, normalRange: "< 140 mg/dL", unit: "mg/dL" }
        : { normalUpper: 99, normalRange: "70–99 mg/dL", unit: "mg/dL" };
    case "uric_acid":
      return { normalUpper: 7.2, normalRange: "3.5–7.2 mg/dL", unit: "mg/dL" };
    case "cholesterol":
      return { normalUpper: 200, normalRange: "< 200 mg/dL", unit: "mg/dL" };
    default:
      return null;
  }
}

// Rounds to at most one decimal and drops a trailing ".0".
export function formatNumber(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatValue(m: Measurement): string {
  if (m.type === "blood_pressure") {
    return `${m.value}/${m.secondaryValue ?? "–"}`;
  }
  return `${m.value}`;
}

export function formatDateTime(iso: string, locale?: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(iso: string, locale?: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ---------------------------------------------------------------------------
// Insights (plain-text, non-diagnostic) — returns translation codes
// ---------------------------------------------------------------------------

export type InsightCode = {
  key: string; // i18n key under `insight.*`
  rangeKey?: string; // optional i18n key interpolated as {range}
};

export function getInsights(measurements: Measurement[]): InsightCode[] {
  const insights: InsightCode[] = [];
  const latest = latestByType(measurements);

  const glucose = latest.glucose;
  if (glucose) {
    const status = getStatus(glucose);
    const rangeKey =
      glucose.context === "after_meal"
        ? "insight.range.postmeal"
        : "insight.range.fasting";
    if (status.level === "normal") {
      insights.push({ key: "insight.glucose.normal", rangeKey });
    } else if (status.key === "prediabetes") {
      insights.push({ key: "insight.glucose.prediabetes" });
    } else if (status.key === "low") {
      insights.push({ key: "insight.glucose.low" });
    } else {
      insights.push({ key: "insight.glucose.diabetes" });
    }
  }

  const uric = latest.uric_acid;
  if (uric) {
    const status = getStatus(uric);
    if (status.level === "normal") {
      insights.push({
        key: uric.value >= 6.5 ? "insight.uric.nearUpper" : "insight.uric.normal",
      });
    } else if (status.key === "low") {
      insights.push({ key: "insight.uric.low" });
    } else {
      insights.push({ key: "insight.uric.high" });
    }
  }

  const chol = latest.cholesterol;
  if (chol) {
    const status = getStatus(chol);
    if (status.level === "normal") {
      insights.push({ key: "insight.chol.good" });
    } else if (status.level === "watch") {
      insights.push({ key: "insight.chol.borderline" });
    } else {
      insights.push({ key: "insight.chol.high" });
    }
  }

  const bp = latest.blood_pressure;
  if (bp) {
    const status = getStatus(bp);
    if (status.level === "normal") {
      insights.push({ key: "insight.bp.normal" });
    } else if (status.level === "watch") {
      insights.push({ key: "insight.bp.elevated" });
    } else {
      insights.push({ key: "insight.bp.high" });
    }
  }

  return insights;
}

export function latestByType(
  measurements: Measurement[],
): Partial<Record<MeasurementType, Measurement>> {
  const result: Partial<Record<MeasurementType, Measurement>> = {};
  for (const m of measurements) {
    const current = result[m.type];
    if (!current || new Date(m.measuredAt) > new Date(current.measuredAt)) {
      result[m.type] = m;
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// localStorage persistence
// ---------------------------------------------------------------------------

export function loadMeasurements(): Measurement[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      // First run: seed with starter data so the app isn't empty.
      const seed = seedMeasurements();
      saveMeasurements(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Measurement[];
  } catch {
    return [];
  }
}

export function saveMeasurements(measurements: Measurement[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(measurements));
}

export function sortNewestFirst(measurements: Measurement[]): Measurement[] {
  return [...measurements].sort(
    (a, b) =>
      new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime(),
  );
}

export function createMeasurement(input: Omit<Measurement, "id">): Measurement {
  return { id: crypto.randomUUID(), ...input };
}

// Starter mock data shown on first launch.
function seedMeasurements(): Measurement[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const iso = (offsetDays: number) =>
    new Date(now - offsetDays * day).toISOString();

  return [
    {
      id: crypto.randomUUID(),
      type: "glucose",
      value: 86,
      unit: "mg/dL",
      context: "general",
      measuredAt: iso(1),
    },
    {
      id: crypto.randomUUID(),
      type: "uric_acid",
      value: 6.8,
      unit: "mg/dL",
      context: "general",
      measuredAt: iso(2),
    },
    {
      id: crypto.randomUUID(),
      type: "cholesterol",
      value: 164,
      unit: "mg/dL",
      context: "general",
      measuredAt: iso(3),
    },
  ];
}
