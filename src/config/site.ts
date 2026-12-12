export const siteConfig = {
  studioName: "NexusDev",
  tagline: "Zero-bloat, open-source engineering for Paper, Purpur, and Folia servers.",
  modrinthUsername: "sriramamanojith",
  githubUsername: "MSNGAMING",
  discordInviteUrl: "https://discord.gg/nexusdev",
  modrinthUserAgent: "NexusDev-Portfolio/1.0.0 (github.com/MSNGAMING)",
  get modrinthProfileUrl() {
    return `https://modrinth.com/user/${this.modrinthUsername}`;
  },
  get githubProfileUrl() {
    return `https://github.com/${this.githubUsername}`;
  },
  revalidateSeconds: 3600,
} as const;

export type SupportedPlatform = "paper" | "purpur" | "folia";

export const PLATFORM_META: Record<
  SupportedPlatform,
  {
    label: string;
    accentHex: string;
    badgeClass: string;
    description: string;
  }
> = {
  paper: {
    label: "Paper",
    accentHex: "#10B981",
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    description: "High-performance PaperMC server builds",
  },
  purpur: {
    label: "Purpur",
    accentHex: "#A855F7",
    badgeClass:
      "border-purple-500/30 bg-purple-500/10 text-purple-300",
    description: "PurpurMC optimized fork compatibility",
  },
  folia: {
    label: "Folia",
    accentHex: "#38BDF8",
    badgeClass:
      "border-sky-400/30 bg-sky-400/10 text-sky-300",
    description: "Region-threaded Folia multi-core runtime",
  },
};
