"use client";

import { useState } from "react";
import { sampleCuts, sampleEpisode, type SampleCut } from "@/config/sample";
import { assetStateLabel, assetTone } from "@/lib/workflow";
import { formatTimecode } from "@/lib/timecode";
import { Storyboard } from "@/components/media/storyboards";
import { FrameCorners } from "@/components/effects/atmosphere";
import { StatusLabel } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

export function SampleDesk({ variant = "full" }: { variant?: "hero" | "full" }) {
  const [cutId, setCutId] = useState<SampleCut["id"]>("v1");
  const [rowId, setRowId] = useState("R02");
  const cut = sampleCuts.find((item) => item.id === cutId) ?? sampleCuts[0]!;
  const row = cut.rows.find((item) => item.id === rowId) ?? cut.rows[0]!;

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = cut.rows.findIndex((item) => item.id === row.id);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      setRowId(cut.rows[(index + 1) % cut.rows.length]!.id);
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      setRowId(cut.rows[(index - 1 + cut.rows.length) % cut.rows.length]!.id);
    }
  };

  return (
    <div className={cn("bg-viewer text-viewer-foreground", variant === "full" && "border border-viewer-border")}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-viewer-border px-4 py-3">
        <p className="font-mono text-[12px] text-viewer-muted">{sampleEpisode.label}</p>
        <div role="tablist" aria-label="Illustrative cuts">
          {sampleCuts.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === cut.id}
              className={cn(
                "min-h-11 px-3 font-mono text-[12px]",
                item.id === cut.id ? "text-viewer-foreground" : "text-viewer-muted",
              )}
              onClick={() => setCutId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className={cn("grid", variant === "full" ? "lg:grid-cols-12" : "lg:grid-cols-5")}>
        <div className={cn("relative", variant === "full" ? "lg:col-span-7" : "lg:col-span-5")}>
          <div className="frame-reveal relative aspect-video bg-black">
            <Storyboard key={`${cut.id}-${row.frame}`} frame={row.frame} />
            <FrameCorners />
            <p className="absolute bottom-4 left-4 font-mono text-[13px] text-viewer-foreground">
              {formatTimecode(row.inMs)}–{formatTimecode(row.outMs)}
            </p>
          </div>
          <TimingStrip rows={cut.rows} activeId={row.id} />
        </div>
        {variant === "full" ? (
          <div className="border-t border-viewer-border lg:col-span-5 lg:border-t-0 lg:border-l">
            <div role="radiogroup" aria-label="Guide rows" onKeyDown={onKeyDown}>
              {cut.rows.map((item) => {
                const selected = item.id === row.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setRowId(item.id)}
                    className={cn(
                      "block w-full border-b border-viewer-border px-4 py-4 text-left",
                      selected && "bg-white/5",
                    )}
                  >
                    <span className="flex items-center justify-between gap-3 font-mono text-[12px] text-viewer-muted">
                      <span>
                        {item.id} {formatTimecode(item.inMs)}
                      </span>
                      <span>{item.decision}</span>
                    </span>
                    <span className="mt-2 block text-[15px] leading-6">{item.narration}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3 px-4 py-4 lg:hidden">
            {cut.rows.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === row.id}
                onClick={() => setRowId(item.id)}
                className="min-h-11 border border-viewer-border px-3 py-2 text-left font-mono text-[12px]"
              >
                {formatTimecode(item.inMs)} {item.id}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid gap-6 border-t border-viewer-border px-4 py-5 md:grid-cols-2" aria-live="polite">
        <div>
          <p className="font-mono text-[12px] text-viewer-accent">{formatTimecode(row.inMs)}</p>
          <p className="mt-2 text-[18px] leading-7">{row.narration}</p>
          <p className="mt-3 text-[14px] leading-6 text-viewer-muted">{row.instruction}</p>
          {row.proposal ? (
            <p className="mt-3 text-[14px] leading-6 text-viewer-muted">
              Proposed replacement: the entrance storyboard. The selected frame on {cut.label} is the {row.frame === "wide" ? "wide" : "entrance"}.
            </p>
          ) : null}
        </div>
        <div className="space-y-3 text-[14px] leading-6">
          <StatusLabel tone={assetTone(row.evidence.state)}>{assetStateLabel[row.evidence.state]}</StatusLabel>
          <p>{row.evidence.detail}</p>
          <p className="text-viewer-muted">
            {row.evidence.provider}. {row.evidence.reference}. {row.evidence.terms}
          </p>
          <div className="border-t border-viewer-border pt-3">
            <p className="font-mono text-[12px] text-viewer-muted">Note {formatTimecode(cut.note.atMs)} · {cut.note.state === "open" ? "Open on this version" : "Resolved"}</p>
            <p className="mt-2">{cut.note.body}</p>
            <p className="mt-2 text-viewer-muted">Assigned to {cut.note.assignee}.</p>
            {cut.note.resolution ? <p className="mt-2">{cut.note.resolution}</p> : null}
            {cut.approval ? <p className="mt-2 text-viewer-accent">{cut.approval}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimingStrip({ rows, activeId }: { rows: SampleCut["rows"]; activeId: string }) {
  const total = rows[rows.length - 1]?.outMs ?? 1;
  return (
    <div className="px-4 py-3">
      <p className="mb-2 font-mono text-[11px] text-viewer-muted">Beat timing from the guide. Not a voiceover waveform.</p>
      <div className="flex h-8 gap-1">
        {rows.map((row) => (
          <div
            key={row.id}
            className={cn("h-full", row.id === activeId ? "bg-viewer-accent" : "bg-white/15")}
            style={{ width: `${((row.outMs - row.inMs) / total) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
}
