import { createSchema } from "graphql-yoga";
import { GraphQLError } from "graphql";
import { Prisma } from "@/generated/prisma/client";
import type { GraphQLContext } from "./context";
import type { Project } from "../types";

function parseTaskDueDate(value: string | null | undefined): Date | null {
  if (value == null) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value) && !value.startsWith("0000-")) {
    const date = new Date(`${value}T00:00:00.000Z`);

    if (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    ) {
      return date;
    }
  }

  throw new GraphQLError(
    "Due date must be a valid date in YYYY-MM-DD format.",
    {
      extensions: { code: "BAD_USER_INPUT" },
    },
  );
}

export const schema = createSchema<GraphQLContext>({
  typeDefs: /* GraphQL */ `
    type Query {
      projects: [Project!]!
      project(id: ID!): Project
    }

    input CreateProjectInput {
      name: String!
      description: String
    }

    input UpdateProjectInput {
      name: String
      description: String
    }

    enum TaskPriorityInput {
      LOW
      MEDIUM
      HIGH
    }

    enum TaskStatusInput {
      TODO
      IN_PROGRESS
      DONE
    }

    input CreateTaskInput {
      projectId: ID!
      title: String!
      description: String
      priority: TaskPriorityInput
      dueDate: String
    }

    input UpdateTaskInput {
      title: String
      description: String
      status: TaskStatusInput
      priority: TaskPriorityInput
      dueDate: String
    }

    type Mutation {
      createProject(input: CreateProjectInput!): Project!
      createTask(input: CreateTaskInput!): Task!
      updateProject(id: ID!, input: UpdateProjectInput!): Project!
      deleteProject(id: ID!): Boolean!
      updateTask(id: ID!, input: UpdateTaskInput!): Task!
      deleteTask(id: ID!): Boolean!
    }

    type Project {
      id: ID!
      name: String!
      description: String
      createdAt: String!
      updatedAt: String!
      tasks: [Task!]!
    }

    type Task {
      id: ID!
      title: String!
      description: String
      status: String!
      priority: String!
      dueDate: String
      createdAt: String!
      updatedAt: String!
    }
  `,
  resolvers: {
    Mutation: {
      updateProject: async (
        _parent,
        args: {
          id: string;
          input: { name?: string | null; description?: string | null };
        },
        context,
      ) => {
        const input: { name?: string; description?: string | null } = {};

        if (
          args.input.name === undefined &&
          args.input.description === undefined
        ) {
          throw new GraphQLError("Provide a name or description to update.", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }

        if (args.input.name !== undefined) {
          const name = args.input.name?.trim();
          if (!name || name.length > 120) {
            throw new GraphQLError("Project name must be 1–120 characters.", {
              extensions: { code: "BAD_USER_INPUT" },
            });
          }
          input.name = name;
        }

        if (args.input.description !== undefined) {
          const description = args.input.description?.trim() || null;
          if (description && description.length > 500) {
            throw new GraphQLError(
              "Description must be at most 500 characters.",
              {
                extensions: { code: "BAD_USER_INPUT" },
              },
            );
          }
          input.description = description;
        }

        const project = await context.dataAccess.updateProjectForOwner(
          context.userId,
          args.id,
          input,
        );

        if (!project) {
          throw new GraphQLError("Project not found.", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        return project;
      },
      createProject: (
        _parent,
        args: { input: { name: string; description?: string | null } },
        context,
      ) => {
        const name = args.input.name.trim();
        const description = args.input.description?.trim() || null;

        if (!name || name.length > 120) {
          throw new GraphQLError("Project name must be 1–120 characters.", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }

        if (description && description.length > 500) {
          throw new GraphQLError(
            "Description must be at most 500 characters.",
            {
              extensions: { code: "BAD_USER_INPUT" },
            },
          );
        }

        return context.dataAccess.createProject(context.userId, {
          name,
          description,
        });
      },
      deleteProject: async (_parent, args: { id: string }, context) => {
        const deleted = await context.dataAccess.deleteProjectForOwner(
          context.userId,
          args.id,
        );

        if (!deleted) {
          throw new GraphQLError("Project not found.", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        return true;
      },

      createTask: async (
        _parent,
        args: {
          input: {
            projectId: string;
            title: string;
            description?: string | null;
            priority?: "LOW" | "MEDIUM" | "HIGH" | null;
            dueDate?: string | null;
          };
        },
        context,
      ) => {
        const { projectId, priority, dueDate: dueDateInput } = args.input;
        const title = args.input.title.trim();
        const description = args.input.description?.trim() || null;

        if (!title || title.length > 120) {
          throw new GraphQLError("Task title must be 1-120 characters.", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }

        if (description && description.length > 500) {
          throw new GraphQLError(
            "Description must be at most 500 characters.",
            {
              extensions: { code: "BAD_USER_INPUT" },
            },
          );
        }

        const dueDate = parseTaskDueDate(dueDateInput);

        try {
          return await context.dataAccess.createTask(context.userId, {
            projectId,
            title,
            description,
            ...(priority != null ? { priority } : {}),
            dueDate,
          });
        } catch (err) {
          if (
            err instanceof Prisma.PrismaClientKnownRequestError &&
            (err.code === "P2025" || err.code === "P2018")
          ) {
            throw new GraphQLError("Project not found.", {
              extensions: { code: "NOT_FOUND" },
            });
          }
        }
      },
      updateTask: async (
        _parent,
        args: {
          id: string;
          input: {
            title?: string | null;
            description?: string | null;
            status?: "TODO" | "IN_PROGRESS" | "DONE" | null;
            priority?: "LOW" | "MEDIUM" | "HIGH" | null;
            dueDate?: string | null;
          };
        },
        context,
      ) => {
        const input: {
          title?: string;
          description?: string | null;
          status?: "TODO" | "IN_PROGRESS" | "DONE";
          priority?: "LOW" | "MEDIUM" | "HIGH";
          dueDate?: Date | null;
        } = {};

        if (Object.values(args.input).every((value) => value === undefined)) {
          throw new GraphQLError("Provide at least one field to update.", {
            extensions: { code: "BAD_USER_INPUT" },
          });
        }

        if (args.input.title !== undefined) {
          const title = args.input.title?.trim();

          if (!title || title.length > 120) {
            throw new GraphQLError("Task title must be 1–120 characters.", {
              extensions: { code: "BAD_USER_INPUT" },
            });
          }

          input.title = title;
        }

        if (args.input.description !== undefined) {
          const description = args.input.description?.trim() || null;

          if (description && description.length > 500) {
            throw new GraphQLError(
              "Description must be at most 500 characters.",
              {
                extensions: { code: "BAD_USER_INPUT" },
              },
            );
          }

          input.description = description;
        }

        if (args.input.status !== undefined) {
          if (args.input.status === null) {
            throw new GraphQLError("Task status is required.", {
              extensions: { code: "BAD_USER_INPUT" },
            });
          }

          input.status = args.input.status;
        }

        if (args.input.priority !== undefined) {
          if (args.input.priority === null) {
            throw new GraphQLError("Task priority is required.", {
              extensions: { code: "BAD_USER_INPUT" },
            });
          }

          input.priority = args.input.priority;
        }

        if (args.input.dueDate !== undefined) {
          input.dueDate = parseTaskDueDate(args.input.dueDate);
        }

        const task = await context.dataAccess.updateTaskForOwner(
          context.userId,
          args.id,
          input,
        );

        if (!task) {
          throw new GraphQLError("Task not found.", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        return task;
      },
      deleteTask: async (_parent, args: { id: string }, context) => {
        const deleted = await context.dataAccess.deleteTaskForOwner(
          context.userId,
          args.id,
        );

        if (!deleted) {
          throw new GraphQLError("Task not found.", {
            extensions: { code: "NOT_FOUND" },
          });
        }

        return true;
      },
    },
    Query: {
      projects: (_parent, _args, context) =>
        context.dataAccess.getProjectsByOwnerId(context.userId),
      project: (_parent, args: { id: string }, context) =>
        context.dataAccess.getProjectByIdForOwner(context.userId, args.id),
    },

    Project: {
      tasks: (project: Project, _args, context) =>
        context.dataAccess.getTasksByProjectIdForOwner(
          context.userId,
          project.id,
        ),
    },
  },
});
