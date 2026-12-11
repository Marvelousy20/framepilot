import { useId } from "react";

export function TechnicalGrid() {
  return <div aria-hidden className="technical-grid pointer-events-none absolute inset-0" />;
}

export function FilmGrain() {
  const id = `grain-${useId().replace(/:/g, "")}`;
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.02] mix-blend-overlay">
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

export function FrameCorners() {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] text-viewer-muted" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d="M2 14V2h12M86 2h12v12M98 86v12H86M14 98H2V86" fill="none" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function SectionRule({ index, label }: { index: string; label: string }) {
  return (
    <div className="mb-8 flex items-center gap-4 font-mono text-[12px] text-muted">
      <span>{index}</span>
      <span className="h-px flex-1 bg-border" />
      <span>{label}</span>
    </div>
  );
}
