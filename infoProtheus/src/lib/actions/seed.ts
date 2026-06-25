"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth-utils";

export async function seedAdmin() {
  try {
    const adminEmail = "admin@infoprotheus.com";
    const adminPassword = "admin"; // Senha inicial padrão
    
    // Hash da senha
    const hashedPassword = hashPassword(adminPassword);

    console.log("Iniciando Seed para:", adminEmail);

    // DELETAR se existir para garantir um estado limpo
    try {
      await db.delete(users).where(eq(users.email, adminEmail));
      console.log("Usuário antigo removido (se existia)");
    } catch {
      console.log("Nenhum usuário antigo para remover.");
    }

    // Inserir o novo administrador
    await db.insert(users).values({
      id: crypto.randomUUID(),
      name: "Administrador",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Administrador criado com sucesso no banco!");

    return { 
      success: true, 
      message: "Usuário administrador resetado com sucesso!",
      credentials: { email: adminEmail, password: adminPassword }
    };
  } catch (error) {
    console.error("ERRO NO SEED:", error);
    return { success: false, message: "Erro crítico ao inicializar administrador." };
  }
}
