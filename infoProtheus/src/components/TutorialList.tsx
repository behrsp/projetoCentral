"use client";

import { useState, useRef } from "react";
import { Trash2, Pencil, X, Save, FileText, ExternalLink, Plus, Upload, File, Eye } from "lucide-react";
import { deleteTutorial, updateTutorial, createTutorial } from "@/lib/actions/tutorials";
import { ProtheusTutorial } from "@/types/db";

interface TutorialListProps {
  initialTutorials: ProtheusTutorial[];
  isAdmin?: boolean;
}

const modules = [
  "Compras",
  "Estoque",
  "PCP",
  "Financeiro",
  "Contabilidade",
  "Fiscal",
  "Comercial"
];

export default function TutorialList({ initialTutorials, isAdmin = false }: TutorialListProps) {
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<ProtheusTutorial | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedModule, setSelectedModule] = useState<string>("Todos");
  const [base64File, setBase64File] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = initialTutorials.filter((t) => {
    const q = search.toLowerCase();
    const matchesSearch = t.title.toLowerCase().includes(q) || 
                         (t.description && t.description.toLowerCase().includes(q));
    const matchesModule = selectedModule === "Todos" || t.module === selectedModule;
    return matchesSearch && matchesModule;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        alert("Por favor, selecione apenas arquivos PDF.");
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        alert("O arquivo é muito grande. O limite é de 4MB para garantir o envio correto.");
        return;
      }

      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64File(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target as HTMLFormElement);
    
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      module: formData.get("module") as string,
      pdfUrl: base64File || (editingItem?.pdfUrl || ""),
    };

    try {
      if (editingItem) {
        await updateTutorial(editingItem.id, data);
        setEditingItem(null);
      } else {
        await createTutorial(data);
        setIsAdding(false);
      }
      setBase64File(null);
      setFileName(null);
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar tutorial. Verifique se o arquivo não é muito grande.");
    } finally {
      setLoading(false);
    }
  };

  const handleViewPdf = (pdfUrl: string) => {
    if (pdfUrl.startsWith("data:application/pdf;base64,")) {
      // Decode base64 and create a Blob to bypass browser security blocks on data URIs
      const base64Content = pdfUrl.split(",")[1];
      const binaryString = window.atob(base64Content);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      // Optional: URL.revokeObjectURL(url) after some time
    } else {
      window.open(pdfUrl, "_blank");
    }
  };

  const openEdit = (item: ProtheusTutorial) => {
    setEditingItem(item);
    setFileName(item.pdfUrl?.startsWith("data:application/pdf") ? "Arquivo PDF já anexado" : null);
    setBase64File(null);
  };

  return (
    <>
      <div className="filters-container">
        <div className="top-row">
          <div className="search-bar glass">
            <input 
              placeholder="Pesquisar tutoriais..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {isAdmin && (
            <button className="add-btn-main" onClick={() => setIsAdding(true)}>
              <Plus size={20} />
              <span>Novo Tutorial</span>
            </button>
          )}
        </div>

        <div className="module-tabs">
          <button 
            className={`tab ${selectedModule === "Todos" ? "active" : ""}`}
            onClick={() => setSelectedModule("Todos")}
          >
            Todos
          </button>
          {modules.map(m => (
            <button 
              key={m}
              className={`tab ${selectedModule === m ? "active" : ""}`}
              onClick={() => setSelectedModule(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="table-grid">
        {filtered.length === 0 ? (
          <div className="empty-state glass">
            <p>{search || selectedModule !== "Todos" ? "Nenhum tutorial encontrado." : "Nenhum tutorial cadastrado."}</p>
          </div>
        ) : (
          filtered.map((tutorial) => (
            <div key={tutorial.id} className="table-card glass">
              <div className="card-top">
                <div className="status-badge" style={{ backgroundColor: 'rgba(var(--secondary), 0.2)' }}>
                  <FileText size={16} className="text-secondary" />
                  <span>{tutorial.module}</span>
                </div>
                {isAdmin && (
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => openEdit(tutorial)} className="edit-btn-icon" title="Editar">
                      <Pencil size={16} />
                    </button>
                    <form action={async () => {
                      if (confirm("Deseja excluir este tutorial?")) {
                        await deleteTutorial(tutorial.id);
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
                <h3>{tutorial.title}</h3>
                <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--muted-foreground)' }}>
                  {tutorial.description || "Sem descrição disponível."}
                </p>
                
                {tutorial.pdfUrl && (
                  <button 
                    onClick={() => handleViewPdf(tutorial.pdfUrl!)}
                    className="pdf-link-btn"
                    style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    <Eye size={16} />
                    Visualizar PDF
                  </button>
                )}
              </div>
              <div className="card-footer">
                 <span className="date-badge">
                   Cadastrado em: {tutorial.createdAt ? new Date(tutorial.createdAt).toLocaleDateString('pt-BR') : 'N/A'}
                 </span>
              </div>
            </div>
          ))
        )}
      </div>

      {(editingItem || isAdding) && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2>{editingItem ? "Editar Tutorial" : "Novo Tutorial"}</h2>
              <button onClick={() => { setEditingItem(null); setIsAdding(false); setBase64File(null); setFileName(null); }} className="close-btn">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Título do Tutorial</label>
                <input name="title" defaultValue={editingItem?.title || ""} required placeholder="Ex: Como gerar NF-e" />
              </div>
              
              <div className="form-group">
                <label>Módulo</label>
                <select name="module" defaultValue={editingItem?.module || "Compras"} required className="custom-select">
                  {modules.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Descrição</label>
                <textarea name="description" defaultValue={editingItem?.description || ""} rows={3} placeholder="Breve resumo do conteúdo..." />
              </div>

              <div className="form-group">
                <label>Arquivo PDF (Upload do Windows)</label>
                <div className="file-upload-area" onClick={() => fileInputRef.current?.click()}>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="application/pdf" 
                    style={{ display: 'none' }}
                  />
                  {fileName ? (
                    <div className="file-info">
                      <File size={24} className="text-primary" />
                      <span>{fileName}</span>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <Upload size={24} />
                      <span>Clique para selecionar o PDF</span>
                    </div>
                  )}
                </div>
                <p className="file-hint">Tamanho máximo: 4MB (Limite da Vercel). O arquivo será salvo diretamente no banco.</p>
              </div>
              
              <div className="modal-footer">
                <button type="button" onClick={() => { setEditingItem(null); setIsAdding(false); setBase64File(null); setFileName(null); }} className="cancel-btn">Cancelar</button>
                <button type="submit" className="save-btn" disabled={loading}>
                  <Save size={18} color="white" />
                  <span style={{ color: "white" }}>{loading ? "Salvando..." : (editingItem ? "Salvar Alterações" : "Criar Tutorial")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .filters-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        .top-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
        }
        .add-btn-main {
          background: var(--primary);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          box-shadow: 0 4px 15px rgba(var(--primary-rgb), 0.3);
          transition: all 0.2s;
          white-space: nowrap;
        }
        .add-btn-main:hover {
          filter: brightness(1.1);
          transform: translateY(-2px);
        }
        .module-tabs {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .tab {
          padding: 0.5rem 1rem;
          border-radius: 100px;
          background: rgba(255, 255, 255, 0.05);
          color: var(--muted-foreground);
          font-size: 0.85rem;
          font-weight: 500;
          transition: all 0.2s;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .tab:hover {
          background: rgba(255, 255, 255, 0.1);
          color: white;
        }
        .tab.active {
          background: var(--secondary);
          color: white;
          border-color: var(--secondary);
        }
        .pdf-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 1.5rem;
          padding: 0.6rem 1rem;
          background: rgba(var(--secondary), 0.15);
          color: var(--secondary);
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          transition: all 0.2s;
          border: 1px solid rgba(var(--secondary), 0.3);
          text-decoration: none;
        }
        .pdf-link-btn:hover {
          background: var(--secondary);
          color: white;
        }
        .custom-select {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem;
          border-radius: 12px;
          color: white;
          outline: none;
          width: 100%;
        }
        .custom-select option {
          background: #1a1a1a;
          color: white;
        }
        .file-upload-area {
          background: rgba(255, 255, 255, 0.03);
          border: 2px dashed rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .file-upload-area:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: var(--primary);
        }
        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          color: var(--muted-foreground);
        }
        .file-info {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          color: white;
          font-weight: 600;
        }
        .file-hint {
          font-size: 0.75rem;
          color: var(--muted-foreground);
          margin-top: 0.5rem;
        }
        .date-badge {
          font-size: 0.75rem;
          color: var(--muted-foreground);
        }
        .edit-btn-icon { color: rgba(255, 255, 255, 0.85); transition: all 0.2s; }
        .edit-btn-icon:hover { color: var(--primary); transform: scale(1.1); }
        .delete-btn { color: rgba(255, 255, 255, 0.85); transition: all 0.2s; }
        .delete-btn:hover { color: #ef4444; transform: scale(1.1); }
        .modal-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(8px);
          display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 2rem;
        }
        .modal-content { 
          width: 100%; max-width: 500px; border-radius: 24px; padding: 2rem; 
          border: 1px solid rgba(255, 255, 255, 0.1); 
        }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-header h2 { font-size: 1.5rem; font-weight: 700; }
        .close-btn { color: var(--muted-foreground); transition: color 0.2s; }
        .close-btn:hover { color: white; }
        .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { font-size: 0.85rem; font-weight: 600; color: var(--muted-foreground); }
        .form-group input, .form-group textarea {
          background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem; border-radius: 12px; color: white; outline: none; width: 100%;
        }
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
        .cancel-btn { padding: 0.75rem 1.5rem; border-radius: 12px; color: rgba(255, 255, 255, 0.8); font-weight: 600; background: rgba(255, 255, 255, 0.05); transition: all 0.2s; }
        .cancel-btn:hover { color: white; background: rgba(255, 255, 255, 0.1); }
        .save-btn { background: var(--primary); color: white; padding: 0.75rem 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; transition: all 0.2s; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3); }
        .save-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .save-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-scale-in { animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @media (max-width: 600px) {
          .top-row { flex-direction: column; align-items: stretch; }
        }
      `}</style>
    </>
  );
}
