import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTickets } from "@/app/actions/tickets";
import { getSectors } from "@/app/actions/sectors";
import { getAnalysts } from "@/app/actions/users";
import { prisma } from "@/lib/prisma";
import KanbanClient from "./KanbanClient";

export default async function KanbanPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const tickets = await getTickets();
  const sectors = await getSectors();
  const analysts = await getAnalysts();
  
  // Fetch all users in the system to allow Admins/Analysts to select the requester
  const allUsers = await prisma.user.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true, sectorId: true },
  });

  const serializedTickets = tickets.map((t) => ({
    ...t,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  }));

  const serializedSectors = sectors.map((s) => ({
    id: s.id,
    name: s.name,
  }));

  const currentUser = {
    id: session.user.id,
    name: session.user.name || "Sem Nome",
    role: session.user.role,
  };

  return (
    <KanbanClient
      initialTickets={serializedTickets}
      sectors={serializedSectors}
      analysts={analysts}
      users={allUsers}
      currentUser={currentUser}
    />
  );
}
