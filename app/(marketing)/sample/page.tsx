import type { Metadata } from "next";
import { sampleEpisode } from "@/config/sample";
import { SampleDesk } from "@/components/marketing/sample-desk";
import { Container, TextLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Sample project",
  description: "An illustrative documentary opening, Inside the World's Most Extraordinary Cities, with guide rows, evidence and a note at 00:07.",
  alternates: { canonical: "/sample" },
};

export default function SamplePage() {
  return (
    <Container className="py-16 md:py-28">
      <p className="font-mono text-[12px] text-accent">{sampleEpisode.label}</p>
      <h1 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">{sampleEpisode.title}</h1>
      <p className="mt-6 max-w-[62ch] text-lg text-muted">{sampleEpisode.summary}</p>
      <p className="mt-4 max-w-[62ch] text-muted">
        There is no clip. These stills were made for this illustration. They are not a customer&apos;s footage. Select a row, then compare cut v1 with cut v2. The note at 00:07 stays on the first cut.
      </p>
      <div className="mt-10">
        <SampleDesk />
      </div>
      <div className="mt-12 grid gap-8 border-t border-border pt-10 md:grid-cols-3">
        <div>
          <h2 className="text-lg tracking-tight">Same night</h2>
          <p className="mt-2 text-muted">Blue hour on one river, an unfinished tower in cranes, and a coast of city lights.</p>
        </div>
        <div>
          <h2 className="text-lg tracking-tight">Evidence is not clearance</h2>
          <p className="mt-2 text-muted">The quay can be accepted for the illustration and still read “Evidence recorded”. It never flips to permission confirmed on its own.</p>
        </div>
        <div>
          <h2 className="text-lg tracking-tight">Versions stay put</h2>
          <p className="mt-2 text-muted">Cut v2 records the resolution. Cut v1 still holds the open wording at the same timecode.</p>
        </div>
      </div>
      <p className="mt-10">
        <TextLink href="/start">Start a project from your own script</TextLink>
      </p>
    </Container>
  );
}
