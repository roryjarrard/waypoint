import "server-only";

import type {
  Project as PrismaProject,
  Task as PrismaTask,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { Project, Task, TaskPriority, TaskStatus } from "@/lib/types";
import { mockProjects, mockTasks } from "@/lib/mock-data";

function mapProject(project: PrismaProject): Project {
  return {
    id: project.id,
    ownerId: project.ownerId,
    name: project.name,
    description: project.description ?? "",
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

const taskStatusMap: Record<PrismaTask["status"], TaskStatus> = {
  TODO: "todo",
  IN_PROGRESS: "in-progress",
  DONE: "done",
};

const taskPriorityMap: Record<PrismaTask["priority"], TaskPriority> = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

function mapTask(task: PrismaTask): Task {
  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description ?? "",
    status: taskStatusMap[task.status],
    priority: taskPriorityMap[task.priority],
    dueDate: task.dueDate?.toISOString() ?? null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export async function getProjectsByOwnerId(
  ownerId: string,
): Promise<Project[]> {
  const projects = await prisma.project.findMany({
    where: {
      ownerId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return projects.map(mapProject);
}

export async function createProject(
  ownerId: string,
  input: { name: string; description?: string | null },
): Promise<Project> {
  const project = await prisma.project.create({
    data: {
      ownerId,
      name: input.name,
      description: input.description ?? null,
    },
  });

  return mapProject(project);
}

export async function createTask(
  ownerId: string,
  input: {
    projectId: string;
    title: string;
    description?: string | null;
    priority?: PrismaTask["priority"];
    dueDate?: Date | null;
  },
): Promise<Task> {
  const task = await prisma.task.create({
    data: {
      project: {
        connect: { id: input.projectId, ownerId },
      },
      title: input.title,
      description: input.description ?? null,
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      dueDate: input.dueDate ?? null,
    },
  });

  return mapTask(task);
}

export async function getProjectByIdForOwner(
  ownerId: string,
  projectId: string,
): Promise<Project | null> {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      ownerId,
    },
  });

  return project ? mapProject(project) : null;
}

export async function updateProjectForOwner(
  ownerId: string,
  projectId: string,
  input: { name?: string; description?: string | null },
): Promise<Project | null> {
  const projects = await prisma.project.updateManyAndReturn({
    where: { id: projectId, ownerId },
    data: input,
  });

  return projects[0] ? mapProject(projects[0]) : null;
}

export async function updateTaskForOwner(
  ownerId: string,
  taskId: string,
  input: {
    title?: string;
    description?: string | null;
    status?: PrismaTask["status"];
    priority?: PrismaTask["priority"];
    dueDate?: Date | null;
  },
): Promise<Task | null> {
  const tasks = await prisma.task.updateManyAndReturn({
    where: {
      id: taskId,
      project: { ownerId },
    },
    data: input,
  });

  return tasks[0] ? mapTask(tasks[0]) : null;
}

export async function deleteProjectForOwner(
  ownerId: string,
  projectId: string,
): Promise<boolean> {
  const result = await prisma.project.deleteMany({
    where: {
      id: projectId,
      ownerId,
    },
  });

  return result.count > 0;
}

export async function deleteTaskForOwner(
  ownerId: string,
  taskId: string,
): Promise<boolean> {
  const result = await prisma.task.deleteMany({
    where: {
      id: taskId,
      project: { ownerId },
    },
  });

  return result.count > 0;
}

export async function getTasksByProjectIdForOwner(
  ownerId: string,
  projectId: string,
): Promise<Task[]> {
  const tasks = await prisma.task.findMany({
    where: {
      projectId,
      project: {
        ownerId,
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  return tasks.map(mapTask);
}

export async function getProjects(): Promise<Project[]> {
  return mockProjects;
}

export async function getProjectById(
  projectId: string,
): Promise<Project | undefined> {
  return mockProjects.find((project) => project.id === projectId);
}

export async function getTasksByProjectId(projectId: string): Promise<Task[]> {
  return mockTasks.filter((task) => task.projectId === projectId);
}
