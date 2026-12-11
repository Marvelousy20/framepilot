import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { signOutAction } from "@/lib/actions/public";
import { canReadQueue } from "@/lib/authz";
import { requireUser } from "@/lib/session";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Wordmark } from "@/components/ui/primitives";

export const instant = false;
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}

async function Shell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const queue = canReadQueue(user.id);
  return (
    <div className="min-h-dvh bg-background">
      <header className="flex flex-wrap items-center gap-4 border-b border-border px-4 py-3 md:px-6">
        <Link href="/app" className="mr-auto">
          <Wordmark />
        </Link>
        <nav aria-label="Account" className="flex flex-wrap items-center gap-4 text-[14px]">
          <Link href="/app">Overview</Link>
          <Link href="/app/videos">My videos</Link>
          <Link href="/app/videos/new">Create video</Link>
          <Link href="/app/billing">Billing</Link>
          <Link href="/app/settings">Settings</Link>
          {queue ? <Link href="/staff/queue">Messages</Link> : null}
        </nav>
        <ThemeToggle />
        <p className="hidden text-[13px] text-muted lg:block">{user.email}</p>
        <form action={signOutAction}>
          <button type="submit" className="btn btn-ghost">
            Sign out
          </button>
        </form>
      </header>
      <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>{children}</Suspense>
    </div>
  );
}
