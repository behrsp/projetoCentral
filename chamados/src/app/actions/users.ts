"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    throw new Error("Acesso não autorizado. Apenas administradores podem executar esta ação.");
  }
  return session;
}

export async function getUsers() {
  return await prisma.user.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      sectorId: true,
      sector: {
        select: {
          id: true,
          name: true,
        },
      },
      createdAt: true,
    },
  });
}

export async function getAnalysts() {
  return await prisma.user.findMany({
    where: {
      role: "ANALYST",
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
}

export async function createUser(data: {
  name: string;
  email: string;
  password?: string;
  role: Role;
  sectorId: string | null;
}) {
  await requireAdmin();

  if (!data.name || !data.email || !data.password || !data.role) {
    throw new Error("Preencha todos os campos obrigatórios.");
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: data.email.trim() },
    });

    if (existing) {
      throw new Error("Já existe um usuário cadastrado com este e-mail.");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email: data.email.trim(),
        password: hashedPassword,
        role: data.role,
        sectorId: data.sectorId || null,
      },
    });

    revalidatePath("/users");
    return { id: user.id, name: user.name, email: user.email };
  } catch (error: any) {
    throw new Error(error.message || "Erro ao criar usuário.");
  }
}

export async function updateUser(
  id: string,
  data: {
    name: string;
    email: string;
    password?: string;
    role: Role;
    sectorId: string | null;
  }
) {
  await requireAdmin();

  if (!data.name || !data.email || !data.role) {
    throw new Error("Preencha todos os campos obrigatórios.");
  }

  try {
    const existing = await prisma.user.findFirst({
      where: {
        email: data.email.trim(),
        NOT: { id },
      },
    });

    if (existing) {
      throw new Error("Já existe outro usuário cadastrado com este e-mail.");
    }

    const updateData: any = {
      name: data.name.trim(),
      email: data.email.trim(),
      role: data.role,
      sectorId: data.sectorId || null,
    };

    if (data.password && data.password.trim() !== "") {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/users");
    return { id: user.id, name: user.name, email: user.email };
  } catch (error: any) {
    throw new Error(error.message || "Erro ao atualizar usuário.");
  }
}

export async function deleteUser(id: string) {
  const session = await requireAdmin();

  if (session.user.id === id) {
    throw new Error("Você não pode excluir a sua própria conta.");
  }

  try {
    // Verificar se o usuário criou chamados
    const createdCount = await prisma.ticket.count({
      where: { creatorId: id },
    });

    if (createdCount > 0) {
      throw new Error(
        "Não é possível excluir este usuário pois ele possui chamados abertos."
      );
    }

    // Verificar se é analista com chamados vinculados
    const assignedCount = await prisma.ticket.count({
      where: { analystId: id },
    });

    if (assignedCount > 0) {
      throw new Error(
        "Não é possível excluir este analista pois existem chamados atribuídos a ele."
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    throw new Error(error.message || "Erro ao deletar usuário.");
  }
}
