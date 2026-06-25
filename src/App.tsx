import { useState, useEffect } from 'react';
import { 
  FileText, 
  Ticket, 
  Cpu, 
  Settings, 
  ExternalLink, 
  Activity, 
  Server, 
  Database,
  ArrowRight,
  Terminal,
  ShieldCheck,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  localUrl: string;
  prodUrl: string;
  accent: string;
  features: string[];
  tech: string[];
  dbType: string;
}

const PROJECTS: Project[] = [
  {
    id: 'notas-totvs',
    name: 'Notas TOTVS (AI)',
    description: 'Gerenciador e leitor de notas fiscais TOTVS integrado com Inteligência Artificial Gemini para análise automática.',
    icon: FileText,
    localUrl: 'http://localhost:3000',
    prodUrl: 'https://notas-totvs.vercel.app/notas-totvs',
    accent: 'from-cyan-500 to-blue-600 shadow-cyan-950/40',
    features: ['Extração inteligente de dados', 'Análise de compras e divergências', 'Backup e restauração Neon DB'],
    tech: ['React 19', 'Vite', 'Express', 'Gemini AI', 'pg Client'],
    dbType: 'Neon PostgreSQL (Raw PG)'
  },
  {
    id: 'chamados',
    name: 'Central de Chamados',
    description: 'Sistema completo de helpdesk, suporte interno e controle de projetos para colaboração de equipes.',
    icon: Ticket,
    localUrl: 'http://localhost:3001/chamados',
    prodUrl: 'https://chamados-gamma.vercel.app/chamados',
    accent: 'from-violet-500 to-fuchsia-600 shadow-violet-950/40',
    features: ['Abertura e triagem de tickets', 'Mensageria interna e anexos', 'Controle de papéis (User, Analyst, Admin)'],
    tech: ['Next.js 16', 'Tailwind v4', 'Prisma ORM', 'NextAuth v4'],
    dbType: 'Neon PostgreSQL (Prisma)'
  },
  {
    id: 'info-protheus',
    name: 'Info Protheus',
    description: 'Portal de consulta rápida e documentação de tabelas, campos e regras técnicas do ERP TOTVS Protheus.',
    icon: Cpu,
    localUrl: 'http://localhost:3002/info-protheus',
    prodUrl: 'https://info-protheus-4rtj.vercel.app/info-protheus',
    accent: 'from-emerald-500 to-teal-600 shadow-emerald-950/40',
    features: ['Consulta de dicionário de dados', 'Busca avançada de tabelas', 'Estrutura técnica e relacionamentos'],
    tech: ['Next.js 15', 'Tailwind v4', 'Drizzle ORM', 'NextAuth v5'],
    dbType: 'Neon PostgreSQL (Drizzle)'
  }
];

