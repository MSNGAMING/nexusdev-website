import type { PluginPreviewConfig } from "@/types/plugin";

function createOrbitalStrikePreview(title: string): PluginPreviewConfig {
  return {
    presetKey: "orbital-artillery",
    defaultMode: "chest",
    chestGui: {
      title: `${title} — Artillery Matrix`,
      rows: 3,
      slots: [
        {
          slot: 10,
          id: "orbital-system",
          materialLabel: "Beacon Core",
          iconKey: "beacon",
          rarity: "legendary",
          title: "Orbital Cannon System",
          lore: [
            "Master switch for weaponized fishing-rod",
            "orbital strikes across the server.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "systemEnabled",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle /orbital toggle",
          statFooter: "Zero tick-loop overhead",
        },
        {
          slot: 12,
          id: "stab-tier",
          materialLabel: "Laser Rod",
          iconKey: "redstone",
          rarity: "epic",
          title: "STAB · Surgical Laser Column",
          lore: [
            "Stand & cast to lock a focused red laser",
            "followed by 25 vertical primed TNT blocks.",
          ],
          interactive: {
            kind: "cycle",
            stateKey: "stabCooldown",
            initialValue: "15s Cooldown",
            options: ["10s Cooldown", "15s Cooldown", "30s Cooldown"],
          },
          leftClickHint: "Cycle STAB Cooldown",
          statFooter: "Permission: orbital.strike.stab",
        },
        {
          slot: 14,
          id: "nuke-tier",
          materialLabel: "Nether Star",
          iconKey: "star",
          rarity: "legendary",
          title: "NUKE · Carpet Bombing Matrix",
          lore: [
            "Sneak + cast to trigger atmospheric lightning",
            "and 3 concentric rings of 37 timed TNT.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "nukeEnabled",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle NUKE Tier",
          statFooter: "Permission: orbital.strike.nuke",
        },
        {
          slot: 16,
          id: "terrain-damage",
          materialLabel: "Blast Shield",
          iconKey: "shield",
          rarity: "rare",
          title: "Terrain Grief Protection",
          lore: [
            "When false, strikes damage entities and players",
            "without breaking world blocks.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "terrainDamage",
            initialValue: "false",
            options: ["false", "true"],
          },
          leftClickHint: "Toggle terrain-damage",
          statFooter: "AsyncScheduler math offload",
        },
      ],
    },
    paperDialog: {
      title: `${title} — Strike Safety & HUD`,
      subtitle: "Paper Native Dialog · AsyncScheduler",
      bodyLines: [
        "Tune artillery cooldowns, terrain blast safety, and live",
        "action-bar recharge telemetry without restarting your server.",
      ],
      fields: [
        {
          key: "systemEnabled",
          label: "Enable Orbital Cannon System",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "terrainDamage",
          label: "Allow Block & Terrain Damage",
          type: "toggle",
          defaultValue: false,
        },
        {
          key: "actionbarHud",
          label: "Action-Bar Cooldown HUD",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "nukeRingCount",
          label: "NUKE Concentric Ring Profile",
          type: "select",
          defaultValue: "3 Rings (37 TNT)",
          options: ["2 Rings (19 TNT)", "3 Rings (37 TNT)", "Safe Test (1 TNT)"],
        },
      ],
      confirmLabel: "Apply & Hot-Reload",
      cancelLabel: "Discard",
    },
    chatCommands: [
      {
        command: "/orbital toggle",
        description: "Globally toggle the orbital cannon system in real time",
        outputLines: [
          [
            { text: "🛰 [OrbitalStrike] ", color: "#F59E0B", bold: true },
            { text: "Artillery grid is now ", color: "#E2E8F0" },
            {
              text: "ARMED",
              color: "#10B981",
              bold: true,
              hoverLore: [
                "STAB: 25 vertical primed TNT",
                "NUKE: 37 TNT across 3 concentric rings",
                "Scheduler: Paper AsyncScheduler",
              ],
            },
            { text: ".", color: "#E2E8F0" },
          ],
          [
            { text: "  ↳ Tip: Run ", color: "#94A3B8" },
            {
              text: "/orbital reload",
              color: "#38BDF8",
              suggestCommand: "/orbital reload",
            },
            { text: " after editing config.yml.", color: "#94A3B8" },
          ],
        ],
      },
      {
        command: "/orbital reload",
        description: "Hot-reload sounds, cooldowns, and terrain rules",
        outputLines: [
          [
            { text: "🛰 [OrbitalStrike] ", color: "#F59E0B", bold: true },
            { text: "Reloaded ", color: "#E2E8F0" },
            { text: "config.yml", color: "#38BDF8" },
            { text: " (terrain-damage: false, actionbar-hud: true).", color: "#94A3B8" },
          ],
        ],
      },
    ],
    configYaml: `system-enabled: true
terrain-damage: false
actionbar-hud: true
strikes:
  stab:
    cooldown-seconds: 15
    tnt-stream-count: 25
  nuke:
    enabled: true
    rings: 3
    tnt-total: 37`,
    permissionsYaml: `orbital.use:
  description: Use weaponized orbital fishing rods
  default: true
orbital.strike.stab:
  description: Fire STAB surgical laser column
  default: true
orbital.strike.nuke:
  description: Fire NUKE carpet bombing matrix
  default: op
orbital.admin:
  description: Access /orbital reload and /orbital toggle
  default: op`,
    yamlBindings: {
      systemEnabled: "system-enabled",
      terrainDamage: "terrain-damage",
      actionbarHud: "actionbar-hud",
      nukeEnabled: "strikes.nuke.enabled",
      stabCooldown: "strikes.stab.cooldown-seconds",
    },
  };
}

function createLobbyCorePreview(title: string): PluginPreviewConfig {
  return {
    presetKey: "lobby-core",
    defaultMode: "chest",
    chestGui: {
      title: `${title} — /lobbyadmin Matrix`,
      rows: 3,
      slots: [
        {
          slot: 10,
          id: "scoreboard-delta",
          materialLabel: "Delta Board",
          iconKey: "redstone",
          rarity: "rare",
          title: "Scoreboard Delta Cache",
          lore: [
            "Tracks line diffs and skips redundant packets,",
            "cutting scoreboard bandwidth by up to 90%.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "scoreboardDelta",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle Delta Cache",
          statFooter: "Uses Paper NumberFormat.blank()",
        },
        {
          slot: 12,
          id: "visibility-dye",
          materialLabel: "Player Toggle",
          iconKey: "ender_pearl",
          rarity: "uncommon",
          title: "Hotbar Visibility Dye (Slot 4)",
          lore: [
            "Lets players toggle lobby player visibility",
            "while respecting lobby.admin.bypasshide.",
          ],
          interactive: {
            kind: "cycle",
            stateKey: "visibilityDefault",
            initialValue: "All Visible",
            options: ["All Visible", "Staff Only", "Hidden"],
          },
          leftClickHint: "Cycle Default State",
          statFooter: "Folia player.getScheduler() safe",
        },
        {
          slot: 14,
          id: "transient-holos",
          materialLabel: "Display Hologram",
          iconKey: "amethyst",
          rarity: "epic",
          title: "TextDisplay Holograms & NPCs",
          lore: [
            "Spawns non-persistent TextDisplay & Interaction",
            "entities on ChunkLoadEvent with zero ghosting.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "transientEntities",
            initialValue: "Non-Persistent",
            options: ["Non-Persistent", "Paused"],
          },
          leftClickHint: "Toggle Display Spawner",
          statFooter: "Zero NMS · Zero packet hacks",
        },
        {
          slot: 16,
          id: "world-protection",
          materialLabel: "Void & PvP Guard",
          iconKey: "shield",
          rarity: "legendary",
          title: "O(1) World Protection",
          lore: [
            "Fast-path void fall rescue, PvP combat lock,",
            "and block break/place protection.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "voidRescue",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle Void Rescue",
          statFooter: "Zero-allocation PlayerMoveEvent",
        },
      ],
    },
    paperDialog: {
      title: `${title} — Virtual Lobby & Protection`,
      subtitle: "Folia RegionScheduler · GlobalRegionScheduler",
      bodyLines: [
        "Configure multi-lobby balancing, pre-rendered server MOTD",
        "anti-ping-flood caching, and single-pass anti-swear rules.",
      ],
      fields: [
        {
          key: "multiLobbyMode",
          label: "Multi-Lobby Balancing Strategy",
          type: "select",
          defaultValue: "Least Populated",
          options: ["Least Populated", "Round Robin", "VIP Overflow"],
        },
        {
          key: "voidRescue",
          label: "Auto-Rescue Players Below Void Y",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "antiSwearRegex",
          label: "Single-Pass O(N) Anti-Swear Filter",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "motdMaxPlayers",
          label: "Displayed Server Max Players",
          type: "number",
          defaultValue: 250,
        },
      ],
      confirmLabel: "Sync Lobby Policy",
      cancelLabel: "Close",
    },
    chatCommands: [
      {
        command: "/lobbyadmin reload",
        description: "Hot-reload lobby worlds, holograms, and NPC configs",
        outputLines: [
          [
            { text: "[LobbyCore] ", color: "#10B981", bold: true },
            { text: "Reloaded ", color: "#E2E8F0" },
            {
              text: "3 lobby worlds",
              color: "#38BDF8",
              hoverLore: [
                "lobby-01: 42 players (RegionScheduler)",
                "lobby-02: 38 players (RegionScheduler)",
                "vip-hub: 6 players (lobby.vip)",
              ],
            },
            { text: " & pre-rendered MOTD cache.", color: "#E2E8F0" },
          ],
        ],
      },
      {
        command: "/hologram list",
        description: "List active TextDisplay holograms in current lobby",
        outputLines: [
          [
            { text: "✦ TextDisplay Holograms: ", color: "#A855F7", bold: true },
            { text: "welcome_spawn", color: "#FFFFFF" },
            { text: ", ", color: "#64748B" },
            { text: "survival_portal", color: "#FFFFFF" },
            { text: " · Click ", color: "#94A3B8" },
            {
              text: "[/holo reload]",
              color: "#38BDF8",
              suggestCommand: "/holo reload",
            },
          ],
        ],
      },
    ],
    configYaml: `lobby:
  balancing-strategy: least-populated
  scoreboard-delta-cache: true
  transient-entities: true
  void-rescue: true
  anti-swear-single-pass: true
  pre-rendered-motd-max: 250`,
    permissionsYaml: `lobby.admin.*:
  description: Full administrative access to LobbyCore
  default: op
lobby.admin.gui:
  description: Open /lobbyadmin 54-slot GUI & Anvil editor
  default: op
lobby.admin.hologram:
  description: Manage TextDisplay holograms
  default: op
lobby.admin.bypasshide:
  description: Remain visible when players hide others
  default: op`,
    yamlBindings: {
      scoreboardDelta: "lobby.scoreboard-delta-cache",
      transientEntities: "lobby.transient-entities",
      voidRescue: "lobby.void-rescue",
      antiSwearRegex: "lobby.anti-swear-single-pass",
      motdMaxPlayers: "lobby.pre-rendered-motd-max",
    },
  };
}

function createPremiumShopPreview(title: string): PluginPreviewConfig {
  return {
    presetKey: "premium-shop",
    defaultMode: "chest",
    chestGui: {
      title: `${title} — Economy & Auction House`,
      rows: 3,
      slots: [
        {
          slot: 10,
          id: "economy-driver",
          materialLabel: "Emerald Ledger",
          iconKey: "emerald",
          rarity: "uncommon",
          title: "Dual Economy Engine",
          lore: [
            "Switch between Vault hook and native",
            "custom Item Currency (CustomModelData).",
          ],
          interactive: {
            kind: "cycle",
            stateKey: "economyEngine",
            initialValue: "Vault + Item",
            options: ["Vault + Item", "Vault Only", "Native Item Currency"],
          },
          leftClickHint: "Cycle Economy Engine",
          statFooter: "ItemStack#serializeAsBytes()",
        },
        {
          slot: 12,
          id: "dynamic-pricing",
          materialLabel: "Market Velocity",
          iconKey: "compass",
          rarity: "rare",
          title: "Dynamic Price Engine",
          lore: [
            "Adjusts buy/sell quotes automatically based on",
            "transaction velocity and market demand.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "dynamicPricing",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle Dynamic Pricing",
          statFooter: "Run /shopadmin resetprices to revert",
        },
        {
          slot: 14,
          id: "auction-debounce",
          materialLabel: "Gavel Lock",
          iconKey: "anvil",
          rarity: "epic",
          title: "Synchronized Auction House",
          lore: [
            "Eliminates bidding race conditions & dupe bugs",
            "with atomic confirm-menu click debounce.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "auctionDebounce",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle Click Debounce",
          statFooter: "Offline claim queue active",
        },
        {
          slot: 16,
          id: "database-pool",
          materialLabel: "Storage Vault",
          iconKey: "chest",
          rarity: "legendary",
          title: "HikariCP Database Backend",
          lore: [
            "Zero-config embedded SQLite or pooled",
            "remote MySQL with automatic schema migrations.",
          ],
          interactive: {
            kind: "cycle",
            stateKey: "dbBackend",
            initialValue: "SQLite",
            options: ["SQLite", "MySQL (HikariCP)"],
          },
          leftClickHint: "Switch Database Driver",
          statFooter: "Supports 1.21.x – 26.3",
        },
      ],
    },
    paperDialog: {
      title: `${title} — Market & Auction Policy`,
      subtitle: "Paper Native Components · Adventure MiniMessage",
      bodyLines: [
        "Adjust shop pricing velocity, auction listing fees, and",
        "database persistence settings for live markets.",
      ],
      fields: [
        {
          key: "dynamicPricing",
          label: "Enable Dynamic Supply/Demand Pricing",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "auctionDebounce",
          label: "Confirm-Menu Click Debounce Protection",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "auctionTaxPercent",
          label: "Auction House Sale Fee (%)",
          type: "number",
          defaultValue: 5,
        },
        {
          key: "economyEngine",
          label: "Primary Economy Mode",
          type: "select",
          defaultValue: "Vault + Item",
          options: ["Vault + Item", "Vault Only", "Native Item Currency"],
        },
      ],
      confirmLabel: "Save Market Settings",
      cancelLabel: "Cancel",
    },
    chatCommands: [
      {
        command: "/shopadmin info",
        description: "Inspect live shop categories, dynamic prices, and auction pool",
        outputLines: [
          [
            { text: "◈ [PremiumShop] ", color: "#10B981", bold: true },
            { text: "Economy: ", color: "#94A3B8" },
            { text: "Vault + Item Currency", color: "#F59E0B" },
            { text: " · ", color: "#64748B" },
            {
              text: "48 active auctions",
              color: "#38BDF8",
              hoverLore: [
                "Database: SQLite (0.4ms avg query)",
                "Click debounce: Armed (250ms)",
                "Expired claims awaiting pickup: 3",
              ],
            },
          ],
          [
            { text: "  Quick action: ", color: "#94A3B8" },
            {
              text: "[/auction claim]",
              color: "#10B981",
              suggestCommand: "/auction claim",
            },
            { text: " or ", color: "#94A3B8" },
            {
              text: "[/shopadmin editor ores page1]",
              color: "#A855F7",
              suggestCommand: "/shopadmin editor ores page1",
            },
          ],
        ],
      },
      {
        command: "/shopadmin reload",
        description: "Reload shop categories, item serialization, and messages",
        outputLines: [
          [
            { text: "✔ ", color: "#10B981", bold: true },
            {
              text: "Reloaded shops, dynamic price curves, and MiniMessage locale.",
              color: "#E2E8F0",
            },
          ],
        ],
      },
    ],
    configYaml: `economy:
  engine: Vault + Item
  dynamic-pricing: true
auction-house:
  click-debounce: true
  sale-fee-percent: 5
storage:
  driver: SQLite`,
    permissionsYaml: `premiumshop.shop:
  description: Open /shop GUI
  default: true
premiumshop.auction.list:
  description: List held items on the auction house
  default: true
premiumshop.admin.editor:
  description: Open in-game /shopadmin GUI editor
  default: op`,
    yamlBindings: {
      economyEngine: "economy.engine",
      dynamicPricing: "economy.dynamic-pricing",
      auctionDebounce: "auction-house.click-debounce",
      auctionTaxPercent: "auction-house.sale-fee-percent",
      dbBackend: "storage.driver",
    },
  };
}

function createPerWorldPluginsPreview(title: string): PluginPreviewConfig {
  return {
    presetKey: "per-world-plugins",
    defaultMode: "chest",
    chestGui: {
      title: `${title} — /pwp World Controller`,
      rows: 3,
      slots: [
        {
          slot: 10,
          id: "overworld-rules",
          materialLabel: "Overworld · world",
          iconKey: "compass",
          rarity: "uncommon",
          title: "world (Survival Hub)",
          lore: [
            "Controls whether utility & economy plugins",
            "execute commands inside the primary Overworld.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "worldEnabled",
            initialValue: "Allowed",
            options: ["Allowed", "Blocked"],
          },
          leftClickHint: "Toggle Overworld Access",
          statFooter: "Zero TPS lag · O(1) lookup",
        },
        {
          slot: 12,
          id: "nether-rules",
          materialLabel: "world_nether",
          iconKey: "redstone",
          rarity: "rare",
          title: "world_nether Command Gate",
          lore: [
            "Selectively blocks survival teleport/home",
            "commands while inside Nether dimension.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "netherEnabled",
            initialValue: "Blocked",
            options: ["Blocked", "Allowed"],
          },
          leftClickHint: "Toggle Nether Gate",
          statFooter: "Applies dynamically without restart",
        },
        {
          slot: 14,
          id: "creative-isolation",
          materialLabel: "creative_plots",
          iconKey: "anvil",
          rarity: "epic",
          title: "creative_plots Isolation",
          lore: [
            "Isolates survival inventory & economy plugins",
            "from creative building worlds cleanly.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "creativeIsolated",
            initialValue: "Isolated",
            options: ["Isolated", "Shared"],
          },
          leftClickHint: "Toggle Creative Isolation",
          statFooter: "Folia & Paper optimized",
        },
        {
          slot: 16,
          id: "arena-events",
          materialLabel: "minigame_arena",
          iconKey: "sword",
          rarity: "legendary",
          title: "minigame_arena Event Filter",
          lore: [
            "Suppresses conflicting plugin listeners during",
            "competitive matches without unloading JARs.",
          ],
          interactive: {
            kind: "cycle",
            stateKey: "arenaPolicy",
            initialValue: "Strict Whitelist",
            options: ["Strict Whitelist", "Command Block Only", "Unrestricted"],
          },
          leftClickHint: "Cycle Arena Policy",
          statFooter: "YAML-backed config",
        },
      ],
    },
    paperDialog: {
      title: `${title} — Dimension Rule Editor`,
      subtitle: "Live Per-World Command & Event Filtering",
      bodyLines: [
        "Define per-world plugin isolation rules and reload cleanly",
        "via /pwp reload with zero server downtime.",
      ],
      fields: [
        {
          key: "targetWorld",
          label: "Target Dimension",
          type: "select",
          defaultValue: "creative_plots",
          options: ["world", "world_nether", "world_the_end", "creative_plots"],
        },
        {
          key: "creativeIsolated",
          label: "Block Survival Commands in Creative",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "blockEvents",
          label: "Filter Plugin Listeners per World",
          type: "toggle",
          defaultValue: true,
        },
      ],
      confirmLabel: "Apply World Rule",
      cancelLabel: "Cancel",
    },
    chatCommands: [
      {
        command: "/pwp",
        description: "Open the PerWorldPluginsGUI management inventory",
        outputLines: [
          [
            { text: "[PerWorldPluginsGUI] ", color: "#38BDF8", bold: true },
            { text: "Opened control GUI for ", color: "#E2E8F0" },
            {
              text: "4 configured worlds",
              color: "#10B981",
              hoverLore: [
                "world: Allowed",
                "world_nether: Command Gate Active",
                "creative_plots: Isolated",
                "minigame_arena: Strict Whitelist",
              ],
            },
            { text: ".", color: "#E2E8F0" },
          ],
        ],
      },
      {
        command: "/pwp reload",
        description: "Reload per-world YAML rules on the fly",
        outputLines: [
          [
            { text: "✔ ", color: "#10B981", bold: true },
            { text: "Reloaded ", color: "#E2E8F0" },
            { text: "worlds.yml", color: "#F59E0B" },
            { text: " in 1.4ms — zero TPS impact.", color: "#94A3B8" },
          ],
        ],
      },
    ],
    configYaml: `worlds:
  world:
    allow-all: true
  world_nether:
    gate-commands: true
  creative_plots:
    isolate-survival: true
    filter-events: true
  minigame_arena:
    policy: Strict Whitelist`,
    permissionsYaml: `perworldplugins.admin:
  description: Full access to /perworldplugins (/pwp) GUI and reload
  default: op`,
    yamlBindings: {
      worldEnabled: "worlds.world.allow-all",
      netherEnabled: "worlds.world_nether.gate-commands",
      creativeIsolated: "worlds.creative_plots.isolate-survival",
      blockEvents: "worlds.creative_plots.filter-events",
      arenaPolicy: "worlds.minigame_arena.policy",
    },
  };
}

export function createGenericPluginPreview(
  slug: string,
  title: string,
  loaders: string[],
): PluginPreviewConfig {
  const platformSummary =
    loaders.length > 0
      ? loaders.map((l) => l.toUpperCase()).join(" / ")
      : "PAPER / FOLIA";

  return {
    presetKey: `generic-${slug}`,
    defaultMode: "chest",
    chestGui: {
      title: `${title} — Control Panel`,
      rows: 3,
      slots: [
        {
          slot: 11,
          id: "module-enabled",
          materialLabel: "Emerald Core",
          iconKey: "emerald",
          rarity: "rare",
          title: `${title} Runtime`,
          lore: [
            "Toggle core plugin listeners and scheduled",
            `tasks on ${platformSummary}.`,
          ],
          interactive: {
            kind: "toggle",
            stateKey: "runtimeActive",
            initialValue: "Active",
            options: ["Active", "Paused"],
          },
          leftClickHint: "Toggle Runtime",
          statFooter: "Hot-reload safe",
        },
        {
          slot: 13,
          id: "log-verbosity",
          materialLabel: "Telemetry Tome",
          iconKey: "book",
          rarity: "uncommon",
          title: "Diagnostics Level",
          lore: [
            "Adjust console telemetry and timings",
            "diagnostics for server profiling.",
          ],
          interactive: {
            kind: "cycle",
            stateKey: "verbosity",
            initialValue: "Standard",
            options: ["Minimal", "Standard", "Verbose"],
          },
          leftClickHint: "Cycle Verbosity",
          statFooter: "Zero reflection overhead",
        },
        {
          slot: 15,
          id: "update-channel",
          materialLabel: "Beacon Link",
          iconKey: "beacon",
          rarity: "epic",
          title: "Modrinth Update Check",
          lore: [
            "Notifies operators on login when a newer",
            "compatible .jar is published on Modrinth.",
          ],
          interactive: {
            kind: "toggle",
            stateKey: "updateCheck",
            initialValue: "Enabled",
            options: ["Enabled", "Disabled"],
          },
          leftClickHint: "Toggle Notifier",
          statFooter: "Async HTTP check",
        },
      ],
    },
    paperDialog: {
      title: `${title} — Quick Configure`,
      subtitle: "Runtime Configuration Dialog",
      bodyLines: [
        `Adjust live behavior for ${title} without editing YAML files manually.`,
      ],
      fields: [
        {
          key: "runtimeActive",
          label: "Enable Plugin Module",
          type: "toggle",
          defaultValue: true,
        },
        {
          key: "asyncThreads",
          label: "Async Worker Threads",
          type: "number",
          defaultValue: 2,
        },
        {
          key: "locale",
          label: "Message Locale",
          type: "select",
          defaultValue: "en_US",
          options: ["en_US", "en_GB", "de_DE"],
        },
      ],
      confirmLabel: "Save Config",
      cancelLabel: "Close",
    },
    chatCommands: [
      {
        command: `/${slug} status`,
        description: `Display runtime telemetry for ${title}`,
        outputLines: [
          [
            { text: `[${title}] `, color: "#10B981", bold: true },
            { text: "Running smoothly on ", color: "#E2E8F0" },
            { text: platformSummary, color: "#38BDF8" },
            { text: ".", color: "#E2E8F0" },
          ],
        ],
      },
      {
        command: `/${slug} reload`,
        description: `Reload ${title} YAML configuration`,
        outputLines: [
          [
            { text: `[${title}] `, color: "#10B981", bold: true },
            { text: "Configuration reloaded successfully.", color: "#E2E8F0" },
          ],
        ],
      },
    ],
    configYaml: `plugin:
  slug: ${slug}
  runtime-active: true
  async-worker-threads: 2
  check-modrinth-updates: true
  locale: en_US`,
    permissionsYaml: `nexus.${slug}.use:
  description: Core command access for ${title}
  default: true
nexus.${slug}.admin:
  description: Reload and configure ${title}
  default: op`,
    yamlBindings: {
      runtimeActive: "plugin.runtime-active",
      asyncThreads: "plugin.async-worker-threads",
      updateCheck: "plugin.check-modrinth-updates",
      locale: "plugin.locale",
    },
  };
}

type PreviewBuilder = (title: string) => PluginPreviewConfig;

/**
 * Explicit registry keyed by live Modrinth slugs (plus fallback showcase slugs).
 */
export const PLUGIN_PREVIEW_REGISTRY: Record<string, PreviewBuilder> = {
  "orbitalstrikecannons-plugin": createOrbitalStrikePreview,
  "lobbycore-sriramamanojith": createLobbyCorePreview,
  "premium-shop": createPremiumShopPreview,
  perworldpluginsgui: createPerWorldPluginsPreview,
  // Offline fallback demo slugs
  "nexus-vaults": createLobbyCorePreview,
  "citadel-arenas": createOrbitalStrikePreview,
  "aether-progression": createPremiumShopPreview,
};

const SHOWCASE_BUILDERS: PreviewBuilder[] = [
  createOrbitalStrikePreview,
  createLobbyCorePreview,
  createPremiumShopPreview,
  createPerWorldPluginsPreview,
];

export function resolvePluginPreview(
  slug: string,
  title: string,
  loaders: string[],
  showcaseIndex?: number,
): PluginPreviewConfig {
  const registered = PLUGIN_PREVIEW_REGISTRY[slug.toLowerCase()];
  if (registered) {
    return registered(title);
  }

  if (
    typeof showcaseIndex === "number" &&
    showcaseIndex >= 0 &&
    showcaseIndex < SHOWCASE_BUILDERS.length
  ) {
    return SHOWCASE_BUILDERS[showcaseIndex](title);
  }

  return createGenericPluginPreview(slug, title, loaders);
}
