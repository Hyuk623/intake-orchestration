import { DomainPack } from "../types";

export const clinicDomain: DomainPack = {
  domain_id: "clinic",
  display_name: "Medical Clinic & Health Center",
  allowed_channels: ["email", "web_form", "chat", "audio"],
  categories: [
    {
      id: "cat_appointment",
      display_name: "Appointment Booking",
      description: "Booking, canceling, or rescheduling an appointment",
      keywords: ["book", "schedule", "cancel", "reschedule", "available", "time", "doctor"],
      subcategories: [
        { id: "sub_new_patient", display_name: "New Patient Appointment", description: "" },
        { id: "sub_follow_up", display_name: "Follow-up Appointment", description: "" },
      ],
    },
    {
      id: "cat_medical_records",
      display_name: "Medical Records & Prescriptions",
      description: "Requesting records, test results, or prescription refills",
      keywords: ["prescription", "refill", "records", "results", "lab", "test", "medication"],
      subcategories: [],
    },
    {
      id: "cat_insurance",
      display_name: "Insurance & Billing",
      description: "Questions about copays, insurance coverage, or bills",
      keywords: ["bill", "invoice", "insurance", "copay", "coverage", "medicare"],
      subcategories: [],
    },
  ],
  priority_rules: [
    {
      level: "urgent",
      conditions: { keywords: ["pain", "bleeding", "emergency", "urgent"] }
    },
  ],
  queue_map: {
    "cat_appointment": "Front Desk",
    "cat_medical_records": "Nursing Station",
    "cat_insurance": "Billing Department",
    "default": "Triage L1"
  },
  playbooks: [
    {
      id: "pb_rx_refill",
      display_name: "Prescription Refill Request",
      trigger_conditions: { category: "cat_medical_records" },
      actions: [
        { type: "create_task", title: "Review Patient Chart", description: "Nurse must review chart to approve the refill." },
        { type: "send_email", template_id: "tpl_rx_received" }
      ]
    },
    {
      id: "pb_urgent_triage",
      display_name: "Urgent Medical Issue Handoff",
      trigger_conditions: { category: "urgent_symptom" },
      actions: [
        { type: "handoff", title: "Immediate call to Duty Nurse" },
        { type: "request_customer_action", title: "Call 911 if life threatening" }
      ]
    }
  ],
  response_templates: [
    { template_id: "tpl_rx_received", content: "Hi {{requesterName}}, we received your prescription refill request. Our clinical team will review it by the end of the day." }
  ],
  exception_rules: [
    { condition: "keyword: legal or malpractice", action: "escalate_to_director" }
  ],
  sla_policies: {
    urgent: 1,
    high: 4,
    medium: 24,
    low: 48
  }
};
