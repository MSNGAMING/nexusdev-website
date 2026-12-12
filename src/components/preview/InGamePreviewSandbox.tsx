"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Grid3x3,
  MessageSquareText,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { ChatPreview } from "@/components/preview/ChatPreview";
import { ChestGuiSimulator } from "@/components/preview/ChestGuiSimulator";
import { PaperDialogPreview } from "@/components/preview/PaperDialogPreview";
import { YamlConfigPanel } from "@/components/preview/YamlConfigPanel";
import type { PluginItem, PluginPreviewConfig } from "@/types/plugin";

type SandboxMode = "chest" | "dialog" | "chat";

function buildInitialState(
  preview: PluginPreviewConfig,
): Record<string, string | boolean | number> {
  const initial: Record<string, string | boolean | number> = {};
  for (const field of preview.paperDialog.fields) {
    initial[field.key] = field.defaultValue;
  }
  for (const slot of preview.chestGui.slots) {
    if (slot.interactive) {
      initial[slot.interactive.stateKey] = slot.interactive.initialValue;
    }
  }
  return initial;
}

interface SandboxWorkspaceProps {
  plugin: PluginItem;
  showDetailLink?: boolean;
}

function SandboxWorkspace({
  plugin,
  showDetailLink = true,
}: SandboxWorkspaceProps) {
  const [mode, setMode] = useState<SandboxMode>(plugin.preview.defaultMode);
  const [showYaml, setShowYaml] = useState(false);
  const [overrides, setOverrides] = useState<
    Record<string, string | boolean | number>
  >({});
  const [actionToast, setActionToast] = useState<string | null>(null);

  const initialState = useMemo(
    () => buildInitialState(plugin.preview),
    [plugin.preview],
  );

  const liveState = useMemo(
    () => ({ ...initialState, ...overrides }),
    [initialState, overrides],
  );

  const hasOverrides = Object.keys(overrides).length > 0;

  const handleMutateState = (
    key: string,
    value: string | boolean | number,
    summary: string,
  ) => {
    setOverrides((prev) => ({ ...prev, [key]: value }));
    setActionToast(summary);
  };

  const handleReset = () => {
    setOverrides({});
    setActionToast(`Restored ${plugin.title} defaults`);
  };

  const modes: Array<{
    key: SandboxMode;
    label: string;
    icon: typeof Grid3x3;
  }> = [
    { key: "chest", label: "Chest GUI", icon: Grid3x3 },
    { key: "dialog", label: "Paper Dialog", icon: SlidersHorizontal },
    { key: "chat", label: "MiniMessage Chat", icon: MessageSquareText },
  ];

  return (
    <div>
      {/* Mode Switcher + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
        <div
          role="tablist"
          aria-label="In-game preview mode"
          className="flex flex-wrap items-center gap-1.5"
        >
          {modes.map((item) => {
            const Icon = item.icon;
            const active = mode === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition ${
                  active
                    ? "border-purple-400/55 bg-purple-500/20 text-purple-100"
                    : "border-white/[0.08] bg-[#11131B] text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasOverrides && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-white/25 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={showYaml}
            onClick={() => setShowYaml((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition ${
              showYaml
                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                : "border-white/[0.08] bg-[#11131B] text-slate-300 hover:border-white/20 hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>View Config / Permissions</span>
          </button>

          {showDetailLink && (
            <Link
              href={`/plugins/${plugin.slug}`}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-400/10 px-2.5 py-1.5 font-mono text-xs text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-400/20"
            >
              <span>Plugin Docs</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Active Viewport */}
      <motion.div
        key={`${plugin.slug}-${mode}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="mt-4"
      >
        {mode === "chest" && (
          <ChestGuiSimulator
            scenario={plugin.preview.chestGui}
            liveState={liveState}
            onMutateState={(key, nextVal, label) =>
              handleMutateState(key, nextVal, label)
            }
          />
        )}

        {mode === "dialog" && (
          <PaperDialogPreview
            scenario={plugin.preview.paperDialog}
            liveState={liveState}
            onUpdateField={(key, value, summary) =>
              handleMutateState(key, value, summary)
            }
            onResetDefaults={handleReset}
          />
        )}

        {mode === "chat" && (
          <ChatPreview
            commands={plugin.preview.chatCommands}
            onLogAction={(msg) => setActionToast(msg)}
          />
        )}
      </motion.div>

      {/* Action Log Toast Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-black/45 px-3 py-2 font-mono text-[11px]">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>
            {actionToast ??
              `Simulation ready · Hover or click items in ${plugin.title}`}
          </span>
        </div>
        <span className="text-slate-500">
          preset: {plugin.preview.presetKey}
        </span>
      </div>

      {/* Collapsible YAML Panel */}
      {showYaml && (
        <YamlConfigPanel
          configYaml={plugin.preview.configYaml}
          permissionsYaml={plugin.preview.permissionsYaml}
          yamlBindings={plugin.preview.yamlBindings}
          liveState={liveState}
          hasOverrides={hasOverrides}
          onResetState={handleReset}
        />
      )}
    </div>
  );
}

interface InGamePreviewSandboxProps {
  plugins: PluginItem[];
  activeSlug?: string;
  onSelectSlug?: (slug: string) => void;
  lockedPlugin?: boolean;
  showDetailLink?: boolean;
}

export function InGamePreviewSandbox({
  plugins,
  activeSlug,
  onSelectSlug,
  lockedPlugin = false,
  showDetailLink = true,
}: InGamePreviewSandboxProps) {
  const activePlugin =
    plugins.find((p) => p.slug === activeSlug) ?? plugins[0] ?? null;

  if (!activePlugin) return null;

  return (
    <div className="tactile-elevated relative overflow-hidden rounded-2xl p-4 sm:p-6">
      {/* Subtle In-Game Vignette Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.08),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.06),transparent_55%)]"
      />

      <div className="relative z-10">
        {/* Sandbox Header & Plugin Switcher */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-purple-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Interactive In-Game Viewport</span>
            </div>
            <h3 className="mt-1 font-minecraft text-xl font-semibold tracking-wide text-white sm:text-2xl">
              {activePlugin.title}
              {activePlugin.latestVersion && (
                <span className="ml-2 font-mono text-xs font-normal text-slate-400">
                  v{activePlugin.latestVersion.versionNumber}
                </span>
              )}
            </h3>
          </div>

          {!lockedPlugin && plugins.length > 1 && onSelectSlug && (
            <div
              role="group"
              aria-label="Switch simulated plugin"
              className="flex flex-wrap items-center gap-1.5"
            >
              {plugins.map((item) => {
                const selected = item.slug === activePlugin.slug;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSlug(item.slug)}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                      selected
                        ? "border-emerald-400/55 bg-emerald-500/15 text-emerald-200"
                        : "border-white/[0.08] bg-[#0E1017] text-slate-400 hover:border-white/20 hover:text-slate-200"
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Keyed by slug so switching plugins cleanly resets sandbox local state */}
        <SandboxWorkspace
          key={activePlugin.slug}
          plugin={activePlugin}
          showDetailLink={showDetailLink}
        />
      </div>
    </div>
  );
}
