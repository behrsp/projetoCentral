"use client";

import React, { useState, useEffect } from "react";
import { Shield, ChevronLeft, ChevronRight } from "lucide-react";
import SidebarNav from "./SidebarNav";

interface SidebarLayoutClientProps {
  user: any;
  roleNames: Record<string, string>;
  filteredNavItems: any[];
  children: React.ReactNode;
}

export default function SidebarLayoutClient({
  user,
  roleNames,
  filteredNavItems,
  children,
}: SidebarLayoutClientProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Load preference from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sidebar_collapsed");
    if (saved === "true") {
      setIsCollapsed(true);
    }
    setMounted(true);
  }, []);

  const toggleSidebar = () => {
    const nextState = !isCollapsed;
    setIsCollapsed(nextState);
    localStorage.setItem("sidebar_collapsed", String(nextState));
  };

  // Prevent hydration layout shift
  const sidebarWidthClass = !mounted
    ? "md:w-64"
    : isCollapsed
    ? "md:w-20"
    : "md:w-64";

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden font-sans">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex md:flex-col bg-slate-900 border-r border-slate-800 shadow-xl relative transition-all duration-300 ease-in-out shrink-0 ${sidebarWidthClass}`}
      >
        {/* Toggle Button */}
        <button
          onClick={toggleSidebar}
          title={isCollapsed ? "Expandir Menu" : "Recolher Menu"}
          className="absolute top-8 -right-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-850 border border-slate-750 text-slate-400 hover:text-slate-100 shadow-lg hover:bg-slate-800 hover:border-indigo-500/50 transition-all z-30 cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        {/* Brand / Logo Header */}
        <div className="flex h-16 items-center px-4 border-b border-slate-800 gap-3 overflow-hidden shrink-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-900/50">
            <Shield className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="animate-in fade-in duration-300 truncate">
              <h1 className="text-base font-bold text-slate-100 tracking-tight leading-none">
                AIZ Chamados
              </h1>
              <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">
                Help Desk
              </span>
            </div>
          )}
        </div>

        {/* Dynamic Navigation & User Card */}
        <div className="flex-1 flex flex-col justify-between overflow-y-auto p-3">
          <SidebarNav items={filteredNavItems} isCollapsed={isCollapsed} />

          {/* User Profile Card */}
          <div className="mt-auto border-t border-slate-800 pt-4 overflow-hidden shrink-0">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-950/40 border border-slate-800/50">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-900/40 border border-indigo-700/30 text-indigo-300 font-semibold text-sm">
                {user.name ? user.name[0].toUpperCase() : "U"}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1 animate-in fade-in duration-300">
                  <p className="text-xs font-bold text-slate-200 truncate leading-none mb-1">
                    {user.name}
                  </p>
                  <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider leading-none truncate">
                    {roleNames[user.role]}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header / Topbar (Only visible on mobile screens) */}
        <header className="h-16 flex items-center justify-between px-6 bg-slate-900 border-b border-slate-800 md:hidden shadow-md shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Shield className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm text-slate-100">AIZ Chamados</span>
          </div>

          {/* Mobile Menu & Drawer */}
          <SidebarNav
            items={filteredNavItems}
            mobile={true}
            user={user}
            roleNames={roleNames}
          />
        </header>

        {/* Main Content Wrapper (Removed limits to maximize screen workspace) */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-950 text-slate-100">
          <div className="w-full max-w-[98rem] mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
