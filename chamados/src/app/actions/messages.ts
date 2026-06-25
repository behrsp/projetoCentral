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

export async function getTicketDetails(ticketId: string) {
  const user = await getSessionUser();

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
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

    if (!ticket) {
      throw new Error("Chamado não encontrado.");
    }

    // Se for usuário comum, validar se é o dono do chamado
    if (user.role === "USER" && ticket.creatorId !== user.id) {
      throw new Error("Você não tem permissão para visualizar este chamado.");
    }

    // Se for usuário comum, filtrar mensagens internas (privadas)
    if (user.role === "USER") {
      ticket.messages = ticket.messages.filter((msg) => !msg.isInternal);
    }

    return ticket;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao carregar detalhes do chamado.");
  }
}

export async function sendTicketMessage(
  ticketId: string,
  content: string,
  isInternal: boolean = false
) {
  const user = await getSessionUser();

  if (!content || content.trim() === "") {
    throw new Error("A mensagem não pode estar vazia.");
  }

  try {
    // Validar permissão
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new Error("Chamado não encontrado.");
    }

    if (user.role === "USER") {
      if (ticket.creatorId !== user.id) {
        throw new Error("Permissão negada.");
      }
      // Usuários comuns não podem enviar mensagens internas
      isInternal = false;
    }

    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        isInternal,
        ticketId,
        senderId: user.id,
      },
    });

    revalidatePath(`/tickets/${ticketId}`);
    return message;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao enviar mensagem.");
  }
}

export async function addTicketAttachment(
  ticketId: string,
  fileName: string,
  base64Url: string
) {
  const user = await getSessionUser();

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new Error("Chamado não encontrado.");
    }

    if (user.role === "USER" && ticket.creatorId !== user.id) {
      throw new Error("Permissão negada.");
    }

    const attachment = await prisma.attachment.create({
      data: {
        fileName,
        url: base64Url, // Salva o base64 diretamente
        ticketId,
      },
    });

    revalidatePath(`/tickets/${ticketId}`);
    return attachment;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao adicionar anexo.");
  }
}
