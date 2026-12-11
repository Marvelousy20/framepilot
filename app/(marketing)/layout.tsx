import type { ReactNode } from "react";
import { staffConfigured } from "@/lib/accounts";
import { SiteFooter, SiteHeader, SkipLink } from "@/components/navigation/site-chrome";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <SiteHeader signInEnabled={staffConfigured()} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
