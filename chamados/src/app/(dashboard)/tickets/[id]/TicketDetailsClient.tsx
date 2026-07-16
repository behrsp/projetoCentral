"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  User,
  Users,
  Paperclip,
  Send,
  MessageSquare,
  Lock,
  Loader2,
  FileText,
  Download,
  AlertCircle,
  Eye,
  X,
  CheckSquare,
} from "lucide-react";
import { TicketStatus, Role } from "@prisma/client";
import { sendTicketMessage, addTicketAttachment } from "@/app/actions/messages";
import { updateTicketStatus } from "@/app/actions/tickets";

interface SectorData {
  id: string;
  name: string;
}

interface MessageData {
  id: string;
  content: string;
  isInternal: boolean;
  createdAt: Date;
  sender: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface AttachmentData {
  id: string;
  fileName: string;
  url: string;
  createdAt: Date;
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
  analyst: {
    id: string;
    name: string;
    email: string;
  } | null;
  sector: SectorData;
  attachments: AttachmentData[];
  messages: MessageData[];
  createdAt: Date;
  updatedAt: Date;
}

interface TicketDetailsClientProps {
  initialTicket: TicketData;
  currentUser: {
    id: string;
    name: string;
    role: Role;
  };
}

export default function TicketDetailsClient({
  initialTicket,
  currentUser,
}: TicketDetailsClientProps) {
  const [ticket, setTicket] = useState<TicketData>(initialTicket);
  const [message, setMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Estados para modal de finalização com solução customizada
  const [isSolutionModalOpen, setIsSolutionModalOpen] = useState(false);
  const [solutionText, setSolutionText] = useState("");
  const [sendEmail, setSendEmail] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isStaff = currentUser.role === "ADMIN" || currentUser.role === "ANALYST";

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    setError(null);

    try {
      const sentMsg = await sendTicketMessage(ticket.id, message, isInternal);
      
      const newMsg: MessageData = {
        id: sentMsg.id,
        content: sentMsg.content,
        isInternal: sentMsg.isInternal,
        createdAt: new Date(),
        sender: {
          id: currentUser.id,
          name: currentUser.name,
          email: "",
          role: currentUser.role,
        },
      };

      setTicket((prev) => ({
        ...prev,
        messages: [...prev.messages, newMsg],
      }));

      setMessage("");
    } catch (err: any) {
      setError(err.message || "Erro ao enviar mensagem.");
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === "FINALIZADO") {
      setSolutionText("");
      setIsSolutionModalOpen(true);
      return;
    }

    try {
      await updateTicketStatus(ticket.id, newStatus);
      setTicket((prev) => ({
        ...prev,
        status: newStatus,
        updatedAt: new Date(),
      }));
    } catch (err: any) {
      alert(err.message || "Erro ao alterar status.");
    }
  };

  const handleConfirmFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solutionText.trim()) return;

