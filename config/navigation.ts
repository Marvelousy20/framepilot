export const primaryNav = [
  { href: "/workflow", label: "Workflow" },
  { href: "/sample", label: "Sample project" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNav = [
  ...primaryNav,
  { href: "/start", label: "Start a project" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const;

export const projectNav = [
  { href: "", label: "Overview" },
  { href: "/brief", label: "Brief" },
  { href: "/claims", label: "Claims" },
  { href: "/voiceover", label: "Voiceover" },
  { href: "/guide", label: "Guide" },
  { href: "/assets", label: "Assets" },
  { href: "/review", label: "Review" },
  { href: "/delivery", label: "Delivery" },
] as const;
