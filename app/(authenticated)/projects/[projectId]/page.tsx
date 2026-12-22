import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ProjectDetailView } from "@/components/ProjectDetailView";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import {
  getProjectByIdForOwner,
  getTasksByProjectIdForOwner,
} from "@/lib/data";
import { CreateTaskForm } from "@/components/CreateTaskForm";
import { schema } from "@/lib/graphql/schema";
import { createGraphQLContext } from "@/lib/graphql/context";
import { graphql } from "graphql";
import { revalidatePath } from "next/cache";
import { TaskCard } from "@/components/TaskCard";
import { TaskList } from "@/components/TaskList";

export default async function ProjectDetailPage({
  params,
}: PageProps<"/projects/[projectId]">) {
  const { projectId } = await params;
  const projectPath = `/projects/${projectId}`;

  async function createTaskAction(
    _previousState: { error: string | null },
    formData: FormData,
  ): Promise<{ error: string | null }> {
    "use server";

    const title = formData.get("title");
    const description = formData.get("description");
    const priority = formData.get("priority");
    const dueDate = formData.get("dueDate");

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof dueDate !== "string" ||
      (priority !== "LOW" && priority !== "MEDIUM" && priority !== "HIGH")
    ) {
      return { error: "Invalid task form submission." };
    }

    const result = await graphql({
      schema,
      source: `mutation CreateTask($input: CreateTaskInput!) {
        createTask(input: $input) { id }
      }`,
      variableValues: {
        input: {
          projectId,
          title,
          description,
          priority,
          dueDate: dueDate || null,
        },
      },
      contextValue: await createGraphQLContext(),
    });

    const error = result.errors?.[0];

    if (error) {
      const code = error.extensions.code;

      if (code === "BAD_USER_INPUT" || code === "NOT_FOUND") {
        return { error: error.message };
      }

      return { error: "Could not create the task. Please try again." };
    }

    revalidatePath(projectPath);
    return { error: null };
  }

  async function updateTaskAction(
    taskId: string,
    _previousState: { error: string | null },
    formData: FormData,
  ): Promise<{ error: string | null }> {
    "use server";

    const title = formData.get("title");
    const description = formData.get("description");
    const status = formData.get("status");
    const priority = formData.get("priority");
    const dueDate = formData.get("dueDate");

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof dueDate !== "string" ||
      (status !== "TODO" && status !== "IN_PROGRESS" && status !== "DONE") ||
      (priority !== "LOW" && priority !== "MEDIUM" && priority !== "HIGH")
    ) {
      return { error: "Invalid task form submission." };
    }

    const result = await graphql({
      schema,
      source: `mutation UpdateTask($id: ID!, $input: UpdateTaskInput!) {
      updateTask(id: $id, input: $input) { id }
    }`,
      variableValues: {
        id: taskId,
        input: {
          title,
          description,
          status,
          priority,
          dueDate: dueDate || null,
        },
      },
      contextValue: await createGraphQLContext(),
    });

    const error = result.errors?.[0];

    if (error) {
      const code = error.extensions.code;

      if (code === "BAD_USER_INPUT" || code === "NOT_FOUND") {
        return { error: error.message };
      }

      return { error: "Could not update the task. Please try again." };
    }

    revalidatePath(projectPath);
    return { error: null };
  }

  async function updateTaskStatusAction(
    taskId: string,
    status: string,
  ): Promise<{ error: string | null }> {
    "use server";

    if (status !== "TODO" && status !== "IN_PROGRESS" && status !== "DONE") {
      return { error: "Invalid task status." };
    }

    const result = await graphql({
      schema,
      source: `mutation UpdateTaskStatus($id: ID!, $input: UpdateTaskInput!) {
      updateTask(id: $id, input: $input) { id }
    }`,
      variableValues: {
        id: taskId,
        input: { status },
      },
      contextValue: await createGraphQLContext(),
    });

    const error = result.errors?.[0];

    if (error) {
      const code = error.extensions.code;

      if (code === "BAD_USER_INPUT" || code === "NOT_FOUND") {
        return { error: error.message };
      }

      return { error: "Could not update the task status. Please try again." };
    }

    revalidatePath(projectPath);
    return { error: null };
  }

  const user = await getCurrentUser();

  if (!user) {
    const returnTo = encodeURIComponent(`/projects/${projectId}`);
    redirect(`/login?returnTo=${returnTo}`);
  }

  const project = await getProjectByIdForOwner(user.id, projectId);

  if (!project) {
    notFound();
  }

  const projectTasks = await getTasksByProjectIdForOwner(user.id, project.id);

  return (
    <main className="flex flex-1 flex-col bg-canvas text-ink">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/dashboard"
          className="self-start rounded-sm text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          &larr; Back to dashboard
        </Link>

        <ProjectDetailView project={project}>
          <header className="flex flex-col items-start gap-5 border-b border-outline pb-6 sm:flex-row sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold tracking-tight wrap-break-word sm:text-4xl">
                {project.name}
              </h1>

              {project.description && (
                <p className="mt-2 max-w-2xl leading-7 wrap-break-word text-muted">
                  {project.description}
                </p>
              )}
            </div>

            <div className="shrink-0">
              <CreateTaskForm action={createTaskAction} />
            </div>
          </header>

          <section
            aria-labelledby="project-tasks-heading"
            className="flex flex-col gap-4"
          >
            <h2
              id="project-tasks-heading"
              className="text-xl font-semibold tracking-tight"
            >
              Tasks
            </h2>

            {projectTasks.length === 0 ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                No tasks yet.
              </p>
            ) : (
              <TaskList
                entries={projectTasks.map((task) => ({
                  task,
                  card: (
                    <TaskCard
                      task={task}
                      projectId={project.id}
                      editAction={updateTaskAction.bind(null, task.id)}
                      statusAction={updateTaskStatusAction.bind(null, task.id)}
                    />
                  ),
                }))}
              />
            )}
          </section>
        </ProjectDetailView>
      </div>
    </main>
  );
}
