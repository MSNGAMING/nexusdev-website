import type { SupportedPlatform } from "@/config/site";

export type LoreRarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary";

export interface ModrinthFile {
  url: string;
  filename: string;
  primary: boolean;
  size: number;
}

export interface ModrinthVersionRaw {
  id: string;
  project_id: string;
  name: string;
  version_number: string;
  version_type: "release" | "beta" | "alpha" | string;
  changelog: string | null;
  date_published: string;
  downloads: number;
  game_versions: string[];
  loaders: string[];
  files: ModrinthFile[];
}

export interface ModrinthProjectRaw {
  id: string;
  slug: string;
  title: string;
  description: string;
  body: string;
  icon_url: string | null;
  downloads: number;
  followers: number;
  categories: string[];
  game_versions: string[];
  loaders: string[];
  updated: string;
  published: string;
  source_url: string | null;
  issues_url: string | null;
  wiki_url: string | null;
  discord_url: string | null;
  license?: {
    id: string;
    name: string;
    url: string | null;
  } | null;
}

export interface GitHubRepoRaw {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  license: {
    key: string;
    name: string;
    spdx_id: string | null;
  } | null;
}

export interface PluginJarFile {
  filename: string;
  url: string;
  size: number;
}

export interface PluginVersion {
  id: string;
  name: string;
  versionNumber: string;
  versionType: "release" | "beta" | "alpha" | string;
  changelog: string;
  datePublished: string;
  downloads: number;
  gameVersions: string[];
  loaders: string[];
  primaryJar: PluginJarFile | null;
}

export interface GitHubRepoStats {
  repoName: string;
  fullName: string;
  htmlUrl: string;
  stars: number;
  forks: number;
  openIssues: number;
  license: string | null;
  pushedAt: string;
}

/* Interactive In-Game Preview Schema Types */
export interface ChestGuiSlot {
  /** 0-indexed slot position inside a 9x3 (0..26) or 9x6 (0..53) chest */
  slot: number;
  id: string;
  materialLabel: string;
  iconKey:
    | "sword"
    | "shield"
    | "emerald"
    | "amethyst"
    | "compass"
    | "book"
    | "chest"
    | "clock"
    | "redstone"
    | "star"
    | "anvil"
    | "beacon"
    | "feather"
    | "ender_pearl";
  rarity: LoreRarity;
  title: string;
  lore: string[];
  leftClickHint?: string;
  rightClickHint?: string;
  /** Optional interactive toggle or state cycle */
  interactive?: {
    kind: "toggle" | "cycle";
    stateKey: string;
    initialValue: string;
    options?: string[];
  };
  statFooter?: string;
}

export interface ChestGuiScenario {
  title: string;
  rows: 3 | 6;
  slots: ChestGuiSlot[];
}

export interface DialogField {
  key: string;
  label: string;
  type: "toggle" | "text" | "select" | "number";
  description?: string;
  defaultValue: string | boolean | number;
  options?: string[];
}

export interface PaperDialogScenario {
  title: string;
  subtitle: string;
  bodyLines: string[];
  fields: DialogField[];
  confirmLabel: string;
  cancelLabel: string;
}

export interface MiniMessageSegment {
  text: string;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  hoverLore?: string[];
  suggestCommand?: string;
}

export interface ChatCommandScenario {
  command: string;
  description: string;
  outputLines: MiniMessageSegment[][];
}

export interface PluginPreviewConfig {
  presetKey: string;
  defaultMode: "chest" | "dialog" | "chat";
  chestGui: ChestGuiScenario;
  paperDialog: PaperDialogScenario;
  chatCommands: ChatCommandScenario[];
  configYaml: string;
  permissionsYaml: string;
  /** Maps interactive Chest GUI / Dialog state keys to YAML key paths for live preview sync */
  yamlBindings?: Record<string, string>;
}

export interface PluginItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  body: string;
  iconUrl: string | null;
  downloads: number;
  followers: number;
  categories: string[];
  gameVersions: string[];
  loaders: string[];
  supportedPlatforms: SupportedPlatform[];
  updatedAt: string;
  sourceUrl: string | null;
  modrinthUrl: string;
  versions: PluginVersion[];
  latestVersion: PluginVersion | null;
  github: GitHubRepoStats | null;
  preview: PluginPreviewConfig;
  dataSource: "live" | "fallback";
}

export interface StudioTelemetry {
  totalDownloads: number;
  totalStars: number;
  pluginCount: number;
  supportedMcRange: string;
  liveModrinthOk: boolean;
  liveGithubOk: boolean;
  usingFallbackData: boolean;
  fetchedAtMs: number;
}

export interface StudioPluginsPayload {
  plugins: PluginItem[];
  telemetry: StudioTelemetry;
}
