import { Role } from "@prisma/client";
import DefaultSession from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: Role;
    sectorId: string | null;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: Role;
      sectorId: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    sectorId: string | null;
  }
}
