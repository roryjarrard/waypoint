import { Suspense } from "react";
import { redirect } from "next/navigation";

import { ProjectCard } from "@/components/ProjectCard";
import { CreateProjectForm } from "@/components/CreateProjectForm";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getProjectsByOwnerId, getTasksByProjectIdForOwner } from "@/lib/data";
import { createProjectAction } from "@/lib/actions/create-project";

type ProjectsGridProps = {
  userId: string;
};

async function ProjectsGrid({ userId }: ProjectsGridProps) {
  const projects = await getProjectsByOwnerId(userId);

  if (projects.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        No projects yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {await Promise.all(
        projects.map(async (project) => {
          const projectTasks = await getTasksByProjectIdForOwner(
            userId,
            project.id,
          );

          const completedTaskCount = projectTasks.filter(
            (task) => task.status === "done",
          ).length;

          return (
            <ProjectCard
              key={project.id}
              project={project}
              completedTaskCount={completedTaskCount}
              totalTaskCount={projectTasks.length}
            />
          );
        }),
      )}
    </div>
  );
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?returnTo=/dashboard");
  }

  return (
    <main className="flex flex-1 flex-col bg-canvas text-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col items-start gap-5 border-b border-outline pb-6 sm:flex-row sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Projects
            </h1>
            <p className="mt-2 text-base leading-7 text-muted">
              An overview of your active projects and their progress.
            </p>
          </div>

          <div className="shrink-0">
            <CreateProjectForm action={createProjectAction} />
          </div>
        </header>

        <Suspense
          fallback={
            <p className="text-sm text-muted">Loading your projects...</p>
          }
        >
          <ProjectsGrid userId={user.id} />
        </Suspense>
      </div>
    </main>
  );
}
