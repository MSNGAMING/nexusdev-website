import { siteConfig } from "@/config/site";

export function StudioFooter() {
  return (
    <footer className="border-t border-[#181C26]/80 bg-[#06080D]/75 backdrop-blur-md py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:px-6">
        <p>
          <span className="font-minecraft text-sm font-semibold tracking-wide text-slate-100">
            {siteConfig.studioName}
          </span>{" "}
          — Open-source Minecraft tooling. Press{" "}
          <kbd className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            /
          </kbd>{" "}
          for quick commands.
        </p>
        <div className="flex items-center gap-4 font-mono">
          <a
            href={siteConfig.modrinthProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-emerald-300"
          >
            Modrinth
          </a>
          <a
            href={siteConfig.githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-white"
          >
            GitHub
          </a>
          <a
            href={siteConfig.discordInviteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-purple-300"
          >
            Discord
          </a>
        </div>
      </div>
    </footer>
  );
}
