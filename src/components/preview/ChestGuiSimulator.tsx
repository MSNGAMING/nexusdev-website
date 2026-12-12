"use client";

import { useMemo, useState } from "react";
import {
  Anvil,
  BookOpen,
  Compass,
  Clock,
  Eye,
  Feather,
  Gem,
  Hammer,
  Package,
  Radio,
  Shield,
  Sparkles,
  Sword,
  Zap,
} from "lucide-react";
import { LoreTooltip } from "@/components/ui/LoreTooltip";
import type { ChestGuiScenario, ChestGuiSlot, LoreRarity } from "@/types/plugin";

interface ChestGuiSimulatorProps {
  scenario: ChestGuiScenario;
  liveState: Record<string, string | boolean | number>;
  onMutateState: (stateKey: string, nextValue: string, label: string) => void;
}

const RARITY_SLOT_RING: Record<LoreRarity, string> = {
  common: "border-white/15 text-slate-200 hover:border-white/30",
  uncommon:
    "border-emerald-500/35 text-emerald-300 bg-emerald-500/[0.08] hover:border-emerald-400/65",
  rare: "border-sky-400/35 text-sky-300 bg-sky-400/[0.08] hover:border-sky-300/65",
  epic: "border-purple-500/40 text-purple-300 bg-purple-500/[0.09] hover:border-purple-400/75",
  legendary:
    "border-amber-500/40 text-amber-300 bg-amber-500/[0.09] hover:border-amber-400/75",
};

const RARITY_TEXT: Record<LoreRarity, string> = {
  common: "text-slate-100",
  uncommon: "text-emerald-300",
  rare: "text-sky-300",
  epic: "text-purple-300",
  legendary: "text-amber-300",
};

function renderSlotIcon(iconKey: ChestGuiSlot["iconKey"]) {
  const cls = "h-4 w-4 sm:h-5 sm:w-5";
  switch (iconKey) {
    case "sword":
      return <Sword className={cls} />;
    case "shield":
      return <Shield className={cls} />;
    case "emerald":
      return <Gem className={cls} />;
    case "amethyst":
      return <Sparkles className={cls} />;
    case "compass":
      return <Compass className={cls} />;
    case "book":
      return <BookOpen className={cls} />;
    case "chest":
      return <Package className={cls} />;
    case "clock":
      return <Clock className={cls} />;
    case "redstone":
      return <Zap className={cls} />;
    case "star":
      return <Sparkles className={cls} />;
    case "anvil":
      return <Anvil className={cls} />;
    case "beacon":
      return <Radio className={cls} />;
    case "feather":
      return <Feather className={cls} />;
    case "ender_pearl":
      return <Eye className={cls} />;
    default:
      return <Hammer className={cls} />;
  }
}

