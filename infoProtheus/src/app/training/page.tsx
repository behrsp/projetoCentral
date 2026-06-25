"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { getTrainingRequests, createTrainingRequest, updateRequestStatus } from "@/lib/actions/training";
import { GraduationCap, Plus, CheckCircle, XCircle, Clock, Send, MessageSquare, User, Building, Mail, X } from "lucide-react";

export default function TrainingPage() {
  const { data: session } = useSession();
  const [requests, setRequests] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [noteModal, setNoteModal] = useState<{ open: boolean, id: string, status: string }>({ open: false, id: "", status: "" });
  const [noteText, setNoteText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = (session?.user as any)?.role === "admin";

  useEffect(() => {
    loadRequests();
  }, [session]);

  async function loadRequests() {
    if (!session) return;
    setLoading(true);
    const data = await getTrainingRequests();
    setRequests(data || []);
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.target as HTMLFormElement);
    const data = Object.fromEntries(formData);
    
    const result = await createTrainingRequest(data);
    if (result.success) {
      setIsModalOpen(false);
      loadRequests();
    } else {
      alert("Erro ao enviar: " + result.message);
    }
    setSubmitting(false);
  }

  async function handleStatusUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const result = await updateRequestStatus(noteModal.id, noteModal.status, noteText);
    if (result.success) {
      setNoteModal({ open: false, id: "", status: "" });
      setNoteText("");
      loadRequests();
    } else {
      alert("Erro ao atualizar: " + result.message);
    }
    setSubmitting(false);
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "#10b981";
      case "Rejected": return "#ef4444";
      default: return "#f59e0b";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Approved": return <CheckCircle size={16} />;
      case "Rejected": return <XCircle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <div className="logo-icon"><GraduationCap size={24} /></div>
          <div>
            <h1>Solicitações de Treinamento</h1>
            <p>{isAdmin ? "Gerencie as solicitações de treinamento da equipe." : "Solicite novos treinamentos e acompanhe suas requisições."}</p>
          </div>
        </div>
        {!isAdmin && (
          <button className="add-btn" onClick={() => setIsModalOpen(true)}>
            <Plus size={20} />
            <span>Solicitar Treinamento</span>
          </button>
        )}
      </header>

      <div className="requests-grid">
        {loading ? (
          <p>Carregando...</p>
        ) : requests.length === 0 ? (
          <div className="empty-state glass"><p>Nenhuma solicitação encontrada.</p></div>
        ) : (
          requests.map((req) => (
            <div key={req.id} className="request-card glass">
              <div className="request-card-header">
                <div className="status-badge" style={{ backgroundColor: `${getStatusColor(req.status)}20`, color: getStatusColor(req.status) }}>
                  {getStatusIcon(req.status)}
                  <span>{req.status === 'Pending' ? 'Pendente' : req.status === 'Approved' ? 'Aprovado' : 'Recusado'}</span>
                </div>
                <span className="request-date">{new Date(req.createdAt).toLocaleDateString('pt-BR')}</span>
              </div>

              <div className="request-content">
                <div className="req-user-info">
                  <span className="req-name"><User size={14} /> {req.name}</span>
                  <span className="req-sector"><Building size={14} /> {req.sector}</span>
                </div>
                <p className="req-text">"{req.requestText}"</p>
                
                {req.analystNote && (
                  <div className="analyst-note glass">
                    <div className="note-header"><MessageSquare size={14} /> Feedback do Analista:</div>
                    <p>{req.analystNote}</p>
                  </div>
                )}
              </div>

              {isAdmin && req.status === "Pending" && (
                <div className="admin-actions">
                  <button 
                    className="approve-btn" 
                    onClick={() => setNoteModal({ open: true, id: req.id, status: "Approved" })}
                  >
                    Aprovar
                  </button>
                  <button 
                    className="reject-btn" 
                    onClick={() => setNoteModal({ open: true, id: req.id, status: "Rejected" })}
                  >
                    Recusar
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal Criar Solicitação */}
      {isModalOpen && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2 style={{ color: 'white' }}>Solicitar Treinamento</h2>
              <button onClick={() => setIsModalOpen(false)} className="close-btn"><X size={24} /></button>
            </div>
            <form onSubmit={handleCreate} className="modal-form">
              <div className="form-group">
                <label>Seu Nome</label>
                <input name="name" defaultValue={session?.user?.name || ""} required />
              </div>
              <div className="form-group">
                <label>Email Corporativo</label>
                <input name="email" defaultValue={session?.user?.email || ""} required readOnly />
              </div>
              <div className="form-group">
                <label>Setor</label>
                <input name="sector" required placeholder="Ex: Financeiro" />
              </div>
              <div className="form-group">
                <label>O que você gostaria de aprender?</label>
                <textarea name="requestText" rows={4} required placeholder="Descreva o treinamento desejado..." />
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setIsModalOpen(false)} className="cancel-btn" disabled={submitting}>Cancelar</button>
                <button type="submit" className="save-btn" disabled={submitting}>
                   <Send size={18} color="white" /> 
                   <span style={{ color: 'white' }}>{submitting ? "Enviando..." : "Enviar Solicitação"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Nota do Analista */}
      {noteModal.open && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2 style={{ color: 'white' }}>{noteModal.status === 'Approved' ? 'Aprovar Solicitação' : 'Recusar Solicitação'}</h2>
              <button onClick={() => setNoteModal({ open: false, id: "", status: "" })} className="close-btn"><X size={24} /></button>
            </div>
            <form onSubmit={handleStatusUpdate} className="modal-form">
              <div className="form-group">
                <label>Nota / Justificativa</label>
                <textarea 
                  value={noteText} 
                  onChange={(e) => setNoteText(e.target.value)} 
                  rows={4} 
                  required 
                  placeholder={noteModal.status === 'Approved' ? "Ex: Treinamento agendado para o dia X..." : "Ex: Solicitação recusada devido a..."} 
                />
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setNoteModal({ open: false, id: "", status: "" })} className="cancel-btn" disabled={submitting}>Cancelar</button>
                <button 
                  type="submit" 
                  className={noteModal.status === 'Approved' ? 'save-btn' : 'reject-btn-submit'}
                  disabled={submitting}
                >
                  <span style={{ color: 'white' }}>{submitting ? "Processando..." : `Confirmar ${noteModal.status === 'Approved' ? 'Aprovação' : 'Recusa'}`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .requests-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 1.5rem; margin-top: 2rem; }
        .request-card { padding: 1.5rem; border-radius: 24px; display: flex; flex-direction: column; gap: 1rem; }
        .request-card-header { display: flex; justify-content: space-between; align-items: center; }
        .request-date { font-size: 0.8rem; opacity: 0.5; }
        .req-user-info { display: flex; gap: 1rem; margin-bottom: 0.75rem; font-size: 0.85rem; font-weight: 600; opacity: 0.8; }
        .req-name, .req-sector { display: flex; align-items: center; gap: 0.4rem; }
        .req-text { font-size: 1rem; line-height: 1.5; font-style: italic; color: rgba(255,255,255,0.9); }
        .analyst-note { margin-top: 1rem; padding: 1rem; border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); }
        .note-header { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; margin-bottom: 0.5rem; opacity: 0.6; display: flex; align-items: center; gap: 0.4rem; }
        .admin-actions { display: flex; gap: 1rem; margin-top: 1rem; }
        .approve-btn { flex: 1; background: #10b981; color: white; padding: 0.75rem; border-radius: 12px; font-weight: 700; cursor: pointer; border: none; }
        .reject-btn { flex: 1; background: #ef4444; color: white; padding: 0.75rem; border-radius: 12px; font-weight: 700; cursor: pointer; border: none; }
        .reject-btn-submit { background: #ef4444; color: white; padding: 0.8rem 1.5rem; border-radius: 12px; font-weight: 700; cursor: pointer; border: none; transition: all 0.2s; }
        .reject-btn-submit:hover { filter: brightness(1.2); transform: translateY(-2px); }
        
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
        .modal-content { width: 90%; max-width: 500px; background: #1a1a1a; border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 2rem; max-height: 90vh; overflow-y: auto; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label { color: rgba(255,255,255,0.6); font-size: 0.9rem; }
        .form-group input, .form-group textarea { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); padding: 0.8rem; border-radius: 12px; color: white; width: 100%; outline: none; }
        
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
        .cancel-btn { padding: 0.8rem 1.5rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: transparent; color: white; cursor: pointer; transition: all 0.2s; }
        .cancel-btn:hover { background: rgba(255,255,255,0.05); }
        
        .save-btn { padding: 0.8rem 1.5rem; border-radius: 12px; border: none; background: #7c3aed; color: white; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: all 0.2s; }
        .save-btn:hover { background: #6d28d9; transform: translateY(-2px); }
        .save-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        @media (max-width: 600px) {
          .requests-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
