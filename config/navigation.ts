export const primaryNav = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerNav = [
  ...primaryNav,
  { href: "/sign-up?next=/app/videos/new", label: "Create a video" },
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
