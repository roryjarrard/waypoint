"use client";

import { Fragment, useState, type ReactNode } from "react";
import type { Task } from "@/lib/types";

type TaskListProps = {
  entries: { task: Task; card: ReactNode }[];
};

type StatusFilter = "all" | Task["status"];
type PriorityFilter = "all" | Task["priority"];
type SortOrder = "default" | "due-date";

export function TaskList({ entries }: TaskListProps) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("default");
  const [hideCompleted, setHideCompleted] = useState(false);

  const visibleEntries = entries.filter(({ task }) => {
    return (
      (status === "all" || task.status === status) &&
      (priority === "all" || task.priority === priority) &&
      (!hideCompleted || task.status !== "done")
    );
  });

  if (sortOrder === "due-date") {
    // filter() already made a copy, so sorting here leaves entries intact.
    visibleEntries.sort(({ task: first }, { task: second }) => {
      if (!first.dueDate) return second.dueDate ? 1 : 0;
      if (!second.dueDate) return -1;

      return Date.parse(first.dueDate) - Date.parse(second.dueDate);
    });
  }

  const selectClassName =
    "min-h-11 w-full rounded-lg border border-outline bg-canvas px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  const filterLabelClassName =
    "flex min-w-0 flex-[1_1_9rem] flex-col gap-1.5 text-xs font-medium text-muted";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-outline bg-surface p-3 sm:p-4">
        <label className={filterLabelClassName}>
          Status
          <select
            className={selectClassName}
            value={status}
            onChange={(event) => {
              const nextStatus = event.currentTarget.value as StatusFilter;
              setStatus(nextStatus);

              if (nextStatus === "done") {
                setHideCompleted(false);
              }
            }}
          >
            <option value="all">All statuses</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className={filterLabelClassName}>
          Priority
          <select
            className={selectClassName}
            value={priority}
            onChange={(event) =>
              setPriority(event.currentTarget.value as PriorityFilter)
            }
          >
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className={filterLabelClassName}>
          Sort by
          <select
            className={selectClassName}
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.currentTarget.value as SortOrder)
            }
          >
            <option value="default">Default order</option>
            <option value="due-date">Due date (earliest first)</option>
          </select>
        </label>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm font-medium text-ink">
          <input
            className="size-4 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            type="checkbox"
            checked={hideCompleted}
            onChange={(event) => {
              const checked = event.currentTarget.checked;
              setHideCompleted(checked);

              if (checked && status === "done") {
                setStatus("all");
              }
            }}
          />
          Hide completed
        </label>
      </div>

      {visibleEntries.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {visibleEntries.map(({ task, card }) => (
            <Fragment key={task.id}>{card}</Fragment>
          ))}
        </ul>
      ) : (
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          No tasks match the current filters.
        </p>
      )}
    </div>
  );
}
