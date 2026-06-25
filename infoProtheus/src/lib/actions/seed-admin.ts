"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth-utils";

export async function seedAdminAccount() {
  try {
    const adminEmail = "suporte.protheus@grupoaiz.com.br";
    const adminPassword = "suporte";
    
    const hashedPassword = hashPassword(adminPassword);

    // Deletar se existir
    await db.delete(users).where(eq(users.email, adminEmail));

    // Inserir Admin
    await db.insert(users).values({
      id: crypto.randomUUID(),
      name: "Suporte Protheus",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    return { success: true, message: "Conta Admin criada com sucesso!" };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Erro ao criar conta Admin." };
  }
}
