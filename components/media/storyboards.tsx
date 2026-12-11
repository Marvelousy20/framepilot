import type { SampleFrame } from "@/config/sample";

const frames: Record<SampleFrame, { src: string; alt: string }> = {
  aerial: {
    src: "/sample/aerial.jpg",
    alt: "Illustration. An elevated blue-hour view down a river of finished glass towers, with no cranes.",
  },
  river: {
    src: "/sample/river.jpg",
    alt: "Illustration. From a stone quay, an unfinished glass tower stands in a cage of cranes across the water.",
  },
  coast: {
    src: "/sample/coast.jpg",
    alt: "Illustration. A night coast, city lights along one dark sea, with no labels.",
  },
};

export function Storyboard({ frame }: { frame: SampleFrame }) {
  const item = frames[frame];
  return (
    <span className="relative block h-full w-full">
      <img src={item.src} alt={item.alt} className="h-full w-full object-cover" />
      <span className="absolute left-4 top-4 font-mono text-[12px] tracking-wide text-white/80">ILLUSTRATION</span>
    </span>
  );
}
