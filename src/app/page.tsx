"use client";

import { useAppStore } from "@/lib/store";
import { Users, CheckCircle2, AlertTriangle, Workflow, Clock } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default function InboxPage() {
  const { dbState, domainConfig, isHydrated, t } = useAppStore();

  if (!isHydrated || !dbState) return <div className="text-center py-10">Loading Engine & DB...</div>;

  const cases = dbState.cases;
  const urgentCases = cases.filter(c => c.priority === 'urgent');
  const humanReview = cases.filter(c => c.requiresHumanReview);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.dashboard.inboxProps.title}: {domainConfig.display_name}
        </h1>
        <p className="text-slate-500">{t.dashboard.inboxProps.desc}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-2">
            <h3 className="tracking-tight text-sm font-medium text-slate-500">{t.dashboard.inboxProps.total}</h3>
            <Users className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{cases.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-2">
            <h3 className="tracking-tight text-sm font-medium text-slate-500">{t.dashboard.inboxProps.urgent}</h3>
            <AlertTriangle className="w-5 h-5 text-rose-500" />
          </div>
          <p className="text-3xl font-bold text-rose-600">{urgentCases.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between pb-2">
            <h3 className="tracking-tight text-sm font-medium text-slate-500">{t.dashboard.inboxProps.human}</h3>
            <CheckCircle2 className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-amber-600">{humanReview.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center bg-slate-50/50">
          <h2 className="font-semibold text-slate-800">{t.dashboard.inboxProps.recentQueue}</h2>
          <span className="text-xs text-slate-500 bg-slate-200 px-2 py-1 rounded-full font-medium">{t.dashboard.inboxProps.dbStatus}</span>
        </div>
        <div className="divide-y divide-slate-100">
          {cases.map((c) => (
            <Link key={c.id} href={`/tickets/${c.id}`} className="block hover:bg-slate-50 transition-colors">
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900">{c.request.subject || 'No Subject'}</span>
                    {c.priority === 'urgent' && <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Urgent</span>}
                    {c.requiresHumanReview && <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Human Review</span>}
                  </div>
                  <div className="text-sm text-slate-500 line-clamp-1">
                    {c.request.rawText}
                  </div>
                  <div className="flex items-center text-xs text-slate-400 font-medium">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {formatDistanceToNow(new Date(c.request.createdAt), { addSuffix: true })}
                    <span className="mx-2">•</span>
                    <span className="capitalize">{c.request.sourceChannel.replace('_', ' ')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm whitespace-nowrap">
                  <div className="text-right">
                    <p className="font-medium text-slate-700">{t.dashboard.tickets.category}</p>
                    <p className="text-slate-500 text-xs">{domainConfig.categories.find(cat => cat.id === c.category)?.display_name || c.category || 'Uncategorized'}</p>
                  </div>
                  <div className="text-right border-l pl-4 border-slate-200">
                    <p className="font-medium text-slate-700">Status</p>
                    <p className="text-indigo-600 font-semibold text-xs uppercase tracking-wide bg-indigo-50 px-2 py-1 inline-block rounded-md mt-1">{c.status.replace(/_/g, ' ')}</p>
                  </div>
                </div>

              </div>
            </Link>
          ))}
          {cases.length === 0 && (
            <div className="p-10 text-center text-slate-500">
              <Workflow className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              {t.dashboard.inboxProps.noCases}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
