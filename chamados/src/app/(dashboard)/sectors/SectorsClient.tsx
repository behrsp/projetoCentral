"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, X, FolderTree, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { createSector, updateSector, deleteSector } from "@/app/actions/sectors";

interface SectorData {
  id: string;
  name: string;
  _count: {
    users: number;
    tickets: number;
  };
}

export default function SectorsClient({ initialSectors }: { initialSectors: SectorData[] }) {
  const [sectors, setSectors] = useState<SectorData[]>(initialSectors);
  const [name, setName] = useState("");
  const [editingSector, setEditingSector] = useState<SectorData | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    clearMessages();

    try {
      const newSec = await createSector(name);
      // Como o revalidatePath limpa o cache, podemos ou recarregar ou atualizar o estado local para UX instantâneo.
      // Vamos adicionar localmente no estado.
      const formattedSector: SectorData = {
        id: newSec.id,
        name: newSec.name,
        _count: { users: 0, tickets: 0 }
      };
      setSectors((prev) => [...prev, formattedSector].sort((a, b) => a.name.localeCompare(b.name)));
      setName("");
      setSuccess("Setor criado com sucesso!");
    } catch (err: any) {
      setError(err.message || "Erro ao criar setor.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSector || !editName.trim()) return;

    setLoading(true);
    clearMessages();

    try {
      const updated = await updateSector(editingSector.id, editName);
      setSectors((prev) =>
        prev
          .map((s) => (s.id === updated.id ? { ...s, name: updated.name } : s))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingSector(null);
      setSuccess("Setor atualizado com sucesso!");
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar setor.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, sectorName: string) => {
    if (!confirm(`Tem certeza que deseja excluir o setor "${sectorName}"?`)) return;

    setLoading(true);
    clearMessages();

    try {
      await deleteSector(id);
      setSectors((prev) => prev.filter((s) => s.id !== id));
      setSuccess("Setor removido com sucesso!");
    } catch (err: any) {
      setError(err.message || "Erro ao deletar setor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
          <FolderTree className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Gerenciamento de Setores</h1>
          <p className="text-xs text-slate-400">Cadastre e gerencie os setores da organização para medição de SLA</p>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400 animate-in fade-in duration-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400 animate-in fade-in duration-200">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Create Sector Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md h-fit">
          <h2 className="text-lg font-bold text-slate-200 mb-4">Novo Setor</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Nome do Setor
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Comercial, RH, TI"
                className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-3 px-4 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>Criar Setor</span>
            </button>
          </form>
        </div>

        {/* Sectors List Table */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md overflow-hidden">
          <div className="p-6 border-b border-slate-800/80">
            <h2 className="text-lg font-bold text-slate-200">Setores Cadastrados</h2>
          </div>
          <div className="overflow-x-auto">
            {sectors.length === 0 ? (
              <div className="p-8 text-center text-slate-500">Nenhum setor cadastrado ainda.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-4 px-6">Nome do Setor</th>
                    <th className="py-4 px-6 text-center">Usuários</th>
                    <th className="py-4 px-6 text-center">Chamados</th>
                    <th className="py-4 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm text-slate-300">
                  {sectors.map((sector) => (
                    <tr key={sector.id} className="hover:bg-slate-800/20 transition-all">
                      <td className="py-4 px-6 font-semibold text-slate-200">{sector.name}</td>
                      <td className="py-4 px-6 text-center">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-400">
                          {sector._count.users}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-950 border border-indigo-900/50 text-indigo-400">
                          {sector._count.tickets}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingSector(sector);
                              setEditName(sector.name);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 transition-all"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(sector.id, sector.name)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-500/20 transition-all"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Edit Sector Modal */}
      {editingSector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in scale-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-200">Editar Setor</h3>
              <button
                onClick={() => setEditingSector(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="editName" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Nome do Setor
                </label>
                <input
                  id="editName"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-3 px-4 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSector(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-sm font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !editName.trim() || editName === editingSector.name}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold text-white shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
