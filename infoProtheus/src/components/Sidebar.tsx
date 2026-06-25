"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Database, 
  Settings, 
  Code, 
  LifeBuoy,
  LayoutDashboard,
  ChevronRight,
  ChevronLeft,
  Menu,
  FileText,
  Users,
  LogOut,
  GraduationCap,
  Key,
  X,
  Lock
} from "lucide-react";
import { signOut } from "next-auth/react";
import { updateOwnPassword } from "@/lib/actions/users";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  isMobileOpen: boolean;
  user?: any;
}

export default function Sidebar({ isCollapsed, setIsCollapsed, isMobileOpen, user }: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = user?.role === "admin";
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const menuItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard, adminOnly: false },
    { name: "Tabelas", href: "/tables", icon: Database, adminOnly: true },
    { name: "Parâmetros", href: "/parameters", icon: Settings, adminOnly: true },
    { name: "Fontes", href: "/sources", icon: Code, adminOnly: true },
    { name: "Soluções", href: "/solutions", icon: LifeBuoy, adminOnly: false },
    { name: "Tutoriais", href: "/tutorials", icon: FileText, adminOnly: false },
    { name: "Treinamentos", href: "/training", icon: GraduationCap, adminOnly: false },
    { name: "Usuários", href: "/users", icon: Users, adminOnly: true },
  ];

  const filteredItems = menuItems.filter(item => !item.adminOnly || isAdmin);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.target as HTMLFormElement);
    const newPassword = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (newPassword !== confirmPassword) {
      alert("As senhas não coincidem!");
      setSubmitting(false);
      return;
    }

    const result = await updateOwnPassword(newPassword);
    if (result.success) {
      alert("Senha alterada com sucesso!");
      setIsPasswordModalOpen(false);
    } else {
      alert("Erro ao alterar senha: " + result.message);
    }
    setSubmitting(false);
  };

  return (
    <>
      <aside className={`sidebar glass ${isCollapsed ? "collapsed" : ""} ${isMobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <div className="logo-icon">IP</div>
            {!isCollapsed && <span className="logo-text">InfoProtheus</span>}
          </div>
          <button 
            className="sidebar-toggle-btn" 
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expandir" : "Recolher"}
          >
            {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {filteredItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`nav-item ${isActive ? "active" : ""}`}
                title={isCollapsed ? item.name : ""}
              >
                <div className="nav-icon-container">
                  <item.icon size={20} className="nav-icon" />
                </div>
                {!isCollapsed && <span className="nav-label">{item.name}</span>}
                {!isCollapsed && isActive && <ChevronRight size={16} className="active-indicator" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-summary">
            <div className="user-avatar-mini">
              {user?.name?.charAt(0) || "U"}
            </div>
            {!isCollapsed && (
              <div className="user-info-mini">
                <span className="user-name-mini">{user?.name}</span>
                <span className="user-role-mini">{isAdmin ? "Admin" : "Usuário"}</span>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setIsPasswordModalOpen(true)}
            className="password-btn-sidebar"
            title={isCollapsed ? "Alterar Senha" : ""}
          >
            <Key size={18} />
            {!isCollapsed && <span>Alterar Senha</span>}
          </button>

          <button 
            onClick={() => signOut()} 
            className="logout-btn-sidebar"
            title={isCollapsed ? "Sair" : ""}
          >
            <LogOut size={20} />
            {!isCollapsed && <span>Sair</span>}
          </button>
        </div>

        <style jsx>{`
          .sidebar { display: flex; flex-direction: column; }
          .sidebar-nav { flex: 1; }
          .active-indicator { margin-left: auto; }
          
          .sidebar-footer {
            padding: 1rem;
            border-top: 1px solid rgba(255, 255, 255, 0.05);
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .user-profile-summary {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.5rem;
            background: rgba(255, 255, 255, 0.03);
            border-radius: 12px;
            margin-bottom: 0.25rem;
          }

          .user-avatar-mini {
            width: 32px;
            height: 32px;
            background: var(--primary);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            color: white;
            flex-shrink: 0;
          }

          .user-info-mini {
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }

          .user-name-mini {
            font-size: 0.85rem;
            font-weight: 600;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .user-role-mini {
            font-size: 0.7rem;
            opacity: 0.5;
          }

          .password-btn-sidebar {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem;
            border-radius: 12px;
            color: #94a3b8;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            cursor: pointer;
            transition: all 0.2s;
            font-size: 0.9rem;
            font-weight: 600;
          }

          .password-btn-sidebar:hover {
            background: rgba(255, 255, 255, 0.08);
            color: white;
            border-color: rgba(255, 255, 255, 0.1);
          }

          .logout-btn-sidebar {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem;
            border-radius: 12px;
            color: #f87171;
            background: transparent;
            border: 1px solid rgba(248, 113, 113, 0.1);
            cursor: pointer;
            transition: all 0.2s;
            font-size: 0.9rem;
            font-weight: 600;
          }

          .logout-btn-sidebar:hover {
            background: rgba(248, 113, 113, 0.1);
            border-color: rgba(248, 113, 113, 0.3);
          }

          .collapsed .user-profile-summary { justify-content: center; padding: 0.5rem; }
          .collapsed .password-btn-sidebar, .collapsed .logout-btn-sidebar { justify-content: center; }

          .modal-overlay { 
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; 
            background: rgba(0,0,0,0.85); backdrop-filter: blur(12px); 
            display: flex; align-items: center; justify-content: center; 
            z-index: 999999; padding: 20px;
          }
          .modal-content { 
            width: 100%; max-width: 400px; background: #111111; 
            border: 1px solid rgba(255,255,255,0.15); border-radius: 24px; 
            padding: 2rem; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          }
          .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
          .modal-form { display: flex; flex-direction: column; gap: 1.25rem; }
          .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
          .form-group label { color: rgba(255,255,255,0.7); font-size: 0.8rem; font-weight: 600; }
          .form-group input { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 0.75rem; border-radius: 12px; color: white; font-size: 0.95rem; }
          .form-group input:focus { border-color: #7c3aed; outline: none; }
          .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem; }
          .cancel-btn { padding: 0.75rem 1.25rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); background: transparent; color: white; cursor: pointer; font-size: 0.9rem; }
          .save-btn { padding: 0.75rem 1.25rem; border-radius: 12px; border: none; background: #7c3aed; color: white; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; }
          .save-btn:disabled { opacity: 0.5; }
        `}</style>
      </aside>

      {isPasswordModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass animate-scale-in">
            <div className="modal-header">
              <h2 style={{ color: 'white', margin: 0, fontSize: '1.25rem' }}>Alterar Minha Senha</h2>
              <button onClick={() => setIsPasswordModalOpen(false)} style={{ color: 'rgba(255,255,255,0.5)' }}><X size={20} /></button>
            </div>
            <form onSubmit={handlePasswordChange} className="modal-form">
              <div className="form-group">
                <label>Nova Senha</label>
                <input name="password" type="password" required placeholder="••••••••" minLength={6} />
              </div>
              <div className="form-group">
                <label>Confirmar Nova Senha</label>
                <input name="confirmPassword" type="password" required placeholder="••••••••" minLength={6} />
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="cancel-btn">Cancelar</button>
                <button type="submit" className="save-btn" disabled={submitting}>
                  <Lock size={16} />
                  <span>{submitting ? "Alterando..." : "Alterar Senha"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
