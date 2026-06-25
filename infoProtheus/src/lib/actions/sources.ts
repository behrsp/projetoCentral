"use server";

import { db } from "@/db";
import { protheusSources } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ProtheusSource } from "@/types/db";

export async function getSources(): Promise<ProtheusSource[]> {
  const result = await db.select().from(protheusSources).orderBy(protheusSources.title);
  return result as ProtheusSource[];
}

export async function createSource(data: { title: string, description?: string, type?: string }) {
  await db.insert(protheusSources).values({
    title: data.title,
    description: data.description || null,
    type: data.type || null,
  });
  revalidatePath("/sources");
  revalidatePath("/");
}

export async function updateSource(id: string, data: { title: string, type?: string, description?: string }) {
  await db.update(protheusSources).set({
    title: data.title,
    type: data.type || null,
    description: data.description || null,
  }).where(eq(protheusSources.id, id));
  revalidatePath("/sources");
  revalidatePath("/");
}

export async function deleteSource(id: string) {
  await db.delete(protheusSources).where(eq(protheusSources.id, id));
  revalidatePath("/sources");
  revalidatePath("/");
}
