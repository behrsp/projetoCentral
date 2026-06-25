import React from "react";
import { getDashboardStats } from "@/app/actions/dashboard";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "USER") {
    redirect("/kanban");
  }

  // Fetch initial stats (default range: all time)
  const stats = await getDashboardStats({ range: "all" });

  return <DashboardClient initialStats={stats} userName={session.user.name || "Usuário"} />;
}
