"use client";

import { useState, useTransition } from "react";
import type { Task } from "@/lib/types";

const statusValues = {
  todo: "TODO",
  "in-progress": "IN_PROGRESS",
  done: "DONE",
} as const satisfies Record<Task["status"], string>;

type TaskStatusSelectProps = {
  status: Task["status"];
  taskTitle: string;
  statusAction: (status: string) => Promise<{ error: string | null }>;
};

export function TaskStatusSelect({
  status,
  taskTitle,
  statusAction,
}: TaskStatusSelectProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function saveStatus(nextStatus: string) {
    setError(null);

    startTransition(async () => {
      try {
        const result = await statusAction(nextStatus);
        setError(result.error);
      } catch {
        setError("Could not update the task status. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <select
        aria-label={`Status for ${taskTitle}`}
        value={statusValues[status]}
        disabled={isPending}
        onChange={(event) => saveStatus(event.currentTarget.value)}
        className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-950 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      >
        <option value="TODO">Todo</option>
        <option value="IN_PROGRESS">In progress</option>
        <option value="DONE">Done</option>
      </select>
      {isPending && (
        <span role="status" className="text-xs">
          Saving…
        </span>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
