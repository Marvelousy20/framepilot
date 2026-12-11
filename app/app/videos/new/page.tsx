import type { Metadata } from "next";
import { narration } from "@/config/production";
import { CreateVideoForm } from "./create-video-form";

export const instant = false;
export const metadata: Metadata = { title: "Create video", robots: { index: false, follow: false } };

export default function NewVideoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <p className="font-mono text-[12px] text-muted">Create video</p>
      <h1 className="mt-3 text-3xl tracking-tight">What is the video about?</h1>
      <p className="mt-4 max-w-xl text-[15px] leading-6 text-muted">
        Two things. A topic, and how many words the script should be, between {narration.minWords} and {narration.maxWords}. You do not upload a script, a voiceover, or footage. Saving this does not research the topic or render a file.
      </p>
      <div className="mt-8">
        <CreateVideoForm />
      </div>
    </div>
  );
}
