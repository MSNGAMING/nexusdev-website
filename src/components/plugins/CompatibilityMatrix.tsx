"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  Check,
  ChevronDown,
  Layers,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { PLATFORM_META, type SupportedPlatform } from "@/config/site";
import { PluginCard } from "@/components/plugins/PluginCard";
import { useStudioExperience } from "@/components/studio/StudioExperienceProvider";
import { LoreTooltip } from "@/components/ui/LoreTooltip";
import {
  buildMcVersionGroups,
  resolveMatchingVersion,
  type PlatformFilter,
  type SortOption,
} from "@/lib/plugins-utils";
import type { PluginItem } from "@/types/plugin";

interface CompatibilityMatrixProps {
  referenceNowMs: number;
  usingFallbackData: boolean;
  modrinthUsername: string;
  githubUsername: string;
}

const PLATFORM_OPTIONS: Array<{
  key: PlatformFilter;
  label: string;
  activeClass: string;
  dotClass: string;
}> = [
  {
    key: "all",
    label: "All",
    activeClass: "border-white/25 bg-white/[0.1] text-white",
    dotClass: "bg-slate-300",
  },
  {
    key: "paper",
    label: "Paper",
    activeClass:
      "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
    dotClass: "bg-emerald-400",
  },
  {
    key: "purpur",
    label: "Purpur",
    activeClass:
      "border-purple-400/50 bg-purple-500/15 text-purple-200",
    dotClass: "bg-purple-400",
  },
  {
    key: "folia",
    label: "Folia",
    activeClass: "border-sky-400/50 bg-sky-400/15 text-sky-200",
    dotClass: "bg-sky-400",
  },
];

const SORT_LABELS: Record<SortOption, string> = {
  downloads: "Most Downloads",
  updated: "Recently Updated",
  stars: "GitHub Stars",
};

function matchesSearch(plugin: PluginItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    plugin.title.toLowerCase().includes(q) ||
    plugin.slug.toLowerCase().includes(q) ||
    plugin.description.toLowerCase().includes(q) ||
    plugin.categories.some((c) => c.toLowerCase().includes(q))
  );
}

