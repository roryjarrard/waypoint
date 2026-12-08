import "server-only";

import { GraphQLError } from "graphql";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import {
  createProject,
  createTask,
  updateProjectForOwner,
  updateTaskForOwner,
  getProjectByIdForOwner,
  getProjectsByOwnerId,
  getTasksByProjectIdForOwner,
  deleteProjectForOwner,
  deleteTaskForOwner,
} from "@/lib/data";

export type GraphQLDataAccess = {
  createProject: typeof createProject;
  createTask: typeof createTask;
  updateProjectForOwner: typeof updateProjectForOwner;
  updateTaskForOwner: typeof updateTaskForOwner;
  getProjectsByOwnerId: typeof getProjectsByOwnerId;
  getProjectByIdForOwner: typeof getProjectByIdForOwner;
  getTasksByProjectIdForOwner: typeof getTasksByProjectIdForOwner;
  deleteProjectForOwner: typeof deleteProjectForOwner;
  deleteTaskForOwner: typeof deleteTaskForOwner;
};

export type GraphQLContext = {
  userId: string;
  dataAccess: GraphQLDataAccess;
};

export async function createGraphQLContext(): Promise<GraphQLContext> {
  const user = await getCurrentUser();

  if (!user) {
    throw new GraphQLError("Authentication is required.", {
      extensions: {
        code: "UNAUTHENTICATED",
      },
    });
  }

  return {
    userId: user.id,
    dataAccess: {
      createProject,
      createTask,
      updateProjectForOwner,
      updateTaskForOwner,
      getProjectsByOwnerId,
      getProjectByIdForOwner,
      getTasksByProjectIdForOwner,
      deleteProjectForOwner,
      deleteTaskForOwner,
    },
  };
}
