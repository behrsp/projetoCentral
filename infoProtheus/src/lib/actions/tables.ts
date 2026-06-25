"use server";

import { db } from "@/db";
import { protheusTables } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ProtheusTable } from "@/types/db";

export async function getTables(): Promise<ProtheusTable[]> {
  const result = await db.select().from(protheusTables).orderBy(protheusTables.name);
  return result as ProtheusTable[];
}

export async function createTable(data: { name: string, alias: string, description?: string, module?: string, fields?: unknown }) {
  await db.insert(protheusTables).values({
    name: data.name,
    alias: data.alias,
    description: data.description || null,
    module: data.module || null,
    fields: data.fields || [],
  });
  revalidatePath("/tables");
  revalidatePath("/");
}

export async function updateTable(id: string, data: { name: string, alias: string, description?: string }) {
  await db.update(protheusTables).set({
    name: data.name,
    alias: data.alias,
    description: data.description || null,
    updatedAt: new Date(),
  }).where(eq(protheusTables.id, id));
  revalidatePath("/tables");
  revalidatePath("/");
}

export async function deleteTable(id: string) {
  await db.delete(protheusTables).where(eq(protheusTables.id, id));
  revalidatePath("/tables");
  revalidatePath("/");
}