    setSending(true);
    try {
      await updateTicketStatus(ticket.id, "FINALIZADO", solutionText, sendEmail);
      setTicket((prev) => ({
        ...prev,
        status: "FINALIZADO",
        solution: solutionText,
        updatedAt: new Date(),
      }));
      setIsSolutionModalOpen(false);
      setSolutionText("");
      setSendEmail(true);
    } catch (err: any) {
      alert(err.message || "Erro ao finalizar chamado.");
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Validar tamanho (Max 4MB para base64)
    if (file.size > 4 * 1024 * 1024) {
      alert("Arquivo muito grande. O limite máximo é de 4MB.");
      return;
    }

    setUploading(true);
    setError(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Url = reader.result as string;

      try {
        const created = await addTicketAttachment(ticket.id, file.name, base64Url);

        const newAttach: AttachmentData = {
          id: created.id,
          fileName: created.fileName,
          url: created.url,
          createdAt: new Date(),
        };

        setTicket((prev) => ({
          ...prev,
          attachments: [newAttach, ...prev.attachments],
        }));

        if (fileInputRef.current) fileInputRef.current.value = "";
      } catch (err: any) {
        setError(err.message || "Erro ao fazer upload do anexo.");
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setError("Erro ao ler o arquivo selecionado.");
      setUploading(false);
    };
  };

  const statusLabel: Record<TicketStatus, string> = {
    PENDENTE: "Pendente",
    EM_ANDAMENTO: "Em Andamento",
    EM_ESPERA: "Em Espera",
    EM_TERCEIRO: "Em Terceiro",
    FINALIZADO: "Finalizado",
  };

  const statusColors = {
    PENDENTE: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    EM_ANDAMENTO: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
    EM_ESPERA: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    EM_TERCEIRO: "bg-purple-500/10 border-purple-500/20 text-purple-400",
    FINALIZADO: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Back button & top navigation metadata */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/kanban"
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors w-fit text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar ao Kanban</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-500 font-semibold">Status Atual:</span>
          <select
            value={ticket.status}
            onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
            className={`rounded-xl border py-1.5 px-3 text-xs font-semibold outline-none shadow-md ${statusColors[ticket.status]}`}
          >
            {(Object.keys(statusLabel) as TicketStatus[]).map((key) => (
              <option key={key} value={key} className="bg-slate-900 text-slate-200">
                {statusLabel[key]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid: Chat vs Sidebar details */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chat Timeline (Central Column) */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-800 bg-slate-900/40 shadow-xl flex flex-col h-[70vh] overflow-hidden">
          {/* Timeline Header */}
          <div className="p-4 border-b border-slate-800 bg-slate-950/20 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-indigo-400" />
              <span className="font-bold text-sm text-slate-200">Linha do Tempo e Interações</span>
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              {ticket.messages.length} Mensagens
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
            {ticket.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                <MessageSquare className="h-8 w-8 stroke-[1.5]" />
                <p className="text-xs">Nenhuma interação registrada. Envie uma mensagem para iniciar o diálogo.</p>
              </div>
            ) : (
              ticket.messages.map((msg) => {
                const isCurrentUser = msg.sender.id === currentUser.id;
                const isInternalMsg = msg.isInternal;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${
                      isCurrentUser ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    {/* Meta info */}
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mb-1 px-1">
                      <span className="font-bold">{msg.sender.name}</span>
                      <span>·</span>
                      <span>{formatDate(msg.createdAt)}</span>
                      {isInternalMsg && (
                        <span className="flex items-center gap-0.5 text-rose-400 font-bold bg-rose-500/10 border border-rose-500/25 px-1 py-0.25 rounded">
                          <Lock className="h-2 w-2" /> Interno
                        </span>
                      )}
                    </div>

                    {/* Chat Bubble */}
                    <div
                      className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                        isInternalMsg
                          ? "bg-amber-950/40 border border-amber-800/40 text-amber-300"
                          : isCurrentUser
                          ? "bg-indigo-600 text-white rounded-tr-none"
                          : "bg-slate-800/80 border border-slate-750 text-slate-200 rounded-tl-none"
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.content}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Chat Form Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 shrink-0">
            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="flex gap-2">
                <textarea
                  required
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva a sua mensagem para o chamado..."
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-4 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 resize-none"
                />
                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shrink-0 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                </button>
              </div>

              {/* Private message selector (Analysts / Admins only) */}
              {isStaff && (
                <label className="flex items-center gap-2 cursor-pointer w-fit text-xs font-semibold text-slate-400 select-none hover:text-slate-200 transition-colors">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(e) => setIsInternal(e.target.checked)}
                    className="rounded bg-slate-950 border-slate-800 text-indigo-600 focus:ring-indigo-500/30"
                  />
                  <span className="flex items-center gap-1">
                    <Lock className="h-3 w-3 text-amber-500" />
                    Enviar como Mensagem Interna (Conversa Privada de Suporte)
                  </span>
                </label>
              )}
            </form>
          </div>
        </div>

        {/* Ticket Details & Attachments Sidebar (Right Column) */}
        <div className="space-y-6">
          {/* Main info card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md space-y-4">
            <h2 className="text-base font-bold text-slate-200 border-b border-slate-800 pb-2 mb-3">
              Detalhes do Chamado
            </h2>
            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Título</span>
                <p className="font-bold text-slate-200 text-sm">{ticket.title}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Descrição</span>
                <p className="text-slate-400 whitespace-pre-line leading-relaxed">{ticket.description}</p>
              </div>

              {ticket.solution && (
                <div className="space-y-1.5 p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 my-2">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                    ✔️ Solução Aplicada
                  </span>
                  <p className="text-slate-300 whitespace-pre-line leading-relaxed font-semibold">
                    {ticket.solution}
                  </p>
                </div>
              )}

              <div className="my-2 border-t border-slate-800/80" />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Setor</span>
                  <span className="inline-block mt-1 font-bold text-indigo-400 bg-indigo-500/5 border border-indigo-500/20 px-2 py-0.5 rounded-lg">
                    {ticket.sector.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Aberto Em</span>
                  <span className="flex items-center gap-1 mt-1 font-semibold text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    {formatDate(ticket.createdAt)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Solicitante</span>
                  <span className="flex items-center gap-1 mt-1 font-semibold text-slate-300">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    {ticket.creator.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Analista</span>
                  <span className="flex items-center gap-1 mt-1 font-semibold text-slate-300">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    {ticket.analyst?.name || "Não Atribuído"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Attachments Section */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <h2 className="text-base font-bold text-slate-200">Anexos e Prints</h2>
              
              {/* Trigger button for upload */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Paperclip className="h-3.5 w-3.5" />
                )}
                <span>Anexar</span>
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* List attachments */}
            {ticket.attachments.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">Nenhum print ou imagem anexada.</p>
            ) : (
              <div className="space-y-3">
                {ticket.attachments.map((attach) => (
                  <div
                    key={attach.id}
                    className="flex flex-col gap-2 p-2.5 rounded-xl bg-slate-950/30 border border-slate-850"
                  >
                    {/* File Header */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                        <span className="font-bold text-slate-300 truncate" title={attach.fileName}>
                          {attach.fileName}
                        </span>
                      </div>
                      
                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={attach.url}
                          download={attach.fileName}
                          className="flex h-6 w-6 items-center justify-center rounded bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
                          title="Baixar imagem"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* Screenshot Preview */}
                    <div className="relative rounded-lg overflow-hidden border border-slate-800/80 bg-slate-950/60 aspect-video max-h-[140px] flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attach.url}
                        alt={attach.fileName}
                        className="object-contain h-full w-full transition-transform duration-200 hover:scale-105"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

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
                  id="sendEmail"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-800 text-emerald-600 focus:ring-emerald-500/30"
                />
                <label htmlFor="sendEmail" className="text-xs font-semibold text-slate-400 cursor-pointer flex items-center gap-1.5">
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
                  disabled={sending || !solutionText.trim()}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                >
                  {sending && <Loader2 className="h-4 w-4 animate-spin" />}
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
