"use client";

import { useState } from "react";
import { seedAdminAccount } from "@/lib/actions/seed-admin";

export default function AdminSeedPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    const res = await seedAdminAccount();
    setResult(res);
    setLoading(false);
  };

  return (
    <div style={{ padding: '4rem', textAlign: 'center', background: '#09090b', minHeight: '100vh', color: 'white' }}>
      <h1>Inicializar Administrador</h1>
      <p>Clique no botão abaixo para criar a conta: suporte.protheus@grupoaiz.com.br</p>
      <button 
        onClick={handleSeed} 
        disabled={loading}
        style={{ padding: '1rem 2rem', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', marginTop: '1rem' }}
      >
        {loading ? "Criando..." : "Criar Conta Admin"}
      </button>
      {result && <div style={{ marginTop: '2rem', color: result.success ? '#10b981' : '#ef4444' }}>{result.message}</div>}
    </div>
  );
}
