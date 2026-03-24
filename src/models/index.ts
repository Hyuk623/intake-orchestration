import { ChannelType } from '../types';
export * from './opensource';

export interface TriageResult {
  category: string;
  subcategory: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  confidence_score: number;
  requires_human_review: boolean;
  short_summary: string;
}

export interface ModelAdapter {
  provider_id: string;

  /**
   * Core Reasoning: Triages an input given the raw text and domain context
   */
  triageText: (rawText: string, domainContextText: string) => Promise<TriageResult>;

  /**
   * Action Extraction & Response Drafting
   */
  extractActionsAndDraft: (ticketShim: any, domainContextText: string) => Promise<{
    customer_required_actions: any[];
    customer_reply_draft: string;
  }>;

  /**
   * Transcribe Audio
   */
  transcribeAudio: (audioUrlOrBase64: string) => Promise<{ text: string; language: string }>;

  /**
   * Summarize Document/Image
   */
  summarizeDocument: (documentUrlOrBase64: string, type: 'image' | 'pdf') => Promise<{ text: string; metadata: any[] }>;
}
