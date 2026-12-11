import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { privacySections } from "@/config/content";
import { LegalDocument } from "@/components/marketing/legal-document";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${brand.name} stores accounts, contact messages, project files, sessions and theme preferences.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy"
      intro="This page describes the information the public site and the workspace handle today, including accounts, project files and the fact that no payment provider or model is connected."
      sections={privacySections}
    />
  );
}
