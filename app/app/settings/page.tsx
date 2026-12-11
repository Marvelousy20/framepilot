import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { billingConfig } from "@/config/plans";
import { requireUser } from "@/lib/session";

export const instant = false;
export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <h1 className="text-3xl tracking-tight">Settings</h1>
      <p className="mt-4">Signed in as {user.name}, {user.email}.</p>
      <p className="mt-4 text-[15px] leading-6 text-muted">
        Messages addressed to {brand.email} are stored on this server. This server does not relay them through a mail provider. Research, narration, footage search and rendering are not connected. Uploads stop at {billingConfig.uploadLimitMb} MB.
      </p>
      <p className="mt-6">
        <Link href="/app/billing" className="underline decoration-border underline-offset-4">Billing</Link>
      </p>
    </div>
  );
}
