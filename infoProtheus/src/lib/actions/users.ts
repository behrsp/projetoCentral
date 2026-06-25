"use server";

import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq, ne } from "drizzle-orm";
import { hashPassword } from "@/lib/auth-utils";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function getUsers() {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "admin") throw new Error("Acesso negado");

    const db = getDb();
    // Não retornar o próprio usuário admin logado para evitar auto-exclusão
    return await db.select().from(users).where(ne(users.email, session?.user?.email || ""));
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    return [];
  }
}

export async function createUser(data: any) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "admin") throw new Error("Acesso negado");

    const db = getDb();
    const hashedPassword = hashPassword(data.password);

    await db.insert(users).values({
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role || "user",
      sector: data.sector || "",
    });

    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao criar usuário:", error);
    return { success: false, message: error.message || "Erro interno ao criar usuário" };
  }
}

export async function updateUser(id: string, data: any) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "admin") throw new Error("Acesso negado");

    const db = getDb();
    const updateData: any = {
      name: data.name,
      email: data.email,
      role: data.role,
      sector: data.sector,
    };

    if (data.password && data.password.trim() !== "") {
      updateData.password = hashPassword(data.password);
    }

    await db.update(users).set(updateData).where(eq(users.id, id));

    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao atualizar usuário:", error);
    return { success: false, message: error.message || "Erro interno ao atualizar usuário" };
  }
}

export async function updateOwnPassword(newPassword: string) {
  try {
    const session = await auth();
    if (!session?.user?.email) throw new Error("Não autenticado");

    const db = getDb();
    const hashedPassword = hashPassword(newPassword);

    await db.update(users)
      .set({ password: hashedPassword })
      .where(eq(users.email, session.user.email));

    return { success: true };
  } catch (error: any) {
    console.error("Erro ao alterar senha:", error);
    return { success: false, message: error.message || "Erro interno ao alterar senha" };
  }
}

export async function deleteUser(id: string) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "admin") throw new Error("Acesso negado");

    const db = getDb();
    await db.delete(users).where(eq(users.id, id));
    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao deletar usuário:", error);
    return { success: false, message: error.message };
  }
}
