import { create } from 'zustand';
import { DomainPack } from '@/types';
import { domainPacks } from '@/domain-packs';
import { fetchDashData, seedMockData, updateCaseStatusAction, DashData } from '@/app/actions';
import { LocaleType, dictionaries } from './i18n';

interface AppState {
  currentDomainId: string;
  domainConfig: DomainPack;
  dbState: DashData | null;
  isHydrated: boolean;
  dbError: boolean;
  
  lang: LocaleType;
  setLang: (lang: LocaleType) => void;
  t: typeof dictionaries.en;

  setDomain: (domainId: string) => Promise<void>;
  updateDomainConfig: (config: DomainPack) => void;
  updateLocalCaseStatus: (id: string, status: string) => Promise<void>;
  
  initializeData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentDomainId: 'tax_office',
  domainConfig: domainPacks.tax_office,
  dbState: null,
  isHydrated: false,
  dbError: false,
  
  lang: 'en',
  setLang: (lang) => set({ lang, t: dictionaries[lang] }),
  t: dictionaries.en,

  setDomain: async (domainId: string) => {
    const newDomain = domainPacks[domainId as keyof typeof domainPacks] || domainPacks.tax_office;
    set({ currentDomainId: domainId, domainConfig: newDomain, isHydrated: false, dbError: false });
    
    try {
      const data = await fetchDashData(domainId);
      set({ dbState: data, isHydrated: true });
    } catch {
      set({ dbError: true, isHydrated: true });
    }
  },

  updateDomainConfig: (config: DomainPack) => set({ domainConfig: config }),

  updateLocalCaseStatus: async (caseId: string, status: string) => {
    // Optimistic UI update
    set((state) => {
      if (!state.dbState) return state;
      return {
        dbState: {
          ...state.dbState,
          cases: state.dbState.cases.map(c => 
            c.id === caseId ? { ...c, status } : c
          )
        }
      }
    });

    // Fire Server Action
    await updateCaseStatusAction(caseId, status);
  },

  initializeData: async () => {
    // If we're starting fresh, explicitly seed the DB
    const state = get();
    if (!state.isHydrated) {
      try {
        if (state.currentDomainId === 'tax_office') {
          const data = await seedMockData();
          set({ dbState: data, isHydrated: true });
        } else {
          const data = await fetchDashData(state.currentDomainId);
          set({ dbState: data, isHydrated: true });
        }
      } catch {
        set({ dbError: true, isHydrated: true });
      }
    }
  }
}));
