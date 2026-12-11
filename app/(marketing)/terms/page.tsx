import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { termsSections } from "@/config/content";
import { LegalDocument } from "@/components/marketing/legal-document";

export const metadata: Metadata = {
  title: "Terms",
  description: `Terms for using the ${brand.name} website, sending an enquiry, and keeping a production record.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms"
      intro="These terms cover the website and the workspace. A written production agreement covers paid work."
      sections={termsSections}
    />
  );
}
