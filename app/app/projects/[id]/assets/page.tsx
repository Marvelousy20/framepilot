import { notFound } from "next/navigation";
import { addAssetAction, decideAssetAction } from "@/lib/actions/workspace";
import { can } from "@/lib/authz";
import { assets, evidenceFor, roleFor } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { assetStateLabel, assetStates, assetTone } from "@/lib/workflow";
import { ActionForm } from "@/components/production/action-form";
import { StatusLabel } from "@/components/ui/primitives";

export const instant = false;

export default async function AssetsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  if (!role) notFound();
  const rows = assets(id);
  return (
    <div className="grid max-w-3xl gap-8">
      <div>
        <h2 className="text-2xl tracking-tight">Asset ledger</h2>
        <p className="mt-2 text-[15px] text-muted">Evidence recorded is neutral. Permission confirmed is a separate human decision. An editor cannot set that state.</p>
      </div>
      {can(role, "asset:write") ? (
        <ActionForm action={addAssetAction.bind(null, id)} submit="Add asset">
          <label className="text-[14px]">Label<input name="label" required className="field mt-2" /></label>
          <label className="text-[14px]">Provider / owner<input name="provider" className="field mt-2" /></label>
          <label className="text-[14px]">Source URL<input name="sourceUrl" className="field mt-2" /></label>
          <label className="text-[14px]">Stated terms<textarea name="statedTerms" className="field mt-2" /></label>
          <label className="text-[14px]">Attribution<input name="attribution" className="field mt-2" /></label>
          <label className="text-[14px]">Planned use<input name="plannedUse" className="field mt-2" /></label>
        </ActionForm>
      ) : null}
      <ul className="space-y-8">
        {rows.map((asset) => {
          const notes = evidenceFor(asset.id);
          return (
            <li key={asset.id} className="border-t border-border pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg">{asset.label}</h3>
                <StatusLabel tone={assetTone(asset.state)}>{assetStateLabel[asset.state]}</StatusLabel>
              </div>
              <p className="mt-2 text-[14px] text-muted">{asset.provider || "Provider not recorded"} · {asset.source_url || "No URL"}</p>
              <p className="mt-2 text-[14px]">{asset.stated_terms || "No stated terms."}</p>
              {notes.map((note) => (
                <p key={note.created_at} className="mt-2 text-[14px] text-muted">{note.body}</p>
              ))}
              {can(role, "asset:write") ? (
                <div className="mt-4">
                  <ActionForm action={decideAssetAction.bind(null, id)} submit="Record decision">
                    <input type="hidden" name="assetId" value={asset.id} />
                    <label className="text-[14px]">State
                      <select name="state" className="field mt-2" defaultValue={asset.state}>
                        {assetStates.map((state) => (
                          <option key={state} value={state}>{assetStateLabel[state]}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[14px]">Note<textarea name="note" className="field mt-2" /></label>
                    <label className="text-[14px]">Replacement asset, if holding this one
                      <select name="replacementAssetId" className="field mt-2" defaultValue="">
                        <option value="">None</option>
                        {rows.filter((item) => item.id !== asset.id).map((item) => (
                          <option key={item.id} value={item.id}>{item.label}</option>
                        ))}
                      </select>
                    </label>
                  </ActionForm>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
