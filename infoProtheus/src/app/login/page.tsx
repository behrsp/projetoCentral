"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email ou senha inválidos.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setError("Ocorreu um erro ao tentar fazer login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-card glass animate-scale-in">
        <div className="auth-header">
          <div className="auth-logo-large">IP</div>
          <h1>InfoProtheus</h1>
          <p>Acesse sua base de conhecimento</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label><Mail size={16} /> Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
            />
          </div>

          <div className="input-group">
            <label><Lock size={16} /> Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Entrando..." : (
              <>
                <span>Entrar no Sistema</span>
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <div className="shield-info">
            <ShieldCheck size={16} />
            <span>Acesso Restrito e Seguro</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .auth-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #09090b;
          padding: 2rem;
        }
        .auth-card {
          width: 100%;
          max-width: 420px;
          padding: 3rem;
          border-radius: 32px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          text-align: center;
        }
        .auth-logo-large {
          width: 64px;
          height: 64px;
          background: var(--primary);
          color: white;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 800;
          margin: 0 auto 1.5rem;
          box-shadow: 0 8px 24px rgba(var(--primary-rgb), 0.4);
        }
        .auth-header h1 { font-size: 2rem; font-weight: 800; margin-bottom: 0.5rem; }
        .auth-header p { color: var(--muted-foreground); font-size: 1rem; margin-bottom: 2.5rem; }
        
        .auth-form { display: flex; flex-direction: column; gap: 1.5rem; text-align: left; }
        .input-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .input-group label { font-size: 0.85rem; font-weight: 600; color: var(--muted-foreground); display: flex; align-items: center; gap: 0.5rem; }
        .input-group input {
          width: 100%;
          padding: 0.85rem 1.25rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: white;
          outline: none;
          transition: all 0.2s;
        }
        .input-group input:focus { border-color: var(--primary); background: rgba(255, 255, 255, 0.08); }
        
        .auth-btn {
          margin-top: 1rem;
          background: var(--primary);
          color: white;
          padding: 1rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          font-weight: 700;
          font-size: 1rem;
          transition: all 0.2s;
          cursor: pointer;
          border: none;
        }
        .auth-btn:hover:not(:disabled) { filter: brightness(1.1); transform: translateY(-1px); }
        .auth-btn:disabled { opacity: 0.6; }
        
        .error-message { color: #ef4444; font-size: 0.85rem; font-weight: 600; text-align: center; }
        
        .auth-footer { margin-top: 2.5rem; }
        .shield-info { display: flex; align-items: center; justify-content: center; gap: 0.5rem; color: var(--muted-foreground); font-size: 0.8rem; opacity: 0.6; }
      `}</style>
    </div>
  );
}
