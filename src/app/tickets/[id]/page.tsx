"use client";

import { useAppStore } from "@/lib/store";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, ClipboardList, AlertCircle, FileText, Send, Loader2 } from "lucide-react";
import Link from "next/link";

export default function TicketDetail() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;
  const { dbState, domainConfig, isHydrated, updateLocalCaseStatus, t } = useAppStore();

  if (!isHydrated || !dbState) return <div className="text-center py-10"><Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-500" /></div>;

  const currentCase = dbState.cases.find(c => c.id === caseId);

  if (!currentCase) {
    return (
      <div className="text-center py-10 text-slate-500">
        <AlertCircle className="w-10 h-10 mx-auto mb-3" />
        Case not found.
      </div>
    );
  }

  const categoryName = domainConfig.categories.find(c => c.id === currentCase.category)?.display_name || currentCase.category;
  const playbookName = domainConfig.playbooks.find(p => p.id === currentCase.selectedPlaybook)?.display_name || currentCase.selectedPlaybook;

  const handleResolve = () => {
    updateLocalCaseStatus(currentCase.id, "resolved");
    router.push("/");
  };

  const pendingReplies = currentCase.thread.replies.filter((r: any) => r.status === 'draft');

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> {t.dashboard.tickets.back}
      </Link>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
            {currentCase.request.subject || "No Subject"}
            <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 text-indigo-800 rounded-lg uppercase whitespace-nowrap">{currentCase.status.replace(/_/g, ' ')}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Case ID: <span className="font-mono text-xs">{currentCase.id.split('-')[0]}</span> • Channel: <b>{currentCase.request.sourceChannel}</b>
          </p>
        </div>
        <div className="flex items-center gap-2">
           <button 
             onClick={handleResolve}
             className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-all flex items-center shadow-sm"
           >
             <CheckCircle className="w-4 h-4 mr-2" /> {t.dashboard.tickets.markResolved}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Content */}
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="border-b border-slate-200 px-6 py-4 bg-slate-50 flex items-center space-x-2">
               <FileText className="w-5 h-5 text-indigo-500" />
               <h2 className="font-semibold text-slate-800 text-sm">{t.dashboard.tickets.originalReq}</h2>
             </div>
             <div className="p-6">
               <div className="bg-slate-50 rounded-lg p-4 font-mono text-sm text-slate-700 whitespace-pre-wrap leading-relaxed shadow-inner">
                 {currentCase.request.rawText}
               </div>
               
               {currentCase.request.attachmentMetadata && (
                 <div className="mt-4 p-3 border border-slate-200 rounded-lg bg-orange-50/50">
                    <p className="text-xs font-bold text-orange-800 mb-1">Extracted Metadata:</p>
                    <pre className="text-xs text-slate-700">{
                      typeof currentCase.request.attachmentMetadata === 'string' 
                        ? currentCase.request.attachmentMetadata 
                        : JSON.stringify(currentCase.request.attachmentMetadata, null, 2)
                    }</pre>
                 </div>
               )}
             </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="border-b border-slate-200 px-6 py-4 bg-slate-50 flex items-center justify-between">
               <div className="flex items-center space-x-2">
                 <ClipboardList className="w-5 h-5 text-emerald-500" />
                 <h2 className="font-semibold text-slate-800 text-sm">{t.dashboard.tickets.orchestratedTasks}</h2>
               </div>
               <span className="text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full">{currentCase.tasks.length} Tasks</span>
             </div>
             <div className="p-6 space-y-3">
               {currentCase.tasks.length === 0 ? (
                 <p className="text-sm text-slate-500 italic">No tasks generated for this case.</p>
               ) : (
                 currentCase.tasks.map((task: any) => (
                   <div key={task.id} className="flex flex-col border border-slate-200 rounded-lg p-3 bg-white shadow-sm">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-slate-800 text-sm">{task.title}</p>
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-slate-100 text-slate-600">{task.status}</span>
                      </div>
                      {task.description && <p className="text-xs text-slate-500 mt-1">{task.description}</p>}
                   </div>
                 ))
               )}
             </div>
          </div>

          {pendingReplies.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-indigo-200 overflow-hidden border-l-4 border-l-indigo-500">
               <div className="border-b border-slate-200 px-6 py-4 bg-slate-50 flex items-center space-x-2">
                 <Send className="w-5 h-5 text-indigo-500" />
                 <h2 className="font-semibold text-indigo-900 text-sm">{t.dashboard.tickets.draftReply}</h2>
               </div>
               <div className="p-6">
                 {pendingReplies.map((reply: any) => (
                    <div key={reply.id} className="mb-4">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Target: {reply.replyTarget} (via {reply.replyChannel})</p>
                      <textarea 
                        className="w-full h-32 text-sm border border-slate-200 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none leading-relaxed text-slate-700 bg-white"
                        readOnly
                        value={reply.content || ''}
                      />
                    </div>
                 ))}
               </div>
            </div>
          )}

        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-semibold text-slate-800 flex items-center mb-4 text-sm pb-2 border-b border-slate-100">
              {t.dashboard.tickets.triageMeta}
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">{t.dashboard.tickets.requester}</p>
                <p className="text-sm font-medium text-slate-800">{currentCase.request.requesterName || 'Anonymous'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">{t.dashboard.tickets.assignedQueue}</p>
                <p className="text-sm font-medium text-indigo-700 bg-indigo-50 inline-block px-2 py-0.5 rounded-md">{currentCase.assignedQueue || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">{t.dashboard.tickets.category}</p>
                <p className="text-sm font-medium text-slate-800">{categoryName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">{t.dashboard.tickets.priority}</p>
                <p className={`text-sm font-medium capitalize ${currentCase.priority === 'urgent' ? 'text-rose-600' : 'text-slate-800'}`}>{currentCase.priority}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">{t.dashboard.tickets.playbook}</p>
                <p className="text-sm font-medium text-slate-800">{playbookName || 'None'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-1">{t.dashboard.tickets.confidence}</p>
                <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                  <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(currentCase.confidenceScore || 0) * 100}%` }}></div>
                </div>
                <p className="text-xs text-right mt-1 text-slate-500">{Math.round((currentCase.confidenceScore || 0) * 100)}%</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
