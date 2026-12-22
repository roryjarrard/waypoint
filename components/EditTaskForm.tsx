"use client";

import { useActionState, useId, useRef, useState } from "react";
import type { Task } from "@/lib/types";

type FormState = { error: string | null };

const statusValues = {
  todo: "TODO",
  "in-progress": "IN_PROGRESS",
  done: "DONE",
} as const;

const priorityValues = {
  low: "LOW",
  medium: "MEDIUM",
  high: "HIGH",
} as const;

function getFields(task: Task) {
  return {
    title: task.title,
    description: task.description ?? "",
    status: statusValues[task.status] as string,
    priority: priorityValues[task.priority] as string,
    dueDate: task.dueDate?.slice(0, 10) ?? "",
  };
}

const fieldClassName =
  "rounded border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

export function EditTaskForm({
  task,
  action,
}: {
  task: Task;
  action: (state: FormState, formData: FormData) => Promise<FormState>;
}) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [fields, setFields] = useState(() => getFields(task));
  const [showError, setShowError] = useState(false);

  const [state, formAction, pending] = useActionState(
    async (previousState: FormState, formData: FormData) => {
      const result = await action(previousState, formData);

      setShowError(result.error !== null);

      if (result.error === null) {
        dialogRef.current?.close();
      }

      return result;
    },
    { error: null },
  );

  function openDialog() {
    setFields(getFields(task));
    setShowError(false);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label={`Edit ${task.title}`}
        className="min-h-11 rounded-md px-3 text-sm font-medium text-muted hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Edit
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-heading`}
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-zinc-200 bg-white p-6 text-zinc-950 shadow-xl backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
      >
        <h3 id={`${id}-heading`} className="mb-4 text-lg font-semibold">
          Edit Task
        </h3>

        <form action={formAction} onReset={(event) => event.preventDefault()}>
          <fieldset disabled={pending} className="flex flex-col gap-3">
            <label htmlFor={`${id}-title`}>Title</label>
            <input
              id={`${id}-title`}
              name="title"
              required
              autoFocus
              maxLength={120}
              value={fields.title}
              onChange={(event) =>
                setFields({ ...fields, title: event.target.value })
              }
              className={fieldClassName}
            />

            <label htmlFor={`${id}-description`}>Description (optional)</label>
            <textarea
              id={`${id}-description`}
              name="description"
              maxLength={500}
              rows={2}
              value={fields.description}
              onChange={(event) =>
                setFields({ ...fields, description: event.target.value })
              }
              className={fieldClassName}
            />

            <label htmlFor={`${id}-status`}>Status</label>
            <select
              id={`${id}-status`}
              name="status"
              value={fields.status}
              onChange={(event) =>
                setFields({ ...fields, status: event.target.value })
              }
              className={fieldClassName}
            >
              <option value="TODO">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>

            <label htmlFor={`${id}-priority`}>Priority</label>
            <select
              id={`${id}-priority`}
              name="priority"
              value={fields.priority}
              onChange={(event) =>
                setFields({ ...fields, priority: event.target.value })
              }
              className={fieldClassName}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <label htmlFor={`${id}-due-date`}>Due date (optional)</label>
            <input
              id={`${id}-due-date`}
              name="dueDate"
              type="date"
              value={fields.dueDate}
              onChange={(event) =>
                setFields({ ...fields, dueDate: event.target.value })
              }
              className={fieldClassName}
            />

            {showError && state.error && (
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {state.error}
              </p>
            )}

            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="rounded border border-zinc-300 px-4 py-2 dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {pending ? "Saving..." : "Save changes"}
              </button>
            </div>
          </fieldset>
        </form>
      </dialog>
    </>
  );
}
