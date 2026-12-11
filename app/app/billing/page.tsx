import type { Metadata } from "next";
import Link from "next/link";
import { billingConfig, plannedProduction, plans } from "@/config/plans";
import { accessForUser } from "@/lib/billing";
import { requireUser } from "@/lib/session";

export const instant = false;
export const metadata: Metadata = { title: "Billing", robots: { index: false, follow: false } };

export default async function BillingPage() {
  const user = await requireUser();
  const access = accessForUser(user.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <h1 className="text-3xl tracking-tight">Billing</h1>
      {access.mode === "subscribed" ? (
        <p className="mt-4 text-[15px] leading-6">
          This account is on {access.plan.name}, billed {access.interval === "month" ? "monthly" : "annually"}.
        </p>
      ) : access.mode === "unsubscribed" ? (
        <p className="mt-4 text-[15px] leading-6">A payment provider is connected. This account has no active subscription.</p>
      ) : (
        <p className="mt-4 text-[15px] leading-6">
          No payment provider is connected. This account is not on Starter, Creator or Studio. Nothing has been charged, and starting a video does not spend a credit.
        </p>
      )}
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {plans.map((plan) => (
          <li key={plan.id} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
            <span>
              <span className="block text-lg tracking-tight">{plan.name}</span>
              <span className="mt-1 block text-[14px] text-muted">
                {plan.limits.videosPerMonth} videos a month, up to {plan.limits.maxWords} words, {plan.limits.render}, {plan.limits.revisions} revision passes
              </span>
            </span>
            <span className="font-mono text-[14px]">${plan.monthlyUsd}/month</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[15px] leading-6 text-muted">
        Annual billing is planned at {billingConfig.annualMonthsCharged} times the monthly price, paid once. Checkout is not available. Those allowances are not applied. The planned production is {plannedProduction[0]}, then the rest of the path on the pricing page.
      </p>
      <p className="mt-4">
        <Link href="/pricing" className="underline decoration-border underline-offset-4">Read the pricing page</Link>
      </p>
    </div>
  );
}
