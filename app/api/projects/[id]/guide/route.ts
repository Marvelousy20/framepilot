import { ActionError } from "@/lib/errors";
import { csv, workbook } from "@/lib/spreadsheet";
import { guideManifest, guideSheet } from "@/lib/projects";
import { currentUser } from "@/lib/session";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Sign in required.", { status: 401 });
  const { id } = await context.params;
  const format = new URL(request.url).searchParams.get("format");
  try {
    if (format === "json") {
      const manifest = guideManifest(user.id, id);
      if (!manifest) return new Response("No guide.", { status: 404 });
      return Response.json(manifest);
    }
    const sheet = guideSheet(user.id, id);
    if (!sheet) return new Response("No guide.", { status: 404 });
    if (format === "xlsx") {
      return new Response(new Uint8Array(workbook(sheet.rows)), {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": "attachment; filename=guide.xlsx",
          "Cache-Control": "private, no-store",
        },
      });
    }
    return new Response(csv(sheet.rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=guide.csv",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof ActionError) return new Response("Not found.", { status: 404 });
    throw error;
  }
}
