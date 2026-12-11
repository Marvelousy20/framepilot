import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { principles } from "@/config/content";
import { Arrow, Button, Container, SectionHeading } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} is an AI production engine for documentary videos. You bring the topic. The engine is meant to carry it to a finished file.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Container className="py-16 md:py-28">
        <p className="font-mono text-[12px] text-muted">About</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2.5rem,5vw,4.4rem)] leading-[1.02] tracking-[-0.03em]">
          A documentary should start with an idea, not a stack of tools.
        </h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12">
          <p className="text-lg leading-8 md:col-span-6">
            {brand.name} is for documentary YouTubers, faceless channels, educators and storytellers who want a video produced from a topic. The mission is an on-demand production team: research, script, narration, pictures, a cut, and a file. You keep the decisions.
          </p>
          <p className="text-muted md:col-span-5 md:col-start-8">
            It is not a place to file a script, hire an editor, or fill a shot list. The customer brings the idea. The engine handles the production. The customer directs the result. On this server, that production stops at the idea: the topic is saved and the narration length is estimated. No video is rendered.
          </p>
        </div>
      </Container>
      <Container className="pb-16 md:pb-28">
        <SectionHeading index="Principles" title="A finished video is a file.">
          A script, a plan, or a preview that was never rendered is not the delivery.
        </SectionHeading>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {principles.map((item) => (
            <article key={item.title} className="border-t border-border pt-5">
              <h3 className="text-xl tracking-tight">{item.title}</h3>
              <p className="mt-3 text-muted">{item.body}</p>
            </article>
          ))}
        </div>
        <div className="mt-16">
          <Button href="/sign-up?next=/app/videos/new">
            Create your first video <Arrow />
          </Button>
        </div>
      </Container>
    </>
  );
}
