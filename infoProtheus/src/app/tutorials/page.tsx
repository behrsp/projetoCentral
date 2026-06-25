import { getTutorials } from "@/lib/actions/tutorials";
import TutorialList from "@/components/TutorialList";
import { FileText } from "lucide-react";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export default async function TutorialsPage() {
  const tutorials = await getTutorials();
  const session = await auth();
  const isAdmin = (session?.user as any)?.role === "admin";

  return (
    <div className="module-container animate-fade-in">
      <header className="module-header">
        <div className="header-info">
          <div className="logo-icon" style={{ background: 'rgba(39, 39, 42, 0.5)', color: 'var(--muted-foreground)' }}>
            <FileText size={24} />
          </div>
          <div>
            <h1>Base de Tutoriais</h1>
            <p>Documentação e guias passo a passo por módulo Protheus.</p>
          </div>
        </div>
      </header>

      <TutorialList initialTutorials={tutorials} isAdmin={isAdmin} />
    </div>
  );
}
