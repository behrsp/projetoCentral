"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { TicketStatus } from "@prisma/client";
import { sendTicketFinalizedEmail } from "@/lib/mail";

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("Não autorizado. Por favor, faça login.");
  }
  return session.user;
}

export async function getTickets() {
  const user = await getSessionUser();

  // Se for usuário comum, ele vê apenas os chamados criados por ele
  // Se for administrador ou analista, vê todos os chamados
  const whereClause: any = {};
  if (user.role === "USER") {
    whereClause.creatorId = user.id;
  }

  return await prisma.ticket.findMany({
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

export async function createTicket(data: {
  title: string;
  description: string;
  sectorId: string;
  creatorId?: string;
}) {
  const user = await getSessionUser();

  if (!data.title || !data.description || !data.sectorId) {
    throw new Error("Preencha todos os campos obrigatórios.");
  }

  try {
    // Se o usuário atual for ADMIN ou ANALYST e fornecer um creatorId de outro usuário, usamos ele.
    const targetCreatorId =
      (user.role === "ADMIN" || user.role === "ANALYST") && data.creatorId
        ? data.creatorId
        : user.id;

    const ticket = await prisma.ticket.create({
      data: {
        title: data.title.trim(),
        description: data.description.trim(),
        sectorId: data.sectorId,
        creatorId: targetCreatorId,
        status: TicketStatus.PENDENTE,
      },
    });

    revalidatePath("/kanban");
    revalidatePath("/dashboard");
    return ticket;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao criar chamado.");
  }
}

export async function updateTicketStatus(
  id: string,
  status: TicketStatus,
  solution?: string,
  sendEmail: boolean = true
) {
  const user = await getSessionUser();

  // Validar se o usuário comum pode modificar status de chamados finalizados (geralmente não, ou apenas se for dele)
  // Mas para flexibilidade, deixamos analistas e admins alterarem tudo, e o usuário pode apenas ver ou mover para finalizado se for dele.
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new Error("Chamado não encontrado.");
    }

    if (user.role === "USER" && ticket.creatorId !== user.id) {
      throw new Error("Você não tem permissão para alterar este chamado.");
    }

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        status,
        solution: status === "FINALIZADO" && solution ? solution.trim() : undefined,
      },
      include: {
        creator: true,
        analyst: true,
        sector: true,
      },
    });

    if (status === "FINALIZADO" && solution && sendEmail) {
      const creatorEmail = updated.creator.email;
      const creatorName = updated.creator.name;
      const analystName = updated.analyst?.name || user.name || "Analista";
      const sectorName = updated.sector.name;

      sendTicketFinalizedEmail({
        toEmail: creatorEmail,
        toName: creatorName,
        ticketId: updated.id,
        ticketTitle: updated.title,
        solution: solution.trim(),
        analystName,
        sectorName,
      }).catch((err) => {
        console.error("Erro ao enviar e-mail em segundo plano:", err);
      });
    }

    revalidatePath("/kanban");
    revalidatePath(`/tickets/${id}`);
    revalidatePath("/dashboard");
    return updated;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao atualizar status do chamado.");
  }
}

export async function assignAnalyst(id: string, analystId: string | null) {
  const user = await getSessionUser();

  if (user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem atribuir analistas aos chamados.");
  }

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new Error("Chamado não encontrado.");
    }

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        analystId: analystId || null,
      },
    });

    revalidatePath("/kanban");
    revalidatePath(`/tickets/${id}`);
    revalidatePath("/dashboard");
    return updated;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao atribuir analista.");
  }
}

export async function deleteTicket(id: string) {
  const user = await getSessionUser();

  if (user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem excluir chamados.");
  }

  try {
    await prisma.ticket.delete({
      where: { id },
    });

    revalidatePath("/kanban");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message || "Erro ao excluir chamado.");
  }
}
