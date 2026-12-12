import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Box,
  Download,
  ExternalLink,
  History,
  Layers,
  Star,
} from "lucide-react";
import { CommandPalette } from "@/components/command/CommandPalette";
import { Navbar } from "@/components/layout/Navbar";
import { StudioFooter } from "@/components/layout/StudioFooter";
import { PluginMarkdown } from "@/components/plugins/PluginMarkdown";
import { InGamePreviewSandbox } from "@/components/preview/InGamePreviewSandbox";
import { StudioExperienceProvider } from "@/components/studio/StudioExperienceProvider";
import { GitHubIcon } from "@/components/ui/Icons";
import { PLATFORM_META, siteConfig } from "@/config/site";
import { getPluginBySlug, getStudioPlugins } from "@/lib/api/plugins";
import {
  formatCompactNumber,
  formatFileSize,
  formatRelativeDate,
} from "@/lib/plugins-utils";

export async function generateStaticParams() {
  const { plugins } = await getStudioPlugins();
  return plugins.map((plugin) => ({ slug: plugin.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const plugin = await getPluginBySlug(slug);
  if (!plugin) {
    return { title: "Plugin Not Found" };
  }

  return {
    title: plugin.title,
    description: plugin.description,
  };
}

async function PluginDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { plugins, telemetry } = await getStudioPlugins();
  const plugin = plugins.find(
    (item) => item.slug.toLowerCase() === slug.toLowerCase(),
  );

  if (!plugin) {
    notFound();
  }

  const latestJar = plugin.latestVersion?.primaryJar ?? null;

  return (
    <StudioExperienceProvider plugins={plugins}>
      <Navbar />
      <CommandPalette />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {siteConfig.studioName} Registry</span>
        </Link>

        {/* Plugin Header */}
        <header className="tactile-panel mt-5 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div className="tactile-slot flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl">
                {plugin.iconUrl ? (
                  <Image
                    src={plugin.iconUrl}
                    alt={`${plugin.title} icon`}
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Box className="h-7 w-7 text-emerald-400" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {plugin.title}
                  </h1>
                  {plugin.latestVersion && (
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs text-emerald-300">
                      v{plugin.latestVersion.versionNumber}
                    </span>
                  )}
                </div>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {plugin.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {plugin.supportedPlatforms.map((platform) => {
                    const meta = PLATFORM_META[platform];
                    return (
                      <span
                        key={platform}
                        className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    );
                  })}
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                    <Download className="h-3 w-3" />
                    {formatCompactNumber(plugin.downloads)} downloads
                  </span>
                  {plugin.github && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                      <Star className="h-3 w-3" />
                      {formatCompactNumber(plugin.github.stars)} stars
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {latestJar && (
                <a
                  href={latestJar.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/50 bg-emerald-500 px-4 py-2 font-mono text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  <Download className="h-4 w-4" />
                  <span>Download .jar</span>
                </a>
              )}
              <a
                href={plugin.modrinthUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#181B26] px-3.5 py-2 font-mono text-xs font-medium text-slate-200 transition hover:border-emerald-400/45 hover:text-emerald-200"
              >
                <span>Modrinth</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {plugin.sourceUrl && (
                <a
                  href={plugin.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#181B26] px-3.5 py-2 font-mono text-xs font-medium text-slate-200 transition hover:border-white/30 hover:text-white"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Interactive Preview Sandbox */}
        <section aria-label="Interactive In-Game Preview" className="mt-8">
          <InGamePreviewSandbox
            plugins={[plugin]}
            activeSlug={plugin.slug}
            lockedPlugin
            showDetailLink={false}
          />
        </section>

        {/* Documentation + Compatibility Table & Changelogs */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <article className="tactile-panel rounded-2xl p-5 sm:p-7 lg:col-span-7">
            <h2 className="border-b border-white/[0.08] pb-3 font-mono text-xs uppercase tracking-widest text-emerald-400">
              Documentation · Modrinth Overview
            </h2>
            <div className="mt-5">
              <PluginMarkdown content={plugin.body || plugin.description} />
            </div>
          </article>

          <aside className="space-y-6 lg:col-span-5">
            {/* Version Compatibility Matrix Table */}
            <section className="tactile-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
                <Layers className="h-4 w-4 text-sky-400" />
                <h2 className="font-mono text-xs uppercase tracking-widest text-sky-300">
                  Version Compatibility Matrix
                </h2>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[11px] text-slate-400">
                      <th className="pb-2 pr-3">Version</th>
                      <th className="pb-2 pr-3">Platforms</th>
                      <th className="pb-2 pr-3">MC</th>
                      <th className="pb-2 text-right">Artifact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {plugin.versions.slice(0, 8).map((ver) => (
                      <tr key={ver.id} className="text-slate-300">
                        <td className="py-2.5 pr-3 font-semibold text-white">
                          v{ver.versionNumber}
                        </td>
                        <td className="py-2.5 pr-3 text-[11px] text-slate-400">
                          {ver.loaders.join(", ") || "paper"}
                        </td>
                        <td className="py-2.5 pr-3 text-[11px] text-slate-400">
                          {ver.gameVersions.slice(0, 3).join(", ")}
                        </td>
                        <td className="py-2.5 text-right">
                          {ver.primaryJar ? (
                            <a
                              href={ver.primaryJar.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`${ver.primaryJar.filename} (${formatFileSize(ver.primaryJar.size)})`}
                              className="inline-flex items-center gap-1 rounded border border-emerald-500/35 bg-emerald-500/15 px-2 py-1 text-[11px] text-emerald-200 transition hover:bg-emerald-500/25"
                            >
                              <Download className="h-3 w-3" />
                              <span>.jar</span>
                            </a>
                          ) : (
                            <span className="text-[11px] text-slate-500">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Changelogs */}
            <section className="tactile-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
                <History className="h-4 w-4 text-purple-400" />
                <h2 className="font-mono text-xs uppercase tracking-widest text-purple-300">
                  Recent Release Changelogs
                </h2>
              </div>

              <div className="mt-4 space-y-4">
                {plugin.versions.slice(0, 4).map((ver) => (
                  <div
                    key={ver.id}
                    className="rounded-xl border border-white/[0.07] bg-[#0B0C12] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="font-semibold text-white">
                        {ver.name || `v${ver.versionNumber}`}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeDate(
                          ver.datePublished,
                          telemetry.fetchedAtMs,
                        )}
                      </span>
                    </div>
                    <div className="mt-2">
                      <PluginMarkdown
                        compact
                        content={
                          ver.changelog.trim() ||
                          `Published v${ver.versionNumber} for ${ver.loaders.join(", ")}.`
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>

      <StudioFooter />
    </StudioExperienceProvider>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 animate-pulse">
      <div className="h-5 w-48 rounded bg-[#11131B]" />
      <div className="mt-5 h-36 rounded-2xl border border-white/[0.06] bg-[#11131B]" />
      <div className="mt-8 h-96 rounded-2xl border border-white/[0.06] bg-[#11131B]" />
    </div>
  );
}

export default function PluginDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<DetailSkeleton />}>
        <PluginDetailContent params={props.params} />
      </Suspense>
    </div>
  );
}
