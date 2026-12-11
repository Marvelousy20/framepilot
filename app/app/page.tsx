import type { Metadata } from "next";
import Link from "next/link";
import { listProductions, productionStatusLabel } from "@/lib/productions";
import { requireUser } from "@/lib/session";
import { formatSpokenLength } from "@/config/production";
import { Arrow, Button } from "@/components/ui/primitives";

export const instant = false;
export const metadata: Metadata = { title: "Overview", robots: { index: false, follow: false } };

export default async function OverviewPage() {
  const user = await requireUser();
  const videos = listProductions(user.id);
  const latest = videos[0];
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <p className="font-mono text-[12px] text-muted">Overview</p>
      <h1 className="mt-3 text-3xl tracking-tight">Hello, {user.name}.</h1>
      <p className="mt-4 max-w-xl text-[15px] leading-6 text-muted">
        A video starts with a topic and a word count. Research, narration, footage and rendering are not connected, so nothing beyond that idea is produced.
      </p>
      <div className="mt-8">
        <Button href="/app/videos/new">
          Create a video <Arrow />
        </Button>
      </div>
      <h2 className="mt-12 text-xl tracking-tight">Latest</h2>
      {latest ? (
        <p className="mt-3">
          <Link href={`/app/videos/${latest.id}`} className="underline decoration-border underline-offset-4">{latest.topic}</Link>
          <span className="mt-1 block text-[14px] text-muted">
            {productionStatusLabel[latest.status]} · about {formatSpokenLength(latest.estimated_ms)} of narration
          </span>
        </p>
      ) : (
        <p className="mt-3 text-muted">No videos yet.</p>
      )}
      <p className="mt-6">
        <Link href="/app/videos" className="text-[14px] underline decoration-border underline-offset-4">My videos</Link>
      </p>
    </div>
  );
}
