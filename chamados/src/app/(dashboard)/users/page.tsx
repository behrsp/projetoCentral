import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUsers } from "@/app/actions/users";
import { getSectors } from "@/app/actions/sectors";
import UsersClient from "./UsersClient";

export default async function UsersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await getUsers();
  const sectors = await getSectors();

  // Convert Date object to simple serializable objects if necessary,
  // but Prisma already returns native JS Dates. Next.js handles them fine,
  // let's map them to make sure it doesn't cause hydration problems.
  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt,
  }));

  const serializedSectors = sectors.map((s) => ({
    id: s.id,
    name: s.name,
  }));

  return <UsersClient initialUsers={serializedUsers} sectors={serializedSectors} />;
}
