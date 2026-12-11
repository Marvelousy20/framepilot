import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { principles } from "@/config/content";
import { Arrow, Button, Container, SectionHeading } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} keeps documentary production in one versioned record so the picture can answer the sentence it sits under.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Container className="py-16 md:py-28">
        <p className="font-mono text-[12px] text-muted">About</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.5rem,5vw,4.4rem)] leading-[1.02] tracking-[-0.03em]">
          A production record for people who publish long documentaries.
        </h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className="md:col-span-6 text-lg leading-8">
            {brand.name} is for a channel owner who already has an editor, and for a small team running more than one channel. It is the place a locked script, a voiceover, a shot plan, a source and an approval can live together.
          </p>
          <p className="md:col-span-5 md:col-start-8 text-muted">
            The work usually breaks in the handoff. The words, the read, the pictures and the notes drift apart. When the opening changes, the old comment still points at the old frame. The mission is to make that record dependable, so an episode can be traced from the approved sentence to the delivered file.
          </p>
        </div>
      </Container>
      <Container className="pb-16 md:pb-28">
        <SectionHeading index="Approach" title="Software prepares the record. People make the picture.">
          Editors keep cutting in the tools they already trust. The workspace does not replace that cut. It keeps the handoff honest: which version of the script, which read, which shot, which decision.
        </SectionHeading>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {principles.map((item) => (
            <article key={item.title} className="border-t border-border pt-5">
              <h3 className="text-xl tracking-tight">{item.title}</h3>
              <p className="mt-3 text-muted">{item.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-16 max-w-3xl">
          <h2 className="text-[clamp(2rem,3vw,2.6rem)] tracking-tight">Who it is for</h2>
          <p className="mt-4 text-muted">
            Documentary YouTube channels. Faceless channels with a researched script and a recorded narration. Small production agencies handling several of those channels. If you need a script written, that is a separate scope. If you need a film generated from a prompt, this is the wrong tool.
          </p>
          <div className="mt-8">
            <Button href="/start">
              Start a project <Arrow />
            </Button>
          </div>
        </div>
      </Container>
    </>
  );
}
