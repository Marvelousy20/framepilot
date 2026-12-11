"use client";

import { useState } from "react";
import { billingConfig, formatUsd, planPrice, type BillingInterval, type Plan } from "@/config/plans";
import { cn } from "@/lib/cn";

export function PlanPicker({ plans }: { plans: readonly Plan[] }) {
  const [interval, setInterval] = useState<BillingInterval>("month");
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Billing period">
        {(["month", "year"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={interval === value}
            onClick={() => setInterval(value)}
            className={cn("btn", interval === value ? "btn-primary" : "btn-secondary")}
          >
            {value === "month" ? "Monthly" : "Annual"}
          </button>
        ))}
        <p className="text-[14px] text-muted">
          Annual is {billingConfig.annualMonthsCharged} times the monthly price, paid once.
        </p>
      </div>
      <div className="mt-8 grid gap-px bg-border md:grid-cols-3">
        {plans.map((plan) => {
          const amount = planPrice(plan.monthlyUsd, interval);
          return (
            <article key={plan.id} className="bg-background px-0 py-8 md:px-8 md:first:pl-0">
              <h3 className="text-[1.7rem] tracking-tight">{plan.name}</h3>
              <p className="mt-3 text-muted">{plan.summary}</p>
              <p className="mt-6 font-mono text-[2rem] tracking-tight">
                {formatUsd(amount)}
                <span className="ml-2 font-sans text-[14px] text-muted">{interval === "month" ? "per month" : "per year"}</span>
              </p>
              <ul className="mt-6 space-y-2 text-[15px]">
                <li className="border-t border-border py-3">{plan.limits.videosPerMonth} videos a month</li>
                <li className="border-t border-border py-3">Scripts up to {plan.limits.maxWords} words</li>
                <li className="border-t border-border py-3">{plan.limits.render} render, {plan.limits.revisions} revision passes</li>
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
