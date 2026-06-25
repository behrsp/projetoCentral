"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  Activity,
  CheckCircle,
  Clock,
  AlertTriangle,
  Users,
  BarChart3,
  TrendingUp,
  Percent,
  Calendar,
  FileSpreadsheet,
  Printer,
  Loader2,
  Filter,
  Columns,
  Briefcase
} from "lucide-react";
import { getDashboardStats } from "@/app/actions/dashboard";

interface TicketReportItem {
  id: string;
  title: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  creator: { name: string };
  analyst: { name: string } | null;
  sector: { name: string };
}

interface DashboardClientProps {
  initialStats: any;
  userName: string;
}

const statusConfig = {
  PENDENTE: {
    label: "Pendentes",
    color: "from-blue-600 to-sky-500",
    textColor: "text-blue-400",
    borderColor: "border-blue-500/20",
    bgColor: "bg-blue-500/10",
    textClass: "bg-blue-500/10 border border-blue-500/20 text-blue-400",
  },
  EM_ANDAMENTO: {
    label: "Em Andamento",
    color: "from-indigo-600 to-indigo-500",
    textColor: "text-indigo-400",
    borderColor: "border-indigo-500/20",
    bgColor: "bg-indigo-500/10",
    textClass: "bg-indigo-500/10 border border-indigo-500/20 text-indigo-400",
  },
  EM_ESPERA: {
    label: "Em Espera",
    color: "from-amber-600 to-amber-500",
    textColor: "text-amber-400",
    borderColor: "border-amber-500/20",
    bgColor: "bg-amber-500/10",
    textClass: "bg-amber-500/10 border border-amber-500/20 text-amber-400",
  },
  EM_TERCEIRO: {
    label: "Em Fase Teste",
    color: "from-purple-600 to-purple-500",
    textColor: "text-purple-400",
    borderColor: "border-purple-500/20",
    bgColor: "bg-purple-500/10",
    textClass: "bg-purple-500/10 border border-purple-500/20 text-purple-400",
  },
  FINALIZADO: {
    label: "Finalizados",
    color: "from-emerald-600 to-emerald-500",
    textColor: "text-emerald-400",
    borderColor: "border-emerald-500/20",
    bgColor: "bg-emerald-500/10",
    textClass: "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400",
  },
};

