"use server";

import { db } from "@/db";
import { protheusProjects } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { ProtheusProject } from "@/types/db";

export async function getProjects(): Promise<ProtheusProject[]> {
  const result = await db.select().from(protheusProjects).orderBy(protheusProjects.createdAt);
  return result as ProtheusProject[];
}

export async function createProject(data: { name: string, description?: string, sourceUsed?: string, status?: "Active" | "Paused" | "Finished", client?: string }) {
  await db.insert(protheusProjects).values({
    name: data.name,
    description: data.description || null,
    sourceUsed: data.sourceUsed || null,
    status: data.status || "Active",
    client: data.client || null,
  });
  revalidatePath("/projects");
  revalidatePath("/");
}

export async function updateProject(id: string, data: { name: string, description?: string, sourceUsed?: string, status?: "Active" | "Paused" | "Finished", client?: string }) {
  await db.update(protheusProjects).set({
    name: data.name,
    description: data.description || null,
    sourceUsed: data.sourceUsed || null,
    status: data.status || null,
    client: data.client || null,
  }).where(eq(protheusProjects.id, id));
  revalidatePath("/projects");
  revalidatePath("/");
}

export async function deleteProject(id: string) {
  await db.delete(protheusProjects).where(eq(protheusProjects.id, id));
  revalidatePath("/projects");
  revalidatePath("/");
}
