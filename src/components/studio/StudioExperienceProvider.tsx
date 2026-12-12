"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MotionConfig } from "framer-motion";
import type { PlatformFilter, SortOption } from "@/lib/plugins-utils";
import type { PluginItem } from "@/types/plugin";

type ToastAccent = "emerald" | "purple" | "sky" | "amber";

interface ToastMessage {
  id: number;
  message: string;
  accent: ToastAccent;
}

interface StudioExperienceContextValue {
  plugins: PluginItem[];
  platform: PlatformFilter;
  mcVersion: string;
  sortBy: SortOption;
  searchQuery: string;
  commandOpen: boolean;
  highlightedSlug: string | null;
  previewSlug: string;
  setPlatform: (platform: PlatformFilter) => void;
  setMcVersion: (version: string) => void;
  setSortBy: (sort: SortOption) => void;
  setSearchQuery: (query: string) => void;
  setPreviewSlug: (slug: string) => void;
  resetFilters: () => void;
  setCommandOpen: (open: boolean) => void;
  focusPlugin: (slug: string) => void;
  applyCommandFilter: (platform: PlatformFilter) => void;
  applyCommandSort: (sort: SortOption) => void;
  launchPreview: (plugin: PluginItem) => void;
  showToast: (message: string, accent?: ToastAccent) => void;
}

const StudioExperienceContext =
  createContext<StudioExperienceContextValue | null>(null);

function parsePlatformParam(value: string | null): PlatformFilter {
  if (value === "paper" || value === "purpur" || value === "folia") {
    return value;
  }
  return "all";
}

function parseSortParam(value: string | null): SortOption {
  if (value === "updated" || value === "stars" || value === "downloads") {
    return value;
  }
  return "downloads";
}

interface StudioExperienceProviderProps {
  plugins: PluginItem[];
  children: ReactNode;
}

