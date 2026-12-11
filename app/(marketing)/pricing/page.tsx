import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { billingConfig, notInThisRelease, plans, sharedWorkspace } from "@/config/plans";
import { PlanPicker } from "@/components/marketing/plan-picker";
import { Arrow, Button, Container } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Planned ${brand.name} prices: Starter $19, Creator $49 and Studio $99 a month. This site does not take payment.`,
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <Container className="py-16 md:py-28">
      <p className="font-mono text-[12px] text-muted">Pricing</p>
      <h1 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.03em]">
        Three plans. Billing is not open.
      </h1>
      <p className="mt-6 max-w-[68ch] text-lg leading-8 text-muted">
        Starter, Creator and Studio are the planned prices. Annual billing is {billingConfig.annualMonthsCharged} times the monthly price, paid once. This site does not collect payment. Creating an account does not start a subscription, and no account is marked as one of these plans.
      </p>
      <div className="mt-12">
        <PlanPicker plans={plans} />
      </div>
      <h2 className="mt-20 text-[clamp(2rem,3vw,2.6rem)] tracking-tight">What every plan is planned to include</h2>
      <ul className="mt-6 max-w-3xl">
        {sharedWorkspace.map((item) => (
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
                <td key={plan.id} className="py-3 pr-4">
                  ${plan.monthlyUsd}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Annual price</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">
                  ${plan.monthlyUsd * billingConfig.annualMonthsCharged}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Projects</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">
                  {plan.limits.projects}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">People</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">
                  {plan.limits.collaborators}
                </td>
              ))}
            </tr>
            <tr className="border-b border-border">
              <th className="py-3 pr-4 font-normal text-muted">Storage</th>
              {plans.map((plan) => (
                <td key={plan.id} className="py-3 pr-4">
                  {plan.limits.storageGb} GB
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-[68ch] text-[15px] leading-6 text-muted">
        Those project, people and storage figures apply when a payment provider is connected and a subscription is active. They are not applied today. Each upload this server accepts is limited to {billingConfig.uploadLimitMb} MB regardless of plan.
      </p>
      <h2 className="mt-16 text-[clamp(2rem,3vw,2.6rem)] tracking-tight">Not included</h2>
      <ul className="mt-6 max-w-3xl">
        {notInThisRelease.map((item) => (
          <li key={item} className="border-t border-border py-3 text-muted">
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <Button href="/sign-up">
          Get started <Arrow />
        </Button>
      </div>
    </Container>
  );
}
