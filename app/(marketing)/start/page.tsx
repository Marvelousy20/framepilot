import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { StartForm } from "./start-form";
import { Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Start a project",
  description: `Tell ${brand.name} about a documentary episode. A producer replies from ${brand.email} with scope, fee and timeline.`,
  alternates: { canonical: "/start" },
};

export default function StartPage() {
  return (
    <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-28">
      <div className="md:col-span-5">
        <p className="font-mono text-[12px] text-muted">Start a project</p>
        <h1 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">Tell us what is already locked.</h1>
        <div className="mt-6 space-y-4 text-muted">
          <p>
            A producer reads this and replies from <a className="text-foreground underline decoration-border underline-offset-4" href={`mailto:${brand.email}`}>{brand.email}</a> with a scope, a fee and a timeline. Sending the form does not reserve a date or create a charge.
          </p>
          <p>The pilot starts from an approved script and a recorded voiceover. Research and writing can be quoted separately. Do not upload the script, the read, or footage on this form. Those move across after the scope is agreed.</p>
        </div>
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <StartForm />
      </div>
    </Container>
  );
}
