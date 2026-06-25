"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, X, Users, AlertCircle, CheckCircle2, Loader2, KeyRound } from "lucide-react";
import { createUser, updateUser, deleteUser } from "@/app/actions/users";
import { Role } from "@prisma/client";

interface SectorItem {
  id: string;
  name: string;
}

interface UserData {
  id: string;
  name: string;
  email: string;
  role: Role;
  sectorId: string | null;
  sector: {
    id: string;
    name: string;
  } | null;
  createdAt: Date;
}

interface UsersClientProps {
  initialUsers: UserData[];
  sectors: SectorItem[];
}

export default function UsersClient({ initialUsers, sectors }: UsersClientProps) {
  const [users, setUsers] = useState<UserData[]>(initialUsers);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states for creating
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("USER");
  const [sectorId, setSectorId] = useState<string>("");

  // Modal editing states
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editRole, setEditRole] = useState<Role>("USER");
  const [editSectorId, setEditSectorId] = useState<string>("");

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;

    setLoading(true);
    clearMessages();

    try {
      const created = await createUser({
        name,
        email,
        password,
        role,
        sectorId: sectorId || null,
      });

      const matchedSector = sectors.find((s) => s.id === sectorId) || null;

      const newUser: UserData = {
        id: created.id,
        name: created.name,
        email: created.email,
        role,
        sectorId: sectorId || null,
        sector: matchedSector ? { id: matchedSector.id, name: matchedSector.name } : null,
        createdAt: new Date(),
      };

      setUsers((prev) => [...prev, newUser].sort((a, b) => a.name.localeCompare(b.name)));
      
      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setRole("USER");
      setSectorId("");
      
      setSuccess("Usuário cadastrado com sucesso!");
    } catch (err: any) {
      setError(err.message || "Erro ao criar usuário.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editName.trim() || !editEmail.trim()) return;

    setLoading(true);
    clearMessages();

    try {
      const updated = await updateUser(editingUser.id, {
        name: editName,
        email: editEmail,
        password: editPassword || undefined,
        role: editRole,
        sectorId: editSectorId || null,
      });

      const matchedSector = sectors.find((s) => s.id === editSectorId) || null;

      setUsers((prev) =>
        prev
          .map((u) =>
            u.id === updated.id
              ? {
                  ...u,
                  name: editName,
                  email: editEmail,
                  role: editRole,
                  sectorId: editSectorId || null,
                  sector: matchedSector ? { id: matchedSector.id, name: matchedSector.name } : null,
                }
              : u
          )
          .sort((a, b) => a.name.localeCompare(b.name))
      );

      setEditingUser(null);
      setSuccess("Dados do usuário atualizados!");
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar usuário.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, userName: string) => {
    if (!confirm(`Tem certeza que deseja remover o usuário "${userName}"?`)) return;

    setLoading(true);
    clearMessages();

    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setSuccess("Usuário removido com sucesso!");
    } catch (err: any) {
      setError(err.message || "Erro ao deletar usuário.");
    } finally {
      setLoading(false);
    }
  };

  const roleColors = {
    ADMIN: "bg-red-500/10 border-red-500/20 text-red-400",
    ANALYST: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    USER: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  };

  const roleLabels = {
    ADMIN: "Administrador",
    ANALYST: "Analista",
    USER: "Usuário comum",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">Gerenciamento de Usuários</h1>
          <p className="text-xs text-slate-400">Cadastre colaboradores e analistas, defina perfis de acesso e vincule a setores</p>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Create User Form Card */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md h-fit">
          <h2 className="text-lg font-bold text-slate-200 mb-4">Novo Usuário</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Nome Completo
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: João da Silva"
                className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                E-mail de Acesso
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@grupoaiz.com.br"
                className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Senha Provisória
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ex: 123456"
                className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="role" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Perfil de Acesso
              </label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              >
                <option value="USER" className="bg-slate-900">Usuário comum</option>
                <option value="ANALYST" className="bg-slate-900">Analista de Suporte</option>
                <option value="ADMIN" className="bg-slate-900">Administrador</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sectorId" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Setor do Usuário
              </label>
              <select
                id="sectorId"
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value)}
                className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
              >
                <option value="" className="bg-slate-900">Nenhum Setor</option>
                {sectors.map((sec) => (
                  <option key={sec.id} value={sec.id} className="bg-slate-900">
                    {sec.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !name.trim() || !email.trim() || !password.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/50 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>Cadastrar Usuário</span>
            </button>
          </form>
        </div>

        {/* Users List Table */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md overflow-hidden">
          <div className="p-6 border-b border-slate-800/80">
            <h2 className="text-lg font-bold text-slate-200">Usuários Ativos</h2>
          </div>
          <div className="overflow-x-auto">
            {users.length === 0 ? (
              <div className="p-8 text-center text-slate-500">Nenhum usuário cadastrado.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-4 px-6">Nome / E-mail</th>
                    <th className="py-4 px-6">Perfil</th>
                    <th className="py-4 px-6">Setor</th>
                    <th className="py-4 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm text-slate-300">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-800/20 transition-all">
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-semibold text-slate-200">{u.name}</p>
                          <p className="text-xs text-slate-500 font-mono">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${roleColors[u.role]}`}>
                          {roleLabels[u.role]}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        {u.sector ? (
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-400">
                            {u.sector.name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-600 font-medium">Sem Setor</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingUser(u);
                              setEditName(u.name);
                              setEditEmail(u.email);
                              setEditRole(u.role);
                              setEditSectorId(u.sectorId || "");
                              setEditPassword(""); // Deixar em branco
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/20 transition-all"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(u.id, u.name)}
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

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-in scale-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-200">Editar Usuário</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="editName" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Nome Completo
                </label>
                <input
                  id="editName"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="editEmail" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  E-mail de Acesso
                </label>
                <input
                  id="editEmail"
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="editPassword" className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 text-slate-400">
                  <KeyRound className="h-3 w-3" /> Alterar Senha (Opcional)
                </label>
                <input
                  id="editPassword"
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Deixe em branco para manter a atual"
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 placeholder-slate-600 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="editRole" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Perfil de Acesso
                </label>
                <select
                  id="editRole"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as Role)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                >
                  <option value="USER" className="bg-slate-900">Usuário comum</option>
                  <option value="ANALYST" className="bg-slate-900">Analista de Suporte</option>
                  <option value="ADMIN" className="bg-slate-900">Administrador</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="editSectorId" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Setor do Usuário
                </label>
                <select
                  id="editSectorId"
                  value={editSectorId}
                  onChange={(e) => setEditSectorId(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 px-3 text-sm text-slate-100 outline-none transition-all focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30"
                >
                  <option value="" className="bg-slate-900">Nenhum Setor</option>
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
                  onClick={() => setEditingUser(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 text-sm font-semibold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading || !editName.trim() || !editEmail.trim()}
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
