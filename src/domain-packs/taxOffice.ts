import { DomainPack } from "../types";

export const taxOfficeDomain: DomainPack = {
  domain_id: "tax_office",
  display_name: "Tax & Accounting Office Intake",
  allowed_channels: ["email", "web_form", "chat", "image", "pdf"],
  categories: [
    {
      id: "cat_tax_filing",
      display_name: "Tax Filing",
      description: "Any request regarding submitting an annual or quarterly tax return",
      keywords: ["1040", "return", "filing", "w2", "1099"],
      subcategories: [
        { id: "sub_individual", display_name: "Individual Filing", description: "Personal tax return" },
        { id: "sub_corporate", display_name: "Corporate Filing", description: "Business tax return" },
      ],
    },
    {
      id: "cat_audits",
      display_name: "Audits & Notices",
      description: "IRS or state notices requesting information",
      keywords: ["audit", "notice", "irs", "penalty", "letter"],
      subcategories: [
        { id: "sub_irs_notice", display_name: "IRS Notice", description: "" },
        { id: "sub_state_notice", display_name: "State Notice", description: "" },
      ],
    },
    {
      id: "cat_consultation",
      display_name: "Consultation Request",
      description: "Asking for advice before making a financial move",
      keywords: ["advice", "consult", "planning", "buy a house", "start a business"],
      subcategories: [],
    },
  ],
  priority_rules: [
    {
      level: "urgent",
      conditions: { categories: ["cat_audits"], keywords: ["deadline tomorrow", "final notice"] }
    },
    {
      level: "high",
      conditions: { is_vip: true }
    }
  ],
  queue_map: {
    "cat_tax_filing": "Processing Team",
    "cat_audits": "Senior CPA Team",
    "cat_consultation": "Advisory Team",
    "default": "Triage L1 Queue"
  },
  playbooks: [
    {
      id: "pb_tax_document_request",
      display_name: "Request Missing Tax Documents",
      trigger_conditions: { category: "cat_tax_filing" },
      actions: [
        { type: "request_customer_action", title: "Upload W2s or 1099s via secure portal" },
        { type: "create_task", title: "Review documents once uploaded", description: "CPA needs to verify document completeness." }
      ]
    },
    {
      id: "pb_audit_response",
      display_name: "Audit Response Intake",
      trigger_conditions: { category: "cat_audits" },
      actions: [
        { type: "send_email", template_id: "tpl_audit_acknowledge" },
        { type: "create_task", title: "Draft Power of Attorney Form 2848" },
        { type: "handoff", title: "Assign to Senior Partner" }
      ]
    }
  ],
  response_templates: [
    { template_id: "tpl_audit_acknowledge", content: "Hi {{requesterName}}, we received your notice document. We understand this is stressful. A senior CPA will review this within 24 hours." }
  ],
  exception_rules: [
    { condition: "confidence_score < 0.6", action: "route_to_human_triage" },
    { condition: "complaint keyword detected", action: "escalate_to_manager" }
  ],
  sla_policies: {
    urgent: 4,
    high: 24,
    medium: 48,
    low: 120
  }
};
