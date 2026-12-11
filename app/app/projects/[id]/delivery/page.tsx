import { notFound } from "next/navigation";
import { recordDeliveryAction, refreshGrantAction } from "@/lib/actions/workspace";
import { can } from "@/lib/authz";
import { deliveries, overviewFor, roleFor } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { ActionForm } from "@/components/production/action-form";

export const instant = false;

export default async function DeliveryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ grant?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const role = roleFor(user.id, id);
  const overview = overviewFor(user.id, id);
  if (!role || !overview) notFound();
  const files = deliveries(id);
  return (
    <div className="grid max-w-3xl gap-8">
      <div>
        <h2 className="text-2xl tracking-tight">Delivery</h2>
        <p className="mt-2 text-[15px] text-muted">A master and a proxy are different files. This server stores up to 32 MB and records the hash and size. It does not claim a codec, frame size, or duration unless inspection ran.</p>
      </div>
      {overview.blockers.length > 0 ? (
        <ul className="space-y-2">
          {overview.blockers.map((blocker) => (
            <li key={blocker} className="border-t border-border py-2">{blocker}</li>
          ))}
        </ul>
      ) : (
        <p>Release checks are clear for the latest cut.</p>
      )}
      {can(role, "delivery:write") ? (
        <ActionForm action={recordDeliveryAction.bind(null, id)} submit="Store delivery file">
          <label className="text-[14px]">Kind
            <select name="kind" className="field mt-2" defaultValue="master">
              <option value="master">Master</option>
              <option value="proxy">Proxy</option>
            </select>
          </label>
          <label className="text-[14px]">File<input name="file" type="file" accept="video/mp4,video/webm,video/quicktime" className="mt-2 block" /></label>
        </ActionForm>
      ) : null}
      <ul className="space-y-4">
        {files.map((file) => (
          <li key={file.id} className="border-t border-border pt-4 text-[14px]">
            <p className="font-medium">{file.kind === "master" ? "Master" : "Proxy"} · {file.filename}</p>
            <p className="mt-1 text-muted">{file.byte_size} bytes · {file.preset}</p>
            <p className="mt-1 font-mono text-[12px] break-all">{file.sha256}</p>
            <p className="mt-2 text-muted">{file.inspection}</p>
            <form action={refreshGrantAction.bind(null, id)} className="mt-3">
              <input type="hidden" name="mediaId" value={file.media_id} />
              <input type="hidden" name="returnTo" value="delivery" />
              <button className="btn btn-secondary" type="submit">Refresh private link</button>
            </form>
            {query.grant ? (
              <p className="mt-3">
                <a href={`/api/media/${query.grant}?download=1`}>Download the refreshed link</a>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
