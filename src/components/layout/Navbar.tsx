"use client";

import Link from "next/link";
import { Box, Command, ExternalLink, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useStudioExperience } from "@/components/studio/StudioExperienceProvider";
import { GitHubIcon } from "@/components/ui/Icons";
import { LoreTooltip } from "@/components/ui/LoreTooltip";

export function Navbar() {
  const { setCommandOpen } = useStudioExperience();

  return (
    <header className="sticky top-0 z-40 border-b border-[#181C26]/80 bg-[#06080D]/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-slate-100 transition-colors hover:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-transform group-hover:scale-105">
            <Box className="h-4 w-4" />
          </span>
          <span className="font-minecraft text-lg font-semibold tracking-wide">
            {siteConfig.studioName}
          </span>
          <span className="hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 sm:inline-block">
            OSS
          </span>
        </Link>

        <LoreTooltip
          title="Minecraft Command Bar"
          rarity="epic"
          rarityLabel="Shortcut: /"
          lines={[
            "Type /open <slug>, /filter folia, or /discord",
            "Supports keyboard navigation & Tab autocomplete.",
          ]}
          footer="Press / anywhere or Ctrl/Cmd + K"
        >
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="group flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#11131B] px-3 py-1.5 text-xs text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition hover:border-purple-500/45 hover:bg-[#161925] hover:text-white"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded border border-purple-500/35 bg-purple-500/15 font-mono text-[11px] font-bold text-purple-300">
              /
            </span>
            <span className="hidden sm:inline font-mono text-slate-400 group-hover:text-slate-200">
              Run command or jump to plugin...
            </span>
            <span className="inline sm:hidden font-mono text-slate-300">
              Command
            </span>
            <kbd className="hidden items-center gap-0.5 rounded border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 md:inline-flex">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </LoreTooltip>

        <nav
          aria-label="Studio external links"
          className="flex items-center gap-2"
        >
          <a
            href={siteConfig.modrinthProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/15"
          >
            <span>Modrinth</span>
            <ExternalLink className="h-3 w-3 opacity-75" />
          </a>
          <a
            href={siteConfig.githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08]"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
          <a
            href={siteConfig.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-medium text-purple-200 transition hover:border-purple-400/50 hover:bg-purple-500/20"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Discord</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
