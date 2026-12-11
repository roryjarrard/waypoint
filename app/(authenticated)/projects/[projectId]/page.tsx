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
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <Link
        href="/dashboard"
        className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
      >
        &larr; Back to dashboard
      </Link>

      <ProjectDetailView project={project}>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {project.name}
          </h1>
          <p className="text-base leading-7 text-zinc-600 dark:text-zinc-400">
            {project.description}
          </p>
        </div>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Tasks
            </h2>
            <CreateTaskForm action={createTaskAction} />
          </div>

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
    </main>
  );
}
