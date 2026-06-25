"use client";

import { useState } from "react";
import { Trash2, Zap, Pencil, X, Save } from "lucide-react";
import { deleteSource, updateSource } from "@/lib/actions/sources";
import { ProtheusSource } from "@/types/db";

interface SourceListProps {
  initialSources: ProtheusSource[];
}

export default function SourceList({ initialSources }: SourceListProps) {
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<ProtheusSource | null>(null);

  const filtered = initialSources.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      (s.description && s.description.toLowerCase().includes(q))
    );
  });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      title: formData.get("title") as string,
      type: formData.get("type") as string,
      description: formData.get("description") as string,
    };
    await updateSource(editingItem.id, data);
    setEditingItem(null);
  };

  return (
    <>
      <div className="search-bar glass">
        <input 
          placeholder="Pesquisar fontes (Nome ou Documentação)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-grid">
        {filtered.length === 0 ? (
          <div className="empty-state glass">
            <p>{search ? "Nenhum fonte encontrado." : "Nenhum fonte cadastrado ainda."}</p>
          </div>
        ) : (
          filtered.map((source) => (
            <div key={source.id} className="table-card glass">
              <div className="card-top">
                <span className="module-tag">{source.type || "N/A"}</span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setEditingItem(source)} className="edit-btn-icon" title="Editar">
                    <Pencil size={16} />
                  </button>
                  <form action={async () => {
                    if (confirm("Deseja excluir este fonte?")) {
                      await deleteSource(source.id);
                    }
                  }}>
                    <button type="submit" className="delete-btn">
                      <Trash2 size={16} />
                    </button>
                  </form>
                </div>
              </div>
              <div className="card-body">
                <div className="title-row">
                  <Zap size={18} className="text-primary" />
                  <h3>{source.title}</h3>
                </div>
                <div className="divider-minimal" />
                <p>{source.description || "Sem descrição disponível."}</p>
              </div>
              <div className="card-footer">
                <button 
                  onClick={() => setEditingItem(source)}
                  className="details-btn"
                >
                  Editar Documentação
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {editingItem && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2>Editar Fonte: {editingItem.title}</h2>
              <button onClick={() => setEditingItem(null)} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="modal-form">
              <div className="form-group">
                <label>Nome do Fonte/Função</label>
                <input name="title" defaultValue={editingItem.title} required />
              </div>
              <div className="form-group">
                <label>Tipo</label>
                <select name="type" defaultValue={editingItem.type || "PE"} className="custom-select-form">
                  <option value="PE">Ponto de Entrada</option>
                  <option value="Function">Função</option>
                  <option value="Rotina">Rotina</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              <div className="form-group">
                <label>Documentação / Descrição Técnica</label>
                <textarea name="description" defaultValue={editingItem.description || ""} rows={5} />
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
        .modal-content { width: 100%; max-width: 500px; border-radius: 24px; padding: 2rem; border: 1px solid rgba(255, 255, 255, 0.1); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-header h2 { font-size: 1.5rem; font-weight: 700; }
        .close-btn { color: var(--muted-foreground); transition: color 0.2s; }
        .close-btn:hover { color: white; }
        .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { font-size: 0.85rem; font-weight: 600; color: var(--muted-foreground); }
        .form-group input, .form-group textarea, .custom-select-form {
          background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none;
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
