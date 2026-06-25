import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSectors } from "@/app/actions/sectors";
import SectorsClient from "./SectorsClient";

export default async function SectorsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const sectors = await getSectors();

  return <SectorsClient initialSectors={sectors} />;
}
