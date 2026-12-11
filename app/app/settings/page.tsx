import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { billingConfig, plans, sharedWorkspace } from "@/config/plans";
import { accessForUser } from "@/lib/billing";
import { requireUser } from "@/lib/session";

export const instant = false;
export const metadata: Metadata = { title: "Account and billing", robots: { index: false, follow: false } };

export default async function SettingsPage() {
  const user = await requireUser();
  const access = accessForUser(user.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <h1 className="text-3xl tracking-tight">Account and billing</h1>
      <h2 className="mt-10 text-xl tracking-tight">Account</h2>
      <p className="mt-3">Signed in as {user.name}, {user.email}.</p>
      <p className="mt-4 text-[15px] leading-6 text-muted">
        People are invited from a project overview. Messages addressed to {brand.email} are stored on this server and read from the message queue. This server does not relay them through a mail provider. Transcription, model suggestions and object storage are not connected. Uploads stop at {billingConfig.uploadLimitMb} MB. ffprobe, if missing, leaves duration and codec unmeasured.
      </p>
      <h2 className="mt-10 text-xl tracking-tight">Billing</h2>
      {access.mode === "subscribed" ? (
        <p className="mt-3 text-[15px] leading-6">
          This workspace is on {access.plan.name}, billed {access.interval === "month" ? "monthly" : "annually"}.
        </p>
      ) : access.mode === "unsubscribed" ? (
        <p className="mt-3 text-[15px] leading-6">
          A payment provider is connected. This workspace has no active subscription.
        </p>
      ) : (
        <p className="mt-3 text-[15px] leading-6">
          No payment provider is connected. This account is not on Starter, Creator or Studio. Nothing has been charged.
        </p>
      )}
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {plans.map((plan) => (
          <li key={plan.id} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
            <span>
              <span className="block text-lg tracking-tight">{plan.name}</span>
              <span className="mt-1 block text-[14px] text-muted">{plan.summary}</span>
            </span>
            <span className="font-mono text-[14px]">${plan.monthlyUsd}/month</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[15px] leading-6 text-muted">
        Annual billing is planned at {billingConfig.annualMonthsCharged} times the monthly price, paid once. Checkout is not available on this site. The planned workspace is the same on each plan: {sharedWorkspace[0]}, and the rest of the record described on the pricing page.
      </p>
      <p className="mt-4">
        <Link href="/pricing" className="underline decoration-border underline-offset-4">Read the pricing page</Link>
      </p>
    </div>
  );
}
