import { cacheLife } from "next/cache";
import { siteConfig, type SupportedPlatform } from "@/config/site";
import { resolvePluginPreview } from "@/data/plugin-previews";
import { fetchGitHubUserRepos, matchGitHubRepoToProject } from "@/lib/api/github";
import {
  fetchModrinthProjectVersions,
  fetchModrinthUserProjects,
} from "@/lib/api/modrinth";
import { getFallbackPlugins } from "@/lib/api/fallback-plugins";
import { computeMcVersionRange } from "@/lib/plugins-utils";
import type {
  PluginItem,
  StudioPluginsPayload,
  StudioTelemetry,
} from "@/types/plugin";

const SUPPORTED_PLATFORMS: SupportedPlatform[] = ["paper", "purpur", "folia"];

function extractSupportedPlatforms(
  projectLoaders: string[],
  versionLoaders: string[],
): SupportedPlatform[] {
  const combined = new Set(
    [...projectLoaders, ...versionLoaders].map((l) => l.toLowerCase()),
  );
  return SUPPORTED_PLATFORMS.filter((platform) => combined.has(platform));
}

function buildTelemetry(
  plugins: PluginItem[],
  liveModrinthOk: boolean,
  liveGithubOk: boolean,
  usingFallbackData: boolean,
): StudioTelemetry {
  const totalDownloads = plugins.reduce((sum, p) => sum + p.downloads, 0);
  const totalStars = plugins.reduce(
    (sum, p) => sum + (p.github?.stars ?? 0),
    0,
  );
  const allGameVersions = plugins.flatMap((p) => p.gameVersions);

  return {
    totalDownloads,
    totalStars,
    pluginCount: plugins.length,
    supportedMcRange: computeMcVersionRange(allGameVersions),
    liveModrinthOk,
    liveGithubOk,
    usingFallbackData,
    fetchedAtMs: Date.now(),
  };
}

export async function getStudioPlugins(): Promise<StudioPluginsPayload> {
  "use cache";
  cacheLife({ revalidate: siteConfig.revalidateSeconds });

  const [modrinthProjects, githubRepos] = await Promise.all([
    fetchModrinthUserProjects(siteConfig.modrinthUsername),
    fetchGitHubUserRepos(siteConfig.githubUsername),
  ]);

  const liveModrinthOk = modrinthProjects !== null;
  const liveGithubOk = githubRepos !== null;

  if (!modrinthProjects || modrinthProjects.length === 0) {
    const fallback = getFallbackPlugins();
    return {
      plugins: fallback,
      telemetry: buildTelemetry(fallback, false, liveGithubOk, true),
    };
  }

  const versionsByProject = await Promise.all(
    modrinthProjects.map((project) => fetchModrinthProjectVersions(project.id)),
  );

  const mergedPlugins: PluginItem[] = modrinthProjects.map((project, index) => {
    const versions = versionsByProject[index] ?? [];
    const latestVersion = versions[0] ?? null;

    const allVersionLoaders = versions.flatMap((v) => v.loaders);
    const normalizedLoaders = Array.from(
      new Set([...(project.loaders ?? []), ...allVersionLoaders].map((l) => l.toLowerCase())),
    );

    const allVersionGames = versions.flatMap((v) => v.gameVersions);
    const gameVersions = Array.from(
      new Set([...(project.game_versions ?? []), ...allVersionGames]),
    );

    const github = githubRepos
      ? matchGitHubRepoToProject(githubRepos, {
          slug: project.slug,
          title: project.title,
          sourceUrl: project.source_url,
        })
      : null;

    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      description: project.description,
      body: project.body,
      iconUrl: project.icon_url,
      downloads: project.downloads,
      followers: project.followers,
      categories: project.categories ?? [],
      gameVersions,
      loaders: normalizedLoaders,
      supportedPlatforms: extractSupportedPlatforms(
        project.loaders ?? [],
        allVersionLoaders,
      ),
      updatedAt: project.updated,
      sourceUrl: project.source_url ?? github?.htmlUrl ?? null,
      modrinthUrl: `https://modrinth.com/plugin/${project.slug}`,
      versions,
      latestVersion,
      github,
      preview: resolvePluginPreview(
        project.slug,
        project.title,
        normalizedLoaders,
        index,
      ),
      dataSource: "live",
    };
  });

  // Sort by downloads descending by default
  mergedPlugins.sort((a, b) => b.downloads - a.downloads);

  return {
    plugins: mergedPlugins,
    telemetry: buildTelemetry(mergedPlugins, liveModrinthOk, liveGithubOk, false),
  };
}

export async function getPluginBySlug(
  slug: string,
): Promise<PluginItem | null> {
  const { plugins } = await getStudioPlugins();
  return (
    plugins.find(
      (plugin) => plugin.slug.toLowerCase() === slug.toLowerCase(),
    ) ?? null
  );
}
