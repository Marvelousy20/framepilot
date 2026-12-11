export const billingConfig = {
  currency: "USD" as const,
  /** Planned annual charge: this many months of the monthly price, paid once. */
  annualMonthsCharged: 10,
  /** The upload limit this server enforces today. It is not a plan allowance. */
  uploadLimitMb: 32,
};

export const plans = [
  {
    id: "starter",
    name: "Starter",
    monthlyUsd: 19,
    summary: "For a creator trying the production on a short documentary.",
    limits: { videosPerMonth: 2, maxWords: 800, render: "1080p", revisions: 2 },
  },
  {
    id: "creator",
    name: "Creator",
    monthlyUsd: 49,
    summary: "For a channel publishing documentary videos on a regular schedule.",
    limits: { videosPerMonth: 8, maxWords: 1600, render: "1440p", revisions: 6 },
  },
  {
    id: "studio",
    name: "Studio",
    monthlyUsd: 99,
    summary: "For a small team producing several documentaries.",
    limits: { videosPerMonth: 20, maxWords: 2200, render: "1440p", revisions: 12 },
  },
] as const;

export type Plan = (typeof plans)[number];
export type PlanId = Plan["id"];
export type BillingInterval = "month" | "year";

export function planPrice(monthlyUsd: number, interval: BillingInterval) {
  return interval === "month" ? monthlyUsd : monthlyUsd * billingConfig.annualMonthsCharged;
}

export function formatUsd(amount: number) {
  return `$${amount}`;
}

export const plannedProduction = [
  "Research and a script, with sources kept beside the claims",
  "Narration from a chosen voice, or a voiceover you upload",
  "Footage matched to what the narration actually names",
  "A first cut you can redirect in ordinary language",
  "A rendered MP4, plus the script, captions and attribution, once that file exists",
] as const;

export const notInThisRelease = [
  "Research, script generation, narration, footage search, assembly and rendering are not connected. Saving a video stores the topic and the word count. It does not produce a script, an audio file, or a video.",
  "No source is fetched and no citation is written, because no research runs.",
  "A clip being public is not a licence. This server does not fetch footage.",
  "This site does not take payment. Creating an account or a video does not start a subscription or spend a credit.",
] as const;
