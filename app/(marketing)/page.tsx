import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { audiences, capabilities, faqs, howItWorks } from "@/config/content";
import { plans } from "@/config/plans";
import { FilmGrain, SectionRule, TechnicalGrid } from "@/components/effects/atmosphere";
import { PlanPicker } from "@/components/marketing/plan-picker";
import { ProductionSequence } from "@/components/marketing/production-sequence";
import { Arrow, Button, Container, SectionHeading, TextLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  description: brand.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <TechnicalGrid />
        <FilmGrain />
        <Container className="relative grid items-start gap-12 py-16 md:py-24 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-6">
            <p className="rise font-mono text-[12px] text-muted">AI video production</p>
            <h1 className="rise rise-2 mt-4 text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.02] tracking-[-0.035em]">
              {brand.promise}
            </h1>
            <p className="rise rise-3 mt-6 max-w-[42ch] text-[18px] leading-8 text-muted">{brand.support}</p>
            <div className="rise rise-3 mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/sign-up?next=/app/videos/new">
                Create your first video <Arrow />
              </Button>
              <Button href="/how-it-works" variant="secondary">
                See how it works
              </Button>
            </div>
            <p className="rise rise-3 mt-6 max-w-[48ch] text-[14px] leading-6 text-muted">
              Your AI production team, from research to the final cut. On this server, creating a video saves the topic and estimates the narration. Research, voice, footage and rendering are not connected, so no file is produced.
            </p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <ProductionSequence />
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionHeading index="01" title="Six stages. You start with the idea.">
            The engine is built to research, write, narrate, find the pictures, cut, and render. You approve the script and direct the cut.
          </SectionHeading>
          <ol className="mt-12">
            {howItWorks.map((step) => (
              <li key={step.index} className="grid gap-3 border-t border-border py-6 md:grid-cols-12">
                <span className="font-mono text-[12px] text-muted md:col-span-2">{step.index}</span>
                <div className="md:col-span-8">
                  <h3 className="text-lg tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            <TextLink href="/how-it-works">See how it works</TextLink>
          </p>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionRule index="02" label="What the engine is for" />
          <div className="grid gap-px bg-border md:grid-cols-2">
            {capabilities.map((item) => (
              <article key={item.title} className="bg-background px-0 py-8 md:px-8 md:[&:nth-child(odd)]:pl-0">
                <p className="font-mono text-[12px] text-muted">{item.index}</p>
                <h2 className="mt-3 text-[1.7rem] leading-tight tracking-tight">{item.title}</h2>
                <p className="mt-4 text-[16px] leading-7 text-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="grid items-start gap-12 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-5">
            <SectionHeading index="03" title="You direct a cut. You do not build the timeline.">
              A change is a sentence at a moment in the video: another shot, a longer hold, quieter music. The revised preview is a new version.
            </SectionHeading>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <ProductionSequence />
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionRule index="04" label="Who it is for" />
          <div className="grid gap-px bg-border md:grid-cols-2">
            {audiences.map(([title, body]) => (
              <article key={title} className="bg-background px-0 py-8 md:px-8">
                <h2 className="text-[1.5rem] tracking-tight">{title}</h2>
                <p className="mt-3 text-muted">{body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionHeading index="05" title="Planned production allowances.">
            Prices are monthly or annual. They are not charged on this site. An account is not placed on a plan, and starting a video does not spend a credit.
          </SectionHeading>
          <div className="mt-10">
            <PlanPicker plans={plans} />
          </div>
          <p className="mt-8">
            <TextLink href="/pricing">Compare the plans</TextLink>
          </p>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionHeading index="06" title="Before you start a video." />
          <dl className="mt-12">
            {faqs.map((item) => (
              <div key={item.question} className="grid gap-3 border-t border-border py-6 md:grid-cols-12">
                <dt className="text-lg tracking-tight md:col-span-5">{item.question}</dt>
                <dd className="text-muted md:col-span-6 md:col-start-7">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="relative overflow-hidden border-t border-border">
        <TechnicalGrid />
        <FilmGrain />
        <Container className="relative py-20 md:py-28">
          <h2 className="max-w-3xl text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">
            Bring the idea. Direct the result.
          </h2>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/sign-up?next=/app/videos/new">
              Create your first video <Arrow />
            </Button>
            <Button href="/how-it-works" variant="secondary">
              See how it works
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
