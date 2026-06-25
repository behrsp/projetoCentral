import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Iniciando semeadura do banco de dados...");

  // 1. Criar Setor padrão se não existir
  let techSector = await prisma.sector.findUnique({
    where: { name: "Tecnologia" },
  });

  if (!techSector) {
    techSector = await prisma.sector.create({
      data: {
        name: "Tecnologia",
      },
    });
    console.log("Setor de Tecnologia criado!");
  }

  // 2. Criar Admin se não existir
  const adminEmail = "suporte.protheus@grupoaiz.com.br";
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("suporte", 10);
    await prisma.user.create({
      data: {
        name: "Suporte Protheus (Admin)",
        email: adminEmail,
        password: hashedPassword,
        role: Role.ADMIN,
        sectorId: techSector.id,
      },
    });
    console.log("Usuário administrador criado!");
  } else {
    console.log("Usuário administrador já existe.");
  }

  console.log("Semeadura concluída com sucesso!");
}

main()
  .catch((e) => {
    console.error("Erro durante a semeadura:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
