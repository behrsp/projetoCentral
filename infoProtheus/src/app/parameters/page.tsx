import { getParameters, createParameter } from "@/lib/actions/parameters";
import { Settings, Plus } from "lucide-react";
import ParameterList from "@/components/ParameterList";

export const dynamic = "force-dynamic";

export default async function ParametersPage() {
  const parameters = await getParameters();

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <Settings size={32} className="text-primary" />
          <div>
            <h1>Parâmetros Protheus</h1>
            <p>Gerencie informações sobre variáveis MV_* e configurações.</p>
          </div>
        </div>
        
        <form action={async (formData) => {
          "use server";
          const name = formData.get("name") as string;
          const type = formData.get("type") as string;
          const content = formData.get("content") as string;
          const description = formData.get("description") as string;
          
          if (!name) return;

          const data = {
            name,
            type,
            content,
            description,
            module: "Geral",
          };
          await createParameter(data);
        }} className="quick-add glass">
          <input name="name" placeholder="Nome (MV_ESTADO)" required />
          <select name="type" className="custom-select">
            <option value="Caracter">Caracter</option>
            <option value="Numérico">Numérico</option>
            <option value="Lógico">Lógico</option>
            <option value="Data">Data</option>
          </select>
          <input name="content" placeholder="Conteúdo" />
          <input name="description" placeholder="Descrição/Finalidade" style={{ flex: 1 }} />
          <button type="submit" className="add-btn">
            <Plus size={18} />
            <span>Adicionar</span>
          </button>
        </form>
      </header>

      <ParameterList initialParameters={parameters} />
    </div>
  );
}
