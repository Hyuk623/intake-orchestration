import { DomainPack } from "../types";

export const academyDomain: DomainPack = {
  domain_id: "academy",
  display_name: "Education Program & Academy Admissions",
  allowed_channels: ["email", "web_form", "chat", "image"],
  categories: [
    {
      id: "cat_admissions",
      display_name: "Admissions Inquiries",
      description: "Asking about starting a program or the application process",
      keywords: ["apply", "admission", "enroll", "deadline", "tuition", "scholarship"],
      subcategories: [
        { id: "sub_undergrad", display_name: "Undergraduate", description: "" },
        { id: "sub_grad", display_name: "Graduate/Professional", description: "" },
      ],
    },
    {
      id: "cat_current_student",
      display_name: "Current Student Support",
      description: "Existing students asking for help",
      keywords: ["transcript", "schedule", "absent", "grades", "course registration"],
      subcategories: [
        { id: "sub_registration", display_name: "Registration", description: "" },
        { id: "sub_billing", display_name: "Billing/Financial Aid", description: "" },
      ],
    },
  ],
  priority_rules: [
    {
      level: "urgent",
      conditions: { categories: ["cat_current_student"], keywords: ["emergency", "dropout"] }
    },
  ],
  queue_map: {
    "cat_admissions": "Admissions Office",
    "cat_current_student": "Registrar Office",
    "default": "Front Desk"
  },
  playbooks: [
    {
      id: "pb_send_brochure",
      display_name: "Send Enrollment Brochure",
      trigger_conditions: { category: "cat_admissions" },
      actions: [
        { type: "send_email", template_id: "tpl_brochure" },
        { type: "create_task", title: "Follow up in 5 days", description: "Call to answer questions about the brochure" }
      ]
    },
    {
      id: "pb_schedule_counseling",
      display_name: "Schedule Counseling",
      trigger_conditions: { category: "cat_current_student" },
      actions: [
        { type: "request_customer_action", title: "Book an appointment on Calendly" }
      ]
    }
  ],
  response_templates: [
    { template_id: "tpl_brochure", content: "Thank you for your interest, {{requesterName}}! Here is the link to our latest program brochure: [Link]. We'll follow up soon." }
  ],
  exception_rules: [
    { condition: "keyword: refund or formal complaint", action: "escalate_to_dean" }
  ],
  sla_policies: {
    urgent: 8,
    high: 24,
    medium: 48,
    low: 72
  }
};
