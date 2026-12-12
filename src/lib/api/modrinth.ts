import { siteConfig } from "@/config/site";
import type {
  ModrinthFile,
  ModrinthProjectRaw,
  ModrinthVersionRaw,
  PluginJarFile,
  PluginVersion,
} from "@/types/plugin";

const MODRINTH_API_BASE = "https://api.modrinth.com/v2";

function getModrinthHeaders(): HeadersInit {
  return {
    "User-Agent": siteConfig.modrinthUserAgent,
    Accept: "application/json",
  };
}

function selectPrimaryJar(files: ModrinthFile[]): PluginJarFile | null {
  if (!files || files.length === 0) return null;

  const primaryJar = files.find(
    (file) => file.primary && file.filename.toLowerCase().endsWith(".jar"),
  );
  if (primaryJar) {
    return {
      filename: primaryJar.filename,
      url: primaryJar.url,
      size: primaryJar.size,
    };
  }

  const anyJar = files.find((file) =>
    file.filename.toLowerCase().endsWith(".jar"),
  );
  if (anyJar) {
    return {
      filename: anyJar.filename,
      url: anyJar.url,
      size: anyJar.size,
    };
  }

  const primaryAny = files.find((file) => file.primary) ?? files[0];
  return {
    filename: primaryAny.filename,
    url: primaryAny.url,
    size: primaryAny.size,
  };
}

export function normalizeModrinthVersion(raw: ModrinthVersionRaw): PluginVersion {
  return {
    id: raw.id,
    name: raw.name,
    versionNumber: raw.version_number,
    versionType: raw.version_type,
    changelog: raw.changelog ?? "",
    datePublished: raw.date_published,
    downloads: raw.downloads,
    gameVersions: raw.game_versions ?? [],
    loaders: (raw.loaders ?? []).map((l) => l.toLowerCase()),
    primaryJar: selectPrimaryJar(raw.files ?? []),
  };
}

export async function fetchModrinthUserProjects(
  username: string = siteConfig.modrinthUsername,
): Promise<ModrinthProjectRaw[] | null> {
  try {
    const response = await fetch(
      `${MODRINTH_API_BASE}/user/${encodeURIComponent(username)}/projects`,
      {
        headers: getModrinthHeaders(),
        next: { revalidate: siteConfig.revalidateSeconds },
      },
    );

    if (!response.ok) {
      console.warn(
        `[Modrinth] Failed to fetch projects for "${username}": HTTP ${response.status}`,
      );
      return null;
    }

    const data = (await response.json()) as unknown;
    if (!Array.isArray(data)) {
      return null;
    }

    return data as ModrinthProjectRaw[];
  } catch (error) {
    console.warn("[Modrinth] Network or parse error fetching projects:", error);
    return null;
  }
}

export async function fetchModrinthProjectVersions(
  projectIdOrSlug: string,
): Promise<PluginVersion[]> {
  try {
    const response = await fetch(
      `${MODRINTH_API_BASE}/project/${encodeURIComponent(projectIdOrSlug)}/version`,
      {
        headers: getModrinthHeaders(),
        next: { revalidate: siteConfig.revalidateSeconds },
      },
    );

    if (!response.ok) {
      console.warn(
        `[Modrinth] Failed to fetch versions for "${projectIdOrSlug}": HTTP ${response.status}`,
      );
      return [];
    }

    const data = (await response.json()) as unknown;
    if (!Array.isArray(data)) {
      return [];
    }

    return (data as ModrinthVersionRaw[])
      .map(normalizeModrinthVersion)
      .sort(
        (a, b) =>
          new Date(b.datePublished).getTime() -
          new Date(a.datePublished).getTime(),
      );
  } catch (error) {
    console.warn(
      `[Modrinth] Network or parse error fetching versions for "${projectIdOrSlug}":`,
      error,
    );
    return [];
  }
}
