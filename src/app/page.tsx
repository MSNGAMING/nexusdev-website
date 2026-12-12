import { Suspense } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { CommandPalette } from "@/components/command/CommandPalette";
import { TelemetryStrip } from "@/components/home/TelemetryStrip";
import { Navbar } from "@/components/layout/Navbar";
import { StudioFooter } from "@/components/layout/StudioFooter";
import { CompatibilityMatrix } from "@/components/plugins/CompatibilityMatrix";
import { HomepageSandboxSection } from "@/components/preview/HomepageSandboxSection";
import { StudioExperienceProvider } from "@/components/studio/StudioExperienceProvider";
import { siteConfig } from "@/config/site";
import { getStudioPlugins } from "@/lib/api/plugins";

async function StudioShell() {
  const { plugins, telemetry } = await getStudioPlugins();

  return (
    <StudioExperienceProvider plugins={plugins}>
      <Navbar />
      <CommandPalette />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        <section className="tactile-panel max-w-3xl rounded-2xl p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 font-minecraft text-xs tracking-wide text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Paper · Purpur · Folia Open-Source Studio</span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
            High-craft Minecraft plugins engineered for modern server runtimes.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            {siteConfig.studioName} builds zero-bloat, region-safe open-source
            plugins with native Paper Dialogs, Adventure MiniMessage feedback,
            and clean asynchronous storage.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={siteConfig.modrinthProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] transition hover:bg-emerald-400"
            >
              <span>Browse on Modrinth</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={siteConfig.githubProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#11131B] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:bg-[#181B26]"
            >
              <span>Explore GitHub Source</span>
            </a>
            <a
              href={siteConfig.discordInviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-purple-500/35 bg-purple-500/10 px-4 py-2 text-sm font-medium text-purple-200 transition hover:border-purple-400/55 hover:bg-purple-500/20"
            >
              <span>Join Discord</span>
            </a>
          </div>
        </section>

        <TelemetryStrip telemetry={telemetry} />

        <CompatibilityMatrix
          referenceNowMs={telemetry.fetchedAtMs}
          usingFallbackData={telemetry.usingFallbackData}
          modrinthUsername={siteConfig.modrinthUsername}
          githubUsername={siteConfig.githubUsername}
        />

        <HomepageSandboxSection />
      </main>

      <StudioFooter />
    </StudioExperienceProvider>
  );
}

function PageShellSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 animate-pulse">
      <div className="h-6 w-56 rounded-full bg-[#11131B]" />
      <div className="mt-5 h-12 w-3/4 rounded-xl bg-[#11131B]" />
      <div className="mt-4 h-6 w-2/3 rounded-lg bg-[#11131B]" />
      <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-20 rounded-xl border border-white/[0.06] bg-[#11131B]"
          />
        ))}
      </div>
      <div className="mt-12 h-14 rounded-xl border border-white/[0.06] bg-[#11131B]" />
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="h-56 rounded-xl border border-white/[0.06] bg-[#11131B]"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<PageShellSkeleton />}>
        <StudioShell />
      </Suspense>
    </div>
  );
}
