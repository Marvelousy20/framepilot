import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { howItWorks } from "@/config/content";
import { Arrow, Button, Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "How it works",
  description: `How ${brand.name} takes a topic and a word count through research, narration, footage, a cut and a render.`,
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <Container className="py-16 md:py-28">
      <p className="font-mono text-[12px] text-muted">How it works</p>
      <h1 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">
        From a topic to a video you can direct.
      </h1>
      <p className="mt-6 max-w-[62ch] text-lg leading-8 text-muted">
        Six stages. The first one is live: you name the video and its length. The stages after it are the production the engine is for. They do not run on this server yet.
      </p>
      <ol className="mt-16">
        {howItWorks.map((step) => (
          <li key={step.index} className="grid gap-3 border-t border-border py-8 md:grid-cols-12">
            <span className="font-mono text-[12px] text-muted md:col-span-2">{step.index}</span>
            <div className="md:col-span-8">
              <h2 className="text-[1.8rem] tracking-tight">{step.title}</h2>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-7 text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-12">
        <Button href="/sign-up?next=/app/videos/new">
          Create your first video <Arrow />
        </Button>
      </div>
    </Container>
  );
}
