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
    summary: "For an individual documentary creator.",
    limits: { projects: 3, collaborators: 2, storageGb: 5 },
  },
  {
    id: "creator",
    name: "Creator",
    monthlyUsd: 49,
    summary: "For a channel publishing documentary videos on a regular schedule.",
    limits: { projects: 15, collaborators: 5, storageGb: 50 },
  },
  {
    id: "studio",
    name: "Studio",
    monthlyUsd: 99,
    summary: "For a small team sharing projects.",
    limits: { projects: 50, collaborators: 15, storageGb: 200 },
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

export const sharedWorkspace = [
  "Script versions, with a lock on the version the edit follows",
  "A voiceover file stored against that script version",
  "A visual guide you write and edit, row by row",
  "Footage files and source links, with the licence note you enter",
  "An editor invited onto the project",
  "Timestamped notes on a specific cut, and approval of that cut",
  "Export of the guide, and download of files uploaded to the project",
] as const;

export const notInThisRelease = [
  "A model is not connected. The workspace does not analyse a script, align a voiceover, or suggest footage.",
  "There is no browser video editor, and the workspace does not render a documentary.",
  "Writing down a source is not a licence. The software does not clear footage.",
  "This site does not take payment. Creating an account does not start a subscription.",
] as const;
