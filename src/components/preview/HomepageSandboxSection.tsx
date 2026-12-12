"use client";

import { InGamePreviewSandbox } from "@/components/preview/InGamePreviewSandbox";
import { useStudioExperience } from "@/components/studio/StudioExperienceProvider";

export function HomepageSandboxSection() {
  const { plugins, previewSlug, setPreviewSlug } = useStudioExperience();

  if (plugins.length === 0) return null;

  return (
    <section
      id="preview-sandbox"
      aria-labelledby="sandbox-heading"
      className="mt-16 scroll-mt-20"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-purple-400">
            Interactive In-Game Sandbox
          </p>
          <h2
            id="sandbox-heading"
            className="mt-1 text-2xl font-semibold tracking-tight text-slate-100"
          >
            Test Plugin GUIs, Dialogs &amp; Commands Live
          </h2>
        </div>
        <p className="font-mono text-xs text-slate-400">
          Hover slots for Minecraft lore · Click to mutate live YAML state
        </p>
      </div>

      <InGamePreviewSandbox
        plugins={plugins}
        activeSlug={previewSlug}
        onSelectSlug={setPreviewSlug}
      />
    </section>
  );
}
