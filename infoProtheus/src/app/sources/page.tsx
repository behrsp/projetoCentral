import { getSources, createSource } from "@/lib/actions/sources";
import { Code, Plus } from "lucide-react";
import SourceList from "@/components/SourceList";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const sources = await getSources();

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <Code size={32} className="text-primary" />
          <div>
            <h1>Fontes & PEs</h1>
            <p>Repositório de funções, Pontos de Entrada e rotinas customizadas.</p>
          </div>
        </div>
        
        <form action={async (formData) => {
          "use server";
          const title = formData.get("title") as string;
          const type = formData.get("type") as string;
          const description = formData.get("description") as string;

          if (!title) return;

          const data = {
            title,
            type,
            description,
          };
          await createSource(data);
        }} className="quick-add glass">
          <input name="title" placeholder="Nome (ex: U_MINHAFUNC)" required />
          <select name="type" className="custom-select">
            <option value="PE">Ponto de Entrada</option>
            <option value="Function">Função</option>
            <option value="Rotina">Rotina</option>
            <option value="Outros">Outros</option>
          </select>
          <input name="description" placeholder="Documentação/O que o fonte faz?" style={{ flex: 1 }} />
          <button type="submit" className="add-btn">
            <Plus size={18} />
            <span>Adicionar</span>
          </button>
        </form>
      </header>

      <SourceList initialSources={sources} />
    </div>
  );
}
