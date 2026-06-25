"use server";

import { db } from "@/db";
import { protheusParameters } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ProtheusParameter } from "@/types/db";

export async function getParameters(): Promise<ProtheusParameter[]> {
  const result = await db.select().from(protheusParameters).orderBy(protheusParameters.name);
  return result as ProtheusParameter[];
}

export async function createParameter(data: { name: string, description?: string, type?: string, defaultValue?: string, content?: string, module?: string }) {
  await db.insert(protheusParameters).values({
    name: data.name,
    description: data.description || null,
    type: data.type || null,
    defaultValue: data.defaultValue || null,
    content: data.content || null,
    module: data.module || null,
  });
  revalidatePath("/parameters");
  revalidatePath("/");
}

export async function updateParameter(id: string, data: { name: string, type?: string, content?: string, description?: string }) {
  await db.update(protheusParameters).set({
    name: data.name,
    type: data.type || null,
    content: data.content || null,
    description: data.description || null,
  }).where(eq(protheusParameters.id, id));
  revalidatePath("/parameters");
  revalidatePath("/");
}

export async function deleteParameter(id: string) {
  await db.delete(protheusParameters).where(eq(protheusParameters.id, id));
  revalidatePath("/parameters");
  revalidatePath("/");
}
