import { notFound } from "next/navigation";
import { addClaimAction, decideClaimAction } from "@/lib/actions/workspace";
import { can } from "@/lib/authz";
import { claimDecisions, claims, roleFor } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { ActionForm } from "@/components/production/action-form";

export const instant = false;

export default async function ClaimsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  if (!role) notFound();
  const rows = claims(id) as Array<{ id: string; statement: string; location: string; source_url: string; excerpt: string; decision: string; competing: string }>;
  return (
    <div className="grid max-w-3xl gap-8">
      <div>
        <h2 className="text-2xl tracking-tight">Claims</h2>
        <p className="mt-2 text-[15px] text-muted">Link a sentence in the script to a source you supply. Nothing here invents a citation. A model is not connected.</p>
      </div>
      {can(role, "claim:write") ? (
        <ActionForm action={addClaimAction.bind(null, id)} submit="Add claim">
          <label className="text-[14px]" htmlFor="statement">Claim<textarea id="statement" name="statement" required className="field mt-2" /></label>
          <label className="text-[14px]" htmlFor="location">Script location<input id="location" name="location" className="field mt-2" /></label>
          <label className="text-[14px]" htmlFor="sourceUrl">Source URL<input id="sourceUrl" name="sourceUrl" className="field mt-2" /></label>
          <label className="text-[14px]" htmlFor="excerpt">Excerpt<textarea id="excerpt" name="excerpt" className="field mt-2" /></label>
          <label className="text-[14px]" htmlFor="context">Date and context<input id="context" name="context" className="field mt-2" /></label>
          <label className="text-[14px]" htmlFor="competing">Competing account<textarea id="competing" name="competing" className="field mt-2" /></label>
        </ActionForm>
      ) : null}
      <ul className="space-y-6">
        {rows.map((claim) => (
          <li key={claim.id} className="border-t border-border pt-4">
            <p>{claim.statement}</p>
            <p className="mt-2 text-[14px] text-muted">{claim.location} {claim.source_url}</p>
            {claim.excerpt ? <p className="mt-2 text-[14px]">{claim.excerpt}</p> : null}
            <p className="mt-2 font-mono text-[12px]">Decision: {claim.decision}</p>
            {can(role, "claim:write") ? (
              <form action={decideClaimAction.bind(null, id)} className="mt-3 flex flex-wrap gap-2">
                <input type="hidden" name="claimId" value={claim.id} />
                <select name="decision" className="field max-w-xs" defaultValue={claim.decision}>
                  {claimDecisions.map((decision) => (
                    <option key={decision} value={decision}>{decision}</option>
                  ))}
                </select>
                <button className="btn btn-secondary" type="submit">Record decision</button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
