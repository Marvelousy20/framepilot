import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { workflowSteps } from "@/config/content";
import { Container, SectionHeading, TextLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Workflow",
  description: `How a ${brand.name} episode moves from intake and a locked script to a reviewed cut and delivery.`,
  alternates: { canonical: "/workflow" },
};

export default function WorkflowPage() {
  return (
    <Container className="py-16 md:py-28">
      <SectionHeading index="Workflow" title="From intake to a file you publish.">
        The edit itself is made in the editor’s existing software. The workspace owns the handoff: what was locked, what was used, and what was approved.
      </SectionHeading>
      <ol className="mt-16 max-w-3xl">
        {workflowSteps.map((step) => (
          <li key={step.index} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-border py-8">
            <span className="font-mono text-[12px] text-muted">{step.index}</span>
            <div>
              <h2 className="text-[1.7rem] tracking-tight">{step.title}</h2>
              <p className="mt-3 text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8 max-w-3xl border-t border-border pt-8">
        <h2 className="text-2xl tracking-tight">Research and the script</h2>
        <p className="mt-3 max-w-[62ch] text-muted">
          Finding the story and writing it are separate from the production pilot. Ask for them on the start form if you need them. The pilot begins once the script is approved and the voiceover exists.
        </p>
        <p className="mt-6">
          <TextLink href="/start">Start a project</TextLink>
        </p>
      </div>
    </Container>
  );
}
