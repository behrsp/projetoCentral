import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { nextUrl } = req;
  const isLoginPage = nextUrl.pathname === "/login";
  const isSeedPage = nextUrl.pathname === "/admin-seed";
  const userRole = (req.auth?.user as any)?.role;

  // Se não estiver logado e não for a página de login ou seed, redireciona para login
  if (!isLoggedIn && !isLoginPage && !isSeedPage) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Se estiver logado e tentar ir para login, redireciona para home
  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  // Proteção de rotas Admin
  const adminRoutes = ["/tables", "/parameters", "/sources", "/users"];
  const isAdminRoute = adminRoutes.some(route => nextUrl.pathname.startsWith(route));

  if (isAdminRoute && userRole !== "admin") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.png).*)"],
};
