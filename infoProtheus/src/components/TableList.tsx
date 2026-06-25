"use client";

import { useState } from "react";
import { Trash2, Database, Pencil, X, Save } from "lucide-react";
import { deleteTable, updateTable } from "@/lib/actions/tables";
import { ProtheusTable } from "@/types/db";

interface TableListProps {
  initialTables: ProtheusTable[];
}

export default function TableList({ initialTables }: TableListProps) {
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<ProtheusTable | null>(null);

  const filteredTables = initialTables.filter((table) => {
    const s = search.toLowerCase();
    return (
      table.name.toLowerCase().includes(s) ||
      table.alias.toLowerCase().includes(s) ||
      (table.description && table.description.toLowerCase().includes(s))
    );
  });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    
    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      name: formData.get("name") as string,
      alias: formData.get("alias") as string,
      description: formData.get("description") as string,
    };
    await updateTable(editingItem.id, data);
    setEditingItem(null);
  };

  return (
    <>
      <div className="search-bar glass">
        <input 
          placeholder="Pesquisar tabelas (Nome, Alias ou Descrição)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-grid">
        {filteredTables.length === 0 ? (
          <div className="empty-state glass">
            <p>{search ? "Nenhuma tabela encontrada para esta busca." : "Nenhuma tabela cadastrada ainda."}</p>
          </div>
        ) : (
          filteredTables.map((table) => (
            <div key={table.id} className="table-card glass">
              <div className="card-top" style={{ justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button 
                  onClick={() => setEditingItem(table)}
                  className="edit-btn-icon"
                  title="Editar"
                >
                  <Pencil size={16} />
                </button>
                <form action={async () => {
                  if (confirm("Deseja realmente excluir esta tabela?")) {
                    await deleteTable(table.id);
                  }
                }}>
                  <button type="submit" className="delete-btn">
                    <Trash2 size={16} />
                  </button>
                </form>
              </div>
              <div className="card-body">
                <div className="title-row">
                  <Database size={18} className="text-primary" />
                  <h3>{table.name}</h3>
                </div>
                <h4>{table.alias}</h4>
                <div className="divider-minimal" />
                <p>{table.description || "Sem descrição disponível."}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {editingItem && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2>Editar Tabela: {editingItem.name}</h2>
              <button onClick={() => setEditingItem(null)} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="modal-form">
              <div className="form-group">
                <label>Nome da Tabela</label>
                <input name="name" defaultValue={editingItem.name} required />
              </div>
              <div className="form-group">
                <label>Alias (Apelido)</label>
                <input name="alias" defaultValue={editingItem.alias} required />
              </div>
              <div className="form-group">
                <label>Descrição Detalhada</label>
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
        .modal-content { width: 100%; max-width: 500px; border-radius: 24px; padding: 2rem; border: 1px solid rgba(255, 255, 255, 0.1); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-header h2 { font-size: 1.5rem; font-weight: 700; }
        .close-btn { color: var(--muted-foreground); transition: color 0.2s; }
        .close-btn:hover { color: white; }
        .modal-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { font-size: 0.9rem; font-weight: 600; color: var(--muted-foreground); }
        .form-group input, .form-group textarea {
          background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none;
        }
        .form-group input:focus, .form-group textarea:focus { border-color: var(--primary); }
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
