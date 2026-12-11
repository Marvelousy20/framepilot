import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { brand } from "@/config/brand";
import { currentUser } from "@/lib/session";
import { SignInForm } from "./sign-in-form";
import { Container } from "@/components/ui/primitives";

export const instant = false;
export const metadata: Metadata = {
  title: "Sign in",
  description: `Sign in to your ${brand.name} account and return to your videos.`,
  robots: { index: false, follow: false },
};

export default function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-muted">Loading sign-in…</p>}>
      <SignIn searchParams={searchParams} />
    </Suspense>
  );
}

async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await currentUser();
  if (user) redirect("/app/videos");
  const query = await searchParams;
  return (
    <Container className="grid gap-10 py-16 md:grid-cols-2 md:py-28">
      <div>
        <p className="font-mono text-[12px] text-muted">Sign in</p>
        <h1 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">Return to your videos.</h1>
        <p className="mt-4 text-muted">
          Use the email and password for your account. New here? <Link href="/sign-up?next=/app/videos/new" className="text-foreground underline decoration-border underline-offset-4">Create your first video</Link>.
        </p>
      </div>
      <SignInForm nextPath={query.next ?? "/app/videos"} />
    </Container>
  );
}
