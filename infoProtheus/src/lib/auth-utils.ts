import { hashSync, compareSync } from "bcrypt-ts";

export function hashPassword(password: string): string {
  return hashSync(password, 10);
}

export function comparePasswords(password: string, hash: string): boolean {
  try {
    // Se o hash não parecer um hash do bcrypt (começa com $2a$ ou $2b$), faz comparação direta
    if (!hash.startsWith("$2")) {
      return password === hash;
    }
    return compareSync(password, hash);
  } catch (error) {
    console.error("Erro na comparação de senha:", error);
    return password === hash;
  }
}
