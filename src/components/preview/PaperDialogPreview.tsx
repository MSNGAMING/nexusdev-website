"use client";

import { useState } from "react";
import { Check, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { PaperDialogScenario } from "@/types/plugin";

interface PaperDialogPreviewProps {
  scenario: PaperDialogScenario;
  liveState: Record<string, string | boolean | number>;
  onUpdateField: (
    key: string,
    value: string | boolean | number,
    summary: string,
  ) => void;
  onResetDefaults: () => void;
}

export function PaperDialogPreview({
  scenario,
  liveState,
  onUpdateField,
  onResetDefaults,
}: PaperDialogPreviewProps) {
  const [appliedOutput, setAppliedOutput] = useState<string | null>(null);

  const getFieldValue = (
    key: string,
    defaultValue: string | boolean | number,
  ): string | boolean | number => {
    const val = liveState[key];
    if (val === undefined) return defaultValue;
    if (typeof defaultValue === "boolean" && typeof val === "string") {
      return (
        val.toLowerCase() === "true" ||
        val.toLowerCase() === "enabled" ||
        val.toLowerCase() === "active" ||
        val.toLowerCase() === "allowed" ||
        val.toLowerCase() === "isolated" ||
        val.toLowerCase() === "non-persistent"
      );
    }
    return val;
  };

  const handleConfirm = () => {
    const snapshot = scenario.fields
      .map((f) => `${f.key}=${String(getFieldValue(f.key, f.defaultValue))}`)
      .join(" · ");
    setAppliedOutput(`Committed dialog payload: ${snapshot}`);
  };

  const handleCancel = () => {
    onResetDefaults();
    setAppliedOutput("Dialog discarded — fields restored to plugin defaults.");
  };

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#0B0C12] p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      {/* Paper Dialog Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.08] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-sky-400" />
            <h4 className="font-minecraft text-base font-semibold tracking-wide text-white">
              {scenario.title}
            </h4>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-sky-300/80">
            {scenario.subtitle}
          </p>
        </div>
        <span className="rounded border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-sky-300">
          Native Dialog UI
        </span>
      </div>

      {/* Body Text */}
      <div className="mt-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
        {scenario.bodyLines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-4 space-y-3">
        {scenario.fields.map((field) => {
          const val = getFieldValue(field.key, field.defaultValue);

          if (field.type === "toggle") {
            const checked = Boolean(val);
            return (
              <div
                key={field.key}
                className="flex items-center justify-between gap-4 rounded-lg border border-white/[0.07] bg-[#11131B] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-xs font-medium text-slate-100">
                    {field.label}
                  </p>
                  <p className="font-mono text-[10px] text-slate-500">
                    key: {field.key}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() =>
                    onUpdateField(
                      field.key,
                      !checked,
                      `${field.label} → ${!checked ? "true" : "false"}`,
                    )
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${
                    checked
                      ? "border-emerald-400/60 bg-emerald-500/30"
                      : "border-white/15 bg-black/50"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full transition ${
                      checked
                        ? "translate-x-5 bg-emerald-400"
                        : "translate-x-1 bg-slate-400"
                    }`}
                  />
                </button>
              </div>
            );
          }

          if (field.type === "select" && field.options) {
            return (
              <div
                key={field.key}
                className="rounded-lg border border-white/[0.07] bg-[#11131B] px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`dialog-${field.key}`}
                    className="text-xs font-medium text-slate-100"
                  >
                    {field.label}
                  </label>
                  <span className="font-mono text-[10px] text-slate-500">
                    {field.key}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {field.options.map((opt) => {
                    const active = String(val) === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          onUpdateField(field.key, opt, `${field.label} → ${opt}`)
                        }
                        className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
                          active
                            ? "border-sky-400/55 bg-sky-400/15 text-sky-200"
                            : "border-white/10 bg-black/35 text-slate-400 hover:border-white/25 hover:text-slate-200"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          return (
            <div
              key={field.key}
              className="flex flex-col gap-1.5 rounded-lg border border-white/[0.07] bg-[#11131B] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <label
                htmlFor={`dialog-${field.key}`}
                className="text-xs font-medium text-slate-100"
              >
                {field.label}
              </label>
              <input
                id={`dialog-${field.key}`}
                type={field.type === "number" ? "number" : "text"}
                value={String(val)}
                onChange={(event) => {
                  const nextVal =
                    field.type === "number"
                      ? Number(event.target.value) || 0
                      : event.target.value;
                  onUpdateField(
                    field.key,
                    nextVal,
                    `${field.label} → ${nextVal}`,
                  );
                }}
                className="w-full rounded-md border border-white/10 bg-[#090A0F] px-2.5 py-1 font-mono text-xs text-slate-100 focus:border-sky-400/50 focus:outline-none sm:w-40"
              />
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.07] pt-3">
        <button
          type="button"
          onClick={handleCancel}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-white/20 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{scenario.cancelLabel}</span>
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-1.5 font-mono text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/30"
        >
          <Check className="h-3.5 w-3.5" />
          <span>{scenario.confirmLabel}</span>
        </button>
      </div>

      {appliedOutput && (
        <div className="mt-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 font-mono text-[11px] text-emerald-200">
          {appliedOutput}
        </div>
      )}
    </div>
  );
}
