import { neon } from '@neondatabase/serverless';

async function testConnection() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("No DATABASE_URL");
    return;
  }
  try {
    const sql = neon(connectionString);
    const result = await sql`SELECT 1 as connected`;
    console.log("Database connected successfully!", result);
  } catch (error) {
    console.error("Failed to connect to database:", error);
  }
}

testConnection();
