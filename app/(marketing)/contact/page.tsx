import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { ContactForm } from "./contact-form";
import { Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Contact",
  description: `Write to ${brand.name} at ${brand.email} about a project, the workspace, support or a partnership.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-28">
      <div className="md:col-span-5">
        <p className="font-mono text-[12px] text-muted">Contact</p>
        <h1 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">The form is the inbox.</h1>
        <div className="mt-6 space-y-4 text-muted">
          <p>
            Write to <a className="text-foreground underline decoration-border underline-offset-4" href={`mailto:${brand.email}`}>{brand.email}</a>, or use the form. Messages are kept for that address, and a person there replies to the email you give. Use either path for a project, the workspace, support, or a partnership.
          </p>
          <p>There is no public telephone number, street address, or social account on this site. The form does not promise how soon a reply arrives.</p>
          <p>For a new episode, the start form is the better path. It asks for runtime, script and voiceover readiness so the scope can be specific.</p>
        </div>
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <ContactForm />
      </div>
    </Container>
  );
}
