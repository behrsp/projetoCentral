"use server";

import { db } from "@/db";
import { protheusTutorials } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ProtheusTutorial } from "@/types/db";

export async function getTutorials(): Promise<ProtheusTutorial[]> {
  const result = await db.select().from(protheusTutorials).orderBy(protheusTutorials.module, protheusTutorials.title);
  return result as ProtheusTutorial[];
}

export async function createTutorial(data: { title: string, description?: string, module: string, pdfUrl?: string }) {
  await db.insert(protheusTutorials).values({
    title: data.title,
    description: data.description || null,
    module: data.module,
    pdfUrl: data.pdfUrl || null,
  });
  revalidatePath("/tutorials");
  revalidatePath("/");
}

export async function updateTutorial(id: string, data: { title: string, description?: string, module: string, pdfUrl?: string }) {
  await db.update(protheusTutorials).set({
    title: data.title,
    description: data.description || null,
    module: data.module,
    pdfUrl: data.pdfUrl || null,
    updatedAt: new Date(),
  }).where(eq(protheusTutorials.id, id));
  revalidatePath("/tutorials");
  revalidatePath("/");
}

export async function deleteTutorial(id: string) {
  await db.delete(protheusTutorials).where(eq(protheusTutorials.id, id));
  revalidatePath("/tutorials");
  revalidatePath("/");
}
