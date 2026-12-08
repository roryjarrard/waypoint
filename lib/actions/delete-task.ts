"use server";

import { graphql } from "graphql";
import { revalidatePath } from "next/cache";

import { createGraphQLContext } from "@/lib/graphql/context";
import { schema } from "@/lib/graphql/schema";

type DeleteTaskState = {
  error: string | null;
};

export async function deleteTaskAction(
  projectId: string,
  taskId: string,
  _previousState: DeleteTaskState,
  _formData: FormData,
): Promise<DeleteTaskState> {
  void _previousState;
  void _formData;

  try {
    const result = await graphql({
      schema,
      source: `
        mutation DeleteTask($id: ID!) {
          deleteTask(id: $id)
        }
      `,
      variableValues: { id: taskId },
      contextValue: await createGraphQLContext(),
    });

    const error = result.errors?.[0];

    if (error) {
      if (error.extensions.code === "NOT_FOUND") {
        return { error: "Task not found." };
      }

      console.error("Task deletion failed:", result.errors);
      return { error: "Unable to delete the task. Please try again." };
    }
  } catch (error) {
    console.error("Task deletion failed:", error);
    return { error: "Unable to delete the task. Please try again." };
  }

  revalidatePath(`/projects/${projectId}`);
  return { error: null };
}
