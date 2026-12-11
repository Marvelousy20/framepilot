import type { Metadata } from "next";
import { Suspense } from "react";
import { createProjectAction } from "@/lib/actions/workspace";
import { listProjects } from "@/lib/projects";
import { requireUser } from "@/lib/session";
import { ActionForm } from "@/components/production/action-form";
import { EmptyState, StatusLabel } from "@/components/ui/primitives";
import { projectStatusLabel, projectStatusTone } from "@/lib/workflow";
import Link from "next/link";

export const instant = false;
export const metadata: Metadata = { title: "Projects", robots: { index: false, follow: false } };

export default function ProjectsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading projects…</p>}>
      <Projects />
    </Suspense>
  );
}

async function Projects() {
  const user = await requireUser();
  const projects = listProjects(user.id);
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-8 md:px-8">
      <div>
        <h1 className="text-3xl tracking-tight">Projects</h1>
        <p className="mt-2 max-w-xl text-[15px] text-muted">A project holds one video: the script, the voiceover, the guide, the footage and the review.</p>
      </div>
      {projects.length === 0 ? (
        <EmptyState title="No projects yet.">
          Create the first one with the video’s title. The script and the voiceover are added inside the project.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/app/projects/${project.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <span>
                  <span className="block text-lg tracking-tight">{project.title}</span>
                  <span className="mt-1 block text-[14px] text-muted">{project.next}</span>
                </span>
                <StatusLabel tone={projectStatusTone(project.status)}>{projectStatusLabel[project.status]}</StatusLabel>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ActionForm action={createProjectAction} submit="Create project">
        <label className="block text-[14px] font-medium" htmlFor="title">
          Project title
          <input id="title" name="title" required className="field mt-2" />
        </label>
      </ActionForm>
    </div>
  );
}
