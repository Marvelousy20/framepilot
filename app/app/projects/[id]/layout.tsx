import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { userFromToken } from "@/lib/accounts";
import { sessionCookie } from "@/lib/session";
import { overviewFor } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { ProjectNav } from "@/components/production/project-nav";
import { StatusLabel } from "@/components/ui/primitives";
import { projectStatusLabel, projectStatusTone } from "@/lib/workflow";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const token = (await cookies()).get(sessionCookie)?.value;
  const user = token ? userFromToken(token) : null;
  const overview = user ? overviewFor(user.id, id) : null;
  return {
    title: overview?.project.title ?? "Project",
    robots: { index: false, follow: false },
  };
}

export default function ProjectLayout({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading project…</p>}>
      <Frame params={params}>{children}</Frame>
    </Suspense>
  );
}

async function Frame({ children, params }: { children: ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const overview = overviewFor(user.id, id);
  if (!overview) notFound();
  return (
    <div className="md:grid md:grid-cols-[220px_minmax(0,1fr)]">
      <ProjectNav id={id} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 md:px-8">
          <div>
            <p className="font-mono text-[12px] text-muted">Project</p>
            <h1 className="text-2xl tracking-tight">{overview.project.title}</h1>
          </div>
          <StatusLabel tone={projectStatusTone(overview.status)}>{projectStatusLabel[overview.status]}</StatusLabel>
        </div>
        <div className="px-4 py-6 md:px-8">{children}</div>
      </div>
    </div>
  );
}
