"use server";

import { signIn } from "@/auth";
import { AuthError } from "next-auth";

export async function loginAction(formData: Record<string, string>) {
  try {
    await signIn("credentials", {
      email: formData.email,
      password: formData.password,
      redirectTo: "/",
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: "Email ou senha inválidos." };
    }
    
    // Auth.js redirects need to be re-thrown
    if (typeof error === "object" && error !== null && "message" in error) {
      const err = error as { message: string };
      if (err.message === "NEXT_REDIRECT") {
        throw error;
      }
    }

    console.error("Erro desconhecido no LoginAction:", error);
    return { success: false, message: "Ocorreu um erro inesperado." };
  }
}
