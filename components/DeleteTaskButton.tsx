"use client";

import { useActionState, useState } from "react";

import { deleteTaskAction } from "@/lib/actions/delete-task";

type DeleteTaskButtonProps = {
  projectId: string;
  taskId: string;
  taskTitle: string;
};

export function DeleteTaskButton(props: DeleteTaskButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${props.taskTitle}`}
        className="min-h-11 rounded-md px-3 text-sm font-medium text-muted hover:bg-canvas hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:hover:text-red-400"
      >
        Delete
      </button>
    );
  }

  return (
    <DeleteConfirmation {...props} onCancel={() => setConfirming(false)} />
  );
}

function DeleteConfirmation({
  projectId,
  taskId,
  taskTitle,
  onCancel,
}: DeleteTaskButtonProps & { onCancel: () => void }) {
  const [state, formAction, pending] = useActionState(
    deleteTaskAction.bind(null, projectId, taskId),
    { error: null },
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-lg border border-red-300 p-4 dark:border-red-800"
    >
      <p className="font-medium text-zinc-950 dark:text-zinc-50">
        Delete “{taskTitle}”?
      </p>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        This will permanently delete the task.
      </p>

      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-red-700 px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Deleting..." : "Yes, delete task"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="rounded border border-zinc-300 px-4 py-2 disabled:opacity-50 dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
