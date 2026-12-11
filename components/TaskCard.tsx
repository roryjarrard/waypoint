import type { Task } from "@/lib/types";

import { EditTaskForm } from "./EditTaskForm";
import { TaskPriorityBadge } from "./TaskPriorityBadge";
import { TaskStatusBadge } from "./TaskStatusBadge";
import { DeleteTaskButton } from "./DeleteTaskButton";
import { ComponentProps } from "react";
import { TaskStatusSelect } from "./TaskStatusSelect";

type TaskCardProps = {
  task: Task;
  projectId: string;
  editAction: ComponentProps<typeof EditTaskForm>["action"];
  statusAction: (status: string) => Promise<{ error: string | null }>;
};

export function TaskCard({
  task,
  projectId,
  editAction,
  statusAction,
}: TaskCardProps) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium text-zinc-950 dark:text-zinc-50">
          {task.title}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <TaskStatusSelect
            status={task.status}
            taskTitle={task.title}
            statusAction={statusAction}
          />
          <TaskPriorityBadge priority={task.priority} />
          <EditTaskForm task={task} action={editAction} />
        </div>
      </div>
      <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        {task.description}
      </p>
      {task.dueDate && (
        <p className="text-xs text-zinc-500 dark:text-zinc-500">
          Due{" "}
          {new Date(task.dueDate).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
        </p>
      )}

      <div className="self-start">
        <DeleteTaskButton
          projectId={projectId}
          taskId={task.id}
          taskTitle={task.title}
        />
      </div>
    </li>
  );
}
