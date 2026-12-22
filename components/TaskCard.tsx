import type { Task } from "@/lib/types";

import { EditTaskForm } from "./EditTaskForm";
import { TaskPriorityBadge } from "./TaskPriorityBadge";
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
    <li className="rounded-xl border border-outline bg-surface p-4 sm:p-5">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold wrap-break-word text-ink">
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-sm leading-6 wrap-break-word text-muted">
              {task.description}
            </p>
          )}
        </div>

        <div className="min-w-0 sm:max-w-52">
          <TaskStatusSelect
            status={task.status}
            taskTitle={task.title}
            statusAction={statusAction}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-t border-outline pt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
          <TaskPriorityBadge priority={task.priority} />

          {task.dueDate && (
            <span className="text-xs text-muted">
              Due{" "}
              <time dateTime={task.dueDate}>
                {new Date(task.dueDate).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </time>
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-wrap items-start gap-1">
          <EditTaskForm task={task} action={editAction} />
          <DeleteTaskButton
            projectId={projectId}
            taskId={task.id}
            taskTitle={task.title}
          />
        </div>
      </div>
    </li>
  );
}
