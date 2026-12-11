import { Suspense, type ReactNode } from "react";
import { SiteFooter, SiteHeader, SkipLink } from "@/components/navigation/site-chrome";
import { currentUser } from "@/lib/session";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <Suspense fallback={<SiteHeader signedIn={false} />}>
        <Header />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

async function Header() {
  const user = await currentUser();
  return <SiteHeader signedIn={Boolean(user)} />;
}
