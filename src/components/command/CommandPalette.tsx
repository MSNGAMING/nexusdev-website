"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  CornerDownLeft,
  ExternalLink,
  Filter,
  MessageSquare,
  Package,
  Search,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useStudioExperience } from "@/components/studio/StudioExperienceProvider";
import { GitHubIcon } from "@/components/ui/Icons";
import { formatCompactNumber } from "@/lib/plugins-utils";

interface CommandOption {
  id: string;
  command: string;
  label: string;
  subtitle: string;
  group: "Plugins" | "Filters" | "Sort" | "Links";
  accentClass: string;
  icon: "plugin" | "filter" | "sort" | "modrinth" | "github" | "discord";
  execute: () => void;
}

export function CommandPalette() {
  const prefersReducedMotion = useReducedMotion();
  const {
    plugins,
    commandOpen,
    setCommandOpen,
    focusPlugin,
    applyCommandFilter,
    applyCommandSort,
  } = useStudioExperience();

  const inputRef = useRef<HTMLInputElement>(null);
  const [rawInput, setRawInput] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!commandOpen) return;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [commandOpen]);

  const allCommands = useMemo<CommandOption[]>(() => {
    const pluginCommands: CommandOption[] = plugins.map((plugin) => ({
      id: `open-${plugin.slug}`,
      command: `/open ${plugin.slug}`,
      label: plugin.title,
      subtitle: `${formatCompactNumber(plugin.downloads)} downloads · ${
        plugin.latestVersion
          ? `v${plugin.latestVersion.versionNumber}`
          : "Modrinth"
      }`,
      group: "Plugins",
      accentClass: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10",
      icon: "plugin",
      execute: () => {
        focusPlugin(plugin.slug);
        setCommandOpen(false);
        setRawInput("");
      },
    }));

    const filterCommands: CommandOption[] = [
      {
        id: "filter-paper",
        command: "/filter paper",
        label: "Filter: Paper",
        subtitle: "Show plugins with Paper .jar builds",
        group: "Filters",
        accentClass: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10",
        icon: "filter",
        execute: () => {
          applyCommandFilter("paper");
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "filter-purpur",
        command: "/filter purpur",
        label: "Filter: Purpur",
        subtitle: "Show plugins with Purpur .jar builds",
        group: "Filters",
        accentClass: "text-purple-300 border-purple-500/30 bg-purple-500/10",
        icon: "filter",
        execute: () => {
          applyCommandFilter("purpur");
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "filter-folia",
        command: "/filter folia",
        label: "Filter: Folia",
        subtitle: "Show region-threaded Folia .jar builds",
        group: "Filters",
        accentClass: "text-sky-300 border-sky-400/30 bg-sky-400/10",
        icon: "filter",
        execute: () => {
          applyCommandFilter("folia");
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "filter-all",
        command: "/filter all",
        label: "Filter: All Platforms",
        subtitle: "Clear platform filter and show all plugins",
        group: "Filters",
        accentClass: "text-slate-200 border-white/15 bg-white/[0.06]",
        icon: "filter",
        execute: () => {
          applyCommandFilter("all");
          setCommandOpen(false);
          setRawInput("");
        },
      },
    ];

    const sortCommands: CommandOption[] = [
      {
        id: "sort-downloads",
        command: "/sort downloads",
        label: "Sort by Downloads",
        subtitle: "Order catalog by total Modrinth downloads",
        group: "Sort",
        accentClass: "text-emerald-300 border-emerald-500/25 bg-emerald-500/10",
        icon: "sort",
        execute: () => {
          applyCommandSort("downloads");
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "sort-updated",
        command: "/sort updated",
        label: "Sort by Recently Updated",
        subtitle: "Order catalog by newest release timestamp",
        group: "Sort",
        accentClass: "text-sky-300 border-sky-400/25 bg-sky-400/10",
        icon: "sort",
        execute: () => {
          applyCommandSort("updated");
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "sort-stars",
        command: "/sort stars",
        label: "Sort by GitHub Stars",
        subtitle: "Order catalog by repository star count",
        group: "Sort",
        accentClass: "text-amber-300 border-amber-500/25 bg-amber-500/10",
        icon: "sort",
        execute: () => {
          applyCommandSort("stars");
          setCommandOpen(false);
          setRawInput("");
        },
      },
    ];

    const linkCommands: CommandOption[] = [
      {
        id: "link-modrinth",
        command: "/modrinth",
        label: "Open Modrinth Studio",
        subtitle: siteConfig.modrinthProfileUrl,
        group: "Links",
        accentClass: "text-emerald-300 border-emerald-500/30 bg-emerald-500/10",
        icon: "modrinth",
        execute: () => {
          window.open(
            siteConfig.modrinthProfileUrl,
            "_blank",
            "noopener,noreferrer",
          );
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "link-github",
        command: "/github",
        label: "Open GitHub Organization",
        subtitle: siteConfig.githubProfileUrl,
        group: "Links",
        accentClass: "text-slate-200 border-white/15 bg-white/[0.06]",
        icon: "github",
        execute: () => {
          window.open(
            siteConfig.githubProfileUrl,
            "_blank",
            "noopener,noreferrer",
          );
          setCommandOpen(false);
          setRawInput("");
        },
      },
      {
        id: "link-discord",
        command: "/discord",
        label: "Join NexusDev Discord",
        subtitle: siteConfig.discordInviteUrl,
        group: "Links",
        accentClass: "text-purple-300 border-purple-500/30 bg-purple-500/10",
        icon: "discord",
        execute: () => {
          window.open(
            siteConfig.discordInviteUrl,
            "_blank",
            "noopener,noreferrer",
          );
          setCommandOpen(false);
          setRawInput("");
        },
      },
    ];

    return [
      ...pluginCommands,
      ...filterCommands,
      ...sortCommands,
      ...linkCommands,
    ];
  }, [
    applyCommandFilter,
    applyCommandSort,
    focusPlugin,
    plugins,
    setCommandOpen,
  ]);

  const filteredCommands = useMemo(() => {
    const normalized = rawInput.trim().toLowerCase();
    const stripped = normalized.startsWith("/")
      ? normalized.slice(1).trim()
      : normalized;

    if (!stripped) {
      return allCommands;
    }

    return allCommands.filter((item) => {
      const cmdWithoutSlash = item.command.slice(1).toLowerCase();
      return (
        item.command.toLowerCase().includes(normalized) ||
        cmdWithoutSlash.includes(stripped) ||
        item.label.toLowerCase().includes(stripped) ||
        item.subtitle.toLowerCase().includes(stripped)
      );
    });
  }, [allCommands, rawInput]);

  const activeIndex =
    filteredCommands.length === 0
      ? -1
      : Math.min(selectedIndex, filteredCommands.length - 1);

  useEffect(() => {
    if (!commandOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [commandOpen, setCommandOpen]);

  const renderIcon = (icon: CommandOption["icon"]) => {
    switch (icon) {
      case "plugin":
        return <Package className="h-3.5 w-3.5" />;
      case "filter":
        return <Filter className="h-3.5 w-3.5" />;
      case "sort":
        return <ArrowDownWideNarrow className="h-3.5 w-3.5" />;
      case "github":
        return <GitHubIcon className="h-3.5 w-3.5" />;
      case "discord":
        return <MessageSquare className="h-3.5 w-3.5" />;
      case "modrinth":
      default:
        return <ExternalLink className="h-3.5 w-3.5" />;
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredCommands.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredCommands.length > 0) {
        setSelectedIndex(
          (prev) =>
            (prev - 1 + filteredCommands.length) % filteredCommands.length,
        );
      }
    } else if (event.key === "Tab" && activeIndex >= 0) {
      event.preventDefault();
      const target = filteredCommands[activeIndex];
      if (target) {
        setRawInput(target.command.replace(/^\//, ""));
      }
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      filteredCommands[activeIndex]?.execute();
    }
  };

  return (
    <AnimatePresence>
      {commandOpen && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm sm:pt-28"
          onClick={() => setCommandOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="NexusDev Command Bar"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="lore-surface w-full max-w-xl overflow-hidden rounded-xl"
          >
            {/* Minecraft Chat Input Line */}
            <div className="flex items-center gap-2.5 border-b border-purple-500/25 bg-[#09060E]/90 px-4 py-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-purple-500/40 bg-purple-500/15 font-mono text-sm font-bold text-purple-300">
                /
              </span>
              <input
                ref={inputRef}
                type="text"
                value={rawInput}
                onChange={(event) => {
                  const val = event.target.value;
                  setRawInput(val.startsWith("/") ? val.slice(1) : val);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="open <slug>, filter paper|folia|purpur, modrinth, github, discord..."
                aria-label="Command input"
                className="w-full bg-transparent font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                aria-label="Close command palette"
                className="rounded-md border border-white/10 bg-white/[0.04] p-1 text-slate-400 transition hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Suggestions List */}
            <div className="max-h-80 overflow-y-auto p-2">
              {filteredCommands.length > 0 ? (
                <ul role="listbox" aria-label="Command suggestions" className="space-y-1">
                  {filteredCommands.map((item, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={item.execute}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition ${
                            isSelected
                              ? "border-purple-400/45 bg-purple-500/15 text-white"
                              : "border-transparent text-slate-300 hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border ${item.accentClass}`}
                            >
                              {renderIcon(item.icon)}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-medium text-slate-100">
                                  {item.label}
                                </span>
                                <span className="rounded border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                                  {item.group}
                                </span>
                              </div>
                              <p className="truncate font-mono text-[11px] text-slate-400">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <code className="hidden rounded border border-purple-500/20 bg-black/40 px-2 py-0.5 font-mono text-[11px] text-purple-200 sm:inline-block">
                              {item.command}
                            </code>
                            {isSelected && (
                              <CornerDownLeft className="h-3.5 w-3.5 text-purple-300" />
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Search className="h-5 w-5 text-slate-500" />
                  <p className="mt-2 font-mono text-xs text-slate-300">
                    Unknown command &quot;/{rawInput}&quot;
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    Try /open, /filter paper, /filter folia, /modrinth, or /discord
                  </p>
                </div>
              )}
            </div>

            {/* Footer Key Hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-purple-500/20 bg-[#09060E]/80 px-4 py-2 font-mono text-[10px] text-slate-400">
              <div className="flex items-center gap-3">
                <span>↑↓ Navigate</span>
                <span>Tab Autocomplete</span>
                <span>Enter Execute</span>
              </div>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