export function ChestGuiSimulator({
  scenario,
  liveState,
  onMutateState,
}: ChestGuiSimulatorProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    () => scenario.slots[0]?.id ?? null,
  );

  const slotMap = useMemo(() => {
    const map = new Map<number, ChestGuiSlot>();
    for (const s of scenario.slots) {
      map.set(s.slot, s);
    }
    return map;
  }, [scenario.slots]);

  const totalSlots = scenario.rows * 9;

  const getCurrentSlotValue = (slot: ChestGuiSlot): string | null => {
    if (!slot.interactive) return null;
    const raw = liveState[slot.interactive.stateKey];
    if (typeof raw === "boolean") {
      const opts = slot.interactive.options ?? ["Enabled", "Disabled"];
      return raw ? opts[0] : (opts[1] ?? "Disabled");
    }
    if (raw !== undefined) return String(raw);
    return slot.interactive.initialValue;
  };

  const triggerSlotMutation = (slot: ChestGuiSlot) => {
    setSelectedSlotId(slot.id);
    if (!slot.interactive) return;

    const options = slot.interactive.options ?? ["Enabled", "Disabled"];
    const currentVal =
      getCurrentSlotValue(slot) ?? slot.interactive.initialValue;
    const currentIndex = options.findIndex(
      (opt) => opt.toLowerCase() === currentVal.toLowerCase(),
    );
    const nextValue = options[(currentIndex + 1) % options.length] ?? options[0];

    onMutateState(
      slot.interactive.stateKey,
      nextValue,
      `${slot.title} → ${nextValue}`,
    );
  };

  const inspectedSlot =
    scenario.slots.find((s) => s.id === selectedSlotId) ??
    scenario.slots[0] ??
    null;

  return (
    <div className="space-y-3">
      {/* Chest Container */}
      <div className="rounded-xl border border-white/[0.1] bg-[#0B0C12] p-3 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-white/[0.07] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 shrink-0 rounded-sm bg-amber-400/80" />
            <span className="truncate font-minecraft text-sm font-semibold tracking-wide text-slate-100">
              {scenario.title}
            </span>
          </div>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-slate-500">
            9×{scenario.rows} Chest GUI
          </span>
        </div>

        <div
          role="grid"
          aria-label={scenario.title}
          className="grid grid-cols-9 gap-1 sm:gap-1.5"
        >
          {Array.from({ length: totalSlots }).map((_, index) => {
            const slotItem = slotMap.get(index);

            if (!slotItem) {
              return (
                <div
                  key={index}
                  aria-hidden="true"
                  className="tactile-slot aspect-square rounded-md opacity-60"
                />
              );
            }

            const currentVal = getCurrentSlotValue(slotItem);
            const isSelected = inspectedSlot?.id === slotItem.id;
            const loreLines = [
              ...slotItem.lore,
              ...(currentVal ? [`Current: ${currentVal}`] : []),
              ...(slotItem.leftClickHint
                ? [`▸ Left-Click: ${slotItem.leftClickHint}`]
                : []),
              ...(slotItem.rightClickHint
                ? [`▸ Right-Click: ${slotItem.rightClickHint}`]
                : []),
            ];

            return (
              <LoreTooltip
                key={slotItem.id}
                title={slotItem.title}
                rarity={slotItem.rarity}
                rarityLabel={currentVal ?? slotItem.materialLabel}
                lines={loreLines}
                footer={slotItem.statFooter}
                className="block aspect-square w-full"
              >
                <button
                  type="button"
                  onClick={() => triggerSlotMutation(slotItem)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    triggerSlotMutation(slotItem);
                  }}
                  aria-label={`${slotItem.title}${currentVal ? `: ${currentVal}` : ""}`}
                  className={`relative flex h-full w-full items-center justify-center rounded-md border transition active:scale-95 ${
                    RARITY_SLOT_RING[slotItem.rarity]
                  } ${
                    isSelected
                      ? "ring-2 ring-purple-400/60 ring-offset-1 ring-offset-[#0B0C12]"
                      : ""
                  }`}
                >
                  {renderSlotIcon(slotItem.iconKey)}
                  {currentVal && (
                    <span
                      className={`absolute bottom-0.5 right-0.5 h-1.5 w-1.5 rounded-full ${
                        currentVal.toLowerCase() === "disabled" ||
                        currentVal.toLowerCase() === "false" ||
                        currentVal.toLowerCase() === "paused" ||
                        currentVal.toLowerCase() === "blocked"
                          ? "bg-rose-400"
                          : "bg-emerald-400"
                      }`}
                    />
                  )}
                </button>
              </LoreTooltip>
            );
          })}
        </div>
      </div>

      {/* Selected Slot Inspector (Always visible for touchscreens & keyboard inspection) */}
      {inspectedSlot && (
        <div className="lore-surface flex flex-col justify-between gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className={`font-minecraft text-sm font-semibold tracking-wide ${RARITY_TEXT[inspectedSlot.rarity]}`}>
                {inspectedSlot.title}
              </span>
              {getCurrentSlotValue(inspectedSlot) && (
                <span className="rounded border border-purple-500/35 bg-purple-500/15 px-1.5 py-0.5 text-[10px] text-purple-200">
                  {getCurrentSlotValue(inspectedSlot)}
                </span>
              )}
              <span className="text-[10px] text-slate-500">
                Slot #{inspectedSlot.slot}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {inspectedSlot.lore.join(" ")}
            </p>
            {inspectedSlot.statFooter && (
              <p className="mt-1 font-mono text-[10px] text-slate-400">
                {inspectedSlot.statFooter}
              </p>
            )}
          </div>

          {inspectedSlot.interactive && (
            <button
              type="button"
              onClick={() => triggerSlotMutation(inspectedSlot)}
              className="shrink-0 rounded-lg border border-purple-400/45 bg-purple-500/20 px-3 py-1.5 font-mono text-xs font-medium text-purple-100 transition hover:bg-purple-500/30"
            >
              {inspectedSlot.leftClickHint ?? "Toggle State"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
