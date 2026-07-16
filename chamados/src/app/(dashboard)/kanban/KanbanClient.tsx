"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Columns,
  User,
  Users,
  MessageSquare,
  Paperclip,
  CheckSquare,
  ArrowRightLeft,
  X,
  Loader2,
  Folder,
  Trash2,
  AlertCircle,
  Eye,
} from "lucide-react";
import { TicketStatus } from "@prisma/client";
import { createTicket, updateTicketStatus, assignAnalyst, deleteTicket } from "@/app/actions/tickets";

interface SectorData {
  id: string;
  name: string;
}

interface AnalystData {
  id: string;
  name: string;
  email: string;
}

interface TicketData {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  solution?: string | null;
  creator: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  analyst: AnalystData | null;
  sector: SectorData;
  attachments: any[];
  _count: {
    messages: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface UserData {
  id: string;
  name: string;
  role: string;
  sectorId: string | null;
}

interface KanbanClientProps {
  initialTickets: TicketData[];
  sectors: SectorData[];
  analysts: AnalystData[];
  users: UserData[];
  currentUser: {
    id: string;
    name: string;
    role: string;
  };
}

const KANBAN_COLUMNS: { id: TicketStatus; label: string; color: string }[] = [
  { id: "PENDENTE", label: "Pendente", color: "border-t-blue-500 bg-blue-500/5 text-blue-400" },
  { id: "EM_ANDAMENTO", label: "Em andamento", color: "border-t-indigo-500 bg-indigo-500/5 text-indigo-400" },
  { id: "EM_ESPERA", label: "Em espera", color: "border-t-amber-500 bg-amber-500/5 text-amber-400" },
  { id: "EM_TERCEIRO", label: "Em terceiro (TOTVS)", color: "border-t-purple-500 bg-purple-500/5 text-purple-400" },
  { id: "FINALIZADO", label: "Finalizado", color: "border-t-emerald-500 bg-emerald-500/5 text-emerald-400" },
];

export default function KanbanClient({
  initialTickets,
  sectors,
  analysts,
  users,
  currentUser,
}: KanbanClientProps) {
  const [tickets, setTickets] = useState<TicketData[]>(initialTickets);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState<TicketStatus | null>(null);

  // New Ticket Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSectorId, setSelectedSectorId] = useState("");
  const [selectedCreatorId, setSelectedCreatorId] = useState("");

  // Solution Modal State
  const [isSolutionModalOpen, setIsSolutionModalOpen] = useState(false);
  const [solutionTicketId, setSolutionTicketId] = useState("");
  const [solutionText, setSolutionText] = useState("");
  const [sendEmail, setSendEmail] = useState(true);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !selectedSectorId) return;

    setLoading(true);
    setError(null);

    try {
      const created = await createTicket({
        title,
        description,
        sectorId: selectedSectorId,
        creatorId: selectedCreatorId || undefined,
      });

      const matchedSector = sectors.find((s) => s.id === selectedSectorId)!;
      const matchedUser = selectedCreatorId ? users.find((u) => u.id === selectedCreatorId) : null;

      const newTicket: TicketData = {
        id: created.id,
        title: created.title,
        description: created.description,
        status: created.status,
        creator: {
          id: matchedUser?.id || currentUser.id,
          name: matchedUser?.name || currentUser.name,
          email: "",
          role: matchedUser?.role || currentUser.role,
        },
        analyst: null,
        sector: matchedSector,
        attachments: [],
        _count: { messages: 0 },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setTickets((prev) => [newTicket, ...prev]);
      setTitle("");
      setDescription("");
      setSelectedSectorId("");
      setSelectedCreatorId("");
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || "Erro ao criar chamado.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (ticketId: string, newStatus: TicketStatus) => {
    // Se o status final for FINALIZADO, abrimos o modal exigindo a descrição da solução
    if (newStatus === "FINALIZADO") {
      setSolutionTicketId(ticketId);
      setSolutionText("");
      setIsSolutionModalOpen(true);
      return;
    }

    try {
      await updateTicketStatus(ticketId, newStatus);
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus, updatedAt: new Date() } : t))
      );
    } catch (err: any) {
      alert(err.message || "Erro ao alterar status.");
    }
  };

  const handleConfirmFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solutionText.trim() || !solutionTicketId) return;

    setLoading(true);
    try {
      await updateTicketStatus(solutionTicketId, "FINALIZADO", solutionText, sendEmail);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === solutionTicketId
            ? { ...t, status: "FINALIZADO" as TicketStatus, solution: solutionText, updatedAt: new Date() }
            : t
        )
      );
      setIsSolutionModalOpen(false);
      setSolutionTicketId("");
      setSolutionText("");
      setSendEmail(true);
    } catch (err: any) {
      alert(err.message || "Erro ao finalizar chamado.");
    } finally {
      setLoading(false);
    }
  };

  const handleAssignAnalyst = async (ticketId: string, analystId: string) => {
    try {
      const actId = analystId === "" ? null : analystId;
      await assignAnalyst(ticketId, actId);

      const matchedAnalyst = analysts.find((a) => a.id === analystId) || null;

      setTickets((prev) =>
        prev.map((t) => {
          if (t.id === ticketId) {
            return {
              ...t,
              analyst: matchedAnalyst,
              updatedAt: new Date(),
            };
          }
          return t;
        })
      );
    } catch (err: any) {
      alert(err.message || "Erro ao atribuir analista.");
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm("Tem certeza que deseja excluir este chamado definitivamente?")) return;

    try {
      await deleteTicket(ticketId);
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    } catch (err: any) {
      alert(err.message || "Erro ao excluir chamado.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
            <Columns className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">Quadro Kanban</h1>
            <p className="text-xs text-slate-400">Administre o fluxo de atendimento e resolução de chamados</p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition-all active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Chamado</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Kanban Board columns wrapper */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {KANBAN_COLUMNS.map((column) => {
          const columnTickets = tickets.filter((t) => t.status === column.id);
          const isOver = draggedOverColumn === column.id;

          return (
            <div
              key={column.id}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={() => setDraggedOverColumn(column.id)}
              onDragLeave={(e) => {
                // Previne oscilações ao mover por cima de elementos filhos
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX;
                const y = e.clientY;
                if (
                  x < rect.left ||
                  x >= rect.right ||
                  y < rect.top ||
                  y >= rect.bottom
                ) {
                  setDraggedOverColumn(null);
                }
              }}
              onDrop={async (e) => {
                if (currentUser.role === "USER") return;
                e.preventDefault();
                setDraggedOverColumn(null);
                const ticketId = e.dataTransfer.getData("text/plain");
                if (ticketId) {
                  await handleStatusChange(ticketId, column.id);
                }
              }}
              className={`flex-1 min-w-[280px] md:min-w-[320px] max-w-[360px] rounded-2xl border-t-4 ${column.color} ${
                isOver
                  ? "bg-indigo-600/10 border-indigo-500/40 border-dashed scale-[1.01]"
                  : "border-x-slate-900 border-b-slate-900 bg-slate-900/15"
              } border p-4 flex flex-col h-[75vh] transition-all duration-200`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-850">
                <span className="font-bold text-sm text-slate-200">{column.label}</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-400">
                  {columnTickets.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                {columnTickets.length === 0 ? (
                  <div className="h-24 flex items-center justify-center rounded-xl border border-dashed border-slate-850 text-xs text-slate-600">
                    Nenhum chamado
                  </div>
                ) : (
                  columnTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      draggable={currentUser.role !== "USER"}
                      onDragStart={(e) => {
                        if (currentUser.role === "USER") {
                          e.preventDefault();
                          return;
                        }
                        e.dataTransfer.setData("text/plain", ticket.id);
                        e.currentTarget.style.opacity = "0.4";
                      }}
                      onDragEnd={(e) => {
                        e.currentTarget.style.opacity = "1";
                      }}
                      className={`group relative rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 hover:border-slate-700 hover:bg-slate-900 shadow-md transition-all duration-200 ${
                        currentUser.role !== "USER" ? "cursor-grab active:cursor-grabbing" : "cursor-default"
                      }`}
                    >
                      {/* Delete action (Admin only) */}
                      {currentUser.role === "ADMIN" && (
                        <button
                          onClick={() => handleDeleteTicket(ticket.id)}
                          className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity p-1 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}

                      {/* Header metadata */}
                      <div className="flex items-center gap-1.5 flex-wrap mb-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-805 border border-slate-800 text-slate-400">
                          {ticket.sector.name}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-950/40 border border-indigo-900/25 text-indigo-400">
                          {ticket.creator.name}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <Link href={`/tickets/${ticket.id}`} className="block focus:outline-none group-hover:text-indigo-400">
                        <h3 className="font-bold text-slate-200 text-sm leading-snug line-clamp-1 transition-colors">
                          {ticket.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {ticket.description}
                        </p>
                      </Link>

                      {/* Divider */}
                      <div className="my-3 border-t border-slate-850" />

                      {/* Creator & Assigned Analyst */}
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <User className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">Por: <b>{ticket.creator.name}</b></span>
                        </div>

                        {/* Analyst assign dropdown / indicator */}
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Users className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                          {currentUser.role === "ADMIN" ? (
                            <select
                              value={ticket.analyst?.id || ""}
                              onChange={(e) => handleAssignAnalyst(ticket.id, e.target.value)}
                              className="bg-slate-950/80 border border-slate-850 hover:border-slate-700 text-[11px] text-slate-300 rounded-md py-0.5 px-1.5 outline-none transition-colors max-w-full"
                            >
                              <option value="">Sem Analista</option>
                              {analysts.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="truncate">
                              Atacante: <b>{ticket.analyst?.name || "Aguardando"}</b>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Footer Counters & Actions */}
                      <div className="mt-3.5 flex items-center justify-between border-t border-slate-850 pt-2 text-[10px] text-slate-500">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1" title="Mensagens">
                            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                            <span>{ticket._count.messages}</span>
                          </div>
                          {ticket.attachments && ticket.attachments.length > 0 && (
                            <div className="flex items-center gap-1" title="Anexos">
                              <Paperclip className="h-3.5 w-3.5 shrink-0" />
                              <span>{ticket.attachments.length}</span>
                            </div>
                          )}
                        </div>

                        {/* Status Change Selector */}
                        <div className="flex items-center gap-1.5">
                          {currentUser.role !== "USER" ? (
                            <>
                              <ArrowRightLeft className="h-3 w-3 shrink-0" />
                              <select
                                value={ticket.status}
                                onChange={(e) => handleStatusChange(ticket.id, e.target.value as TicketStatus)}
                                className="bg-transparent hover:text-slate-300 border-none outline-none cursor-pointer text-slate-500 font-bold tracking-wide uppercase text-[9px]"
                              >
                                {(Object.keys(statusConfig) as Array<TicketStatus>).map((statusKey) => (
                                  <option key={statusKey} value={statusKey} className="bg-slate-900 text-slate-300">
                                    Mover para {statusKey.replace("_", " ")}
                                  </option>
                                ))}
                              </select>
                            </>
                          ) : (
                            <span className="text-[10px] uppercase font-bold text-slate-500">
                              {ticket.status.replace("_", " ")}
                            </span>
                          )}

                          <Link
                            href={`/tickets/${ticket.id}`}
                            className="flex h-6 w-6 items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors ml-1"
                            title="Ver detalhes"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in scale-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-200">Abrir Novo Chamado</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              {/* Solicitante selector (Admins/Analysts only) */}
              {(currentUser.role === "ADMIN" || currentUser.role === "ANALYST") && (
                <div className="space-y-1.5 animate-in fade-in duration-200">
                  <label htmlFor="selectedCreatorId" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Solicitante (Usuário)
                  </label>
                  <select
                    id="selectedCreatorId"
                    value={selectedCreatorId}
                    onChange={(e) => {
                      const userId = e.target.value;
                      setSelectedCreatorId(userId);
                      // Auto-fill sector based on selected user's sector
                      if (userId) {
                        const targetUser = users.find((u) => u.id === userId);
                        if (targetUser && targetUser.sectorId) {
                          setSelectedSectorId(targetUser.sectorId);
                        }
                      }
                    }}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                  >
                    <option value="">Abrir em meu nome ({currentUser.name})</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id} className="bg-slate-900">
                        {u.name} ({u.role === "ADMIN" ? "Admin" : u.role === "ANALYST" ? "Analista" : "Usuário"})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="title" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Título do Problema
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Erro ao faturar nota no Protheus"
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="description" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Descrição Detalhada do Problema
                </label>
                <textarea
                  id="description"
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descreva o problema com o máximo de detalhes possível, incluindo mensagens de erro..."
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="selectedSectorId" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Setor do Ocorrido
                </label>
                <select
                  id="selectedSectorId"
                  required
                  value={selectedSectorId}
                  onChange={(e) => setSelectedSectorId(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                >
                  <option value="">Selecione o Setor</option>
                  {sectors.map((sec) => (
                    <option key={sec.id} value={sec.id} className="bg-slate-900">
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCreatorId("");
                    setIsModalOpen(false);
                  }}
                  className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-sm font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !title.trim() || !description.trim() || !selectedSectorId}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Criar Chamado</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Finalizar Chamado */}
      {isSolutionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <CheckSquare className="h-5 w-5 text-emerald-400" />
                  Finalizar Chamado
                </h2>
                <p className="text-xs text-slate-400 mt-1">Descreva o que foi feito para resolver este problema.</p>
              </div>
              <button
                onClick={() => setIsSolutionModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmFinalize} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="solutionText" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Descrição da Solução
                </label>
                <textarea
                  id="solutionText"
                  required
                  rows={5}
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                  placeholder="Ex: O sistema foi reiniciado, a configuração da filial foi corrigida e as permissões de banco restabelecidas..."
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 resize-none"
                />
              </div>

              <div className="flex items-center gap-2 mt-2 px-1 select-none">
                <input
                  type="checkbox"
                  id="sendEmailKanban"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-emerald-600 focus:ring-emerald-500/30"
                />
                <label htmlFor="sendEmailKanban" className="text-xs font-semibold text-slate-400 cursor-pointer flex items-center gap-1.5">
                  📧 Enviar e-mail de notificação para o solicitante
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsSolutionModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-sm font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !solutionText.trim()}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Confirmar Resolução</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const statusConfig = {
  PENDENTE: "Pendente",
  EM_ANDAMENTO: "Em Andamento",
  EM_ESPERA: "Em Espera",
  EM_TERCEIRO: "Em Terceiro",
  FINALIZADO: "Finalizado",
};
