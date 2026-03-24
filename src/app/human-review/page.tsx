"use client";

import { useAppStore } from "@/lib/store";
import { ShieldAlert, User, Clock, Workflow } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default function HumanReviewPage() {
  const { dbState, domainConfig, isHydrated, t } = useAppStore();

  if (!isHydrated || !dbState) return null;

  const humanReviewCases = dbState.cases.filter(c => c.requiresHumanReview);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center">
          <ShieldAlert className="w-6 h-6 mr-3 text-amber-500" />
          {t.dashboard.humanReview.title}
        </h1>
        <p className="text-slate-500">{t.dashboard.humanReview.desc}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center bg-amber-50/50">
          <h2 className="font-semibold text-amber-900">{t.dashboard.humanReview.pending}</h2>
          <span className="text-xs text-amber-700 bg-amber-200 px-2 py-1 rounded-full font-bold">{humanReviewCases.length} {t.dashboard.humanReview.itemsCount}</span>
        </div>
        
        <div className="divide-y divide-slate-100">
          {humanReviewCases.map((c) => (
            <div key={c.id} className="p-6 flex flex-col md:flex-row gap-6 hover:bg-slate-50 transition-colors">
              <div className="flex-1 space-y-3">
                 <div className="flex items-center gap-3">
                   <h3 className="font-semibold text-slate-900">{c.request.subject || 'Automated Escalation'}</h3>
                   {c.priority === 'urgent' && <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Urgent</span>}
                 </div>
                 
                 <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-sm text-slate-600 font-mono">
                   {c.request.rawText}
                 </div>

                 <div className="flex items-center text-xs text-slate-500 gap-4">
                   <span className="flex items-center"><User className="w-3.5 h-3.5 mr-1" /> {c.request.requesterName || 'Unknown User'}</span>
                   <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1" /> {formatDistanceToNow(new Date(c.request.createdAt), { addSuffix: true })}</span>
                   <span className="capitalize font-medium text-slate-700">Via {c.request.sourceChannel.replace('_', ' ')}</span>
                 </div>
              </div>

              <div className="w-64 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
                 <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t.dashboard.tickets.category}</p>
                   <p className="text-sm font-medium text-slate-800">{domainConfig.categories.find(cat => cat.id === c.category)?.display_name || c.category || 'Unknown'}</p>
                 </div>
                 <div>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{t.dashboard.tickets.confidence}</p>
                   <div className="flex items-center gap-2">
                     <div className="flex-1 bg-slate-200 rounded-full h-1.5 w-full">
                       <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${(c.confidenceScore || 0) * 100}%` }}></div>
                     </div>
                     <span className="text-xs font-bold text-amber-700">{Math.round((c.confidenceScore || 0) * 100)}%</span>
                   </div>
                 </div>
                 <div className="pt-2">
                   <Link href={`/tickets/${c.id}`} className="block w-full text-center py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                     {t.dashboard.humanReview.reviewCase}
                   </Link>
                 </div>
              </div>
            </div>
          ))}
          {humanReviewCases.length === 0 && (
             <div className="p-10 text-center text-slate-500">
               <Workflow className="w-10 h-10 mx-auto text-slate-300 mb-3" />
               {t.dashboard.humanReview.noCases}
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
