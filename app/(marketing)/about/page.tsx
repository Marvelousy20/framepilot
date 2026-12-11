import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { principles } from "@/config/content";
import { Arrow, Button, Container, SectionHeading } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} is a workspace for documentary creators. The mission is a simpler handoff between the script, the voiceover, the editor and the cut.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Container className="py-16 md:py-28">
        <p className="font-mono text-[12px] text-muted">About</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.5rem,5vw,4.4rem)] leading-[1.02] tracking-[-0.03em]">
          Documentary production should not depend on a folder and a chat.
        </h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className="text-lg leading-8 md:col-span-6">
            {brand.name} is for documentary YouTubers, faceless channels, editors and small teams who already have a script and a voiceover. The mission is to put that work in one workspace, so the picture can stay with the sentence and the editor can see the version that was approved.
          </p>
          <p className="text-muted md:col-span-5 md:col-start-8">
            The usual path splits the video across a document, an audio file, a spreadsheet and a messaging app. The same shot gets used twice. A note arrives with no timecode. A later cut overwrites the opening the comment was about. The product exists to close those gaps.
          </p>
        </div>
      </Container>
      <Container className="pb-16 md:pb-28">
        <SectionHeading index="Approach" title="People decide. The record keeps the versions.">
          Assistance can sit inside that record later: lining a read up with a script, or proposing a shot from footage you already supplied. This release does not do that. It does not call a model. What it does is keep the script, the file, the guide, the source and the approval where the next person can find them.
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
            A channel owner publishing documentary videos. An editor cutting those videos in their own software. A small team running more than one channel. It is the wrong tool if you want a film generated from a prompt, or a company to produce the episode for you.
          </p>
          <div className="mt-8">
            <Button href="/sign-up">
              Get started <Arrow />
            </Button>
          </div>
        </div>
      </Container>
    </>
  );
}
