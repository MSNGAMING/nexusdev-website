import { siteConfig } from "@/config/site";
import type { GitHubRepoRaw, GitHubRepoStats } from "@/types/plugin";

const GITHUB_API_BASE = "https://api.github.com";

function getGitHubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": siteConfig.modrinthUserAgent,
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export async function fetchGitHubUserRepos(
  username: string = siteConfig.githubUsername,
): Promise<GitHubRepoRaw[] | null> {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      {
        headers: getGitHubHeaders(),
        next: { revalidate: siteConfig.revalidateSeconds },
      },
    );

    if (!response.ok) {
      console.warn(
        `[GitHub] Failed to fetch repos for "${username}": HTTP ${response.status}`,
      );
      return null;
    }

    const data = (await response.json()) as unknown;
    if (!Array.isArray(data)) {
      return null;
    }

    return data as GitHubRepoRaw[];
  } catch (error) {
    console.warn("[GitHub] Network or parse error fetching repos:", error);
    return null;
  }
}

function normalizeIdentifier(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function extractGitHubRepoSlugFromUrl(url: string | null): {
  owner: string;
  repo: string;
} | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.toLowerCase().includes("github.com")) {
      return null;
    }
    const parts = parsed.pathname
      .split("/")
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length < 2) return null;

    return {
      owner: parts[0].toLowerCase(),
      repo: parts[1].replace(/\.git$/i, "").toLowerCase(),
    };
  } catch {
    return null;
  }
}

export function matchGitHubRepoToProject(
  repos: GitHubRepoRaw[],
  project: { slug: string; title: string; sourceUrl: string | null },
): GitHubRepoStats | null {
  if (repos.length === 0) return null;

  let matched: GitHubRepoRaw | undefined;

  const parsedSource = extractGitHubRepoSlugFromUrl(project.sourceUrl);
  if (parsedSource) {
    matched = repos.find(
      (repo) =>
        repo.full_name.toLowerCase() ===
          `${parsedSource.owner}/${parsedSource.repo}` ||
        repo.name.toLowerCase() === parsedSource.repo,
    );
  }

  if (!matched) {
    const normalizedSlug = normalizeIdentifier(project.slug);
    const normalizedTitle = normalizeIdentifier(project.title);
    matched = repos.find((repo) => {
      const normalizedRepoName = normalizeIdentifier(repo.name);
      return (
        normalizedRepoName === normalizedSlug ||
        normalizedRepoName === normalizedTitle
      );
    });
  }

  if (!matched) return null;

  return {
    repoName: matched.name,
    fullName: matched.full_name,
    htmlUrl: matched.html_url,
    stars: matched.stargazers_count,
    forks: matched.forks_count,
    openIssues: matched.open_issues_count,
    license: matched.license?.spdx_id ?? matched.license?.name ?? null,
    pushedAt: matched.pushed_at,
  };
}
