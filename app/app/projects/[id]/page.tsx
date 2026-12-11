import { notFound } from "next/navigation";
import { inviteAction } from "@/lib/actions/workspace";
import { overviewFor, projectMembers, roleFor } from "@/lib/projects";
import { can } from "@/lib/authz";
import { requireUser } from "@/lib/session";
import { formatRecordedAt, labelAction } from "@/lib/timecode";
import { ActionForm } from "@/components/production/action-form";
import { roles } from "@/lib/authz";

export const instant = false;

export default async function OverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const overview = overviewFor(user.id, id);
  const role = roleFor(user.id, id);
  if (!overview || !role) notFound();
  const members = projectMembers(id);
  return (
    <div className="grid gap-10">
      <section>
        <p className="font-mono text-[12px] text-muted">Next action</p>
        <p className="mt-2 max-w-2xl text-xl leading-8">{overview.next}</p>
        {overview.scriptDrafting ? (
          <p className="mt-3 text-[14px] text-muted">A revised script is in draft. Lock it before treating the new words as the clock.</p>
        ) : null}
        {overview.guideStale ? <p className="mt-3 text-[14px] text-review">{overview.guideStale}</p> : null}
      </section>
      {overview.blockers.length > 0 ? (
        <section>
          <h2 className="text-lg tracking-tight">Release blockers</h2>
          <ul className="mt-3 space-y-2">
            {overview.blockers.map((blocker) => (
              <li key={blocker} className="border-t border-border py-2 text-[15px]">
                {blocker}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p>The release checks for the latest cut are clear. Store the master from Delivery when you are ready.</p>
      )}
      {overview.diff.length > 0 ? (
        <section>
          <h2 className="text-lg tracking-tight">Guide changes since the previous version</h2>
          <ul className="mt-3 space-y-1 font-mono text-[13px]">
            {overview.diff.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        <h2 className="text-lg tracking-tight">People</h2>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {members.map((member) => (
            <li key={member.user_id} className="flex justify-between py-3 text-[14px]">
              <span>
                {member.name} · {member.email}
              </span>
              <span className="text-muted">{member.role}</span>
            </li>
          ))}
        </ul>
      </section>
      {can(role, "member:invite") ? (
        <ActionForm action={inviteAction.bind(null, id)} submit="Invite">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-[14px]" htmlFor="invite-name">
              Name
              <input id="invite-name" name="name" required className="field mt-2" />
            </label>
            <label className="text-[14px]" htmlFor="invite-email">
              Email
              <input id="invite-email" name="email" type="email" required className="field mt-2" />
            </label>
            <label className="text-[14px]" htmlFor="invite-role">
              Role
              <select id="invite-role" name="role" className="field mt-2" defaultValue="editor">
                {roles.filter((item) => item !== "owner" && item !== "admin").map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </ActionForm>
      ) : null}
      <section>
        <h2 className="text-lg tracking-tight">Recent record</h2>
        <ul className="mt-3 space-y-2 font-mono text-[12px] text-muted">
          {overview.events.length === 0 ? <li>Nothing has been recorded yet.</li> : null}
          {overview.events.map((event) => (
            <li key={`${event.action}-${event.created_at}`}>
              {formatRecordedAt(event.created_at)} · {labelAction(event.action)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
