"use client";

import { useMemo, useState } from "react";
import { Check, Copy, FileCode2, RotateCcw } from "lucide-react";

interface YamlConfigPanelProps {
  configYaml: string;
  permissionsYaml: string;
  yamlBindings?: Record<string, string>;
  liveState: Record<string, string | boolean | number>;
  hasOverrides: boolean;
  onResetState: () => void;
}

function formatStateValueForYaml(
  rawValue: string | boolean | number,
  existingYamlValue: string,
): string {
  if (typeof rawValue === "boolean") {
    return rawValue ? "true" : "false";
  }
  if (typeof rawValue === "number") {
    return String(rawValue);
  }

  const lower = rawValue.toLowerCase();
  if (
    lower === "enabled" ||
    lower === "active" ||
    lower === "allowed" ||
    lower === "isolated" ||
    lower === "non-persistent" ||
    lower === "true"
  ) {
    return "true";
  }
  if (
    lower === "disabled" ||
    lower === "paused" ||
    lower === "blocked" ||
    lower === "shared" ||
    lower === "false"
  ) {
    return "false";
  }

  // If the existing YAML field is a plain integer (e.g. cooldown-seconds: 15)
  // and the UI state label starts with digits (e.g. "30s Cooldown"), extract the number.
  if (/^\d+$/.test(existingYamlValue.trim())) {
    const numMatch = rawValue.match(/^(\d+)/);
    if (numMatch) {
      return numMatch[1];
    }
  }

  return rawValue;
}

function applyLiveBindingsToYaml(
  baseYaml: string,
  yamlBindings: Record<string, string> | undefined,
  liveState: Record<string, string | boolean | number>,
): { yaml: string; modifiedLines: Set<number> } {
  const modifiedLines = new Set<number>();
  if (!yamlBindings) {
    return { yaml: baseYaml, modifiedLines };
  }

  // Build reverse lookup: dottedYamlPath -> stateValue
  const pathUpdates = new Map<string, string | boolean | number>();
  for (const [stateKey, yamlPath] of Object.entries(yamlBindings)) {
    if (stateKey in liveState) {
      pathUpdates.set(yamlPath, liveState[stateKey]);
    }
  }

  if (pathUpdates.size === 0) {
    return { yaml: baseYaml, modifiedLines };
  }

  const lines = baseYaml.split("\n");
  const stack: Array<{ indent: number; key: string }> = [];

  const updatedLines = lines.map((line, lineIndex) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return line;

    const match = line.match(/^(\s*)([A-Za-z0-9_.-]+):(.*)$/);
    if (!match) return line;

    const indent = match[1].length;
    const key = match[2];
    const rest = match[3];

    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    stack.push({ indent, key });

    const dottedPath = stack.map((item) => item.key).join(".");
    if (!pathUpdates.has(dottedPath) || rest.trim() === "") {
      return line;
    }

    const nextRaw = pathUpdates.get(dottedPath)!;
    const formatted = formatStateValueForYaml(nextRaw, rest);
    if (formatted !== rest.trim()) {
      modifiedLines.add(lineIndex);
    }
    return `${match[1]}${key}: ${formatted}`;
  });

  return { yaml: updatedLines.join("\n"), modifiedLines };
}

function renderYamlLineTokens(line: string) {
  const trimmed = line.trim();
  if (trimmed.startsWith("#")) {
    return <span className="text-slate-500">{line}</span>;
  }

  const kvMatch = line.match(/^(\s*)([A-Za-z0-9_.-]+):(.*)$/);
  if (!kvMatch) {
    return <span className="text-slate-300">{line}</span>;
  }

  const [, indent, key, rawVal] = kvMatch;
  const valTrimmed = rawVal.trim();

  let valClass = "text-emerald-300";
  if (valTrimmed === "true" || valTrimmed === "false") {
    valClass = "text-amber-300";
  } else if (/^-?\d+(\.\d+)?$/.test(valTrimmed)) {
    valClass = "text-purple-300";
  }

  return (
    <>
      <span>{indent}</span>
      <span className="text-sky-300">{key}</span>
      <span className="text-slate-500">:</span>
      {rawVal && <span className={valClass}>{rawVal}</span>}
    </>
  );
}

export function YamlConfigPanel({
  configYaml,
  permissionsYaml,
  yamlBindings,
  liveState,
  hasOverrides,
  onResetState,
}: YamlConfigPanelProps) {
  const [activeFile, setActiveFile] = useState<"config" | "permissions">(
    "config",
  );
  const [copied, setCopied] = useState(false);

  const syncedConfig = useMemo(
    () => applyLiveBindingsToYaml(configYaml, yamlBindings, liveState),
    [configYaml, liveState, yamlBindings],
  );

  const displayedYaml =
    activeFile === "config" ? syncedConfig.yaml : permissionsYaml;
  const modifiedLines =
    activeFile === "config" ? syncedConfig.modifiedLines : new Set<number>();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayedYaml);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.1] bg-[#08090E]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#11131B] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <FileCode2 className="mr-1 h-3.5 w-3.5 text-emerald-400" />
          <button
            type="button"
            onClick={() => setActiveFile("config")}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
              activeFile === "config"
                ? "border border-emerald-500/35 bg-emerald-500/15 text-emerald-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            config.yml
          </button>
          <button
            type="button"
            onClick={() => setActiveFile("permissions")}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
              activeFile === "permissions"
                ? "border border-purple-500/35 bg-purple-500/15 text-purple-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            permissions.yml
          </button>
          {activeFile === "config" && hasOverrides && (
            <span className="ml-1 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
              Live Synced
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {hasOverrides && (
            <button
              type="button"
              onClick={onResetState}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-slate-300 transition hover:border-white/25 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-200"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed">
        <code>
          {displayedYaml.split("\n").map((line, index) => (
            <div
              key={index}
              className={`px-1.5 rounded ${
                modifiedLines.has(index) ? "bg-amber-500/10" : ""
              }`}
            >
              {renderYamlLineTokens(line)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
