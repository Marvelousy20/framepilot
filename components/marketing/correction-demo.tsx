"use client";

import { useState } from "react";
import { sampleCuts } from "@/config/sample";
import { Storyboard } from "@/components/media/storyboards";
import { FrameCorners } from "@/components/effects/atmosphere";
import { StatusLabel } from "@/components/ui/primitives";
import { assetStateLabel, assetTone } from "@/lib/workflow";
import { formatTimecode } from "@/lib/timecode";
import { cn } from "@/lib/cn";

export function CorrectionDemo() {
  const [version, setVersion] = useState<"v1" | "v2">("v1");
  const cut = sampleCuts.find((item) => item.id === version)!;
  const row = cut.rows.find((item) => item.id === "R02")!;

  return (
    <div className="bg-viewer text-viewer-foreground">
      <div className="flex flex-wrap gap-2 border-b border-viewer-border px-4 py-3">
        {(
          [
            ["v1", "Wide, as first cut"],
            ["v2", "Entrance, after approval"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={version === id}
            onClick={() => setVersion(id)}
            className={cn("min-h-11 border border-viewer-border px-3 text-[14px]", version === id && "border-viewer-accent text-viewer-accent")}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-12">
        <div className="relative aspect-video lg:col-span-7">
          <Storyboard key={row.frame} frame={row.frame} />
          <FrameCorners />
          <p className="absolute bottom-4 left-4 font-mono text-[13px]">{formatTimecode(7000)}</p>
        </div>
        <div className="space-y-4 px-5 py-6 lg:col-span-5" aria-live="polite">
          <p className="font-mono text-[12px] text-viewer-accent">{cut.label}</p>
          <p className="text-[20px] leading-7">{row.narration}</p>
          <StatusLabel tone={assetTone(row.evidence.state)}>{assetStateLabel[row.evidence.state]}</StatusLabel>
          <p className="text-[15px] leading-6 text-viewer-muted">{row.evidence.detail}</p>
          <p className="text-[15px] leading-6">
            {cut.note.state === "open" ? "Note open on v1." : "Note resolved on v2."} {cut.note.resolution ?? cut.note.body}
          </p>
        </div>
      </div>
    </div>
  );
}
