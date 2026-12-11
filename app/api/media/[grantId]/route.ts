import { readFileSync } from "node:fs";
import { currentUser } from "@/lib/session";
import { resolveGrant } from "@/lib/media";

export async function GET(request: Request, context: { params: Promise<{ grantId: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Sign in required.", { status: 401 });
  const { grantId } = await context.params;
  const grant = resolveGrant(user.id, grantId);
  if (grant.status === "missing") return new Response("Not found.", { status: 404 });
  if (grant.status === "expired") return new Response("This link has expired.", { status: 403 });
  const bytes = readFileSync(grant.path);
  const download = new URL(request.url).searchParams.get("download") === "1";
  const filename = grant.filename.replace(/["\r\n]/g, "");
  return new Response(bytes, {
    headers: {
      "Content-Type": grant.mime,
      "Content-Length": String(bytes.length),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
