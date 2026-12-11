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
  title: "Get started",
  description: `Create a ${brand.name} account. Signing up does not start a subscription.`,
  robots: { index: false, follow: false },
  alternates: { canonical: "/sign-up" },
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-muted">Loading…</p>}>
      <SignUp />
    </Suspense>
  );
}

async function SignUp() {
  const user = await currentUser();
  if (user) redirect("/app/projects");
  return (
    <Container className="grid gap-10 py-16 md:grid-cols-2 md:py-28">
      <div>
        <p className="font-mono text-[12px] text-muted">Get started</p>
        <h1 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05] tracking-tight">Create a workspace.</h1>
        <p className="mt-4 max-w-[42ch] text-muted">
          An account lets you open a project, store a script and a voiceover, write a guide and invite an editor. It does not start a subscription and it does not ask for a card.
        </p>
        <p className="mt-4 text-muted">
          Already have an account? <Link href="/sign-in" className="text-foreground underline decoration-border underline-offset-4">Sign in</Link>.
        </p>
      </div>
      <SignUpForm />
    </Container>
  );
}
