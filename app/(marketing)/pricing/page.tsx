import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { billingConfig, notInThisRelease, plannedProduction, plans } from "@/config/plans";
import { PlanPicker } from "@/components/marketing/plan-picker";
import { Arrow, Button, Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Planned ${brand.name} prices: Starter $19, Creator $49 and Studio $99 a month, with video allowances. This site does not take payment.`,
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <Container className="py-16 md:py-28">
      <p className="font-mono text-[12px] text-muted">Pricing</p>
      <h1 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">
        Production allowances. Billing is not open.
      </h1>
      <p className="mt-6 max-w-[68ch] text-lg leading-8 text-muted">
        Starter, Creator and Studio are the planned prices. Annual billing is {billingConfig.annualMonthsCharged} times the monthly price, paid once. Allowances are videos, script length, render size and revisions. This site does not collect payment. Creating an account or a video does not start a subscription and does not spend a credit.
      </p>
      <div className="mt-12">
        <PlanPicker plans={plans} />
      </div>
      <h2 className="mt-20 text-[clamp(2rem,3vw,2.6rem)] tracking-tight">What every plan is planned to produce</h2>
      <ul className="mt-6 max-w-3xl">
        {plannedProduction.map((item) => (
          <li key={item} className="border-t border-border py-3">
            {item}
          </li>
        ))}
      </ul>
      <h2 className="mt-16 text-[clamp(2rem,3vw,2.6rem)] tracking-tight">Allowances, once a subscription is active</h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[36rem] border-t border-border text-left text-[15px]">
          <thead>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-medium"> </th>
              {plans.map((plan) => (
                <th key={plan.id} className="py-3 pr-4 font-medium">
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Monthly price</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">${plan.monthlyUsd}</td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Annual price</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">${plan.monthlyUsd * billingConfig.annualMonthsCharged}</td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Videos a month</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">{plan.limits.videosPerMonth}</td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Words per script</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">{plan.limits.maxWords}</td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Render</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">{plan.limits.render}</td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Revision passes</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">{plan.limits.revisions}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-[68ch] text-[15px] leading-6 text-muted">
        Those figures apply when a payment provider is connected, a subscription is active, and rendering exists. None of that is true on this server. Each upload this server accepts is still limited to {billingConfig.uploadLimitMb} MB.
      </p>
      <h2 className="mt-16 text-[clamp(2rem,3vw,2.6rem)] tracking-tight">Not included yet</h2>
      <ul className="mt-6 max-w-3xl">
        {notInThisRelease.map((item) => (
          <li key={item} className="border-t border-border py-3 text-muted">{item}</li>
        ))}
      </ul>
      <div className="mt-10">
        <Button href="/sign-up?next=/app/videos/new">
          Create your first video <Arrow />
        </Button>
      </div>
    </Container>
  );
}
