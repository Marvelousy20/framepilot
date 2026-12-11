import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { brand } from "@/config/brand";
import { currentUser } from "@/lib/session";
import { SignUpForm } from "./sign-up-form";
import { Container } from "@/components/ui/primitives";

export const instant = false;
export const metadata: Metadata = {
  title: "Create your first video",
  description: `Create a ${brand.name} account and start a video from a topic. Signing up does not start a subscription or render a file.`,
  robots: { index: false, follow: false },
  alternates: { canonical: "/sign-up" },
};

export default function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-muted">Loading…</p>}>
      <SignUp searchParams={searchParams} />
    </Suspense>
  );
}

async function SignUp({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await currentUser();
  const query = await searchParams;
  const nextPath = query.next ?? "/app/videos/new";
  if (user) redirect(nextPath.startsWith("/app") ? nextPath : "/app/videos");
  return (
    <Container className="grid gap-10 py-16 md:grid-cols-2 md:py-28">
      <div>
        <p className="font-mono text-[12px] text-muted">Create a video</p>
        <h1 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">Start with an account.</h1>
        <p className="mt-4 max-w-[42ch] text-muted">
          Then you enter a topic and a word count. That saves the video and estimates the narration. It does not start a subscription, and it does not render a file.
        </p>
        <p className="mt-4 text-muted">
          Already have an account? <Link href={`/sign-in?next=${encodeURIComponent(nextPath)}`} className="text-foreground underline decoration-border underline-offset-4">Sign in</Link>.
        </p>
      </div>
      <SignUpForm nextPath={nextPath} />
    </Container>
  );
}
