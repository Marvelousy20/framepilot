import { notFound } from "next/navigation";
import { addCommentAction, addCutAction, approveCutAction, refreshGrantAction, resolveCommentAction } from "@/lib/actions/workspace";
import { can } from "@/lib/authz";
import { comments, cuts, linkedResolutions, projectMembers, roleFor } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { createGrant } from "@/lib/media";
import { ActionForm } from "@/components/production/action-form";
import { formatTimecode } from "@/lib/timecode";

export const instant = false;

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cut?: string; grant?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  if (!role) notFound();
  const versions = cuts(id);
  const selected = versions.find((cut) => cut.id === query.cut) ?? versions[0];
  const notes = selected ? comments(selected.id) : [];
  const linked = selected ? linkedResolutions(selected.id) : [];
  const members = projectMembers(id);
  let grantId = query.grant;
  if (selected?.media_id && !grantId) {
    grantId = createGrant(selected.media_id, user.id).id;
  }
  return (
    <div className="grid gap-8">
      <div>
        <h2 className="text-2xl tracking-tight">Review</h2>
        <p className="mt-2 max-w-2xl text-[15px] text-muted">Notes stay on the cut they were written against. Resolving a note can point at a later cut without moving the timestamp. The opening checkpoint is the first five minutes; duration is not measured unless ffprobe is installed.</p>
      </div>
      {can(role, "cut:write") ? (
        <ActionForm action={addCutAction.bind(null, id)} submit="Add cut version">
          <label className="text-[14px]">Label<input name="label" required className="field mt-2" placeholder="Opening v1" /></label>
          <label className="text-[14px]">Kind
            <select name="kind" className="field mt-2" defaultValue="opening">
              <option value="opening">Opening checkpoint</option>
              <option value="full">Full cut</option>
            </select>
          </label>
          <label className="text-[14px]">Proxy, optional, up to 32 MB<input name="file" type="file" accept="video/mp4,video/webm,video/quicktime" className="mt-2 block" /></label>
        </ActionForm>
      ) : null}
      {versions.length === 0 ? <p className="text-muted">No cut has been uploaded.</p> : null}
      <div className="flex flex-wrap gap-2">
        {versions.map((cut) => (
          <a key={cut.id} href={`/app/projects/${id}/review?cut=${cut.id}`} className="btn btn-secondary" aria-current={selected?.id === cut.id ? "page" : undefined}>
            {cut.label}
          </a>
        ))}
      </div>
      {selected ? (
        <section className="grid gap-6">
          <p className="font-mono text-[12px] text-muted">{selected.kind} · {selected.id}</p>
          {selected.media_id && grantId ? (
            <video className="aspect-video w-full bg-black" controls preload="metadata" src={`/api/media/${grantId}`} />
          ) : (
            <p className="border border-dashed border-border px-4 py-8 text-[15px] text-muted">No proxy file on this version. You can still leave a timed note.</p>
          )}
          {selected.media_id ? (
            <form action={refreshGrantAction.bind(null, id)}>
              <input type="hidden" name="mediaId" value={selected.media_id} />
              <input type="hidden" name="returnTo" value="review" />
              <button className="btn btn-secondary" type="submit">Refresh playback link</button>
            </form>
          ) : null}
          <ul className="space-y-4">
            {notes.map((note) => (
              <li key={note.id} className="border-t border-border pt-3">
                <p className="font-mono text-[12px]">{formatTimecode(note.at_ms)} · {note.resolved_at ? "Resolved" : "Open"}</p>
                <p className="mt-2">{note.body}</p>
                {note.resolution_note ? <p className="mt-2 text-[14px] text-muted">{note.resolution_note}</p> : null}
                {!note.resolved_at && can(role, "comment:write") ? (
                  <form action={resolveCommentAction.bind(null, id)} className="mt-3 grid gap-2">
                    <input type="hidden" name="commentId" value={note.id} />
                    <textarea name="resolutionNote" required className="field" placeholder="How this was resolved" />
                    <select name="resolutionCutId" className="field" defaultValue={selected.id}>
                      {versions.map((cut) => (
                        <option key={cut.id} value={cut.id}>{cut.label}</option>
                      ))}
                    </select>
                    <button className="btn btn-secondary w-fit" type="submit">Resolve on the chosen cut</button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
          {linked.length > 0 ? (
            <div>
              <h3 className="text-lg">Resolutions that point here</h3>
              <ul className="mt-2 space-y-2 text-[14px]">
                {linked.map((note) => (
                  <li key={note.id}>From another cut at {formatTimecode(note.at_ms)}: {note.resolution_note}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {can(role, "comment:write") ? (
            <ActionForm action={addCommentAction.bind(null, id)} submit="Add note">
              <input type="hidden" name="cutId" value={selected.id} />
              <label className="text-[14px]">Timecode<input name="at" required placeholder="00:07:00" className="field mt-2" /></label>
              <label className="text-[14px]">Note<textarea name="body" required className="field mt-2" /></label>
              <label className="text-[14px]">Assign
                <select name="assigneeId" className="field mt-2" defaultValue="">
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member.user_id} value={member.user_id}>{member.name}</option>
                  ))}
                </select>
              </label>
            </ActionForm>
          ) : null}
          {can(role, "cut:approve") ? (
            <form action={approveCutAction.bind(null, id)}>
              <input type="hidden" name="cutId" value={selected.id} />
              <button className="btn btn-primary" type="submit">Approve this cut</button>
            </form>
          ) : (
            <p className="text-[14px] text-muted">Approval is limited to the approver, producer, or owner.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
