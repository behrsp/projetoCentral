"use server";

import { getDb } from "@/db";
import { trainingRequests, users } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

export async function createTrainingRequest(data: any) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Não autenticado");

    const db = getDb();
    await db.insert(trainingRequests).values({
      userId: (session.user as any).id,
      name: data.name,
      email: data.email,
      sector: data.sector,
      requestText: data.requestText,
      status: "Pending",
    });

    revalidatePath("/training");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao solicitar treinamento:", error);
    return { success: false, message: error.message };
  }
}

export async function getTrainingRequests() {
  try {
    const session = await auth();
    if (!session?.user) throw new Error("Não autenticado");

    const isAdmin = (session.user as any).role === "admin";
    const userId = (session.user as any).id;

    const db = getDb();
    if (isAdmin) {
      return await db.select().from(trainingRequests).orderBy(desc(trainingRequests.createdAt));
    } else {
      return await db.select().from(trainingRequests)
        .where(eq(trainingRequests.userId, userId))
        .orderBy(desc(trainingRequests.createdAt));
    }
  } catch (error) {
    console.error("Erro ao buscar solicitações:", error);
    return [];
  }
}

export async function updateRequestStatus(requestId: string, status: string, note: string) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "admin") throw new Error("Acesso negado");

    const db = getDb();
    await db.update(trainingRequests).set({
      status,
      analystNote: note,
      updatedAt: new Date(),
    }).where(eq(trainingRequests.id, requestId));

    revalidatePath("/training");
    return { success: true };
  } catch (error: any) {
    console.error("Erro ao atualizar status:", error);
    return { success: false, message: error.message };
  }
}
