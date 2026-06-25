import { 
  Database, 
  Settings, 
  Code, 
  TrendingUp,
  Clock,
  ChevronRight,
  FileText,
  LifeBuoy,
  GraduationCap
} from "lucide-react";
import Link from "next/link";
import { getTables } from "@/lib/actions/tables";
import { getParameters } from "@/lib/actions/parameters";
import { getSources } from "@/lib/actions/sources";
import { getTutorials } from "@/lib/actions/tutorials";
import { getSolutions } from "@/lib/actions/solutions";
import { getTrainingRequests } from "@/lib/actions/training";
import { getUsers } from "@/lib/actions/users";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  const isAdmin = (session?.user as any)?.role === "admin";

  // Fetch data
  const [tables, parameters, sources, tutorials, solutions, training, users] = await Promise.all([
    isAdmin ? getTables() : Promise.resolve([]),
    isAdmin ? getParameters() : Promise.resolve([]),
    isAdmin ? getSources() : Promise.resolve([]),
    getTutorials(),
    getSolutions(),
    getTrainingRequests(),
    isAdmin ? getUsers() : Promise.resolve([])
  ]);

  const allStats = [
    { name: "Tabelas", count: tables.length, icon: Database, color: "#3b82f6", href: "/tables", adminOnly: true },
    { name: "Parâmetros", count: parameters.length, icon: Settings, color: "#10b981", href: "/parameters", adminOnly: true },
    { name: "Fontes", count: sources.length, icon: Code, color: "#f59e0b", href: "/sources", adminOnly: true },
    { name: "Soluções", count: solutions.length, icon: LifeBuoy, color: "#ef4444", href: "/solutions", adminOnly: false },
    { name: "Tutoriais", count: tutorials.length, icon: FileText, color: "#7c3aed", href: "/tutorials", adminOnly: false },
    { name: "Treinamentos", count: training.length, icon: GraduationCap, color: "#ec4899", href: "/training", adminOnly: false },
  ];

  const stats = allStats.filter(s => !s.adminOnly || isAdmin);

  // Group users by sector for admin dashboard
  const sectorCounts: Record<string, number> = {};
  if (isAdmin && users) {
    users.forEach((u: any) => {
      const sector = u.sector || "Não Informado";
      sectorCounts[sector] = (sectorCounts[sector] || 0) + 1;
    });
  }

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header">
        <h1>Bem-vindo, {session?.user?.name || "Usuário"}</h1>
        <p>Resumo da base de conhecimento do InfoProtheus.</p>
      </header>

      <section className="stats-grid">
        {stats.map((stat) => (
          <Link key={stat.name} href={stat.href} className="stat-card glass">
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div className="stat-info">
              <h3>{stat.name}</h3>
              <p className="count">{stat.count}</p>
            </div>
            <ChevronRight className="arrow" size={18} />
          </Link>
        ))}
      </section>

      <div className="recent-activity-row">
        <section className="recent-card glass">
          <div className="card-header">
            <Clock size={20} className="text-primary" />
            <h2>Atividade</h2>
          </div>
          <div className="activity-list">
            <p>Você tem acesso a {tutorials.length} tutoriais e {solutions.length} soluções.</p>
            {training.length > 0 && (
              <p style={{ marginTop: '0.5rem' }}>Existem {training.length} solicitações de treinamento registradas.</p>
            )}
          </div>
        </section>

        {isAdmin && Object.keys(sectorCounts).length > 0 ? (
          <section className="summary-card glass">
            <div className="card-header">
              <TrendingUp size={20} className="text-secondary" />
              <h2>Usuários por Setor</h2>
            </div>
            <div className="sector-list">
              {Object.entries(sectorCounts).map(([sector, count]) => (
                <div key={sector} className="sector-item">
                  <span className="sector-name">{sector}</span>
                  <div className="sector-bar-container">
                    <div 
                      className="sector-bar" 
                      style={{ width: `${Math.min(100, (count / users.length) * 100)}%` }}
                    />
                  </div>
                  <span className="sector-count">{count}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="summary-card glass">
            <div className="card-header">
              <TrendingUp size={20} className="text-secondary" />
              <h2>Destaque</h2>
            </div>
            <div className="empty-state">
              <p>Use o menu lateral para explorar os módulos disponíveis para o seu perfil.</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