export default function App() {
  const [env, setEnv] = useState<'local' | 'production'>('local');
  const [statuses, setStatuses] = useState<Record<string, 'online' | 'offline' | 'checking'>>({
    'notas-totvs': 'checking',
    'chamados': 'checking',
    'info-protheus': 'checking'
  });

  const checkStatuses = async () => {
    // Definimos status como checking
    setStatuses({
      'notas-totvs': 'checking',
      'chamados': 'checking',
      'info-protheus': 'checking'
    });

    for (const project of PROJECTS) {
      const targetUrl = env === 'local' ? project.localUrl : project.prodUrl;
      
      // Para chamados e infoProtheus, tiramos a barra final se tiver
      const pingUrl = targetUrl.endsWith('/') ? targetUrl.slice(0, -1) : targetUrl;
      
      try {
        // Usamos no-cors para evitar problemas de CORS de portas locais. 
        // Se responder, mesmo com CORS bloqueado no fetch, a requisição passa pelo TCP/HTTP e cai no block de sucesso
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);

        await fetch(pingUrl, { 
          mode: 'no-cors', 
          signal: controller.signal,
          cache: 'no-cache'
        });
        
        clearTimeout(timeoutId);
        setStatuses(prev => ({ ...prev, [project.id]: 'online' }));
      } catch (err) {
        setStatuses(prev => ({ ...prev, [project.id]: 'offline' }));
      }
    }
  };

  useEffect(() => {
    checkStatuses();
  }, [env]);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden">
      
      {/* Background Decorative Glow */}
      <div className="absolute top-[-10%] left-[5%] w-[450px] h-[450px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[5%] w-[450px] h-[450px] bg-violet-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-slate-800/60 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Server className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Portal Central
            </h1>
            <p className="text-xs text-slate-400 font-light">behrsp / projetoCentral</p>
          </div>
        </div>

        {/* Global Control for Target Env */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setEnv('local')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              env === 'local'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-400/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Local (Dev)
          </button>
          <button
            onClick={() => setEnv('production')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              env === 'production'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Vercel (Prod)
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full flex flex-col gap-10">
        
        {/* Banner Hero */}
        <div className="glass p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-cyan-400 w-fit font-medium">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              Interface Integrada
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Acesso Unificado aos seus Sistemas de Suporte e Gestão
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed mt-1">
              Gerencie suas notas fiscais, verifique chamados e acesse as especificações do Protheus através de uma única interface integrada. Alterne entre o ambiente local e de produção no painel superior.
            </p>
          </div>
          <button 
            onClick={checkStatuses}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 transition-all hover:bg-slate-850 hover:text-white active:scale-95"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            Atualizar Status
          </button>
        </div>

        {/* Cards container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROJECTS.map((project) => {
            const Icon = project.icon;
            const status = statuses[project.id];
            const targetUrl = env === 'local' ? project.localUrl : project.prodUrl;

            return (
              <div 
                key={project.id}
                className="glass glass-hover rounded-3xl p-6 flex flex-col justify-between group h-full relative"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${project.accent} flex items-center justify-center text-white shadow-lg`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/60 border border-slate-800/80 text-[10px] font-semibold tracking-wider">
                      {status === 'checking' && (
                        <>
                          <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                          <span className="text-yellow-500 uppercase">Testando</span>
                        </>
                      )}
                      {status === 'online' && (
                        <>
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span className="text-emerald-500 uppercase">Online</span>
                        </>
                      )}
                      {status === 'offline' && (
                        <>
                          <div className="w-2 h-2 rounded-full bg-rose-500" />
                          <span className="text-rose-500 uppercase">Offline</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-6 font-light">
                    {project.description}
                  </p>

                  {/* Highlights */}
                  <div className="mb-6 space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider">Recursos principais</h4>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {project.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech stack badges */}
                  <div className="mb-6 flex flex-wrap gap-1.5">
                    {project.tech.map((t, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-md">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Database type & Button */}
                <div className="border-t border-slate-900/60 pt-4 flex flex-col gap-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5" /> Banco de Dados
                    </span>
                    <span className="font-semibold text-slate-300">{project.dbType}</span>
                  </div>

                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-semibold tracking-wider transition-all bg-gradient-to-r from-slate-900 to-slate-900 hover:from-cyan-500 hover:to-blue-600 hover:text-slate-950 text-slate-200 border border-slate-800 hover:border-transparent active:scale-95 cursor-pointer shadow-sm group-hover:shadow-indigo-500/10"
                  >
                    ACESSAR SISTEMA
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Operations Guide (Lower section) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Instructions Box */}
          <div className="glass p-6 rounded-3xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-cyan-400" /> Desenvolvimento Local
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Você pode executar todas as aplicações simultaneamente no seu computador com um único comando. Isso iniciará os servidores e configurará os proxies apropriados.
              </p>
              
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-xs text-emerald-400 select-all relative group mb-4">
                <span className="text-slate-600"># Instale as dependências da raiz</span><br />
                <span className="text-white">npm install</span><br /><br />
                <span className="text-slate-600"># Inicie todos os servidores simultaneamente</span><br />
                <span className="text-white">npm run dev:all</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Conexão e portas configuradas localmente para evitar conflitos.</span>
            </div>
          </div>

          {/* Database Setup Help */}
          <div className="glass p-6 rounded-3xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <Database className="w-5 h-5 text-violet-400" /> Neon DB & Variáveis de Ambiente
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Para que as aplicações locais se conectem com o seu banco Neon DB, você deve preencher os arquivos de credenciais. Cada projeto já conta com um template com instruções.
              </p>
              
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <span className="text-slate-300 font-mono">NotasTotvs/.env</span>
                  <span className="text-[10px] text-cyan-400 uppercase font-semibold">Configurar DATABASE_URL</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <span className="text-slate-300 font-mono">chamados/.env</span>
                  <span className="text-[10px] text-violet-400 uppercase font-semibold">Configurar DATABASE_URL & NEXTAUTH_SECRET</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <span className="text-slate-300 font-mono">infoProtheus/.env</span>
                  <span className="text-[10px] text-emerald-400 uppercase font-semibold">Configurar DATABASE_URL & AUTH_SECRET</span>
                </div>
              </div>
            </div>
            
            <p className="text-[11px] text-slate-500 font-light mt-4">
              * Nota: Em produção na Vercel, as variáveis correspondentes devem ser registradas na aba "Environment Variables" de cada respectivo projeto.
            </p>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900/60 py-6 text-center text-xs text-slate-500">
        <p>© 2026 Portal de Sistemas Integrados • Desenvolvido para <a href="https://github.com/behrsp" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-cyan-400 transition-colors">behrsp</a></p>
      </footer>
    </div>
  );
}
