"use client";

import { useState, useRef } from "react";
import { Trash2, Pencil, X, Save, Image as ImageIcon } from "lucide-react";
import { deleteSolution, updateSolution } from "@/lib/actions/solutions";
import { ProtheusSolution } from "@/types/db";

interface SolutionListProps {
  initialSolutions: ProtheusSolution[];
  isAdmin?: boolean;
}

export default function SolutionList({ initialSolutions, isAdmin = false }: SolutionListProps) {
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<ProtheusSolution | null>(null);
  const [editImageBase64, setEditImageBase64] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  const filtered = initialSolutions.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      (s.description && s.description.toLowerCase().includes(q)) ||
      (s.solution && s.solution.toLowerCase().includes(q))
    );
  });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const formData = new FormData(e.target as HTMLFormElement);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      solution: formData.get("solution") as string,
      imageBase64: editImageBase64 || editingItem.imageBase64 || undefined,
    };
    await updateSolution(editingItem.id, data);
    setEditingItem(null);
    setEditImageBase64("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleEditClick = (solution: ProtheusSolution) => {
    if (!isAdmin) return;
    setEditingItem(solution);
    setEditImageBase64("");
  };

  return (
    <>
      <div className="search-bar glass">
        <input 
          placeholder="Pesquisar erros e soluções..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-grid">
        {filtered.length === 0 ? (
          <div className="empty-state glass">
            <p>{search ? "Nenhuma solução encontrada." : "Nenhuma solução cadastrada."}</p>
          </div>
        ) : (
          filtered.map((solution) => (
            <div key={solution.id} className="table-card glass">
              <div className="card-top">
                <div className="status-badge" style={{ backgroundColor: 'rgba(var(--primary), 0.2)' }}>
                  <ImageIcon size={16} className="text-primary" />
                  <span>Erro & Solução</span>
                </div>
                {isAdmin && (
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => handleEditClick(solution)} className="edit-btn-icon" title="Editar">
                      <Pencil size={16} />
                    </button>
                    <form action={async () => {
                      if (confirm("Deseja excluir esta solução?")) {
                        await deleteSolution(solution.id);
                      }
                    }}>
                      <button type="submit" className="delete-btn">
                        <Trash2 size={16} />
                      </button>
                    </form>
                  </div>
                )}
              </div>
              <div className="card-body">
                <h3>{solution.title}</h3>
                
                <p style={{ marginTop: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                  <strong>Erro:</strong> {solution.description || "Sem descrição do erro."}
                </p>
                
                <div className="divider-minimal" />
                
                <p><strong>Solução:</strong> {solution.solution || "Sem solução cadastrada."}</p>

                {solution.imageBase64 && (
                  <div 
                    style={{ marginTop: '1rem', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', position: 'relative' }} 
                    onClick={() => setExpandedImage(solution.imageBase64)}
                    className="image-hover-container"
                  >
                    <img src={solution.imageBase64} alt="Erro" style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '180px', objectFit: 'cover' }} />
                    <div className="image-hover-overlay">
                      <span>Clique para expandir</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="card-footer">
                {isAdmin ? (
                  <button onClick={() => handleEditClick(solution)} className="details-btn">Detalhes / Editar</button>
                ) : (
                  <span className="details-label">Ver Detalhes</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {editingItem && isAdmin && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Editar Solução: {editingItem.title}</h2>
              <button onClick={() => setEditingItem(null)} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="modal-form">
              <div className="form-group">
                <label>Título / Nome do Erro</label>
                <input name="title" defaultValue={editingItem.title} required />
              </div>
              
              <div className="form-group">
                <label>Descrição Detalhada do Erro</label>
                <textarea name="description" defaultValue={editingItem.description || ""} rows={3} />
              </div>

              <div className="form-group">
                <label>Solução (O que foi feito?)</label>
                <textarea name="solution" defaultValue={editingItem.solution || ""} rows={5} style={{ border: '1px solid rgba(var(--primary), 0.3)' }} />
              </div>

              <div className="form-group">
                <label>Atualizar Imagem do Problema (Opcional)</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                  className="file-input"
                />
              </div>
              
              {(editImageBase64 || editingItem.imageBase64) && (
                <div 
                  style={{ marginTop: '0.5rem', marginBottom: '1rem', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', display: 'inline-block', cursor: 'pointer', position: 'relative' }}
                  onClick={() => setExpandedImage(editImageBase64 || editingItem.imageBase64!)}
                  className="image-hover-container"
                >
                   <img src={editImageBase64 || editingItem.imageBase64!} alt="Preview" style={{ maxHeight: '150px', display: 'block' }} />
                   <div className="image-hover-overlay" style={{ fontSize: '0.8rem' }}>
                      <span>Expandir</span>
                    </div>
                </div>
              )}
              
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

      {expandedImage && (
        <div className="image-viewer-overlay animate-fade-in" onClick={() => setExpandedImage(null)}>
          <button className="close-btn" style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(0,0,0,0.5)', padding: '12px', borderRadius: '50%' }}>
            <X size={28} />
          </button>
          <img src={expandedImage} alt="Expanded" className="animate-scale-in" style={{ maxHeight: '90vh', maxWidth: '90vw', objectFit: 'contain', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }} />
        </div>
      )}

      <style jsx>{`
        .image-viewer-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0, 0, 0, 0.9); backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center; z-index: 9999; cursor: pointer;
        }
        .image-hover-container .image-hover-overlay {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.4);
          display: flex; align-items: center; justify-content: center;
          opacity: 0; transition: opacity 0.2s ease;
          color: white; font-weight: 500;
        }
        .image-hover-container:hover .image-hover-overlay { opacity: 1; }
        .image-hover-container img { transition: transform 0.3s ease; }
        .image-hover-container:hover img { transform: scale(1.05); }

        .edit-btn-icon { color: rgba(255, 255, 255, 0.85); transition: all 0.2s; }
        .edit-btn-icon:hover { color: var(--primary); transform: scale(1.1); }
        .delete-btn { color: rgba(255, 255, 255, 0.85); transition: all 0.2s; }
        .delete-btn:hover { color: #ef4444; transform: scale(1.1); }
        .modal-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(8px);
          display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 2rem;
          overflow-y: auto;
        }
        .modal-content { 
          width: 100%; max-width: 600px; border-radius: 24px; padding: 2rem; 
          border: 1px solid rgba(255, 255, 255, 0.1); 
          max-height: 90vh; overflow-y: auto;
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-header h2 { font-size: 1.5rem; font-weight: 700; }
        .close-btn { color: var(--muted-foreground); transition: color 0.2s; }
        .close-btn:hover { color: white; }
        .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { font-size: 0.85rem; font-weight: 600; color: var(--muted-foreground); }
        .form-group input:not([type="file"]), .form-group textarea {
          background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none; width: 100%;
        }
        .file-input {
          background: rgba(255, 255, 255, 0.05); border: 1px dashed rgba(255, 255, 255, 0.2);
          padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none; width: 100%;
          cursor: pointer;
        }
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
        .cancel-btn { padding: 0.75rem 1.5rem; border-radius: 12px; color: rgba(255, 255, 255, 0.8); font-weight: 600; background: rgba(255, 255, 255, 0.05); transition: all 0.2s; }
        .cancel-btn:hover { color: white; background: rgba(255, 255, 255, 0.1); }
        .save-btn { background: var(--primary); color: white; padding: 0.75rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; transition: all 0.2s; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3); }
        .save-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .details-label { font-size: 0.85rem; font-weight: 600; color: var(--muted-foreground); opacity: 0.7; }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-scale-in { animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </>
  );
}
