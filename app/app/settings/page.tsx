import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { requireUser } from "@/lib/session";

export const instant = false;
export const metadata: Metadata = { title: "Settings", robots: { index: false, follow: false } };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <h1 className="text-3xl tracking-tight">Settings</h1>
      <p className="mt-4">Signed in as {user.name}, {user.email}.</p>
      <p className="mt-4 text-[15px] text-muted">
        People are invited from a project overview. Public enquiries are addressed to {brand.email} and read from the intake queue. This server does not relay them through a mail provider. Transcription, model suggestions and object storage are not connected. Uploads stop at 32 MB. ffprobe, if missing, leaves duration and codec unmeasured.
      </p>
    </div>
  );
}
