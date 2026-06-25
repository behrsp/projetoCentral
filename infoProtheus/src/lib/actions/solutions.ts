"use server";

import { db } from "@/db";
import { protheusSolutions } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ProtheusSolution } from "@/types/db";

export async function getSolutions(): Promise<ProtheusSolution[]> {
  const result = await db.select().from(protheusSolutions).orderBy(protheusSolutions.createdAt);
  return result as ProtheusSolution[];
}

export async function createSolution(data: { title: string, description?: string, solution?: string, imageBase64?: string }) {
  await db.insert(protheusSolutions).values({
    title: data.title,
    description: data.description || null,
    solution: data.solution || null,
    imageBase64: data.imageBase64 || null,
  });
  revalidatePath("/solutions");
  revalidatePath("/");
}

export async function updateSolution(id: string, data: { title: string, description?: string, solution?: string, imageBase64?: string }) {
  await db.update(protheusSolutions).set({
    title: data.title,
    description: data.description || null,
    solution: data.solution || null,
    imageBase64: data.imageBase64 || null,
  }).where(eq(protheusSolutions.id, id));
  revalidatePath("/solutions");
  revalidatePath("/");
}

export async function deleteSolution(id: string) {
  await db.delete(protheusSolutions).where(eq(protheusSolutions.id, id));
  revalidatePath("/solutions");
  revalidatePath("/");
}
