"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { LoreRarity } from "@/types/plugin";

const RARITY_TITLE_CLASS: Record<LoreRarity, string> = {
  common: "text-slate-100",
  uncommon: "text-emerald-300",
  rare: "text-sky-300",
  epic: "text-purple-300",
  legendary: "text-amber-300",
};

const RARITY_BADGE_CLASS: Record<LoreRarity, string> = {
  common: "border-slate-500/30 bg-slate-500/10 text-slate-300",
  uncommon: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  rare: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  epic: "border-purple-500/35 bg-purple-500/15 text-purple-300",
  legendary: "border-amber-500/35 bg-amber-500/15 text-amber-300",
};

export interface LoreTooltipProps {
  title: string;
  rarity?: LoreRarity;
  rarityLabel?: string;
  lines?: string[];
  footer?: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}

const TOOLTIP_WIDTH_FALLBACK = 288;
const TOOLTIP_HEIGHT_FALLBACK = 148;
const CURSOR_OFFSET = 14;
const VIEWPORT_PADDING = 12;

function clampCoords(
  rawX: number,
  rawY: number,
  width: number,
  height: number,
): { left: number; top: number } {
  const maxLeft = Math.max(
    VIEWPORT_PADDING,
    window.innerWidth - width - VIEWPORT_PADDING,
  );
  const maxTop = Math.max(
    VIEWPORT_PADDING,
    window.innerHeight - height - VIEWPORT_PADDING,
  );

  let left = rawX + CURSOR_OFFSET;
  if (left > maxLeft) {
    left = Math.max(VIEWPORT_PADDING, rawX - width - CURSOR_OFFSET);
  }

  let top = rawY + CURSOR_OFFSET;
  if (top > maxTop) {
    top = Math.max(VIEWPORT_PADDING, rawY - height - CURSOR_OFFSET);
  }

  return { left, top };
}

export function LoreTooltip({
  title,
  rarity = "common",
  rarityLabel,
  lines = [],
  footer,
  children,
  className = "inline-flex",
  disabled = false,
}: LoreTooltipProps) {
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);

  const applyPosition = useCallback((rawX: number, rawY: number) => {
    const el = tooltipRef.current;
    if (!el || typeof window === "undefined") return;
    const width = el.offsetWidth || TOOLTIP_WIDTH_FALLBACK;
    const height = el.offsetHeight || TOOLTIP_HEIGHT_FALLBACK;
    const { left, top } = clampCoords(rawX, rawY, width, height);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, []);

  const handlePointerEnter = (event: PointerEvent<HTMLSpanElement>) => {
    if (disabled || event.pointerType === "touch") return;
    pointerPosRef.current = { x: event.clientX, y: event.clientY };
    setVisible(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (disabled || event.pointerType === "touch" || !visible) return;
    pointerPosRef.current = { x: event.clientX, y: event.clientY };
    applyPosition(event.clientX, event.clientY);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType === "touch") return;
    setVisible(false);
  };

  const handleFocus = (event: FocusEvent<HTMLSpanElement>) => {
    if (disabled) return;
    if (!event.currentTarget.matches(":focus-within")) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerPosRef.current = { x: rect.left, y: rect.bottom };
    setVisible(true);
  };

  const handleBlur = (event: FocusEvent<HTMLSpanElement>) => {
    if (
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }
    setVisible(false);
  };

  useLayoutEffect(() => {
    if (!visible) return;
    applyPosition(pointerPosRef.current.x, pointerPosRef.current.y);
  }, [visible, applyPosition, title, lines.length, footer]);

  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setVisible(false);
      }
    };
    const handleScroll = () => {
      setVisible(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [visible]);

  return (
    <span
      ref={triggerRef}
      aria-describedby={visible ? tooltipId : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={className}
    >
      {children}

      {visible &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            role="tooltip"
            style={{ left: "-9999px", top: "-9999px" }}
            className="lore-surface pointer-events-none fixed z-[70] w-max max-w-[296px] rounded-md px-3 py-2.5 font-mono text-xs backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-minecraft text-sm font-semibold tracking-wide ${RARITY_TITLE_CLASS[rarity]}`}
              >
                {title}
              </span>
              {rarityLabel && (
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${RARITY_BADGE_CLASS[rarity]}`}
                >
                  {rarityLabel}
                </span>
              )}
            </div>

            {lines.length > 0 && (
              <div className="mt-1.5 space-y-0.5 text-[11px] leading-relaxed text-slate-300/90">
                {lines.map((line, index) => (
                  <p key={`${index}-${line}`}>{line}</p>
                ))}
              </div>
            )}

            {footer && (
              <div className="mt-2 border-t border-purple-500/20 pt-1.5 text-[10px] text-slate-400">
                {footer}
              </div>
            )}
          </div>,
          document.body,
        )}
    </span>
  );
}
