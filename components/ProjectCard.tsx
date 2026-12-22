import Link from "next/link";
import type { Project } from "@/lib/types";

type ProjectCardProps = {
  project: Project;
  completedTaskCount: number;
  totalTaskCount: number;
};

export function ProjectCard({
  project,
  completedTaskCount,
  totalTaskCount,
}: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="flex h-full flex-col gap-3 rounded-xl border border-outline bg-surface p-4 sm:p-5"
    >
      <h2 className="rounded-sm text-lg font-semibold wrap-break-word text-ink hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        {project.name}
      </h2>
      <p className="text-sm leading-6 wrap-break-word text-muted">
        {project.description}
      </p>
      <p className="mt-auto border-t border-outline pt-3 text-sm text-muted">
        {totalTaskCount === 0
          ? "No tasks yet"
          : `${completedTaskCount} of ${totalTaskCount} tasks complete`}
      </p>
    </Link>
  );
}
