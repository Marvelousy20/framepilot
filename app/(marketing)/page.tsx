import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { benefits, capabilities, faqs, howItWorks, problems } from "@/config/content";
import { plans } from "@/config/plans";
import { FilmGrain, SectionRule, TechnicalGrid } from "@/components/effects/atmosphere";
import { PlanPicker } from "@/components/marketing/plan-picker";
import { WorkspacePreview } from "@/components/marketing/workspace-preview";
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
          <div className="lg:col-span-5">
            <p className="rise font-mono text-[12px] text-muted">Documentary workspace</p>
            <h1 className="rise rise-2 mt-4 text-[clamp(2.6rem,6vw,4.8rem)] leading-[1.02] tracking-[-0.035em]">
              {brand.promise}
            </h1>
            <p className="rise rise-3 mt-6 max-w-[38ch] text-[18px] leading-8 text-muted">{brand.support}</p>
            <div className="rise rise-3 mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/sign-up">
                Get started <Arrow />
              </Button>
              <Button href="/features" variant="secondary">
                Explore features
              </Button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <WorkspacePreview />
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="grid gap-10 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-5">
            <SectionHeading index="01" title="The video is already split across four tools.">
              A script in a document, a narration file, footage links in a sheet, and editing notes in a chat. None of them remember which picture belonged to which sentence.
            </SectionHeading>
          </div>
          <ol className="md:col-span-6 md:col-start-7">
            {problems.map(([label, body], index) => (
              <li key={label} className="grid grid-cols-[4rem_1fr] gap-4 border-t border-border py-5">
                <span className="font-mono text-[12px] text-muted">0{index + 1}</span>
                <div>
                  <h3 className="text-lg tracking-tight">{label}</h3>
                  <p className="mt-1 text-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionRule index="02" label="What the workspace does" />
          <div className="grid gap-px bg-border md:grid-cols-2">
            {capabilities.slice(0, 4).map((item) => (
              <article key={item.title} className="bg-background px-0 py-8 md:px-8 md:[&:nth-child(odd)]:pl-0">
                <p className="font-mono text-[12px] text-muted">{item.index}</p>
                <h2 className="mt-3 text-[1.7rem] leading-tight tracking-tight">{item.title}</h2>
                <p className="mt-4 text-[16px] leading-7 text-muted">{item.body}</p>
              </article>
            ))}
          </div>
          <p className="mt-8">
            <TextLink href="/features">See every feature that runs today</TextLink>
          </p>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-5">
            <SectionHeading index="03" title="Seven steps. No separate apps between them.">
              Create the project, add the script and the voiceover, write the guide, choose the footage, invite the editor, then review the cut they upload.
            </SectionHeading>
            <p className="mt-6">
              <TextLink href="/how-it-works">Read how it works</TextLink>
            </p>
          </div>
          <ol className="md:col-span-6 md:col-start-7">
            {howItWorks.map((step) => (
              <li key={step.index} className="grid grid-cols-[4rem_1fr] gap-4 border-t border-border py-5">
                <span className="font-mono text-[12px] text-muted">{step.index}</span>
                <div>
                  <h3 className="text-lg tracking-tight">{step.title}</h3>
                  <p className="mt-1 text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionHeading index="04" title="The guide, the source and the note stay on the version you wrote them on.">
            Select a row. The narration, the time and the instruction stay together. The preview below is the interface, not a film.
          </SectionHeading>
          <div className="mt-10">
            <WorkspacePreview variant="full" />
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionRule index="05" label="Who it is for" />
          <div className="grid gap-px bg-border md:grid-cols-2">
            {benefits.map((item) => (
              <article key={item.title} className="bg-background px-0 py-8 md:px-8 md:first:pl-0">
                <h2 className="text-[1.7rem] leading-tight tracking-tight">{item.title}</h2>
                <p className="mt-4 text-[16px] leading-7 text-muted">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionHeading index="06" title="Planned subscription prices.">
            Monthly or annual. These figures are the prices prepared for billing. This site does not charge them, and an account is not placed on a plan.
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
          <SectionHeading index="07" title="Questions before you open an account." />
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
            Open a project. Keep the next documentary in one place.
          </h2>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/sign-up">
              Get started <Arrow />
            </Button>
            <Button href="/features" variant="secondary">
              Explore features
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
