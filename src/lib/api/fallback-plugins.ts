import { resolvePluginPreview } from "@/data/plugin-previews";
import type { PluginItem } from "@/types/plugin";

/**
 * Local offline fallback dataset.
 * ONLY used if the Modrinth API is unreachable or fails during local offline dev.
 * Never blended with live API results.
 */
export function getFallbackPlugins(): PluginItem[] {
  const now = "2026-12-01T00:00:00.000Z";

  return [
    {
      id: "fallback-nexus-vaults",
      slug: "nexus-vaults",
      title: "NexusVaults",
      description:
        "Async player vaults, auto-sorting chests, and region-safe shulker peek built for Folia & Paper.",
      body: `## NexusVaults

Zero-bloat, region-threaded inventory management for modern **Paper**, **Purpur**, and **Folia** servers.

### Highlights
- **Region-Safe Snapshots:** Never touches main-thread I/O during vault reads or saves.
- **Auto-Sort & Shulker Peek:** Built natively without external packet dependencies.
- **SQLite WAL & PostgreSQL:** Instant pooling with clean schema migrations.`,
      iconUrl: null,
      downloads: 18420,
      followers: 215,
      categories: ["utility", "management"],
      gameVersions: ["26.1", "1.21.4", "1.21.1"],
      loaders: ["paper", "purpur", "folia"],
      supportedPlatforms: ["paper", "purpur", "folia"],
      updatedAt: now,
      sourceUrl: "https://github.com/MSNGAMING/NexusVaults",
      modrinthUrl: "https://modrinth.com/plugin/nexus-vaults",
      versions: [
        {
          id: "fb-nv-210",
          name: "NexusVaults 2.1.0",
          versionNumber: "2.1.0",
          versionType: "release",
          changelog: "- Added 26.1 & Folia 1.21.4 region scheduler improvements.",
          datePublished: now,
          downloads: 4120,
          gameVersions: ["26.1", "1.21.4", "1.21.1"],
          loaders: ["paper", "purpur", "folia"],
          primaryJar: {
            filename: "NexusVaults-2.1.0.jar",
            url: "https://modrinth.com/plugin/nexus-vaults",
            size: 184320,
          },
        },
      ],
      latestVersion: {
        id: "fb-nv-210",
        name: "NexusVaults 2.1.0",
        versionNumber: "2.1.0",
        versionType: "release",
        changelog: "- Added 26.1 & Folia 1.21.4 region scheduler improvements.",
        datePublished: now,
        downloads: 4120,
        gameVersions: ["26.1", "1.21.4", "1.21.1"],
        loaders: ["paper", "purpur", "folia"],
        primaryJar: {
          filename: "NexusVaults-2.1.0.jar",
          url: "https://modrinth.com/plugin/nexus-vaults",
          size: 184320,
        },
      },
      github: {
        repoName: "NexusVaults",
        fullName: "MSNGAMING/NexusVaults",
        htmlUrl: "https://github.com/MSNGAMING/NexusVaults",
        stars: 94,
        forks: 14,
        openIssues: 2,
        license: "MIT",
        pushedAt: now,
      },
      preview: resolvePluginPreview("nexus-vaults", "NexusVaults", [
        "paper",
        "purpur",
        "folia",
      ]),
      dataSource: "fallback",
    },
    {
      id: "fallback-citadel-arenas",
      slug: "citadel-arenas",
      title: "CitadelArenas",
      description:
        "High-throughput duel & minigame arena orchestration with async schematic resets and live spectator HUDs.",
      body: `## CitadelArenas

Deterministic arena matchmaking and fast chunk rollback engineered for competitive networks.

### Highlights
- **Async Schematic Rollback:** Zero TPS spikes between back-to-back rounds.
- **Adventure MiniMessage HUDs:** Crisp spectator telemetry and queue status.`,
      iconUrl: null,
      downloads: 11250,
      followers: 142,
      categories: ["minigame", "game-mechanics"],
      gameVersions: ["1.21.4", "1.21.1"],
      loaders: ["paper", "purpur"],
      supportedPlatforms: ["paper", "purpur"],
      updatedAt: now,
      sourceUrl: "https://github.com/MSNGAMING/CitadelArenas",
      modrinthUrl: "https://modrinth.com/plugin/citadel-arenas",
      versions: [
        {
          id: "fb-ca-142",
          name: "CitadelArenas 1.4.2",
          versionNumber: "1.4.2",
          versionType: "release",
          changelog: "- Added 1.21.4 combat rule profile and spectator actionbar.",
          datePublished: now,
          downloads: 2890,
          gameVersions: ["1.21.4", "1.21.1"],
          loaders: ["paper", "purpur"],
          primaryJar: {
            filename: "CitadelArenas-1.4.2.jar",
            url: "https://modrinth.com/plugin/citadel-arenas",
            size: 245760,
          },
        },
      ],
      latestVersion: {
        id: "fb-ca-142",
        name: "CitadelArenas 1.4.2",
        versionNumber: "1.4.2",
        versionType: "release",
        changelog: "- Added 1.21.4 combat rule profile and spectator actionbar.",
        datePublished: now,
        downloads: 2890,
        gameVersions: ["1.21.4", "1.21.1"],
        loaders: ["paper", "purpur"],
        primaryJar: {
          filename: "CitadelArenas-1.4.2.jar",
          url: "https://modrinth.com/plugin/citadel-arenas",
          size: 245760,
        },
      },
      github: {
        repoName: "CitadelArenas",
        fullName: "MSNGAMING/CitadelArenas",
        htmlUrl: "https://github.com/MSNGAMING/CitadelArenas",
        stars: 68,
        forks: 9,
        openIssues: 1,
        license: "MIT",
        pushedAt: now,
      },
      preview: resolvePluginPreview("citadel-arenas", "CitadelArenas", [
        "paper",
        "purpur",
      ]),
      dataSource: "fallback",
    },
    {
      id: "fallback-aether-progression",
      slug: "aether-progression",
      title: "AetherProgression",
      description:
        "Modern Paper Dialog onboarding charters, daily streak multipliers, and MiniMessage milestone tracks.",
      body: `## AetherProgression

Replace legacy wall-of-text chat rules with native Paper Dialogs and lightweight rank progression.

### Highlights
- **Native Paper Dialogs:** Clean input/toggle forms without resource packs.
- **MiniMessage Gradients & Hover Cards:** Rich command feedback out of the box.`,
      iconUrl: null,
      downloads: 8640,
      followers: 109,
      categories: ["social", "utility"],
      gameVersions: ["26.1", "1.21.4"],
      loaders: ["paper", "folia"],
      supportedPlatforms: ["paper", "folia"],
      updatedAt: now,
      sourceUrl: "https://github.com/MSNGAMING/AetherProgression",
      modrinthUrl: "https://modrinth.com/plugin/aether-progression",
      versions: [
        {
          id: "fb-ap-120",
          name: "AetherProgression 1.2.0",
          versionNumber: "1.2.0",
          versionType: "release",
          changelog: "- Added Paper Dialog charter gate and 26.1 support.",
          datePublished: now,
          downloads: 1940,
          gameVersions: ["26.1", "1.21.4"],
          loaders: ["paper", "folia"],
          primaryJar: {
            filename: "AetherProgression-1.2.0.jar",
            url: "https://modrinth.com/plugin/aether-progression",
            size: 132096,
          },
        },
      ],
      latestVersion: {
        id: "fb-ap-120",
        name: "AetherProgression 1.2.0",
        versionNumber: "1.2.0",
        versionType: "release",
        changelog: "- Added Paper Dialog charter gate and 26.1 support.",
        datePublished: now,
        downloads: 1940,
        gameVersions: ["26.1", "1.21.4"],
        loaders: ["paper", "folia"],
        primaryJar: {
          filename: "AetherProgression-1.2.0.jar",
          url: "https://modrinth.com/plugin/aether-progression",
          size: 132096,
        },
      },
      github: {
        repoName: "AetherProgression",
        fullName: "MSNGAMING/AetherProgression",
        htmlUrl: "https://github.com/MSNGAMING/AetherProgression",
        stars: 51,
        forks: 7,
        openIssues: 0,
        license: "Apache-2.0",
        pushedAt: now,
      },
      preview: resolvePluginPreview("aether-progression", "AetherProgression", [
        "paper",
        "folia",
      ]),
      dataSource: "fallback",
    },
  ];
}
