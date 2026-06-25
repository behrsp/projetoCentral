"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("Não autorizado.");
  }
  return session.user;
}

export async function getProjectDetails(projectId: string) {
  const user = await getSessionUser();

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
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
        attachments: {
          orderBy: { createdAt: "desc" },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        },
      },
    });

    if (!project) {
      throw new Error("Projeto não encontrado.");
    }

    if (user.role === "USER" && project.creatorId !== user.id) {
      throw new Error("Você não tem permissão para visualizar este projeto.");
    }

    if (user.role === "USER") {
      project.messages = project.messages.filter((msg) => !msg.isInternal);
    }

    return project;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao carregar detalhes do projeto.");
  }
}

export async function sendProjectMessage(
  projectId: string,
  content: string,
  isInternal: boolean = false
) {
  const user = await getSessionUser();

  if (!content || content.trim() === "") {
    throw new Error("A mensagem não pode estar vazia.");
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new Error("Projeto não encontrado.");
    }

    if (user.role === "USER") {
      if (project.creatorId !== user.id) {
        throw new Error("Permissão negada.");
      }
      isInternal = false;
    }

    const message = await prisma.projectMessage.create({
      data: {
        content: content.trim(),
        isInternal,
        projectId,
        senderId: user.id,
      },
    });

    revalidatePath(`/projects/${projectId}`);
    return message;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao enviar mensagem.");
  }
}

export async function addProjectAttachment(
  projectId: string,
  fileName: string,
  base64Url: string
) {
  const user = await getSessionUser();

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new Error("Projeto não encontrado.");
    }

    if (user.role === "USER" && project.creatorId !== user.id) {
      throw new Error("Permissão negada.");
    }

    const attachment = await prisma.projectAttachment.create({
      data: {
        fileName,
        url: base64Url,
        projectId,
      },
    });

    revalidatePath(`/projects/${projectId}`);
    return attachment;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao adicionar anexo.");
  }
}
