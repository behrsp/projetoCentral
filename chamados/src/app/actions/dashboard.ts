"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getDashboardStats(filters?: {
  range?: "day" | "week" | "month" | "all" | "custom";
  startDate?: string;
  endDate?: string;
  type?: "TICKETS" | "PROJECTS";
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("Não autorizado.");
  }

  // Calculate Date boundaries based on filters
  let dateFilter: any = {};

  if (filters) {
    const now = new Date();
    if (filters.range === "day") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      dateFilter = {
        createdAt: {
          gte: start,
          lte: end,
        },
      };
    } else if (filters.range === "week") {
      const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = {
        createdAt: {
          gte: start,
        },
      };
    } else if (filters.range === "month") {
      const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateFilter = {
        createdAt: {
          gte: start,
        },
      };
    } else if (filters.range === "custom" && filters.startDate) {
      const start = new Date(filters.startDate);
      start.setHours(0, 0, 0, 0);
      const end = filters.endDate ? new Date(filters.endDate) : new Date();
      end.setHours(23, 59, 59, 999);
      dateFilter = {
        createdAt: {
          gte: start,
          lte: end,
        },
      };
    }
  }

  const isProjects = filters?.type === "PROJECTS";

  // 1. Contadores gerais de status filtrados
  const itemsByStatus = isProjects 
    ? await prisma.project.groupBy({ where: dateFilter, by: ["status"], _count: { id: true } })
    : await prisma.ticket.groupBy({ where: dateFilter, by: ["status"], _count: { id: true } });

  const statusCounts = {
    PENDENTE: 0,
    EM_ANDAMENTO: 0,
    EM_ESPERA: 0,
    EM_TERCEIRO: 0,
    FINALIZADO: 0,
  };

  itemsByStatus.forEach((item: any) => {
    statusCounts[item.status as keyof typeof statusCounts] = item._count.id;
  });

  const totalItems = Object.values(statusCounts).reduce((a, b) => a + b, 0);

  // 2. SLA de Atendimento (finalizados criados no período)
  const completedItems = isProjects
    ? await prisma.project.findMany({ where: { ...dateFilter, status: "FINALIZADO" }, select: { createdAt: true, updatedAt: true } })
    : await prisma.ticket.findMany({ where: { ...dateFilter, status: "FINALIZADO" }, select: { createdAt: true, updatedAt: true } });

  let slaMet = 0;
  let slaTotal = completedItems.length;
  let totalResolutionTimeMs = 0;

  completedItems.forEach((item: any) => {
    const creationTime = new Date(item.createdAt).getTime();
    const resolutionTime = new Date(item.updatedAt).getTime();
    const durationMs = resolutionTime - creationTime;

    totalResolutionTimeMs += durationMs;

    if (durationMs <= 86400000) {
      slaMet++;
    }
  });

  const slaPercentage = slaTotal > 0 ? Math.round((slaMet / slaTotal) * 100) : 100;
  const avgResolutionTimeHours =
    slaTotal > 0
      ? Math.round((totalResolutionTimeMs / slaTotal / (1000 * 60 * 60)) * 10) / 10
      : 0;

  // 3. Setores que mais abrem no período
  const sectorStats = await prisma.sector.findMany({
    select: {
      id: true,
      name: true,
      tickets: !isProjects ? { where: dateFilter, select: { id: true } } : undefined,
      projects: isProjects ? { where: dateFilter, select: { id: true } } : undefined,
    },
  });

  const sectorsChartData = sectorStats
    .map((s) => ({
      name: s.name,
      count: isProjects ? (s.projects?.length || 0) : (s.tickets?.length || 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 4. Quem abre mais no período (Usuários)
  const userStats = await prisma.user.findMany({
    where: { role: "USER" },
    select: {
      id: true,
      name: true,
      email: true,
      sector: { select: { name: true } },
      createdTickets: !isProjects ? { where: dateFilter, select: { id: true } } : undefined,
      createdProjects: isProjects ? { where: dateFilter, select: { id: true } } : undefined,
    },
  });

  const topUsersData = userStats
    .map((u) => ({
      name: u.name,
      email: u.email,
      sector: u.sector?.name || "Sem Setor",
      count: isProjects ? (u.createdProjects?.length || 0) : (u.createdTickets?.length || 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 5. Setores mais problemáticos (ativos criados no período)
  const problematicSectors = await prisma.sector.findMany({
    select: {
      id: true,
      name: true,
      tickets: !isProjects ? { where: { ...dateFilter, NOT: { status: "FINALIZADO" } }, select: { id: true } } : undefined,
      projects: isProjects ? { where: { ...dateFilter, NOT: { status: "FINALIZADO" } }, select: { id: true } } : undefined,
    },
  });

  const problematicSectorsData = problematicSectors
    .map((s) => ({
      name: s.name,
      count: isProjects ? (s.projects?.length || 0) : (s.tickets?.length || 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 6. Lista completa no período para exportar
  const reportItems = isProjects
    ? await prisma.project.findMany({
        where: dateFilter,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          creator: { select: { name: true } },
          analyst: { select: { name: true } },
          sector: { select: { name: true } },
        },
      })
    : await prisma.ticket.findMany({
        where: dateFilter,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          creator: { select: { name: true } },
          analyst: { select: { name: true } },
          sector: { select: { name: true } },
        },
      });

  return {
    totalTickets: totalItems, // keep original naming to avoid breaking client excessively
    statusCounts,
    slaPercentage,
    avgResolutionTimeHours,
    sectorsChartData,
    topUsersData,
    problematicSectorsData,
    reportTickets: reportItems, // keep original naming to avoid breaking client
  };
}