export function CompatibilityMatrix({
  referenceNowMs,
  usingFallbackData,
  modrinthUsername,
  githubUsername,
}: CompatibilityMatrixProps) {
  const {
    plugins,
    platform,
    mcVersion,
    sortBy,
    searchQuery,
    setPlatform,
    setMcVersion,
    setSortBy,
    setSearchQuery,
    resetFilters,
  } = useStudioExperience();

  const [versionMenuOpen, setVersionMenuOpen] = useState(false);
  const versionMenuRef = useRef<HTMLDivElement>(null);

  const versionTree = useMemo(() => buildMcVersionGroups(plugins), [plugins]);

  useEffect(() => {
    if (!versionMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        versionMenuRef.current &&
        !versionMenuRef.current.contains(event.target as Node)
      ) {
        setVersionMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVersionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [versionMenuOpen]);

  // Compute live counts per platform under the current MC version + search filter
  const platformCounts = useMemo(() => {
    const searchMatched = plugins.filter((plugin) =>
      matchesSearch(plugin, searchQuery),
    );

    const counts: Record<PlatformFilter, number> = {
      all: 0,
      paper: 0,
      purpur: 0,
      folia: 0,
    };

    for (const plugin of searchMatched) {
      if (
        mcVersion === "all" ||
        resolveMatchingVersion(plugin, "all", mcVersion) !== null
      ) {
        counts.all += 1;
      }

      for (const p of ["paper", "purpur", "folia"] as SupportedPlatform[]) {
        if (resolveMatchingVersion(plugin, p, mcVersion) !== null) {
          counts[p] += 1;
        }
      }
    }

    return counts;
  }, [mcVersion, plugins, searchQuery]);

  const filteredPlugins = useMemo(() => {
    const list = plugins.filter((plugin) => {
      if (!matchesSearch(plugin, searchQuery)) return false;
      if (platform === "all" && mcVersion === "all") return true;
      return resolveMatchingVersion(plugin, platform, mcVersion) !== null;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "updated") {
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }
      if (sortBy === "stars") {
        const starDiff = (b.github?.stars ?? 0) - (a.github?.stars ?? 0);
        return starDiff !== 0 ? starDiff : b.downloads - a.downloads;
      }
      return b.downloads - a.downloads;
    });
  }, [mcVersion, platform, plugins, searchQuery, sortBy]);

  const hasActiveFilters =
    platform !== "all" ||
    mcVersion !== "all" ||
    sortBy !== "downloads" ||
    searchQuery.trim().length > 0;

  return (
    <section
      id="plugins-matrix"
      aria-labelledby="catalog-heading"
      className="mt-14 scroll-mt-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
            Compatibility Matrix
          </p>
          <h2
            id="catalog-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-slate-100"
          >
            Plugin Registry &amp; Builds
          </h2>
        </div>
        <p className="font-mono text-xs text-slate-400">
          {filteredPlugins.length} of {plugins.length}{" "}
          {plugins.length === 1 ? "plugin" : "plugins"} ·{" "}
          {usingFallbackData
            ? "Offline fallback mode"
            : `Synced from ${modrinthUsername} & ${githubUsername}`}
        </p>
      </div>

      {/* Sticky Tactile Control Bar */}
      <div className="sticky top-[68px] z-30 rounded-xl border border-[#181C26]/90 bg-[#0A0C14]/80 p-3 shadow-[0_16px_36px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Platform Pills */}
          <div
            role="group"
            aria-label="Filter by server platform"
            className="flex flex-wrap items-center gap-1.5"
          >
            {PLATFORM_OPTIONS.map((option) => {
              const isActive = platform === option.key;
              const count = platformCounts[option.key];
              const meta =
                option.key === "all"
                  ? null
                  : PLATFORM_META[option.key as SupportedPlatform];

              const pill = (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setPlatform(option.key)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition ${
                    isActive
                      ? option.activeClass
                      : "border-white/[0.08] bg-[#11131B] text-slate-300 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${option.dotClass}`} />
                  <span>{option.label}</span>
                  <span className="rounded bg-black/35 px-1.5 py-0.5 text-[10px] text-slate-400">
                    {count}
                  </span>
                </button>
              );

              if (!meta) return pill;

              return (
                <LoreTooltip
                  key={option.key}
                  title={`${meta.label} Filter`}
                  rarity={
                    option.key === "paper"
                      ? "uncommon"
                      : option.key === "purpur"
                        ? "epic"
                        : "rare"
                  }
                  lines={[
                    meta.description,
                    `Matches ${count} plugin${count === 1 ? "" : "s"} with explicit ${meta.label} .jar builds.`,
                  ]}
                >
                  {pill}
                </LoreTooltip>
              );
            })}
          </div>

          {/* Right Controls: MC Version Selector, Search, Sort */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Custom Tactile MC Version Dropdown */}
            <div ref={versionMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={versionMenuOpen}
                onClick={() => setVersionMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                  mcVersion !== "all"
                    ? "border-sky-400/45 bg-sky-400/10 text-sky-200"
                    : "border-white/[0.08] bg-[#11131B] text-slate-300 hover:border-white/20"
                }`}
              >
                <Layers className="h-3.5 w-3.5 text-sky-400" />
                <span>
                  {mcVersion === "all" ? "All MC Versions" : `MC ${mcVersion}`}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    versionMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {versionMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Minecraft version filter"
                  className="tactile-elevated absolute left-0 mt-2 max-h-72 w-60 overflow-y-auto rounded-xl p-1.5 font-mono text-xs z-40 sm:left-auto sm:right-0"
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={mcVersion === "all"}
                    onClick={() => {
                      setMcVersion("all");
                      setVersionMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition ${
                      mcVersion === "all"
                        ? "bg-emerald-500/15 text-emerald-200"
                        : "text-slate-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span>All Versions</span>
                    {mcVersion === "all" && <Check className="h-3.5 w-3.5" />}
                  </button>

                  {versionTree.groups.map((group) => (
                    <div
                      key={group.family}
                      className="mt-1.5 border-t border-white/[0.06] pt-1.5"
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={mcVersion === group.family}
                        onClick={() => {
                          setMcVersion(group.family);
                          setVersionMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left font-semibold transition ${
                          mcVersion === group.family
                            ? "bg-sky-400/15 text-sky-200"
                            : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                        }`}
                      >
                        <span>{group.family} (All)</span>
                        {mcVersion === group.family && (
                          <Check className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <div className="mt-1 grid grid-cols-3 gap-1 px-1">
                        {group.versions.map((ver) => {
                          const selected = mcVersion === ver;
                          return (
                            <button
                              key={ver}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              onClick={() => {
                                setMcVersion(ver);
                                setVersionMenuOpen(false);
                              }}
                              className={`rounded-md border px-2 py-1 text-center text-[11px] transition ${
                                selected
                                  ? "border-sky-400/50 bg-sky-400/20 text-sky-100"
                                  : "border-white/[0.06] bg-[#0B0C12] text-slate-300 hover:border-white/20 hover:text-white"
                              }`}
                            >
                              {ver}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instant Search */}
            <div className="relative flex-1 sm:w-48 sm:flex-none">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search plugins..."
                aria-label="Search plugins"
                className="w-full rounded-lg border border-white/[0.08] bg-[#11131B] py-1.5 pl-8 pr-7 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/50 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Sort Selector */}
            <div className="relative inline-flex items-center">
              <ArrowDownWideNarrow className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <select
                aria-label="Sort plugins"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
                className="appearance-none rounded-lg border border-white/[0.08] bg-[#11131B] py-1.5 pl-8 pr-7 font-mono text-xs text-slate-200 transition hover:border-white/20 focus:border-emerald-500/50 focus:outline-none"
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                  <option key={key} value={key} className="bg-[#11131B]">
                    {SORT_LABELS[key]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-500" />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                title="Reset all filters"
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-white/20 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inventory-Slot Inspired Grid */}
      {filteredPlugins.length > 0 ? (
        <motion.div
          layout
          className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredPlugins.map((plugin) => (
              <PluginCard
                key={plugin.id}
                plugin={plugin}
                referenceNowMs={referenceNowMs}
                activePlatform={platform}
                activeMcVersion={mcVersion}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="tactile-panel mt-6 flex flex-col items-center justify-center rounded-xl px-6 py-12 text-center">
          <p className="font-mono text-sm font-semibold text-slate-200">
            No matching builds found
          </p>
          <p className="mt-1.5 max-w-md text-xs text-slate-400">
            No plugins currently publish a `.jar` matching{" "}
            <span className="font-mono text-slate-200">
              {platform === "all" ? "All Platforms" : PLATFORM_META[platform].label}
            </span>{" "}
            ×{" "}
            <span className="font-mono text-slate-200">
              {mcVersion === "all" ? "All Versions" : mcVersion}
            </span>
            {searchQuery ? ` for "${searchQuery}"` : ""}.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      )}
    </section>
  );
}
