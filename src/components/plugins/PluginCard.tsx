"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Box,
  Download,
  ExternalLink,
  Play,
  Star,
} from "lucide-react";
import { PLATFORM_META, type SupportedPlatform } from "@/config/site";
import { useStudioExperience } from "@/components/studio/StudioExperienceProvider";
import { GitHubIcon } from "@/components/ui/Icons";
import { LoreTooltip } from "@/components/ui/LoreTooltip";
import {
  formatCompactNumber,
  formatFileSize,
  formatRelativeDate,
  resolveMatchingVersion,
  type PlatformFilter,
} from "@/lib/plugins-utils";
import type { LoreRarity, PluginItem } from "@/types/plugin";

interface PluginCardProps {
  plugin: PluginItem;
  referenceNowMs?: number;
  activePlatform?: PlatformFilter;
  activeMcVersion?: string;
}

const PLATFORM_RARITY: Record<SupportedPlatform, LoreRarity> = {
  paper: "uncommon",
  purpur: "epic",
  folia: "rare",
};

export function PluginCard({
  plugin,
  referenceNowMs,
  activePlatform = "all",
  activeMcVersion = "all",
}: PluginCardProps) {
  const { highlightedSlug, launchPreview, setPlatform } = useStudioExperience();

  const isHighlighted = highlightedSlug === plugin.slug;
  const matchedVersion =
    resolveMatchingVersion(plugin, activePlatform, activeMcVersion) ??
    plugin.latestVersion;
  const matchedJar = matchedVersion?.primaryJar ?? null;

  const isFiltered = activePlatform !== "all" || activeMcVersion !== "all";
  const visibleVersions = plugin.gameVersions.slice(0, 3);
  const extraVersionsCount = Math.max(
    0,
    plugin.gameVersions.length - visibleVersions.length,
  );

  return (
    <motion.article
      id={`plugin-${plugin.slug}`}
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`tactile-panel group flex flex-col justify-between rounded-xl p-5 transition-colors duration-200 hover:border-white/[0.18] hover:bg-[#0E121D]/85 ${
        isHighlighted
          ? "border-sky-400/70 ring-2 ring-sky-400/35 bg-[#111728]/85"
          : ""
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={`/plugins/${plugin.slug}`}
              className="tactile-slot relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg transition-transform group-hover:scale-[1.03]"
            >
              {plugin.iconUrl ? (
                <Image
                  src={plugin.iconUrl}
                  alt={`${plugin.title} icon`}
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Box className="h-5 w-5 text-emerald-400" />
              )}
            </Link>
            <div className="flex flex-col gap-1">
              {matchedVersion && (
                <LoreTooltip
                  title={`${plugin.title} v${matchedVersion.versionNumber}`}
                  rarity={
                    matchedVersion.versionType === "release"
                      ? "uncommon"
                      : "rare"
                  }
                  rarityLabel={matchedVersion.versionType}
                  lines={[
                    isFiltered
                      ? "Matched to active compatibility filter"
                      : "Latest published release",
                    `MC: ${matchedVersion.gameVersions.slice(0, 4).join(", ") || "Unspecified"}`,
                  ]}
                  footer={`Published ${formatRelativeDate(matchedVersion.datePublished, referenceNowMs)}`}
                >
                  <span
                    tabIndex={0}
                    className="w-fit cursor-help rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-slate-300 transition hover:border-purple-500/40"
                  >
                    v{matchedVersion.versionNumber}
                  </span>
                </LoreTooltip>
              )}
              <p className="font-mono text-[11px] text-slate-400">
                Updated {formatRelativeDate(plugin.updatedAt, referenceNowMs)}
                {plugin.dataSource === "fallback" ? " · Offline Mock" : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs">
            <LoreTooltip
              title="Modrinth Telemetry"
              rarity="uncommon"
              lines={[
                `${plugin.downloads.toLocaleString("en-US")} total downloads`,
                `${plugin.followers.toLocaleString("en-US")} Modrinth followers`,
              ]}
              footer="Click external link to view project page"
            >
              <span
                tabIndex={0}
                className="inline-flex cursor-help items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-emerald-300"
              >
                <Download className="h-3 w-3" />
                {formatCompactNumber(plugin.downloads)}
              </span>
            </LoreTooltip>

            {plugin.github && (
              <LoreTooltip
                title={plugin.github.fullName}
                rarity="legendary"
                rarityLabel={plugin.github.license ?? "OSS"}
                lines={[
                  `${plugin.github.stars.toLocaleString("en-US")} stars · ${plugin.github.forks.toLocaleString("en-US")} forks`,
                  `${plugin.github.openIssues} open issues`,
                ]}
                footer={`Pushed ${formatRelativeDate(plugin.github.pushedAt, referenceNowMs)}`}
              >
                <span
                  tabIndex={0}
                  className="inline-flex cursor-help items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-amber-300"
                >
                  <Star className="h-3 w-3" />
                  {formatCompactNumber(plugin.github.stars)}
                </span>
              </LoreTooltip>
            )}
          </div>
        </div>

        <h3 className="mt-3.5">
          <Link
            href={`/plugins/${plugin.slug}`}
            className="block break-words font-minecraft text-lg font-semibold leading-snug tracking-wide text-slate-100 transition-colors hover:text-emerald-300"
          >
            {plugin.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300">
          {plugin.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {plugin.supportedPlatforms.length > 0 ? (
            plugin.supportedPlatforms.map((platform) => {
              const meta = PLATFORM_META[platform];
              const isSelected = activePlatform === platform;
              return (
                <LoreTooltip
                  key={platform}
                  title={`${meta.label} Runtime`}
                  rarity={PLATFORM_RARITY[platform]}
                  lines={[
                    meta.description,
                    isSelected
                      ? "Currently active filter"
                      : `Click to filter matrix by ${meta.label}`,
                  ]}
                  footer="/filter command supported"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setPlatform(isSelected ? "all" : platform)
                    }
                    className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition ${
                      meta.badgeClass
                    } ${
                      isSelected
                        ? "ring-1 ring-current brightness-125"
                        : "hover:brightness-125"
                    }`}
                  >
                    {meta.label}
                  </button>
                </LoreTooltip>
              );
            })
          ) : (
            plugin.loaders.slice(0, 3).map((loader) => (
              <span
                key={loader}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-300"
              >
                {loader}
              </span>
            ))
          )}

          {visibleVersions.map((gv) => (
            <span
              key={gv}
              className="rounded-md border border-white/[0.08] bg-[#0B0C12] px-2 py-0.5 font-mono text-[11px] text-slate-400"
            >
              {gv}
            </span>
          ))}

          {extraVersionsCount > 0 && (
            <LoreTooltip
              title="All Supported MC Versions"
              rarity="rare"
              lines={[plugin.gameVersions.join(" · ")]}
              footer={`${plugin.gameVersions.length} versions total`}
            >
              <span
                tabIndex={0}
                className="cursor-help rounded-md border border-white/[0.08] bg-[#0B0C12] px-1.5 py-0.5 font-mono text-[11px] text-slate-400 hover:text-slate-200"
              >
                +{extraVersionsCount}
              </span>
            </LoreTooltip>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {matchedJar && matchedVersion ? (
            <LoreTooltip
              title={matchedJar.filename}
              rarity="uncommon"
              rarityLabel={`v${matchedVersion.versionNumber}`}
              lines={[
                `Size: ${formatFileSize(matchedJar.size)}`,
                `Loaders: ${matchedVersion.loaders.join(", ") || "paper"}`,
                `MC: ${matchedVersion.gameVersions.slice(0, 4).join(", ")}`,
              ]}
              footer={
                isFiltered
                  ? "Exact build matched to active filters"
                  : "Latest primary release artifact"
              }
            >
              <a
                href={matchedJar.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-medium text-emerald-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .jar</span>
              </a>
            </LoreTooltip>
          ) : (
            <a
              href={plugin.modrinthUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View on Modrinth</span>
            </a>
          )}

          <LoreTooltip
            title="Interactive In-Game Preview"
            rarity="epic"
            rarityLabel={plugin.preview.defaultMode}
            lines={[
              `Schema: ${plugin.preview.presetKey}`,
              "Includes Chest GUI, Paper Dialog & MiniMessage chat.",
            ]}
            footer="Click to inspect preview state"
          >
            <button
              type="button"
              onClick={() => launchPreview(plugin)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 font-mono text-xs font-medium text-purple-200 transition hover:border-purple-400/55 hover:bg-purple-500/20"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Live Preview</span>
            </button>
          </LoreTooltip>
        </div>

        <div className="flex items-center gap-1.5">
          <a
            href={plugin.modrinthUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${plugin.title} on Modrinth`}
            title="Open on Modrinth"
            className="rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-slate-400 transition hover:border-emerald-500/35 hover:text-emerald-300"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          {plugin.sourceUrl && (
            <a
              href={plugin.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${plugin.title} source on GitHub`}
              title="View source on GitHub"
              className="rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-slate-400 transition hover:border-white/25 hover:text-white"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
