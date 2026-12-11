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
    "rounded-md border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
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

        <label className="flex items-center gap-2">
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

        <label className="flex items-center gap-2">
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

        <label className="flex items-center gap-2">
          <input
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
