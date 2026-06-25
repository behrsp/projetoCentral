"use client";

import { useState } from "react";
import { Trash2, Code, CheckCircle2, PauseCircle, Clock, Pencil, X, Save } from "lucide-react";
import { deleteProject, updateProject } from "@/lib/actions/projects";
import { ProtheusProject } from "@/types/db";

interface ProjectListProps {
  initialProjects: ProtheusProject[];
}

export default function ProjectList({ initialProjects }: ProjectListProps) {
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<ProtheusProject | null>(null);

  const filtered = initialProjects.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.client && p.client.toLowerCase().includes(q)) ||
      (p.sourceUsed && p.sourceUsed.toLowerCase().includes(q))
    );
  });

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "Finished": return <CheckCircle2 size={16} className="text-success" />;
      case "Paused": return <PauseCircle size={16} className="text-warning" />;
      default: return <Clock size={16} className="text-primary" />;
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      name: formData.get("name") as string,
      client: formData.get("client") as string,
      sourceUsed: formData.get("sourceUsed") as string,
      status: formData.get("status") as "Active" | "Paused" | "Finished",
      description: formData.get("description") as string,
    };
    await updateProject(editingItem.id, data);
    setEditingItem(null);
  };

  return (
    <>
      <div className="search-bar glass">
        <input 
          placeholder="Pesquisar projetos (Nome, Motivo, Cliente ou Fonte)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-grid">
        {filtered.length === 0 ? (
          <div className="empty-state glass">
            <p>{search ? "Nenhum projeto encontrado." : "Nenhum projeto cadastrado ainda."}</p>
          </div>
        ) : (
          filtered.map((project) => (
            <div key={project.id} className="table-card glass">
              <div className="card-top">
                <div className="status-badge">
                  {getStatusIcon(project.status)}
                  <span>{project.status === "Active" ? "Ativo" : project.status === "Paused" ? "Pausado" : "Finalizado"}</span>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setEditingItem(project)} className="edit-btn-icon" title="Editar">
                    <Pencil size={16} />
                  </button>
                  <form action={async () => {
                    if (confirm("Deseja excluir este projeto?")) {
                      await deleteProject(project.id);
                    }
                  }}>
                    <button type="submit" className="delete-btn">
                      <Trash2 size={16} />
                    </button>
                  </form>
                </div>
              </div>
              <div className="card-body">
                <h3>{project.name}</h3>
                <h4 className="client-text">{project.client || "Cliente Interno"}</h4>
                
                {project.sourceUsed && (
                  <div className="source-link">
                    <Code size={14} className="text-primary" />
                    <span>Fonte: {project.sourceUsed}</span>
                  </div>
                )}
                
                <div className="divider-minimal" />
                <p><strong>Motivo:</strong> {project.description || "Sem motivo detalhado."}</p>
              </div>
              <div className="card-footer">
                <button onClick={() => setEditingItem(project)} className="details-btn">Gerenciar / Editar</button>
              </div>
            </div>
          ))
        )}
      </div>

      {editingItem && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2>Editar Projeto: {editingItem.name}</h2>
              <button onClick={() => setEditingItem(null)} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="modal-form">
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Nome do Projeto</label>
                  <input name="name" defaultValue={editingItem.name} required />
                </div>
                <div className="form-group">
                  <label>Cliente/Departamento</label>
                  <input name="client" defaultValue={editingItem.client || ""} />
                </div>
              </div>
              
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Fonte Utilizado</label>
                  <input name="sourceUsed" defaultValue={editingItem.sourceUsed || ""} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" defaultValue={editingItem.status || "Active"} className="custom-select-form">
                    <option value="Active">Ativo</option>
                    <option value="Paused">Pausado</option>
                    <option value="Finished">Finalizado</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Motivo / Descrição Detalhada</label>
                <textarea name="description" defaultValue={editingItem.description || ""} rows={4} />
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => setEditingItem(null)} className="cancel-btn">Cancelar</button>
                <button type="submit" className="save-btn">
                  <Save size={18} color="white" />
                  <span style={{ color: "white" }}>Salvar Alterações</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .edit-btn-icon { color: rgba(255, 255, 255, 0.85); transition: all 0.2s; }
        .edit-btn-icon:hover { color: var(--primary); transform: scale(1.1); }
        .delete-btn { color: rgba(255, 255, 255, 0.85); transition: all 0.2s; }
        .delete-btn:hover { color: #ef4444; transform: scale(1.1); }
        .modal-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(8px);
          display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 2rem;
        }
        .modal-content { width: 100%; max-width: 600px; border-radius: 24px; padding: 2rem; border: 1px solid rgba(255, 255, 255, 0.1); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-header h2 { font-size: 1.5rem; font-weight: 700; }
        .close-btn { color: var(--muted-foreground); transition: color 0.2s; }
        .close-btn:hover { color: white; }
        .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { font-size: 0.85rem; font-weight: 600; color: var(--muted-foreground); }
        .form-group input, .form-group textarea, .custom-select-form {
          background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none; width: 100%;
        }
        .custom-select-form { appearance: auto; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
        .cancel-btn { padding: 0.75rem 1.5rem; border-radius: 12px; color: rgba(255, 255, 255, 0.8); font-weight: 600; background: rgba(255, 255, 255, 0.05); transition: all 0.2s; }
        .cancel-btn:hover { color: white; background: rgba(255, 255, 255, 0.1); }
        .save-btn { background: var(--primary); color: white; padding: 0.75rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; transition: all 0.2s; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3); }
        .save-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-scale-in { animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </>
  );
}
