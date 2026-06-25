import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

// Neon HTTP client initialization
let sql: ReturnType<typeof neon> | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  const connectionString = process.env.DATABASE_URL;
  
  // Se não houver URL, avisamos mas não travamos a inicialização do módulo
  if (!connectionString) {
    console.warn('DATABASE_URL is not defined. Database queries will fail.');
    // Retornamos um objeto que não causará crash no import, mas apenas na execução
    sql = neon('https://placeholder-url.com');
  } else {
    sql = neon(connectionString);
  }

  dbInstance = drizzle(sql, { schema });
  return dbInstance;
}

// Proxy to keep existing imports working while deferring overhead
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_, prop) {
    const instance = getDb();
    return (instance as Record<string, unknown>)[prop as string];
  }
});
