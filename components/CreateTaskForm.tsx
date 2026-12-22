"use client";

import { useActionState, useRef, useState } from "react";

type FormState = { error: string | null };

const initialFields = {
  title: "",
  description: "",
  priority: "MEDIUM",
  dueDate: "",
};

const fieldClassName =
  "rounded border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

export function CreateTaskForm({
  action,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
}) {
  const [fields, setFields] = useState(initialFields);
  const [state, formAction, pending] = useActionState(
    async (previousState: FormState, formData: FormData) => {
      const result = await action(previousState, formData);

      if (result.error === null) {
        setFields(initialFields);
        dialogRef.current?.close();
      }

      return result;
    },
    { error: null },
  );

  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        Add Task
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="create-task-heading"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-zinc-200 bg-white p-6 text-zinc-950 shadow-xl backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
      >
        <h3 id="create-task-heading" className="mb-4 text-lg font-semibold">
          Add Task
        </h3>

        <form action={formAction}>
          <fieldset disabled={pending} className="flex flex-col gap-3">
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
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

            <label htmlFor="task-description">Description (optional)</label>
            <textarea
              id="task-description"
              name="description"
              maxLength={500}
              rows={2}
              value={fields.description}
              onChange={(event) =>
                setFields({ ...fields, description: event.target.value })
              }
              className={fieldClassName}
            />

            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              name="priority"
              value={fields.priority}
              onChange={(event) =>
                setFields({ ...fields, priority: event.target.value })
              }
              className={fieldClassName}
            >
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="HIGH">High</option>
            </select>

            <label htmlFor="task-due-date">Due date (optional)</label>
            <input
              id="task-due-date"
              name="dueDate"
              type="date"
              value={fields.dueDate}
              onChange={(event) =>
                setFields({ ...fields, dueDate: event.target.value })
              }
              className={fieldClassName}
            />

            {state.error && (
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
                {pending ? "Creating..." : "Create task"}
              </button>
            </div>
          </fieldset>
        </form>
      </dialog>
    </>
  );
}
