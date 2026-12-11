import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countUsers, staffConfigured } from "@/lib/accounts";
import { currentUser } from "@/lib/session";
import { SignInForm } from "./sign-in-form";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { Wordmark } from "@/components/ui/primitives";
import Link from "next/link";

export const instant = false;
export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={<p className="p-8">Loading sign-in…</p>}>
      <SignIn searchParams={searchParams} />
    </Suspense>
  );
}

async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await currentUser();
  if (user) redirect("/app/projects");
  const query = await searchParams;
  const available = staffConfigured() || countUsers() > 0;
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-5xl gap-10 px-5 py-10 md:grid-cols-2 md:items-center">
      <div>
        <Link href="/"><Wordmark /></Link>
        <h1 className="mt-8 text-4xl tracking-tight">Private production record.</h1>
        <p className="mt-4 text-muted">Sign-in is for people who have been given a project. The public site does not create accounts.</p>
      </div>
      <div>
        <div className="mb-6"><ThemeToggle /></div>
        {available ? (
          <SignInForm nextPath={query.next ?? "/app/projects"} />
        ) : (
          <p>Staff sign-in is not configured on this server. Set the operator email and password before anyone can open the workspace.</p>
        )}
      </div>
    </main>
  );
}
