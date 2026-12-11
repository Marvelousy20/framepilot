import type { Metadata } from "next";
import Link from "next/link";
import { formatSpokenLength } from "@/config/production";
import { listProductions, productionStatusLabel } from "@/lib/productions";
import { requireUser } from "@/lib/session";
import { Arrow, Button, EmptyState } from "@/components/ui/primitives";

export const instant = false;
export const metadata: Metadata = { title: "My videos", robots: { index: false, follow: false } };

export default async function VideosPage() {
  const user = await requireUser();
  const videos = listProductions(user.id);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl tracking-tight">My videos</h1>
        <Button href="/app/videos/new">
          Create a video <Arrow />
        </Button>
      </div>
      {videos.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No videos yet.">
            Start with a topic and how many words the script should be. That saves the idea and estimates the narration. It does not render a file.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border border-y border-border">
          {videos.map((video) => (
            <li key={video.id}>
              <Link href={`/app/videos/${video.id}`} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
                <span>
                  <span className="block text-lg tracking-tight">{video.topic}</span>
                  <span className="mt-1 block text-[14px] text-muted">
                    {video.word_count} words · about {formatSpokenLength(video.estimated_ms)}
                  </span>
                </span>
                <span className="font-mono text-[12px] text-muted">{productionStatusLabel[video.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
