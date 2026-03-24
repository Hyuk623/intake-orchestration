// ----------------------------------------------------
// Core Infrastructure Types (PostgreSQL Schema reflection)
// ----------------------------------------------------

export type ChannelType = 'email' | 'web_form' | 'chat' | 'audio' | 'image' | 'pdf';
export type RequestDirection = 'external_inbound' | 'internal_inbound';
export type ReplyDirection = 'external_outbound' | 'internal_note';
export type CaseStatus = 'new' | 'triaged' | 'human_review' | 'in_progress' | 'waiting_customer' | 'resolved' | 'closed';
export type TaskStatus = 'open' | 'in_progress' | 'done';
export type ReplyStatus = 'draft' | 'pending_review' | 'sent' | 'failed';

export interface Thread {
  id: string;
  domainId: string;
  status: string;
  createdAt: string;
  updatedAt: string;

  requests?: Request[];
  cases?: Case[];
  replies?: Reply[];
}

export interface Request {
  id: string;
  threadId: string;
  direction: RequestDirection;
  sourceChannel: ChannelType;
  rawInputType: string;
  
  requesterName?: string | null;
  requesterContact?: string | null;
  organizationName?: string | null;
  
  subject?: string | null;
  rawText?: string | null;
  normalizedText?: string | null;
  
  attachmentMetadata?: any;
  attachmentSummary?: string | null;
  
  createdAt: string;
  
  case?: Case; // Optional link if Case creates it
}

export interface Case {
  id: string;
  threadId: string;
  requestId: string;
  status: CaseStatus;
  
  category?: string | null;
  subcategory?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent' | null;
  confidenceScore?: number | null;
  requiresHumanReview: boolean;
  assignedQueue?: string | null;
  assignedUser?: string | null;
  selectedPlaybook?: string | null;
  
  exceptionReason?: string | null;
  slaDueAt?: string | null;

  createdAt: string;
  updatedAt: string;

  tasks?: Task[];
}

export interface Task {
  id: string;
  caseId: string;
  taskType: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  assignedTo?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reply {
  id: string;
  threadId: string;
  direction: ReplyDirection;
  replyChannel: ChannelType | 'dashboard';
  replyTarget: string;
  status: ReplyStatus;
  
  content: string;
  authorId?: string | null;
  
  createdAt: string;
  updatedAt: string;
  sentAt?: string | null;
}

// ----------------------------------------------------
// Domain Pack Types (The declarative configuration)
// ----------------------------------------------------

export interface CategoryRule {
  id: string;
  display_name: string;
  description: string;
  keywords?: string[];
  subcategories: {
    id: string;
    display_name: string;
    description: string;
  }[];
}

export interface PriorityRule {
  level: 'low' | 'medium' | 'high' | 'urgent';
  conditions: {
    categories?: string[];
    keywords?: string[];
    is_vip?: boolean;
  };
}

export interface Playbook {
  id: string;
  display_name: string;
  trigger_conditions: {
    category: string;
    subcategory?: string;
  };
  actions: {
    type: 'create_task' | 'send_email' | 'request_customer_action' | 'handoff';
    title?: string;
    description?: string;
    template_id?: string;
  }[];
}

export interface ResponseTemplate {
  template_id: string;
  content: string; // Can include variables like {{requesterName}}
}

// ----------------------------------------------------
// Domain Pack Configuration Definition
// ----------------------------------------------------

export interface DomainPack {
  domain_id: string;
  display_name: string;
  allowed_channels: ChannelType[];
  categories: CategoryRule[];
  priority_rules: PriorityRule[];
  queue_map: Record<string, string>; // e.g. "billing" -> "Queue Billing", "general" -> "Queue L1"
  playbooks: Playbook[];
  response_templates: ResponseTemplate[];
  customer_action_rules?: any[];
  exception_rules: {
    condition: string;
    action: string;
  }[];
  sla_policies?: Record<string, number>; // priority -> hours
  field_aliases?: Record<string, string>;
}
