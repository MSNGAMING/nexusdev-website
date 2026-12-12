"use client";

import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { Download, Layers, PackageCheck, Star } from "lucide-react";
import { LoreTooltip } from "@/components/ui/LoreTooltip";
import { formatCompactNumber } from "@/lib/plugins-utils";
import type { LoreRarity, StudioTelemetry } from "@/types/plugin";

interface AnimatedCounterProps {
  value: number;
  compact?: boolean;
}

function AnimatedCounter({ value, compact = true }: AnimatedCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const motionValue = useMotionValue(0);
  const formatted = useTransform(motionValue, (latest) => {
    const rounded = Math.round(latest);
    return compact
      ? formatCompactNumber(rounded)
      : rounded.toLocaleString("en-US");
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      motionValue.set(value);
      return;
    }

    const controls = animate(motionValue, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => controls.stop();
  }, [motionValue, prefersReducedMotion, value]);

  return <motion.span>{formatted}</motion.span>;
}

interface TelemetryStripProps {
  telemetry: StudioTelemetry;
}

export function TelemetryStrip({ telemetry }: TelemetryStripProps) {

  const metrics: Array<{
    label: string;
    numericValue?: number;
    textValue?: string;
    icon: typeof Download;
    accent: string;
    rarity: LoreRarity;
    rarityLabel: string;
    loreLines: string[];
    loreFooter: string;
  }> = [
    {
      label: "Modrinth Downloads",
      numericValue: telemetry.totalDownloads,
      icon: Download,
      accent: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
      rarity: "uncommon",
      rarityLabel: "Telemetry",
      loreLines: [
        `Exact total: ${telemetry.totalDownloads.toLocaleString("en-US")} downloads`,
        "Aggregated across all published Modrinth artifacts.",
      ],
      loreFooter: telemetry.liveModrinthOk
        ? "Source: Modrinth REST API v2"
        : "Source: Offline Fallback",
    },
    {
      label: "GitHub Stars",
      numericValue: telemetry.totalStars,
      icon: Star,
      accent: "text-amber-400 border-amber-500/25 bg-amber-500/10",
      rarity: "legendary",
      rarityLabel: "Open Source",
      loreLines: [
        `Exact total: ${telemetry.totalStars.toLocaleString("en-US")} repository stars`,
        "Matched via Modrinth source_url & GitHub repo metadata.",
      ],
      loreFooter: telemetry.liveGithubOk
        ? "Source: GitHub REST API"
        : "GitHub API unavailable / rate-limited",
    },
    {
      label: "Published Plugins",
      numericValue: telemetry.pluginCount,
      icon: PackageCheck,
      accent: "text-purple-400 border-purple-500/25 bg-purple-500/10",
      rarity: "epic",
      rarityLabel: "Catalog",
      loreLines: [
        `${telemetry.pluginCount} active open-source studio projects`,
        "Press / anywhere to jump straight to any plugin.",
      ],
      loreFooter: "Type /open <slug> in Command Bar",
    },
    {
      label: "MC Version Range",
      textValue: telemetry.supportedMcRange,
      icon: Layers,
      accent: "text-sky-400 border-sky-400/25 bg-sky-400/10",
      rarity: "rare",
      rarityLabel: "Runtime",
      loreLines: [
        `Span: ${telemetry.supportedMcRange}`,
        "Supports modern Paper, Purpur, and Folia builds.",
      ],
      loreFooter: "Filter by version in Matrix below",
    },
  ];

  return (
    <section aria-label="Live Studio Telemetry" className="mt-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((item, idx) => {
          const Icon = item.icon;
          return (
            <LoreTooltip
              key={item.label}
              title={item.label}
              rarity={item.rarity}
              rarityLabel={item.rarityLabel}
              lines={item.loreLines}
              footer={item.loreFooter}
              className="block w-full"
            >
              <motion.div
                tabIndex={0}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="tactile-panel group flex w-full items-center gap-3.5 rounded-xl p-4 transition-colors hover:border-purple-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/60"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-transform group-hover:scale-105 ${item.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-lg font-semibold tracking-tight text-slate-100 sm:text-xl">
                    {typeof item.numericValue === "number" ? (
                      <AnimatedCounter
                        value={item.numericValue}
                        compact={item.numericValue >= 1000}
                      />
                    ) : (
                      item.textValue
                    )}
                  </p>
                  <p className="truncate text-xs text-slate-400">{item.label}</p>
                </div>
              </motion.div>
            </LoreTooltip>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[11px] text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                telemetry.liveModrinthOk ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            Modrinth API:{" "}
            {telemetry.liveModrinthOk ? "Live Sync" : "Fallback Cache"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                telemetry.liveGithubOk ? "bg-sky-400" : "bg-slate-500"
              }`}
            />
            GitHub API:{" "}
            {telemetry.liveGithubOk ? "Live Sync" : "Degraded / Rate-Limited"}
          </span>
        </div>
        <span>ISR Revalidate: 3600s</span>
      </div>
    </section>
  );
}
