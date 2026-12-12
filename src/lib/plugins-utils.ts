import type { SupportedPlatform } from "@/config/site";
import type { PluginItem, PluginVersion } from "@/types/plugin";

export type PlatformFilter = "all" | SupportedPlatform;
export type SortOption = "downloads" | "updated" | "stars";

/**
 * Strict Modrinth loader matching:
 * - When platform !== "all", requires `platform` in `version.loaders`.
 * - When mcVersion !== "all", matches exact version or major group (e.g. "26.x" matches "26.1").
 */
export function versionMatchesMcFilter(
  gameVersions: string[],
  mcFilter: string,
): boolean {
  if (mcFilter === "all") return true;
  if (mcFilter.endsWith(".x")) {
    const prefix = mcFilter.slice(0, -1); // e.g. "26." or "1.21."
    return gameVersions.some(
      (gv) => gv === mcFilter.slice(0, -2) || gv.startsWith(prefix),
    );
  }
  return gameVersions.includes(mcFilter);
}

export function resolveMatchingVersion(
  plugin: PluginItem,
  platform: PlatformFilter,
  mcVersion: string,
): PluginVersion | null {
  if (plugin.versions.length === 0) {
    return plugin.latestVersion;
  }

  if (platform === "all" && mcVersion === "all") {
    return plugin.latestVersion ?? plugin.versions[0] ?? null;
  }

  const matched = plugin.versions.find((version) => {
    const matchesPlatform =
      platform === "all" || version.loaders.includes(platform);
    const matchesMc = versionMatchesMcFilter(version.gameVersions, mcVersion);
    return matchesPlatform && matchesMc;
  });

  return matched ?? null;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return value.toLocaleString("en-US");
}

export function formatRelativeDate(
  isoDate: string,
  referenceNowMs?: number,
): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return "Recently";

  if (typeof referenceNowMs !== "number") {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(timestamp));
  }

  const diffSeconds = Math.max(
    0,
    Math.floor((referenceNowMs - timestamp) / 1000),
  );
  if (diffSeconds < 3600) return `${Math.max(1, Math.floor(diffSeconds / 60))}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  const days = Math.floor(diffSeconds / 86400);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function parseMcVersionParts(version: string): number[] {
  return version
    .replace(/[^0-9.]/g, "")
    .split(".")
    .filter(Boolean)
    .map((part) => Number.parseInt(part, 10) || 0);
}

export function compareMcVersionsDesc(a: string, b: string): number {
  const partsA = parseMcVersionParts(a);
  const partsB = parseMcVersionParts(b);
  const len = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < len; i++) {
    const numA = partsA[i] ?? 0;
    const numB = partsB[i] ?? 0;
    if (numA !== numB) {
      return numB - numA;
    }
  }
  return b.localeCompare(a);
}

export function computeMcVersionRange(versions: string[]): string {
  const unique = Array.from(new Set(versions)).filter(Boolean);
  if (unique.length === 0) return "1.21+";
  const sorted = [...unique].sort(compareMcVersionsDesc);
  if (sorted.length === 1) return sorted[0];
  return `${sorted[sorted.length - 1]} – ${sorted[0]}`;
}

export interface McVersionGroup {
  family: string;
  versions: string[];
}

export function extractMcMajorFamily(version: string): string {
  const parts = version.split(".");
  if (parts.length >= 2 && parts[0] === "1") {
    return `1.${parts[1]}.x`;
  }
  if (parts.length >= 1 && /^\d+$/.test(parts[0])) {
    return `${parts[0]}.x`;
  }
  return "Other";
}

export function buildMcVersionGroups(plugins: PluginItem[]): {
  families: string[];
  groups: McVersionGroup[];
  allExact: string[];
} {
  const versionSet = new Set<string>();
  for (const plugin of plugins) {
    for (const gv of plugin.gameVersions) {
      if (gv) versionSet.add(gv);
    }
    for (const ver of plugin.versions) {
      for (const gv of ver.gameVersions) {
        if (gv) versionSet.add(gv);
      }
    }
  }

  const allExact = Array.from(versionSet).sort(compareMcVersionsDesc);
  const groupMap = new Map<string, string[]>();

  for (const ver of allExact) {
    const family = extractMcMajorFamily(ver);
    const list = groupMap.get(family) ?? [];
    list.push(ver);
    groupMap.set(family, list);
  }

  const groups: McVersionGroup[] = Array.from(groupMap.entries()).map(
    ([family, versions]) => ({
      family,
      versions,
    }),
  );

  return {
    families: groups.map((g) => g.family),
    groups,
    allExact,
  };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "JAR";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
