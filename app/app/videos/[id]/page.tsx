import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatSpokenLength } from "@/config/production";
import { productionFor, productionStatusLabel } from "@/lib/productions";
import { requireUser } from "@/lib/session";

export const instant = false;
export const metadata: Metadata = { title: "Video", robots: { index: false, follow: false } };

const stages = [
  { title: "Topic", state: "Saved with the word count and a narration estimate." },
  { title: "Research and script", state: "Not started. No research provider is connected, so no script or sources are written." },
  { title: "Narration", state: "Not started. No voice is generated and no audio file is stored." },
  { title: "Pictures and first cut", state: "Not started. No footage is fetched and no timeline is built." },
  { title: "Review", state: "Not started. There is no preview to play." },
  { title: "Render", state: "Not started. A video is not complete until a media file exists. None does." },
] as const;

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const video = productionFor(user.id, id);
  if (!video) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <p className="text-[14px]">
        <Link href="/app/videos" className="underline decoration-border underline-offset-4">My videos</Link>
      </p>
      <p className="mt-6 font-mono text-[12px] text-muted">{productionStatusLabel[video.status]}</p>
      <h1 className="mt-3 text-3xl tracking-tight">{video.topic}</h1>
      <p className="mt-4 text-[15px] leading-6 text-muted">
        {video.word_count} words. About {formatSpokenLength(video.estimated_ms)} of narration at {video.words_per_minute} words a minute.
      </p>
      <ol className="mt-10">
        {stages.map((stage, index) => (
          <li key={stage.title} className="grid grid-cols-[3rem_1fr] gap-3 border-t border-border py-4">
            <span className="font-mono text-[12px] text-muted">0{index + 1}</span>
            <span>
              <span className="block text-lg tracking-tight">{stage.title}</span>
              <span className="mt-1 block text-[15px] leading-6 text-muted">{stage.state}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
