import { redirect } from "next/navigation";
import { graphql } from "graphql";
import { createGraphQLContext } from "@/lib/graphql/context";
import { schema } from "@/lib/graphql/schema";

export async function createProjectAction(
  _previousState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  "use server";

  const name = formData.get("name");
  const description = formData.get("description");
  if (typeof name !== "string" || typeof description !== "string") {
    return { error: "Invalid project form submission." };
  }

  const result = await graphql({
    schema,
    source: `mutation CreateProject($input: CreateProjectInput!) {
      createProject(input: $input) { id }
    }`,
    variableValues: { input: { name, description } },
    contextValue: await createGraphQLContext(),
  });

  if (result.errors?.length) {
    return { error: result.errors[0].message };
  }

  redirect("/dashboard");
}
