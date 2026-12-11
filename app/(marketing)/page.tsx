import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { faqs, pilotReceive, pilotSend, pilotSeparate } from "@/config/content";
import { FilmGrain, SectionRule, TechnicalGrid } from "@/components/effects/atmosphere";
import { CorrectionDemo } from "@/components/marketing/correction-demo";
import { SampleDesk } from "@/components/marketing/sample-desk";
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
            <p className="rise font-mono text-[12px] text-muted">Documentary production record</p>
            <h1 className="rise rise-2 mt-4 text-[clamp(2.6rem,6vw,4.8rem)] leading-[1.02] tracking-[-0.035em]">
              {brand.promise}
            </h1>
            <p className="rise rise-3 mt-6 max-w-[38ch] text-[18px] leading-8 text-muted">{brand.support}</p>
            <div className="rise rise-3 mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/start">
                Start a project <Arrow />
              </Button>
              <Button href="/sample" variant="secondary">
                View sample project
              </Button>
            </div>
          </div>
          <div className="lg:col-span-7">
            <SampleDesk variant="hero" />
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionRule index="01" label="The same opening, three jobs" />
          <div className="grid gap-px bg-border md:grid-cols-3">
            {[
              ["Plan the edit", "The line about the cranes sits on a timed row, with the picture that should carry it."],
              ["Track the footage", "Each frame keeps a source note. Evidence recorded stays separate from permission confirmed."],
              ["Approve the cut", "The note at 00:07 stays on cut v1. Cut v2 records the resolution and the approval."],
            ].map(([title, body]) => (
              <article key={title} className="bg-background px-0 py-8 md:px-8 md:first:pl-0">
                <h2 className="text-[1.7rem] leading-tight tracking-tight">{title}</h2>
                <p className="mt-4 text-[16px] leading-7 text-muted">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-8">
            <TextLink href="/workflow">Read the full workflow</TextLink>
          </p>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="grid gap-10 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-5">
            <SectionHeading index="02" title="The cut fails in the gaps between files.">
              A documentary team usually has the script in one place, the voiceover in a folder, the shot list in a sheet, and the notes in a chat. None of those remember which picture belonged to which sentence.
            </SectionHeading>
          </div>
          <ol className="md:col-span-6 md:col-start-7">
            {[
              ["Script", "Approved in a document the timeline cannot see."],
              ["Voiceover", "A recording with no locked relationship to the words."],
              ["Shot list", "A sheet that drifts the moment the opening changes."],
              ["Notes", "A message with no timecode and no version."],
            ].map(([label, body], index) => (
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
          <SectionHeading index="03" eyebrow="00:07" title="The line says the tower is still a cage of cranes. The aerial does not show them.">
            This is the fictional opening, Inside the World&apos;s Most Extraordinary Cities. Switch the cut. The note does not move, and the source state does not turn green because someone preferred the quay.
          </SectionHeading>
          <div className="mt-10">
            <CorrectionDemo />
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-6">
            <SectionHeading index="04" title="A person approves. A record keeps the versions.">
              On a managed pilot, the team uses the workspace to line the voiceover up with the script, plan the shots, and carry the review. Assistance can organise what you already supplied. It does not approve a cut, invent a source, or decide that a clip is cleared.
            </SectionHeading>
          </div>
          <div className="md:col-span-5 md:col-start-8">
            <h3 className="text-lg tracking-tight">What this release does</h3>
            <ul className="mt-4 space-y-3 text-muted">
              <li>Stores the enquiry, the brief, the locked script and the guide as versions.</li>
              <li>Keeps asset evidence separate from permission.</li>
              <li>Attaches notes to the cut they were written on.</li>
            </ul>
            <h3 className="mt-8 text-lg tracking-tight">What it does not do</h3>
            <ul className="mt-4 space-y-3 text-muted">
              <li>Generate a video, or edit one in the browser.</li>
              <li>Send your material to a model. No provider is connected.</li>
              <li>Post the finished film anywhere.</li>
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="grid gap-12 py-16 md:grid-cols-2 md:py-28">
          <div>
            <SectionHeading index="05" title="A managed pilot, scoped before a fee.">
              The fee is fixed after a review of the episode. This site does not list a price and does not take payment.
            </SectionHeading>
            <h3 className="mt-10 text-lg tracking-tight">You send</h3>
            <ul className="mt-4 space-y-2">
              {pilotSend.map((item) => (
                <li key={item} className="border-t border-border py-3">{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-lg tracking-tight">You receive</h3>
            <ul className="mt-4 space-y-2">
              {pilotReceive.map((item) => (
                <li key={item} className="border-t border-border py-3">{item}</li>
              ))}
            </ul>
            <h3 className="mt-10 text-lg tracking-tight">Scoped separately</h3>
            <ul className="mt-4 space-y-2 text-muted">
              {pilotSeparate.map((item) => (
                <li key={item} className="border-t border-border py-3">{item}</li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-t border-border">
        <Container className="py-16 md:py-28">
          <SectionHeading index="06" title="Questions worth answering before a scope." />
          <dl className="mt-12">
            {faqs.map((item) => (
              <div key={item.question} className="grid gap-3 border-t border-border py-6 md:grid-cols-12">
                <dt className="md:col-span-5 text-lg tracking-tight">{item.question}</dt>
                <dd className="md:col-span-6 md:col-start-7 text-muted">{item.answer}</dd>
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
            Bring an approved script and a voiceover. Leave with a cut you can stand behind.
          </h2>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/start">
              Start a project <Arrow />
            </Button>
            <Button href="/sample" variant="secondary">
              View the sample project
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