export function StudioExperienceProvider({
  plugins,
  children,
}: StudioExperienceProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [platform, setPlatformState] = useState<PlatformFilter>(() =>
    parsePlatformParam(searchParams.get("platform")),
  );
  const [mcVersion, setMcVersionState] = useState<string>(
    () => searchParams.get("mc") || "all",
  );
  const [sortBy, setSortByState] = useState<SortOption>(() =>
    parseSortParam(searchParams.get("sort")),
  );
  const [searchQuery, setSearchQueryState] = useState<string>(
    () => searchParams.get("q") || "",
  );
  const [previewSlug, setPreviewSlug] = useState<string>(
    () => plugins[0]?.slug ?? "",
  );
  const [commandOpen, setCommandOpen] = useState(false);
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const highlightTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const syncUrlParams = useCallback(
    (next: {
      platform: PlatformFilter;
      mcVersion: string;
      sortBy: SortOption;
      searchQuery: string;
    }) => {
      if (typeof window === "undefined" || pathname !== "/") return;
      const url = new URL(window.location.href);

      if (next.platform !== "all") url.searchParams.set("platform", next.platform);
      else url.searchParams.delete("platform");

      if (next.mcVersion !== "all") url.searchParams.set("mc", next.mcVersion);
      else url.searchParams.delete("mc");

      if (next.sortBy !== "downloads") url.searchParams.set("sort", next.sortBy);
      else url.searchParams.delete("sort");

      if (next.searchQuery.trim()) url.searchParams.set("q", next.searchQuery.trim());
      else url.searchParams.delete("q");

      window.history.replaceState(null, "", url.toString());
    },
    [pathname],
  );

  const showToast = useCallback(
    (message: string, accent: ToastAccent = "emerald") => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, accent });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    [],
  );

  const setPlatform = useCallback(
    (nextPlatform: PlatformFilter) => {
      setPlatformState(nextPlatform);
      syncUrlParams({
        platform: nextPlatform,
        mcVersion,
        sortBy,
        searchQuery,
      });
    },
    [mcVersion, searchQuery, sortBy, syncUrlParams],
  );

  const setMcVersion = useCallback(
    (nextMc: string) => {
      setMcVersionState(nextMc);
      syncUrlParams({
        platform,
        mcVersion: nextMc,
        sortBy,
        searchQuery,
      });
    },
    [platform, searchQuery, sortBy, syncUrlParams],
  );

  const setSortBy = useCallback(
    (nextSort: SortOption) => {
      setSortByState(nextSort);
      syncUrlParams({
        platform,
        mcVersion,
        sortBy: nextSort,
        searchQuery,
      });
    },
    [mcVersion, platform, searchQuery, syncUrlParams],
  );

  const setSearchQuery = useCallback(
    (nextQuery: string) => {
      setSearchQueryState(nextQuery);
      syncUrlParams({
        platform,
        mcVersion,
        sortBy,
        searchQuery: nextQuery,
      });
    },
    [mcVersion, platform, sortBy, syncUrlParams],
  );

  const resetFilters = useCallback(() => {
    setPlatformState("all");
    setMcVersionState("all");
    setSortByState("downloads");
    setSearchQueryState("");
    syncUrlParams({
      platform: "all",
      mcVersion: "all",
      sortBy: "downloads",
      searchQuery: "",
    });
  }, [syncUrlParams]);

  const scrollToMatrix = useCallback(() => {
    const el = document.getElementById("plugins-matrix");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const focusPlugin = useCallback(
    (slug: string) => {
      const targetPlugin = plugins.find(
        (p) => p.slug.toLowerCase() === slug.toLowerCase(),
      );
      if (!targetPlugin) return;
      router.push(`/plugins/${targetPlugin.slug}`);
    },
    [plugins, router],
  );

  const applyCommandFilter = useCallback(
    (nextPlatform: PlatformFilter) => {
      if (pathname !== "/") {
        router.push(
          nextPlatform === "all"
            ? "/#plugins-matrix"
            : `/?platform=${nextPlatform}#plugins-matrix`,
        );
        return;
      }
      setPlatform(nextPlatform);
      scrollToMatrix();
      const label =
        nextPlatform === "all"
          ? "All platforms"
          : nextPlatform.charAt(0).toUpperCase() + nextPlatform.slice(1);
      showToast(`Filter applied: ${label}`, "emerald");
    },
    [pathname, router, scrollToMatrix, setPlatform, showToast],
  );

  const applyCommandSort = useCallback(
    (nextSort: SortOption) => {
      if (pathname !== "/") {
        router.push(`/?sort=${nextSort}#plugins-matrix`);
        return;
      }
      setSortBy(nextSort);
      scrollToMatrix();
      showToast(`Sorted by ${nextSort}`, "sky");
    },
    [pathname, router, scrollToMatrix, setSortBy, showToast],
  );

  const launchPreview = useCallback(
    (plugin: PluginItem) => {
      setPreviewSlug(plugin.slug);
      setHighlightedSlug(plugin.slug);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedSlug(null);
      }, 2000);

      const sandboxEl = document.getElementById("preview-sandbox");
      if (sandboxEl) {
        sandboxEl.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        router.push(`/plugins/${plugin.slug}`);
      }

      showToast(`Loaded ${plugin.title} in In-Game Preview`, "purple");
    },
    [router, showToast],
  );

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (
        event.key === "/" &&
        !isTyping &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setCommandOpen(true);
      } else if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const value = useMemo<StudioExperienceContextValue>(
    () => ({
      plugins,
      platform,
      mcVersion,
      sortBy,
      searchQuery,
      commandOpen,
      highlightedSlug,
      previewSlug,
      setPlatform,
      setMcVersion,
      setSortBy,
      setSearchQuery,
      setPreviewSlug,
      resetFilters,
      setCommandOpen,
      focusPlugin,
      applyCommandFilter,
      applyCommandSort,
      launchPreview,
      showToast,
    }),
    [
      plugins,
      platform,
      mcVersion,
      sortBy,
      searchQuery,
      commandOpen,
      highlightedSlug,
      previewSlug,
      setPlatform,
      setMcVersion,
      setSortBy,
      setSearchQuery,
      resetFilters,
      focusPlugin,
      applyCommandFilter,
      applyCommandSort,
      launchPreview,
      showToast,
    ],
  );

  const toastRingClass =
    toast?.accent === "purple"
      ? "border-purple-500/45 text-purple-200"
      : toast?.accent === "sky"
        ? "border-sky-400/45 text-sky-200"
        : toast?.accent === "amber"
          ? "border-amber-500/45 text-amber-200"
          : "border-emerald-500/45 text-emerald-200";

  return (
    <MotionConfig reducedMotion="user">
      <StudioExperienceContext.Provider value={value}>
        {children}

        {toast && (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`lore-surface fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-lg border px-3.5 py-2.5 font-mono text-xs shadow-xl ${toastRingClass}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            <span>{toast.message}</span>
          </div>
        )}
      </StudioExperienceContext.Provider>
    </MotionConfig>
  );
}

export function useStudioExperience(): StudioExperienceContextValue {
  const ctx = useContext(StudioExperienceContext);
  if (!ctx) {
    throw new Error(
      "useStudioExperience must be used inside StudioExperienceProvider",
    );
  }
  return ctx;
}
