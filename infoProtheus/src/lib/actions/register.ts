"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth-utils";
import { signIn } from "@/auth";

export async function registerAction(formData: Record<string, string>) {
  try {
    const { name, email, password } = formData;

    if (!name || !email || !password) {
      return { success: false, message: "Campos obrigatórios faltando." };
    }

    const hashedPassword = hashPassword(password);

    // 1. Verificar conexão e busca
    let existingUser;
    try {
      const results = await db.select().from(users).where(eq(users.email, email)).limit(1);
      existingUser = results[0];
    } catch (dbError: unknown) {
      const err = dbError as Error;
      console.error("ERRO DE BANCO (Query):", err);
      return { 
        success: false, 
        message: `Erro na conexão com o banco: ${err.message || "Verifique sua DATABASE_URL"}` 
      };
    }

    if (existingUser) {
      try {
        await db.update(users).set({ name, password: hashedPassword }).where(eq(users.email, email));
      } catch (upError: unknown) {
        const err = upError as Error;
        return { success: false, message: `Erro ao atualizar usuário existente: ${err.message}` };
      }
    } else {
      try {
        await db.insert(users).values({
          id: crypto.randomUUID(),
          name,
          email,
          password: hashedPassword,
        });
      } catch (insError: unknown) {
        const err = insError as Error;
        return { success: false, message: `Erro ao inserir novo usuário: ${err.message}` };
      }
    }

    // 2. Login
    try {
      await signIn("credentials", { email, password, redirectTo: "/" });
    } catch (authError: unknown) {
       const err = authError as { message?: string, digest?: string };
       if (err.message === "NEXT_REDIRECT" || err.digest?.includes("NEXT_REDIRECT")) {
         throw authError; // Redirecionamento correto
       }
       return { 
         success: false, 
         message: `Conta processada, mas erro no Login: ${err.message}` 
       };
    }

    return { success: true };
  } catch (error: unknown) {
    const err = error as { message?: string, digest?: string };
    if (err.message === "NEXT_REDIRECT" || err.digest?.includes("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("ERRO FATAL:", error);
    return { 
      success: false, 
      message: `ERRO TÉCNICO: ${err.message || "Erro desconhecido"}` 
    };
  }
}
