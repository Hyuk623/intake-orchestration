"use client";

import { useAppStore } from "@/lib/store";
import { useState } from "react";
import { Save, Plus, AlertTriangle, FileCode2, LibraryBig } from "lucide-react";
import { DomainPack } from "@/types";

export default function DomainEditorPage() {
  const { currentDomainId, domainConfig, updateDomainConfig, isHydrated, t } = useAppStore();
  const [activeTab, setActiveTab] = useState<'categories' | 'playbooks' | 'raw'>('categories');
  const [rawJson, setRawJson] = useState(JSON.stringify(domainConfig, null, 2));
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  if (!isHydrated) return null;

  const handleSaveRaw = () => {
    try {
      const parsed = JSON.parse(rawJson) as DomainPack;
      updateDomainConfig(parsed);
      setSaveStatus("Saved successfully!");
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (e) {
      setSaveStatus("Invalid JSON format");
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {t.dashboard.domainEditor.title}
        </h1>
        <p className="text-slate-500">{t.dashboard.domainEditor.desc} <strong className="text-slate-800">{domainConfig.display_name}</strong></p>
      </div>

      <div className="flex items-center space-x-4">
        {['categories', 'playbooks', 'raw'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
              activeTab === tab ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[500px]">
        {activeTab === 'categories' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-lg font-semibold flex items-center"><LibraryBig className="w-5 h-5 mr-2 text-indigo-500"/> {t.dashboard.domainEditor.currentCategories}</h2>
               <button className="flex items-center text-sm bg-slate-900 text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-800 font-medium">
                 <Plus className="w-4 h-4 mr-1" /> {t.dashboard.domainEditor.addCategory}
               </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {domainConfig.categories.map((cat) => (
                <div key={cat.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
                  <h3 className="font-semibold text-slate-800 text-base mb-1">{cat.display_name}</h3>
                  <p className="text-xs text-slate-500 mb-3">{cat.description}</p>
                  
                  <div className="mb-3">
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Keywords</p>
                     <div className="flex flex-wrap gap-1.5">
                       {cat.keywords?.map(kw => <span key={kw} className="bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-medium uppercase">{kw}</span>)}
                     </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Subcategories</p>
                    <ul className="text-sm space-y-1.5 text-slate-700">
                      {cat.subcategories.map(sub => (
                        <li key={sub.id} className="flex items-center before:content-[''] before:w-1.5 before:h-1.5 before:bg-indigo-300 before:rounded-full before:mr-2">
                           {sub.display_name}
                        </li>
                      ))}
                      {cat.subcategories.length === 0 && <span className="text-slate-400 italic text-xs">None</span>}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'playbooks' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-lg font-semibold flex items-center"><FileCode2 className="w-5 h-5 mr-2 text-indigo-500"/> {t.dashboard.domainEditor.playbooks}</h2>
               <button className="flex items-center text-sm bg-slate-900 text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-800 font-medium">
                 <Plus className="w-4 h-4 mr-1" /> {t.dashboard.domainEditor.createPlaybook}
               </button>
            </div>
            <div className="space-y-4">
               {domainConfig.playbooks.map(pb => (
                 <div key={pb.id} className="border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row gap-6">
                   <div className="md:w-1/3 border-r border-slate-200 pr-4">
                     <h3 className="font-semibold text-slate-900 mb-1">{pb.display_name}</h3>
                     <p className="text-xs font-mono text-slate-500 mb-3">{pb.id}</p>
                     
                     <div className="bg-amber-50 rounded-lg p-3 text-sm text-amber-800 font-medium border border-amber-100">
                       <p className="text-xs uppercase font-bold text-amber-600 tracking-wider mb-1">Trigger Condition</p>
                       <p>Category == {pb.trigger_conditions.category}</p>
                     </div>
                   </div>
                   <div className="md:w-2/3">
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Orchestrated Actions</p>
                     <div className="space-y-2">
                       {pb.actions.map((act, idx) => (
                         <div key={idx} className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
                           <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold mr-3">{idx + 1}</span>
                           <div className="flex-1">
                             <p className="font-medium text-slate-800 text-sm capitalize">{act.type.replace(/_/g, ' ')}</p>
                             {(act.title || act.template_id) && <p className="text-xs text-slate-500">{act.title || `Template ID: ${act.template_id}`}</p>}
                           </div>
                         </div>
                       ))}
                     </div>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        {activeTab === 'raw' && (
          <div className="p-6 flex flex-col h-full bg-slate-900 rounded-xl m-2">
             <div className="flex items-center justify-between mb-4">
               <h2 className="text-lg font-semibold text-white flex items-center">
                 <AlertTriangle className="w-5 h-5 mr-2 text-rose-500" /> {t.dashboard.domainEditor.rawConfig}
               </h2>
               <div className="flex items-center gap-4">
                 {saveStatus && <span className={`text-sm ${saveStatus.includes('Invalid') ? 'text-rose-400' : 'text-emerald-400'}`}>{saveStatus}</span>}
                 <button 
                   onClick={handleSaveRaw}
                   className="flex items-center px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                 >
                   <Save className="w-4 h-4 mr-2" /> {t.dashboard.domainEditor.save}
                 </button>
               </div>
             </div>
             <textarea 
               value={rawJson}
               onChange={(e) => setRawJson(e.target.value)}
               className="w-full flex-1 bg-slate-800 text-slate-300 font-mono text-sm p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[400px]"
             />
             <p className="text-xs text-slate-500 mt-3">* Changes made here are ephemerally saved in memory for the MVP.</p>
          </div>
        )}
      </div>
    </div>
  );
}
