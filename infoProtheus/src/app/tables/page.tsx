import { getTables, createTable } from "@/lib/actions/tables";
import { Database, Plus } from "lucide-react";
import TableList from "@/components/TableList";

export const dynamic = "force-dynamic";

export default async function TablesPage() {
  const tables = await getTables();

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <Database size={32} className="text-primary" />
          <div>
            <h1>Tabelas Protheus</h1>
            <p>Gerencie o dicionário de dados e descrições das tabelas.</p>
          </div>
        </div>
        
        <form action={async (formData) => {
          "use server";
          const name = formData.get("name") as string;
          const alias = formData.get("alias") as string;
          const description = formData.get("description") as string;

          if (!name || !alias) return;

          const data = {
            name,
            alias,
            description,
          };
          await createTable(data);
        }} className="quick-add glass">
          <input name="name" placeholder="Nome (SA1)" required />
          <input name="alias" placeholder="Alias (Clientes)" required />
          <input name="description" placeholder="Descrição da Tabela" style={{ flex: 1 }} />
          <button type="submit" className="add-btn">
            <Plus size={18} />
            <span>Adicionar</span>
          </button>
        </form>
      </header>

      <TableList initialTables={tables} />
    </div>
  );
}
