import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { ContactForm } from "./contact-form";
import { Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Contact",
  description: `Write to ${brand.name} at ${brand.email} about the product, billing, support or a partnership.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Container className="py-16 md:py-28">
      <div className="max-w-3xl">
        <p className="font-mono text-[12px] text-muted">Contact</p>
        <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">Send a message.</h1>
        <p className="mt-6 text-lg leading-8 text-muted">
          Write to{" "}
          <a className="break-all text-foreground underline decoration-border underline-offset-4" href={`mailto:${brand.email}`}>
            {brand.email}
          </a>
          , or use the form. Messages are stored so they can be read for that address. The site does not hand the form to a mail provider. A person replies to the email you give.
        </p>
      </div>
      <div className="mt-14 grid items-start gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 text-muted lg:col-span-4">
          <p>There is no public telephone number, street address, or social account on this site. The form does not promise how soon a reply arrives.</p>
          <p>To start a video, use Create your first video. The form is for a question about the product, billing, support, or a partnership.</p>
        </div>
        <div className="min-w-0 lg:col-span-7 lg:col-start-6">
          <ContactForm />
        </div>
      </div>
    </Container>
  );
}
