"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { ProjectStatus } from "@prisma/client";

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("Não autorizado. Por favor, faça login.");
  }
  return session.user;
}

export async function getProjects() {
  const user = await getSessionUser();

  const whereClause: any = {};
  if (user.role === "USER") {
    whereClause.creatorId = user.id;
  }

  return await prisma.project.findMany({
    where: whereClause,
    orderBy: { updatedAt: "desc" },
    include: {
      creator: {
        select: { id: true, name: true, email: true, role: true },
      },
      analyst: {
        select: { id: true, name: true, email: true },
      },
      sector: {
        select: { id: true, name: true },
      },
      attachments: true,
      _count: {
        select: { messages: true },
      },
    },
  });
}

export async function createProject(data: {
  title: string;
  description: string;
  sectorId: string;
  creatorId?: string;
  isImprovement?: boolean;
  improvementGain?: string;
}) {
  const user = await getSessionUser();

  if (!data.title || !data.description || !data.sectorId) {
    throw new Error("Preencha todos os campos obrigatórios.");
  }

  try {
    const targetCreatorId =
      (user.role === "ADMIN" || user.role === "ANALYST") && data.creatorId
        ? data.creatorId
        : user.id;

    const project = await prisma.project.create({
      data: {
        title: data.title.trim(),
        description: data.description.trim(),
        sectorId: data.sectorId,
        creatorId: targetCreatorId,
        status: ProjectStatus.PENDENTE,
        isImprovement: data.isImprovement || false,
        improvementGain: data.improvementGain?.trim(),
      },
    });

    revalidatePath("/projects_kanban");
    revalidatePath("/dashboard");
    return project;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao criar projeto.");
  }
}

export async function updateProjectStatus(id: string, status: ProjectStatus, solution?: string) {
  const user = await getSessionUser();

  try {
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new Error("Projeto não encontrado.");
    }

    if (user.role === "USER" && project.creatorId !== user.id) {
      throw new Error("Você não tem permissão para alterar este projeto.");
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        status,
        solution: status === "FINALIZADO" && solution ? solution.trim() : undefined,
      },
    });

    revalidatePath("/projects_kanban");
    revalidatePath(`/projects/${id}`);
    revalidatePath("/dashboard");
    return updated;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao atualizar status do projeto.");
  }
}

export async function assignProjectAnalyst(id: string, analystId: string | null) {
  const user = await getSessionUser();

  if (user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem atribuir analistas aos projetos.");
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new Error("Projeto não encontrado.");
    }

    const updated = await prisma.project.update({
      where: { id },
      data: {
        analystId: analystId || null,
      },
    });

    revalidatePath("/projects_kanban");
    revalidatePath(`/projects/${id}`);
    revalidatePath("/dashboard");
    return updated;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao atribuir analista.");
  }
}

export async function deleteProject(id: string) {
  const user = await getSessionUser();

  if (user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem excluir projetos.");
  }

  try {
    await prisma.project.delete({
      where: { id },
    });

    revalidatePath("/projects_kanban");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message || "Erro ao excluir projeto.");
  }
}
