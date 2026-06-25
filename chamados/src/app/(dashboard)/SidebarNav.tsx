"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LogOut,
  Menu,
  X,
  Shield,
  LayoutDashboard,
  Columns,
  FolderTree,
  Users,
  Briefcase,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

interface SidebarNavProps {
  items: NavItem[];
  mobile?: boolean;
  user?: any;
  roleNames?: Record<string, string>;
  isCollapsed?: boolean;
}

const iconMap: Record<string, React.ComponentType<any>> = {
  dashboard: LayoutDashboard,
  kanban: Columns,
  projects: Briefcase,
  sectors: FolderTree,
  users: Users,
};

export default function SidebarNav({
  items,
  mobile = false,
  user,
  roleNames,
  isCollapsed = false,
}: SidebarNavProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/login" });
  };

  const linkClass = (href: string) => {
    const isActive = pathname === href || pathname.startsWith(href + "/");
    return `flex items-center ${isCollapsed ? "justify-center" : "gap-3 px-4"} py-3 rounded-xl text-sm font-semibold transition-all duration-200 border border-transparent ${
      isActive
        ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-400 shadow-inner"
        : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
    }`;
  };

  if (!mobile) {
    return (
      <nav className="space-y-1.5 flex flex-col h-full justify-between">
        <div className="space-y-1.5">
          {items.map((item) => {
            const Icon = iconMap[item.icon] || Shield;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={linkClass(item.href)}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && (
                  <span className="animate-in fade-in duration-300 truncate">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <button
          onClick={handleSignOut}
          title={isCollapsed ? "Sair da Conta" : undefined}
          className={`flex items-center ${
            isCollapsed ? "justify-center px-0" : "gap-3 px-4"
          } w-full py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 transition-all duration-200`}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!isCollapsed && (
            <span className="animate-in fade-in duration-300 truncate">
              Sair da Conta
            </span>
          )}
        </button>
      </nav>
    );
  }

  // Mobile drawer component
  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700"
      >
        <Menu className="h-5 w-5" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-950/80 backdrop-blur-sm">
          <div className="relative flex w-full max-w-xs flex-col bg-slate-900 border-r border-slate-800 p-6 shadow-2xl animate-in slide-in-from-left duration-250">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <Shield className="h-4 w-4" />
                </div>
                <span className="font-bold text-sm text-slate-100">AIZ Chamados</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5">
              {items.map((item) => {
                const Icon = iconMap[item.icon] || Shield;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={linkClass(item.href)}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {user && (
              <div className="border-t border-slate-800 pt-6 mt-auto space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/50">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-900/40 border border-indigo-700/30 text-indigo-300 font-semibold text-sm">
                    {user.name ? user.name[0].toUpperCase() : "U"}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-200 leading-none mb-1">
                      {user.name}
                    </p>
                    <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider leading-none">
                      {roleNames ? roleNames[user.role] : user.role}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 transition-all duration-200"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Sair da Conta</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
