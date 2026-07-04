"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MEASUREMENT_CONTEXTS,
  MEASUREMENT_META,
  MEASUREMENT_TYPES,
  createMeasurement,
  type MeasurementContext,
  type MeasurementType,
} from "@/lib/health";
import { useMeasurements } from "@/components/useMeasurements";
import { useSettings } from "@/components/settings";
import PageHeader from "@/components/PageHeader";

// Format a Date as the `YYYY-MM-DDTHH:mm` string a datetime-local input needs.
function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

const fieldClass =
  "w-full rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20";
const labelClass = "block text-sm font-medium text-ink";

export default function AddMeasurementPage() {
  const router = useRouter();
  const { addMeasurement } = useMeasurements();
  const { t } = useSettings();

  const [type, setType] = useState<MeasurementType>("glucose");
  const [measuredAt, setMeasuredAt] = useState(() => toLocalInput(new Date()));
  const [value, setValue] = useState("");
  const [secondaryValue, setSecondaryValue] = useState("");
  const [unit, setUnit] = useState(MEASUREMENT_META.glucose.defaultUnit);
  const [context, setContext] = useState<MeasurementContext>("general");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const meta = MEASUREMENT_META[type];

  function handleTypeChange(next: MeasurementType) {
    setType(next);
    setUnit(MEASUREMENT_META[next].defaultUnit);
    setErrors({});
  }

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!measuredAt) next.measuredAt = t("add.error.datetime");

    const num = Number(value);
    if (value.trim() === "" || Number.isNaN(num)) {
      next.value = t("add.error.number");
    } else if (num <= 0) {
      next.value = t("add.error.positive");
    }

    if (meta.hasSecondary) {
      const sec = Number(secondaryValue);
      if (secondaryValue.trim() === "" || Number.isNaN(sec)) {
        next.secondaryValue = t("add.error.number");
      } else if (sec <= 0) {
        next.secondaryValue = t("add.error.positive");
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const measurement = createMeasurement({
      type,
      value: Number(value),
      secondaryValue: meta.hasSecondary ? Number(secondaryValue) : undefined,
      unit,
      context,
      measuredAt: new Date(measuredAt).toISOString(),
      notes: notes.trim() || undefined,
    });

    addMeasurement(measurement);
    router.push("/history");
  }

  return (
    <main>
      <PageHeader title={t("add.title")} subtitle={t("add.subtitle")} />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Measurement type */}
        <div className="space-y-1.5">
          <label htmlFor="type" className={labelClass}>
            {t("add.field.type")}
          </label>
          <select
            id="type"
            className={fieldClass}
            value={type}
            onChange={(e) => handleTypeChange(e.target.value as MeasurementType)}
          >
            {MEASUREMENT_TYPES.map((ty) => (
              <option key={ty} value={ty}>
                {t(`type.${ty}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Date & time */}
        <div className="space-y-1.5">
          <label htmlFor="measuredAt" className={labelClass}>
            {t("add.field.datetime")}
          </label>
          <input
            id="measuredAt"
            type="datetime-local"
            className={fieldClass}
            value={measuredAt}
            onChange={(e) => setMeasuredAt(e.target.value)}
          />
          {errors.measuredAt && (
            <p className="text-xs text-status-risk">{errors.measuredAt}</p>
          )}
        </div>

        {/* Value(s) + unit */}
        <div className="flex gap-3">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="value" className={labelClass}>
              {meta.hasSecondary ? t("add.field.systolic") : t("add.field.value")}
            </label>
            <input
              id="value"
              type="number"
              inputMode="decimal"
              step="any"
              placeholder={meta.hasSecondary ? "120" : "0"}
              className={fieldClass}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            {errors.value && (
              <p className="text-xs text-status-risk">{errors.value}</p>
            )}
          </div>

          {meta.hasSecondary && (
            <div className="flex-1 space-y-1.5">
              <label htmlFor="secondaryValue" className={labelClass}>
                {t("add.field.diastolic")}
              </label>
              <input
                id="secondaryValue"
                type="number"
                inputMode="decimal"
                step="any"
                placeholder="80"
                className={fieldClass}
                value={secondaryValue}
                onChange={(e) => setSecondaryValue(e.target.value)}
              />
              {errors.secondaryValue && (
                <p className="text-xs text-status-risk">
                  {errors.secondaryValue}
                </p>
              )}
            </div>
          )}

          <div className="w-28 space-y-1.5">
            <label htmlFor="unit" className={labelClass}>
              {t("add.field.unit")}
            </label>
            <select
              id="unit"
              className={fieldClass}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              {meta.units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Context */}
        <div className="space-y-1.5">
          <label htmlFor="context" className={labelClass}>
            {t("add.field.context")}
          </label>
          <select
            id="context"
            className={fieldClass}
            value={context}
            onChange={(e) => setContext(e.target.value as MeasurementContext)}
          >
            {MEASUREMENT_CONTEXTS.map((c) => (
              <option key={c} value={c}>
                {t(`context.${c}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label htmlFor="notes" className={labelClass}>
            {t("add.field.notes")}{" "}
            <span className="font-normal text-muted">
              {t("add.field.optional")}
            </span>
          </label>
          <textarea
            id="notes"
            rows={3}
            placeholder={t("add.notesPlaceholder")}
            className={`${fieldClass} resize-none`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 rounded-full border border-line py-3 text-sm font-medium text-muted transition-colors hover:bg-surface-2"
          >
            {t("action.cancel")}
          </button>
          <button
            type="submit"
            className="flex-[2] rounded-full bg-teal py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal/90"
          >
            {t("action.saveMeasurement")}
          </button>
        </div>
      </form>
    </main>
  );
}
