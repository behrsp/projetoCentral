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
  Rocket
} from "lucide-react";
import { ProjectStatus, Role } from "@prisma/client";
import { sendProjectMessage, addProjectAttachment } from "@/app/actions/project_messages";
import { updateProjectStatus } from "@/app/actions/projects";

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

interface ProjectData {
  id: string;
  title: string;
  description: string;
  isImprovement: boolean;
  improvementGain?: string | null;
  status: ProjectStatus;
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

interface ProjectDetailsClientProps {
  initialProject: ProjectData;
  currentUser: {
    id: string;
    name: string;
    role: Role;
  };
}

export default function ProjectDetailsClient({
  initialProject,
  currentUser,
}: ProjectDetailsClientProps) {
  const [project, setProject] = useState<ProjectData>(initialProject);
  const [message, setMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isStaff = currentUser.role === "ADMIN" || currentUser.role === "ANALYST";

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending) return;

    setSending(true);
    setError(null);

    try {
      const sentMsg = await sendProjectMessage(project.id, message, isInternal);
      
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

      setProject((prev) => ({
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

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    try {
      await updateProjectStatus(project.id, newStatus);
      setProject((prev) => ({
        ...prev,
        status: newStatus,
        updatedAt: new Date(),
      }));
    } catch (err: any) {
      alert(err.message || "Erro ao alterar status.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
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
        const created = await addProjectAttachment(project.id, file.name, base64Url);

        const newAttach: AttachmentData = {
          id: created.id,
          fileName: created.fileName,
          url: created.url,
          createdAt: new Date(),
        };

        setProject((prev) => ({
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

  const statusLabel: Record<ProjectStatus, string> = {
    PENDENTE: "Pendente",
    EM_ANDAMENTO: "Em Andamento",
    EM_ESPERA: "Em Espera",
    EM_TERCEIRO: "Em Fase Teste",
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/projects_kanban"
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors w-fit text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar ao Quadro de Projetos</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-500 font-semibold">Status Atual:</span>
          <select
            value={project.status}
            onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
            className={`rounded-xl border py-1.5 px-3 text-xs font-semibold outline-none shadow-md ${statusColors[project.status]}`}
          >
            {(Object.keys(statusLabel) as ProjectStatus[]).map((key) => (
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-slate-800 bg-slate-900/40 shadow-xl flex flex-col h-[70vh] overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-950/20 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-indigo-400" />
              <span className="font-bold text-sm text-slate-200">Linha do Tempo e Interações</span>
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              {project.messages.length} Mensagens
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
            {project.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                <MessageSquare className="h-8 w-8 stroke-[1.5]" />
                <p className="text-xs">Nenhuma interação registrada. Envie uma mensagem para iniciar o diálogo.</p>
              </div>
            ) : (
              project.messages.map((msg) => {
                const isCurrentUser = msg.sender.id === currentUser.id;
                const isInternalMsg = msg.isInternal;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${
                      isCurrentUser ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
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

          <div className="p-4 border-t border-slate-800 bg-slate-950/40 shrink-0">
            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="flex gap-2">
                <textarea
                  required
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva a sua mensagem para o projeto..."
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
                    Enviar como Mensagem Interna
                  </span>
                </label>
              )}
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <h2 className="text-base font-bold text-slate-200">
                Detalhes do Projeto
              </h2>
              {project.isImprovement && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <Rocket className="h-3 w-3" />
                  Melhoria
                </span>
              )}
            </div>
            
            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Nome do Projeto</span>
                <p className="font-bold text-slate-200 text-sm">{project.title}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Descrição</span>
                <p className="text-slate-400 whitespace-pre-line leading-relaxed">{project.description}</p>
              </div>

              {project.isImprovement && project.improvementGain && (
                <>
                  <div className="my-2 border-t border-slate-800/50" />
                  <div className="space-y-1">
                    <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Ganho com a Melhoria</span>
                    <p className="text-emerald-300 whitespace-pre-line leading-relaxed">{project.improvementGain}</p>
                  </div>
                </>
              )}

              <div className="my-2 border-t border-slate-800/80" />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Setor</span>
                  <span className="inline-block mt-1 font-bold text-indigo-400 bg-indigo-500/5 border border-indigo-500/20 px-2 py-0.5 rounded-lg">
                    {project.sector.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Aberto Em</span>
                  <span className="flex items-center gap-1 mt-1 font-semibold text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    {formatDate(project.createdAt)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Solicitante</span>
                  <span className="flex items-center gap-1 mt-1 font-semibold text-slate-300">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    {project.creator.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Analista</span>
                  <span className="flex items-center gap-1 mt-1 font-semibold text-slate-300">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    {project.analyst?.name || "Não Atribuído"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <h2 className="text-base font-bold text-slate-200">Anexos e Prints</h2>
              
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

            {project.attachments.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">Nenhum print ou imagem anexada.</p>
            ) : (
              <div className="space-y-3">
                {project.attachments.map((attach) => (
                  <div
                    key={attach.id}
                    className="flex flex-col gap-2 p-2.5 rounded-xl bg-slate-950/30 border border-slate-850"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                        <span className="font-bold text-slate-300 truncate" title={attach.fileName}>
                          {attach.fileName}
                        </span>
                      </div>
                      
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

                    <div className="relative rounded-lg overflow-hidden border border-slate-800/80 bg-slate-950/60 aspect-video max-h-[140px] flex items-center justify-center">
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
    </div>
  );
}
