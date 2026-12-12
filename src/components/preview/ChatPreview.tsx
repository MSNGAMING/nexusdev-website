"use client";

import { useState } from "react";
import { Check, Copy, Send, Terminal } from "lucide-react";
import { LoreTooltip } from "@/components/ui/LoreTooltip";
import type { ChatCommandScenario, MiniMessageSegment } from "@/types/plugin";

interface ChatPreviewProps {
  commands: ChatCommandScenario[];
  onLogAction: (message: string) => void;
}

interface ChatLogEntry {
  id: number;
  command: string;
  lines: MiniMessageSegment[][];
}

export function ChatPreview({ commands, onLogAction }: ChatPreviewProps) {
  const [commandInput, setCommandInput] = useState(
    () => commands[0]?.command ?? "",
  );
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [history, setHistory] = useState<ChatLogEntry[]>(() => {
    const initial = commands[0];
    if (!initial) return [];
    return [
      {
        id: 1,
        command: initial.command,
        lines: initial.outputLines,
      },
    ];
  });

  const runCommand = (cmdText: string) => {
    const trimmed = cmdText.trim();
    if (!trimmed) return;

    const matched =
      commands.find(
        (c) => c.command.toLowerCase() === trimmed.toLowerCase(),
      ) ??
      commands.find((c) =>
        trimmed.toLowerCase().startsWith(c.command.split(" ")[0].toLowerCase()),
      );

    const lines: MiniMessageSegment[][] = matched
      ? matched.outputLines
      : [
          [
            { text: "[Server] ", color: "#94A3B8", bold: true },
            { text: "Executed ", color: "#E2E8F0" },
            { text: trimmed, color: "#38BDF8" },
            { text: " in simulation mode.", color: "#94A3B8" },
          ],
        ];

    setCommandInput(trimmed);
    setHistory((prev) => [
      ...prev.slice(-4),
      {
        id: Date.now(),
        command: trimmed,
        lines,
      },
    ]);
    onLogAction(`Dispatched ${trimmed}`);
  };

  const handleCopyCommand = async () => {
    if (!commandInput.trim()) return;
    try {
      await navigator.clipboard.writeText(commandInput.trim());
      setCopiedCmd(true);
      onLogAction(`Copied "${commandInput.trim()}"`);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      onLogAction("Clipboard unavailable");
    }
  };

  return (
    <div className="space-y-3">
      {/* Preset Command Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Presets:
        </span>
        {commands.map((cmd) => (
          <LoreTooltip
            key={cmd.command}
            title={cmd.command}
            rarity="rare"
            lines={[cmd.description]}
            footer="Click to execute in simulated chat"
          >
            <button
              type="button"
              onClick={() => runCommand(cmd.command)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#11131B] px-2.5 py-1 font-mono text-[11px] text-sky-300 transition hover:border-sky-400/45 hover:bg-sky-400/10"
            >
              <Terminal className="h-3 w-3" />
              <span>{cmd.command}</span>
            </button>
          </LoreTooltip>
        ))}
      </div>

      {/* Minecraft Chat Log Viewport */}
      <div className="rounded-xl border border-white/[0.1] bg-black/65 p-3.5 font-mono text-xs shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
        <div className="min-h-[168px] space-y-3">
          {history.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="text-[11px] text-slate-500">
                <span className="text-purple-400">&gt;</span> {entry.command}
              </div>
              {entry.lines.map((line, lineIdx) => (
                <div key={lineIdx} className="leading-relaxed">
                  {line.map((seg, segIdx) => {
                    const style = {
                      color: seg.color ?? "#E2E8F0",
                      fontWeight: seg.bold ? 700 : 400,
                      fontStyle: seg.italic ? "italic" : "normal",
                    };

                    const inner = seg.suggestCommand ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCommandInput(seg.suggestCommand!);
                          onLogAction(
                            `Suggested "${seg.suggestCommand}" in chat input`,
                          );
                        }}
                        style={style}
                        className="underline decoration-dotted underline-offset-4 transition hover:brightness-125"
                      >
                        {seg.text}
                      </button>
                    ) : (
                      <span style={style}>{seg.text}</span>
                    );

                    if (seg.hoverLore && seg.hoverLore.length > 0) {
                      return (
                        <LoreTooltip
                          key={segIdx}
                          title={seg.text.trim()}
                          rarity="epic"
                          rarityLabel="MiniMessage"
                          lines={seg.hoverLore}
                          footer={
                            seg.suggestCommand
                              ? `Click to insert ${seg.suggestCommand}`
                              : "Adventure HoverEvent"
                          }
                        >
                          <span
                            tabIndex={0}
                            className="cursor-help underline decoration-purple-400/50 decoration-dotted underline-offset-4"
                          >
                            {inner}
                          </span>
                        </LoreTooltip>
                      );
                    }

                    return <span key={segIdx}>{inner}</span>;
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            runCommand(commandInput);
          }}
          className="mt-3 flex items-center gap-2 border-t border-white/[0.08] pt-2.5"
        >
          <input
            type="text"
            value={commandInput}
            onChange={(event) => setCommandInput(event.target.value)}
            placeholder="/command..."
            aria-label="Simulated Minecraft chat command"
            className="w-full rounded-md border border-white/10 bg-[#090A0F] px-2.5 py-1.5 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-purple-400/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyCommand}
            title="Copy command"
            aria-label="Copy command"
            className="rounded-md border border-white/10 bg-white/[0.04] p-1.5 text-slate-300 transition hover:border-white/25 hover:text-white"
          >
            {copiedCmd ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 font-mono text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <Send className="h-3 w-3" />
            <span>Run</span>
          </button>
        </form>
      </div>
    </div>
  );
}
