import { ModelAdapter, TriageResult } from "./index";

/**
 * A mock adapter providing deterministic or sensible outputs without a real model.
 * Ideal for MVP testing and demonstration.
 */
export class MockAdapter implements ModelAdapter {
  provider_id = "mock_provider";

  async triageText(rawText: string, domainContextText: string): Promise<TriageResult> {
    const textLower = rawText.toLowerCase();

    // Very simple heuristics for mockup:
    const isUrgent = textLower.includes("urgent") || textLower.includes("emergency") || textLower.includes("deadline tomorrow") || textLower.includes("bleeding");
    const isComplaint = textLower.includes("refund") || textLower.includes("complaint") || textLower.includes("sue");

    let priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium';
    if (isUrgent) priority = 'urgent';
    else if (isComplaint) priority = 'high';

    // Guess category from simple matching - normally LLM does this
    let category = "unknown";
    let subcategory = "general";
    
    // Tax office
    if (textLower.includes("tax") || textLower.includes("w2")) category = "cat_tax_filing";
    if (textLower.includes("audit") || textLower.includes("irs")) category = "cat_audits";
    
    // Academy
    if (textLower.includes("admission") || textLower.includes("apply") || textLower.includes("tuition")) category = "cat_admissions";
    if (textLower.includes("course") || textLower.includes("transcript")) category = "cat_current_student";

    // Clinic
    if (textLower.includes("appointment") || textLower.includes("book")) category = "cat_appointment";
    if (textLower.includes("refill") || textLower.includes("prescription")) category = "cat_medical_records";

    return {
      category: category === "unknown" ? "default_category" : category,
      subcategory,
      priority,
      confidence_score: isComplaint || category === "unknown" ? 0.4 : 0.85,
      requires_human_review: isComplaint || isUrgent || category === "unknown",
      short_summary: "A user contacted us regarding " + (category !== "unknown" ? category.replace("cat_", "").replace("_", " ") : "a general inquiry") + ".",
    };
  }

  async extractActionsAndDraft(ticketShim: any, domainContextText: string): Promise<{ customer_required_actions: any[]; customer_reply_draft: string; }> {
    return {
      customer_required_actions: [
        { type: "upload", description: "Please upload your pending documents." }
      ],
      customer_reply_draft: `Hello ${ticketShim.requester_name || 'Customer'},\n\nWe have received your message regarding your recent inquiry. Our team is actively reviewing your request and will get back to you shortly.\n\nBest,\nSupport Team`
    };
  }

  async transcribeAudio(audioUrlOrBase64: string): Promise<{ text: string; language: string; }> {
    return {
      text: "This is a mock transcription of the user's voice message detailing their request.",
      language: "en"
    };
  }

  async summarizeDocument(documentUrlOrBase64: string, type: 'image' | 'pdf'): Promise<{ text: string; metadata: any[]; }> {
    return {
      text: "The document appears to be a formal form or invoice submitted by the user.",
      metadata: [
        { key: "document_type", value: "form" },
        { key: "extracted_entities", value: 3 }
      ]
    };
  }
}
