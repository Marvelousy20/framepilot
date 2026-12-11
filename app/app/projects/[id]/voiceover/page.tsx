import { notFound } from "next/navigation";
import { confirmVoiceoverAction, retryInspectionAction, saveTranscriptAction, uploadVoiceoverAction } from "@/lib/actions/workspace";
import { can } from "@/lib/authz";
import { jobsFor, mediaFile, roleFor, segments, voiceovers } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { ActionForm } from "@/components/production/action-form";

export const instant = false;

export default async function VoiceoverPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  if (!role) notFound();
  const versions = voiceovers(id);
  const latest = versions[0];
  const lines = latest ? segments(latest.id) : [];
  const file = latest?.media_id ? mediaFile(latest.media_id, id) : undefined;
  const jobs = jobsFor(id);
  return (
    <div className="grid max-w-3xl gap-8">
      <div>
        <h2 className="text-2xl tracking-tight">Voiceover</h2>
        <p className="mt-2 text-[15px] text-muted">Upload the recorded read. Confirming it records that this file matches the locked script. It does not create word timings. Without a confirmed file, guide timings stay provisional. Word-level alignment is not connected.</p>
      </div>
      {file?.duplicate_of ? <p className="text-[14px]">This file matches an earlier upload ({file.duplicate_of}). Repeated use is flagged, not rejected.</p> : null}
      {jobs[0] ? (
        <p className="text-[14px] text-muted">
          Inspection {jobs[0].status}. {jobs[0].error}
        </p>
      ) : null}
      {can(role, "vo:write") ? (
        <>
          <ActionForm action={uploadVoiceoverAction.bind(null, id)} submit="Upload voiceover">
            <label className="text-[14px]" htmlFor="file">Audio file, up to 32 MB
              <input id="file" name="file" type="file" accept="audio/*,.wav,.mp3,.m4a,.aac" className="mt-2 block" />
            </label>
          </ActionForm>
          <ActionForm action={saveTranscriptAction.bind(null, id)} submit="Save transcript">
            <label className="text-[14px]" htmlFor="transcript">One spoken line per row. Timings are left empty.
              <textarea id="transcript" name="transcript" className="field mt-2" defaultValue={latest?.transcript ?? ""} />
            </label>
          </ActionForm>
          <form action={confirmVoiceoverAction.bind(null, id)}>
            <button className="btn btn-primary" type="submit">Confirm file against locked script</button>
          </form>
          {file ? (
            <form action={retryInspectionAction.bind(null, id)}>
              <input type="hidden" name="mediaId" value={file.id} />
              <button className="btn btn-secondary" type="submit">Retry inspection</button>
            </form>
          ) : null}
        </>
      ) : null}
      <section>
        <h3 className="text-lg">Versions</h3>
        <ul className="mt-3 space-y-3 text-[14px]">
          {versions.map((version) => (
            <li key={version.id} className="border-t border-border pt-3">
              <span className="font-mono text-[12px]">{version.alignment}</span>
              <p className="text-muted">{version.confirmed_at ? `Confirmed ${version.confirmed_at}` : "Not confirmed"} · script {version.script_version_id ?? "none"}</p>
            </li>
          ))}
        </ul>
      </section>
      {lines.length > 0 ? (
        <ol className="space-y-2 text-[14px]">
          {lines.map((line, index) => (
            <li key={line.id}>
              {index + 1}. {line.text} <span className="text-muted">Untimed, needs review.</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
