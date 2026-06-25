import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import React from "react";
import SidebarLayoutClient from "./SidebarLayoutClient";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = session.user;

  // Mapeamento de perfis em português
  const roleNames: Record<string, string> = {
    ADMIN: "Administrador",
    ANALYST: "Analista",
    USER: "Usuário",
  };

  const navItems = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: "dashboard",
      roles: ["ADMIN", "ANALYST"],
    },
    {
      label: "Quadro Kanban",
      href: "/kanban",
      icon: "kanban",
      roles: ["ADMIN", "ANALYST", "USER"],
    },
    {
      label: "Projetos",
      href: "/projects_kanban",
      icon: "projects",
      roles: ["ADMIN", "ANALYST", "USER"],
    },
    {
      label: "Setores",
      href: "/sectors",
      icon: "sectors",
      roles: ["ADMIN"],
    },
    {
      label: "Usuários",
      href: "/users",
      icon: "users",
      roles: ["ADMIN"],
    },
  ];

  // Filtra itens de navegação permitidos para a role do usuário
  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(user.role)
  );

  return (
    <SidebarLayoutClient
      user={user}
      roleNames={roleNames}
      filteredNavItems={filteredNavItems}
    >
      {children}
    </SidebarLayoutClient>
  );
}