export default function DashboardClient({ initialStats, userName }: DashboardClientProps) {
  const [stats, setStats] = useState(initialStats);
  const [range, setRange] = useState<"all" | "day" | "week" | "month" | "custom">("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dashboardType, setDashboardType] = useState<"TICKETS" | "PROJECTS">("TICKETS");
  const [isPending, startTransition] = useTransition();

  const isProjects = dashboardType === "PROJECTS";
  const entityName = isProjects ? "Projetos" : "Chamados";

  useEffect(() => {
    if (range === "custom" && (!startDate || !endDate)) return;

    startTransition(async () => {
      try {
        const updated = await getDashboardStats({
          range,
          startDate: range === "custom" ? startDate : undefined,
          endDate: range === "custom" ? endDate : undefined,
          type: dashboardType
        });
        setStats(updated);
      } catch (err) {
        console.error("Erro ao atualizar estatísticas:", err);
      }
    });
  }, [range, startDate, endDate, dashboardType]);

  const handleExportExcel = () => {
    const items: TicketReportItem[] = stats.reportTickets || [];
    if (items.length === 0) {
      alert(`Nenhum ${entityName.toLowerCase()} encontrado para exportação.`);
      return;
    }

    const headers = [
      "ID",
      "Título",
      "Setor",
      "Status",
      "Criador",
      "Analista Atribuído",
      "Data Abertura",
      "Data Fechamento",
      "Tempo Resolução (Horas)",
    ];

    const rows = items.map((t) => {
      const openDate = new Date(t.createdAt).toLocaleString("pt-BR");
      const closeDate = t.status === "FINALIZADO" ? new Date(t.updatedAt).toLocaleString("pt-BR") : "-";
      let resolutionTime = "-";

      if (t.status === "FINALIZADO") {
        const timeDiff = new Date(t.updatedAt).getTime() - new Date(t.createdAt).getTime();
        resolutionTime = (Math.round((timeDiff / (1000 * 60 * 60)) * 10) / 10).toString().replace(".", ",");
      }

      return [
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        t.sector.name,
        statusConfig[t.status as keyof typeof statusConfig]?.label || t.status,
        t.creator.name,
        t.analyst?.name || "Não Atribuído",
        openDate,
        closeDate,
        resolutionTime,
      ];
    });

    const csvContent =
      "\uFEFF" +
      [headers.join(";"), ...rows.map((row) => row.join(";"))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_${entityName.toLowerCase()}_${range}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-8 print:p-0 print:bg-white print:text-black">
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 uppercase">Grupo AIZ · Central de {entityName}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Relatório de Ocorrências e SLA · Período:{" "}
              {range === "all" && "Todo o Período"}
              {range === "day" && "Hoje"}
              {range === "week" && "Últimos 7 dias (Semana)"}
              {range === "month" && "Últimos 30 dias (Mês)"}
              {range === "custom" && `${startDate} até ${endDate}`}
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>Gerado em: {new Date().toLocaleString("pt-BR")}</p>
            <p>Por: {userName}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
            Olá, {userName}
          </h1>
          <p className="text-sm text-slate-400">
            Acompanhe o andamento dos {entityName.toLowerCase()} e o cumprimento de metas de SLA.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-900 rounded-xl p-1 border border-slate-800">
            <button
              onClick={() => setDashboardType("TICKETS")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                !isProjects
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Columns className="h-4 w-4" />
              Chamados
            </button>
            <button
              onClick={() => setDashboardType("PROJECTS")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                isProjects
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Projetos
            </button>
          </div>
          
          <div className="flex h-10 items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2 text-xs font-semibold text-slate-400">
            {isPending ? (
              <Loader2 className="h-4 w-4 text-indigo-400 animate-spin" />
            ) : (
              <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
            )}
            <span>{isPending ? "Atualizando..." : "Tempo Real"}</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 shadow-md backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-indigo-400 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Período do Relatório:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "Todo o período" },
            { id: "day", label: "Hoje" },
            { id: "week", label: "Semana" },
            { id: "month", label: "Mês" },
            { id: "custom", label: "Personalizado" },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setRange(btn.id as any)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                range === btn.id
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40 border border-indigo-500/30"
                  : "bg-slate-950/60 border border-slate-850 text-slate-400 hover:text-slate-200"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {range === "custom" && (
          <div className="flex items-center gap-2 border-l border-slate-850 pl-4 animate-in fade-in duration-200">
            <Calendar className="h-3.5 w-3.5 text-indigo-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-slate-950/60 border border-slate-850 rounded-lg text-xs font-semibold text-slate-200 py-1.5 px-2.5 outline-none focus:border-indigo-500/50"
            />
            <span className="text-xs text-slate-500 font-semibold">até</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-slate-950/60 border border-slate-850 rounded-lg text-xs font-semibold text-slate-200 py-1.5 px-2.5 outline-none focus:border-indigo-500/50"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5 print:grid-cols-5">
        {(Object.keys(statusConfig) as Array<keyof typeof statusConfig>).map((status) => {
          const cfg = statusConfig[status];
          const count = stats.statusCounts[status] || 0;
          return (
            <div
              key={status}
              className={`relative overflow-hidden rounded-2xl border ${cfg.borderColor} ${cfg.bgColor} p-5 shadow-xl transition-all hover:scale-[1.02] duration-200 print:bg-white print:border-slate-300 print:text-black print:shadow-none`}
            >
              <div className="absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-slate-100/5 blur-xl print:hidden" />
              <p className="text-xs font-bold text-slate-400 print:text-slate-600 uppercase tracking-wider">
                {cfg.label}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-100 print:text-slate-900">
                {count}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 print:grid-cols-3">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-tr from-slate-900 via-slate-900 to-indigo-950/40 p-6 shadow-2xl backdrop-blur-md md:col-span-2 print:col-span-2 print:bg-white print:border-slate-300 print:shadow-none">
          <div className="absolute -right-20 -top-20 h-44 w-44 rounded-full bg-indigo-500/10 blur-3xl print:hidden" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 shadow-md print:hidden">
                <Percent className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-100 print:text-slate-900">Meta de SLA (Resolução &lt; 24h)</h2>
              <p className="text-xs text-slate-400 print:text-slate-500 max-w-md">
                Porcentagem de {entityName.toLowerCase()} concluídos dentro da meta recomendada de 24 horas a partir do momento da abertura.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center shrink-0">
              <div className="relative flex h-32 w-32 items-center justify-center">
                <svg className="h-full w-full rotate-[-90deg]">
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    strokeWidth="8"
                    stroke="#1e293b"
                    fill="transparent"
                    className="print:stroke-slate-200"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    strokeWidth="8"
                    stroke="#4f46e5"
                    strokeDasharray={326.7}
                    strokeDashoffset={326.7 - (326.7 * stats.slaPercentage) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-slate-50 print:text-slate-900">{stats.slaPercentage}%</span>
                  <span className="text-[9px] font-bold text-slate-400 print:text-slate-500 uppercase tracking-widest">SLA</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-2xl backdrop-blur-md flex flex-col justify-between print:bg-white print:border-slate-300 print:shadow-none">
          <div className="space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 shadow-md print:hidden">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-200 print:text-slate-900">Tempo Médio de Solução</h2>
              <p className="text-xs text-slate-500 print:text-slate-500 mt-1">Tempo médio decorrido desde a abertura até a finalização do {isProjects ? "projeto" : "chamado"}.</p>
            </div>
          </div>
          <div className="mt-6">
            <p className="text-4xl font-extrabold text-slate-50 print:text-slate-900">
              {stats.avgResolutionTimeHours} <span className="text-lg font-semibold text-slate-400 print:text-slate-500">horas</span>
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/5 border border-emerald-500/10 py-1 px-2.5 rounded-lg w-fit print:border-slate-300 print:text-slate-700">
              <TrendingUp className="h-3.5 w-3.5 print:hidden" />
              <span>Resolução Ágil</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 print:hidden">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <BarChart3 className="h-5 w-5 text-indigo-400" />
              <h3 className="text-base font-bold text-slate-200">{entityName} por Setor</h3>
            </div>
            <div className="space-y-4">
              {stats.sectorsChartData.length === 0 ? (
                <p className="text-center text-slate-500 text-sm py-4">Nenhum dado cadastrado.</p>
              ) : (
                stats.sectorsChartData.map((item: any, idx: number) => {
                  const max = Math.max(...stats.sectorsChartData.map((d: any) => d.count), 1);
                  const pct = Math.round((item.count / max) * 100);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-300">{item.name}</span>
                        <span className="text-slate-400 font-mono">{item.count} {entityName.toLowerCase()}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-indigo-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-red-400 animate-pulse" />
              <h3 className="text-base font-bold text-slate-200">Setores Problemáticos</h3>
            </div>
            <div className="space-y-4">
              {stats.problematicSectorsData.length === 0 ? (
                <p className="text-center text-slate-500 text-sm py-4">Nenhum dado cadastrado.</p>
              ) : (
                stats.problematicSectorsData.map((item: any, idx: number) => {
                  const max = Math.max(...stats.problematicSectorsData.map((d: any) => d.count), 1);
                  const pct = Math.round((item.count / max) * 100);
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-300">{item.name}</span>
                        <span className="text-red-400 font-mono">{item.count} ativos</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-red-600 to-amber-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <Users className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-bold text-slate-200">Maiores Solicitantes</h3>
            </div>
            <div className="space-y-3.5">
              {stats.topUsersData.length === 0 ? (
                <p className="text-center text-slate-500 text-sm py-4">Nenhum dado cadastrado.</p>
              ) : (
                stats.topUsersData.map((user: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between gap-3 p-2 rounded-xl bg-slate-950/20 border border-slate-800/40">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-200 truncate">{user.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{user.sector} · {user.email}</p>
                    </div>
                    <span className="flex h-7 px-2.5 items-center justify-center rounded-lg bg-indigo-950 border border-indigo-900 text-indigo-400 font-mono text-xs font-bold shrink-0">
                      {user.count}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md shadow-2xl space-y-6 print:border-none print:p-0 print:bg-white print:shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-4 print:border-slate-300">
          <div>
            <h3 className="text-lg font-bold text-slate-200 print:text-slate-900">Relatório Consolidado de {entityName}</h3>
            <p className="text-xs text-slate-500 mt-0.5">Lista detalhada de {entityName.toLowerCase()} abertos no período de filtragem selecionado</p>
          </div>

          <div className="flex items-center gap-2 print:hidden shrink-0">
            <button
              onClick={handleExportExcel}
              disabled={isPending || !stats.reportTickets || stats.reportTickets.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950 hover:bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white px-4 py-2.5 transition-colors disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Exportar Excel (CSV)</span>
            </button>

            <button
              onClick={handlePrintPDF}
              disabled={isPending}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white px-4 py-2.5 transition-all shadow-md shadow-indigo-950/40 active:scale-[0.98]"
            >
              <Printer className="h-4 w-4 shrink-0" />
              <span>Imprimir Relatório (PDF)</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-850 print:border-slate-300 bg-slate-950/20">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-850 print:bg-slate-100 print:text-slate-800 print:border-slate-300">
                <th className="p-3 w-[150px] shrink-0">Protocolo (ID)</th>
                <th className="p-3 min-w-[200px]">Assunto</th>
                <th className="p-3">Setor</th>
                <th className="p-3">Status</th>
                <th className="p-3">Solicitante</th>
                <th className="p-3">Analista</th>
                <th className="p-3 text-right">Abertura</th>
                <th className="p-3 text-right">Fechamento</th>
              </tr>
            </thead>
            <tbody>
              {stats.reportTickets && stats.reportTickets.length > 0 ? (
                stats.reportTickets.map((ticket: TicketReportItem) => (
                  <tr
                    key={ticket.id}
                    className="border-b border-slate-850/80 hover:bg-slate-900/30 transition-colors print:border-slate-200 print:text-slate-900"
                  >
                    <td className="p-3 font-mono font-bold text-slate-400 print:text-slate-800 text-[10px] truncate max-w-[150px]">
                      {ticket.id}
                    </td>
                    <td className="p-3 font-semibold text-slate-200 print:text-slate-900 max-w-[240px] truncate">
                      {ticket.title}
                    </td>
                    <td className="p-3 text-slate-400 print:text-slate-800 font-medium">
                      {ticket.sector.name}
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          statusConfig[ticket.status as keyof typeof statusConfig]?.textClass || "bg-slate-800 text-slate-400"
                        } print:bg-transparent print:border-none print:p-0 print:font-bold`}
                      >
                        {statusConfig[ticket.status as keyof typeof statusConfig]?.label || ticket.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400 print:text-slate-800 font-medium">
                      {ticket.creator.name}
                    </td>
                    <td className="p-3 text-slate-400 print:text-slate-800">
                      {ticket.analyst?.name || <span className="text-slate-600 print:text-slate-400 italic">Não Delegado</span>}
                    </td>
                    <td className="p-3 text-right font-semibold text-slate-400 print:text-slate-700">
                      {new Date(ticket.createdAt).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="p-3 text-right font-semibold text-slate-400 print:text-slate-700">
                      {ticket.status === "FINALIZADO" ? new Date(ticket.updatedAt).toLocaleDateString("pt-BR") : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-600 font-medium print:text-slate-500">
                    Nenhum {entityName.toLowerCase()} encontrado para o período e filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {stats.reportTickets && stats.reportTickets.length > 0 && (
          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-500 pt-2">
            <span>Total Listed: {stats.reportTickets.length}</span>
            <span className="print:hidden">Use os filtros no topo para refinar os dados</span>
          </div>
        )}
      </div>

      <style jsx global>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          nav, aside, header, footer, button, .print\\:hidden {
            display: none !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }
          .max-w-7xl {
            max-w: 100% !important;
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
