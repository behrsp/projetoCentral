"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Acesso não autorizado. Apenas administradores podem executar esta ação.");
  }
  return session;
}

export async function getSectors() {
  return await prisma.sector.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { users: true, tickets: true },
      },
    },
  });
}

export async function createSector(name: string) {
  await requireAdmin();

  if (!name || name.trim() === "") {
    throw new Error("O nome do setor é obrigatório.");
  }

  try {
    const existing = await prisma.sector.findUnique({
      where: { name: name.trim() },
    });

    if (existing) {
      throw new Error("Já existe um setor com este nome.");
    }

    const sector = await prisma.sector.create({
      data: { name: name.trim() },
    });

    revalidatePath("/sectors");
    return sector;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao criar setor.");
  }
}

export async function updateSector(id: string, name: string) {
  await requireAdmin();

  if (!name || name.trim() === "") {
    throw new Error("O nome do setor é obrigatório.");
  }

  try {
    const existing = await prisma.sector.findFirst({
      where: {
        name: name.trim(),
        NOT: { id },
      },
    });

    if (existing) {
      throw new Error("Já existe um setor com este nome.");
    }

    const sector = await prisma.sector.update({
      where: { id },
      data: { name: name.trim() },
    });

    revalidatePath("/sectors");
    return sector;
  } catch (error: any) {
    throw new Error(error.message || "Erro ao atualizar setor.");
  }
}

export async function deleteSector(id: string) {
  await requireAdmin();

  try {
    // Verificar se existem usuários vinculados a esse setor
    const usersInSector = await prisma.user.count({
      where: { sectorId: id },
    });

    if (usersInSector > 0) {
      throw new Error(
        "Não é possível excluir este setor pois existem usuários vinculados a ele."
      );
    }

    // Verificar se existem chamados vinculados a esse setor
    const ticketsInSector = await prisma.ticket.count({
      where: { sectorId: id },
    });

    if (ticketsInSector > 0) {
      throw new Error(
        "Não é possível excluir este setor pois existem chamados vinculados a ele."
      );
    }

    await prisma.sector.delete({
      where: { id },
    });

    revalidatePath("/sectors");
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message || "Erro ao deletar setor.");
  }
}
