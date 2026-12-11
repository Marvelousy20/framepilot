"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const panels = [
  { id: "script", label: "Script" },
  { id: "guide", label: "Guide" },
  { id: "footage", label: "Footage" },
  { id: "review", label: "Review" },
] as const;

type PanelId = (typeof panels)[number]["id"];

const guideRows = [
  {
    id: "row-1",
    time: "00:00:00–00:06:00",
    narration: "The sentence this row must cover.",
    direction: "The shot that answers that sentence.",
    duration: "6 seconds",
    instruction: "What the editor should do on this beat.",
    asset: "None selected",
    source: "Unknown",
  },
  {
    id: "row-2",
    time: "00:06:00–00:12:00",
    narration: "The next sentence, from the locked script.",
    direction: "A different shot, if the words have moved on.",
    duration: "6 seconds",
    instruction: "Replace the picture if it no longer matches.",
    asset: "None selected",
    source: "Unknown",
  },
] as const;

export function WorkspacePreview({ variant = "hero" }: { variant?: "hero" | "full" }) {
  const [panel, setPanel] = useState<PanelId>("guide");
  const [rowId, setRowId] = useState<(typeof guideRows)[number]["id"]>("row-1");
  const row = guideRows.find((item) => item.id === rowId) ?? guideRows[0];

  return (
    <div className="bg-viewer text-viewer-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-viewer-border px-4 py-3">
        <p className="font-mono text-[12px] text-viewer-muted">Product preview</p>
        <div role="tablist" aria-label="Workspace">
          {panels.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === panel}
              className={cn("min-h-11 px-3 font-mono text-[12px]", item.id === panel ? "text-viewer-foreground" : "text-viewer-muted")}
              onClick={() => setPanel(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className={cn("grid", variant === "full" && "lg:grid-cols-12")}>
        <div className={cn("px-4 py-5", variant === "full" ? "lg:col-span-7" : "")}>
          {panel === "script" ? <ScriptPanel /> : null}
          {panel === "guide" ? <GuidePanel row={row} /> : null}
          {panel === "footage" ? <FootagePanel /> : null}
          {panel === "review" ? <ReviewPanel /> : null}
        </div>
        {variant === "full" && panel === "guide" ? (
          <div className="border-t border-viewer-border lg:col-span-5 lg:border-t-0 lg:border-l" role="radiogroup" aria-label="Guide rows">
            {guideRows.map((item) => {
              const selected = item.id === row.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRowId(item.id)}
                  className={cn("block w-full border-b border-viewer-border px-4 py-4 text-left", selected && "bg-white/5")}
                >
                  <span className="font-mono text-[12px] text-viewer-muted">{item.time}</span>
                  <span className="mt-2 block text-[15px]">{item.narration}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
      <p className="border-t border-viewer-border px-4 py-3 font-mono text-[11px] text-viewer-muted">
        Interface preview. Not a customer project. Rows are filled by you.
      </p>
    </div>
  );
}

function ScriptPanel() {
  return (
    <div>
      <p className="font-mono text-[12px] text-viewer-accent">Script · not locked</p>
      <p className="mt-4 max-w-[46ch] text-[17px] leading-7">
        Paste the script. Lock a version when those words are the ones the edit should follow. A later revision copies the locked text into a new version.
      </p>
    </div>
  );
}

function GuidePanel({ row }: { row: (typeof guideRows)[number] }) {
  const fields = [
    ["Narration", row.narration],
    ["Time", row.time],
    ["Direction", row.direction],
    ["Duration", row.duration],
    ["Instruction", row.instruction],
    ["Asset", row.asset],
    ["Source", row.source],
  ] as const;
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {fields.map(([label, value]) => (
        <div key={label} className="border-t border-viewer-border pt-3">
          <dt className="font-mono text-[11px] text-viewer-muted">{label}</dt>
          <dd className="mt-1 text-[15px] leading-6">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function FootagePanel() {
  return (
    <ul className="divide-y divide-viewer-border border-y border-viewer-border">
      {[
        ["Unknown", "Nothing has been recorded about the source."],
        ["Evidence recorded", "A source was written down. That is not permission to use it."],
        ["Review needed", "A person still has to decide."],
        ["Permission confirmed", "A responsible reviewer confirmed this use."],
        ["Hold / replace", "Do not use this shot unless a cleared replacement is chosen."],
      ].map(([label, body]) => (
        <li key={label} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]">
          <span className="text-[14px]">{label}</span>
          <span className="text-[14px] text-viewer-muted">{body}</span>
        </li>
      ))}
    </ul>
  );
}

function ReviewPanel() {
  return (
    <div>
      <p className="font-mono text-[12px] text-viewer-accent">Cut v1 · note open</p>
      <p className="mt-4 font-mono text-[13px] text-viewer-muted">00:07:00</p>
      <p className="mt-2 max-w-[46ch] text-[17px] leading-7">
        A note stays on the cut it was written on. A later cut can record how it was resolved. Approving one version does not approve another.
      </p>
    </div>
  );
}
