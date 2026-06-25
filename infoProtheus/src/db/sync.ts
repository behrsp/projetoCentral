import { neon } from '@neondatabase/serverless';
import 'dotenv/config';

async function main() {
  const sql = neon(process.env.DATABASE_URL!);
  
  console.log("Creating training_requests table...");
  await sql(`
    CREATE TABLE IF NOT EXISTS "training_requests" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "user_id" text NOT NULL,
      "name" text NOT NULL,
      "email" text NOT NULL,
      "sector" text NOT NULL,
      "request_text" text NOT NULL,
      "status" text NOT NULL DEFAULT 'Pending',
      "analyst_note" text,
      "created_at" timestamp DEFAULT now(),
      "updated_at" timestamp DEFAULT now()
    );
  `);

  console.log("Adding role column to user table if not exists...");
  try {
    await sql(`ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "role" text DEFAULT 'user'`);
  } catch (e) {
    console.log("Role column might already exist.");
  }

  console.log("Adding password column to user table if not exists...");
  try {
    await sql(`ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "password" text`);
  } catch (e) {
    console.log("Password column might already exist.");
  }

  console.log("Adding sector column to user table if not exists...");
  try {
    await sql(`ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "sector" text`);
  } catch (e) {
    console.log("Sector column might already exist.");
  }

  console.log("Database synced!");
}

main().catch(console.error);
