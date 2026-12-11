import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { termsSections } from "@/config/content";
import { LegalDocument } from "@/components/marketing/legal-document";

export const metadata: Metadata = {
  title: "Terms",
  description: `Terms for the ${brand.name} website, accounts, video topics and the planned subscription prices.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms"
      intro="These terms cover the website and a signed-in account. Creating an account does not start a paid subscription."
      sections={termsSections}
    />
  );
}
