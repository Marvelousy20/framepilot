import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { Container } from "@/components/ui/primitives";

export function LegalDocument({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: readonly { id: string; title: string; paragraphs: readonly string[] }[];
}) {
  return (
    <Container className="py-16 md:py-28">
      <div className="grid gap-12 md:grid-cols-12">
        <nav aria-label="On this page" className="md:col-span-4">
          <p className="font-mono text-[12px] text-muted">{brand.policyDate}</p>
          <ol className="mt-4 space-y-2 text-[14px]">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="underline decoration-border underline-offset-4">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-[68ch] md:col-span-7 md:col-start-6">
          <h1 className="text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">{title}</h1>
          <p className="mt-6 text-muted">{intro}</p>
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="mt-12">
              <h2 className="text-2xl tracking-tight">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4 text-[16px] leading-7 text-muted">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </Container>
  );
}

export function LegalIntro({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
