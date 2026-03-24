"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { 
  Inbox, ListTree, Settings, ShieldAlert, Workflow, SquareTerminal, Ticket, LayoutDashboard, DatabaseZap
} from "lucide-react";
import clsx from "clsx";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentDomainId, setDomain, isHydrated, initializeData, dbError, lang, setLang, t } = useAppStore();

  useEffect(() => {
    if (!isHydrated) {
      initializeData();
    }
  }, [isHydrated, initializeData]);

  const navItems = [
    { name: t.sidebar.menus.inbox, href: "/", icon: Inbox },
    { name: t.sidebar.menus.tickets, href: "/tickets", icon: Ticket },
    { name: t.sidebar.menus.humanReview, href: "/human-review", icon: ShieldAlert },
    { name: t.sidebar.menus.domainEditor, href: "/domain-editor", icon: ListTree },
    { name: t.sidebar.menus.settings, href: "/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 relative">
      <aside className="w-64 flex flex-col border-r border-slate-200 bg-white">
        <div className="h-16 flex items-center px-4 border-b border-slate-200 font-bold text-slate-800 tracking-tight text-lg">
          <Workflow className="w-5 h-5 mr-2 text-indigo-600" />
          {t.sidebar.appName}
        </div>
        
        <div className="p-4 border-b border-slate-200 bg-slate-50 text-sm flex flex-col gap-3">
          <div>
            <p className="text-slate-500 font-medium mb-1 text-xs uppercase tracking-wider">{t.sidebar.activeDomain}</p>
            <select 
              value={currentDomainId}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="tax_office">Tax Office (Demo)</option>
              <option value="academy">Academy (Demo)</option>
              <option value="clinic">Clinic (Demo)</option>
            </select>
          </div>
          
          <div className="flex gap-2 justify-center mt-2">
            <button onClick={() => setLang('en')} className={clsx("px-2 py-0.5 text-xs font-semibold rounded-md border transition-all", lang === 'en' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-slate-50 text-slate-500 border-slate-200')}>EN</button>
            <button onClick={() => setLang('ko')} className={clsx("px-2 py-0.5 text-xs font-semibold rounded-md border transition-all", lang === 'ko' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-slate-50 text-slate-500 border-slate-200')}>한국어</button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className={clsx(
                "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}>
                <item.icon className={clsx("w-5 h-5 mr-3 shrink-0", isActive ? "text-indigo-600" : "text-slate-400")} />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-200 text-xs text-slate-400 flex items-center justify-center">
          <SquareTerminal className="w-4 h-4 mr-2" />
          {t.sidebar.engineStatus}
        </div>
      </aside>
      
      <main className="flex-1 h-full overflow-y-auto bg-slate-50 relative">
        {dbError && (
          <div className="absolute top-0 left-0 w-full bg-rose-500 text-white text-sm font-medium py-3 px-6 flex items-center justify-center shadow-md z-50">
            <DatabaseZap className="w-5 h-5 mr-3" />
            {t.error.dbError}
          </div>
        )}
        <div className={clsx("mx-auto max-w-6xl w-full p-6 lg:p-10", dbError && "mt-12")}>
          {children}
        </div>
      </main>
    </div>
  );
}
