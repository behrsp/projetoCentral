"use client";

import { useState, useEffect } from "react";
import { getUsers, createUser, deleteUser, updateUser } from "@/lib/actions/users";
import { Users, Plus, Trash2, X, UserPlus, Mail, Shield, Pencil, Briefcase, Save } from "lucide-react";

export default function UsersPage() {
  const [userList, setUserList] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    const data = await getUsers();
    setUserList(data || []);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData);
    
    let result;
    if (editingUser) {
      result = await updateUser(editingUser.id, data);
    } else {
      result = await createUser(data);
    }
    
    if (result.success) {
      setIsModalOpen(false);
      setEditingUser(null);
      loadUsers();
    } else {
      alert("Erro ao salvar usuário: " + result.message);
    }
    
    setSubmitting(false);
  }

  async function handleDeleteUser(id: string) {
    if (confirm("Deseja realmente remover este usuário?")) {
      const result = await deleteUser(id);
      if (result.success) {
        loadUsers();
      } else {
        alert("Erro ao remover usuário: " + result.message);
      }
    }
  }

  function handleEdit(user: any) {
    setEditingUser(user);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditingUser(null);
  }

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <div className="logo-icon"><Users size={24} /></div>
          <div>
            <h1>Gerenciamento de Usuários</h1>
            <p>Cadastre e gerencie o acesso dos colaboradores ao sistema.</p>
          </div>
        </div>
        <button className="add-btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          <span>Cadastrar Usuário</span>
        </button>
      </header>

      <div className="table-grid">
        {loading ? (
          <p>Carregando...</p>
        ) : userList.length === 0 ? (
          <div className="empty-state glass"><p>Nenhum usuário cadastrado.</p></div>
        ) : (
          userList.map((user) => (
            <div key={user.id} className="table-card glass">
              <div className="card-top">
                <div className="status-badge" style={{ background: user.role === 'admin' ? 'rgba(var(--primary-rgb), 0.2)' : 'rgba(255, 255, 255, 0.05)' }}>
                   <Shield size={14} style={{ color: user.role === 'admin' ? 'var(--primary)' : 'inherit' }} />
                   <span>{user.role === 'admin' ? 'Administrador' : 'Usuário Comum'}</span>
                </div>
                <div className="action-btns">
                  <button onClick={() => handleEdit(user)} className="edit-btn" title="Editar" style={{ cursor: 'pointer' }}><Pencil size={16} /></button>
                  <button onClick={() => handleDeleteUser(user.id)} className="delete-btn" title="Excluir" style={{ cursor: 'pointer' }}><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="card-body">
                <h3>{user.name}</h3>
                <div className="user-info-row">
                  <p className="user-email-card"><Mail size={14} /> {user.email}</p>
                  {user.sector && <p className="user-sector-card"><Briefcase size={14} /> {user.sector}</p>}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay animate-fade-in" onClick={(e) => e.target === e.currentTarget && handleCloseModal()}>
          <div className="modal-content glass animate-scale-in" key={editingUser?.id || "new"}>
            <div className="modal-header">
              <h2 style={{ color: 'white', margin: 0 }}>{editingUser ? "Editar Usuário" : "Novo Usuário"}</h2>
              <button onClick={handleCloseModal} className="close-btn" style={{ cursor: 'pointer' }}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Nome Completo</label>
                <input name="name" required placeholder="Ex: João Silva" defaultValue={editingUser?.name || ""} />
              </div>
              <div className="form-group">
                <label>Email Corporativo</label>
                <input name="email" type="email" required placeholder="joao@grupoaiz.com.br" defaultValue={editingUser?.email || ""} />
              </div>
              <div className="form-group">
                <label>Setor / Departamento</label>
                <input name="sector" placeholder="Ex: TI, RH, Comercial..." defaultValue={editingUser?.sector || ""} />
              </div>
              <div className="form-group">
                <label>{editingUser ? "Senha (deixe em branco para não alterar)" : "Senha Inicial"}</label>
                <input name="password" type="password" required={!editingUser} placeholder="••••••••" />
              </div>
              <div className="form-group">
                <label>Tipo de Acesso</label>
                <select name="role" className="custom-select" defaultValue={editingUser?.role || "user"} style={{ cursor: 'pointer' }}>
                  <option value="user">Usuário Comum (Apenas Tutoriais/Soluções)</option>
                  <option value="admin">Administrador (Acesso Total)</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={handleCloseModal} className="cancel-btn" disabled={submitting} style={{ cursor: 'pointer' }}>
                   Cancelar
                </button>
                <button type="submit" className="save-btn" disabled={submitting} style={{ cursor: 'pointer' }}>
                  {editingUser ? <Save size={18} color="white" /> : <UserPlus size={18} color="white" />}
                  <span style={{ color: 'white' }}>{submitting ? "Salvando..." : editingUser ? "Salvar Alterações" : "Criar Usuário"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .user-info-row { display: flex; flex-direction: column; gap: 0.25rem; margin-top: 0.5rem; }
        .user-email-card, .user-sector-card { display: flex; align-items: center; gap: 0.5rem; color: var(--muted-foreground); font-size: 0.9rem; }
        .action-btns { display: flex; gap: 0.75rem; }
        
        .edit-btn, .delete-btn { 
          color: white; 
          opacity: 0.7;
          transition: all 0.2s; 
          padding: 0.4rem;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .edit-btn:hover { opacity: 1; background: rgba(124, 58, 237, 0.2); color: #7c3aed; }
        .delete-btn:hover { opacity: 1; background: rgba(239, 68, 68, 0.2); color: #ef4444; }

        .custom-select { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none; width: 100%; }
        .custom-select option { background: #1a1a1a; color: white; }
        
        .modal-overlay { 
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; 
          background: rgba(0,0,0,0.85); backdrop-filter: blur(12px); 
          display: flex; align-items: center; justify-content: center; 
          z-index: 99999; padding: 20px;
        }
        .modal-content { 
          width: 100%; max-width: 500px; background: #111111; 
          border: 1px solid rgba(255,255,255,0.15); border-radius: 28px; 
          padding: 2.5rem; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          max-height: 90vh; overflow-y: auto;
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.6rem; }
        .form-group label { color: rgba(255,255,255,0.7); font-size: 0.85rem; font-weight: 600; }
        .form-group input { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 0.85rem; border-radius: 14px; color: white; font-size: 1rem; transition: border-color 0.2s; }
        .form-group input:focus { border-color: #7c3aed; outline: none; }
        
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
        .cancel-btn { padding: 0.85rem 1.75rem; border-radius: 14px; border: 1px solid rgba(255,255,255,0.1); background: transparent; color: white; cursor: pointer; transition: all 0.2s; font-weight: 600; }
        .cancel-btn:hover { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.2); }
        
        .save-btn { padding: 0.85rem 1.75rem; border-radius: 14px; border: none; background: #7c3aed; color: white; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 0.6rem; transition: all 0.2s; box-shadow: 0 10px 15px -3px rgba(124, 58, 237, 0.3); }
        .save-btn:hover { background: #6d28d9; transform: translateY(-2px); box-shadow: 0 20px 25px -5px rgba(124, 58, 237, 0.4); }
        .save-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
      `}</style>
    </div>
  );
}
