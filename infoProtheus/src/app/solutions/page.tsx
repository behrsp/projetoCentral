import { getSolutions, createSolution } from "@/lib/actions/solutions";
import { LifeBuoy, Plus } from "lucide-react";
import SolutionList from "@/components/SolutionList";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export default async function SolutionsPage() {
  const solutions = await getSolutions();
  const session = await auth();
  const isAdmin = (session?.user as any)?.role === "admin";

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <LifeBuoy size={32} className="text-primary" />
          <div>
            <h1>Soluções & Erros</h1>
            <p>Acompanhe os erros do Protheus e as respectivas soluções aplicadas.</p>
          </div>
        </div>
        
        {isAdmin && (
          <form action={async (formData) => {
            "use server";
            const title = formData.get("title") as string;
            const description = formData.get("description") as string;
            const solution = formData.get("solution") as string;

            if (!title) return;

            const data = {
              title,
              description,
              solution,
            };
            await createSolution(data);
          }} className="quick-add glass" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <input name="title" placeholder="Nome/Título do Erro" required style={{ flex: '1 1 200px' }} />
            <input name="description" placeholder="Descrição do Erro" style={{ flex: '2 1 300px' }} />
            <input name="solution" placeholder="Solução Aplicada (Resumo)" style={{ flex: '2 1 300px' }} />
            
            <button type="submit" className="add-btn" style={{ marginLeft: 'auto' }}>
              <Plus size={18} />
              <span>Adicionar Rápido</span>
            </button>
          </form>
        )}
      </header>

      <SolutionList initialSolutions={solutions} isAdmin={isAdmin} />
    </div>
  );
}
