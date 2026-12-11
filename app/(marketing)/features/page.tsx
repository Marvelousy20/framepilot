import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { capabilities } from "@/config/content";
import { notInThisRelease } from "@/config/plans";
import { Arrow, Button, Container, SectionHeading } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Features",
  description: `What the ${brand.name} workspace does today: script versions, voiceover files, a visual guide, footage notes, editor access, review and export.`,
  alternates: { canonical: "/features" },
};

export default function FeaturesPage() {
  return (
    <Container className="py-16 md:py-28">
      <p className="font-mono text-[12px] text-muted">Features</p>
      <h1 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">
        The record for one documentary video.
      </h1>
      <p className="mt-6 max-w-[62ch] text-lg leading-8 text-muted">
        These are the parts of the workspace that run. Each one is something you can open after you create an account.
      </p>
      <div className="mt-16 grid gap-12">
        {capabilities.map((item) => (
          <article key={item.title} className="grid gap-4 border-t border-border pt-8 md:grid-cols-12">
            <p className="font-mono text-[12px] text-muted md:col-span-2">{item.index}</p>
            <div className="md:col-span-8">
              <h2 className="text-[1.8rem] tracking-tight">{item.title}</h2>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-7 text-muted">{item.body}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-20 max-w-3xl">
        <SectionHeading title="Not in this release">
          The public site only describes what you can do now.
        </SectionHeading>
        <ul className="mt-8 space-y-3">
          {notInThisRelease.map((item) => (
            <li key={item} className="border-t border-border py-3 text-muted">
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <Button href="/sign-up">
            Get started <Arrow />
          </Button>
        </div>
      </div>
    </Container>
  );
}
