"use client";

import { useActionState, useRef, useState } from "react";

type FormState = { error: string | null };

export function CreateProjectForm({
  action,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [state, formAction, pending] = useActionState(
    async (previousState: FormState, formData: FormData) => {
      const result = await action(previousState, formData);

      if (result.error === null) {
        setName("");
        setDescription("");
        dialogRef.current?.close();
      }

      return result;
    },
    { error: null },
  );

  const primaryButtonClassName =
    "inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:opacity-60";

  const fieldClassName =
    "w-full rounded-lg border border-outline bg-canvas px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={primaryButtonClassName}
      >
        Create project
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="create-project-heading"
        onCancel={(event) => {
          if (pending) event.preventDefault();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-outline bg-surface p-6 text-ink shadow-xl backdrop:bg-black/50"
      >
        <h2 id="create-project-heading" className="mb-4 text-lg font-semibold">
          Create a project
        </h2>

        <form action={formAction}>
          <fieldset disabled={pending} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="project-name" className="text-sm font-medium">
                Name
              </label>
              <input
                id="project-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                required
                maxLength={120}
                aria-invalid={state.error ? true : undefined}
                aria-describedby={
                  state.error ? "project-form-error" : undefined
                }
                className={fieldClassName}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="project-description"
                className="text-sm font-medium"
              >
                Description (optional)
              </label>
              <textarea
                id="project-description"
                name="description"
                value={description}
                onChange={(event) => setDescription(event.currentTarget.value)}
                maxLength={500}
                rows={3}
                className={fieldClassName}
              />
            </div>

            {state.error && (
              <p
                id="project-form-error"
                role="alert"
                className="text-sm text-red-700 dark:text-red-400"
              >
                {state.error}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="min-h-11 rounded-lg border border-outline px-4 py-2 text-sm font-medium hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Cancel
              </button>
              <button type="submit" className={primaryButtonClassName}>
                {pending ? "Creating..." : "Create project"}
              </button>
            </div>
          </fieldset>
        </form>
      </dialog>
    </>
  );
}
