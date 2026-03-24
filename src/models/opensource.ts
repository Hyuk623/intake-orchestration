import { ModelAdapter, TriageResult } from "./index";
import OpenAI from "openai";

export class OpenSourceAdapter implements ModelAdapter {
  provider_id = "opensource_openai_compatible";
  private client: OpenAI;
  private modelName: string;

  constructor(apiKey: string = "dummy", baseURL: string = "http://localhost:11434/v1", modelName: string = "qwen2.5") {
    // You can point this to Local Ollama, LM Studio, Groq, or Together AI.
    this.client = new OpenAI({
      apiKey: apiKey || "dummy-key",
      baseURL, // e.g. Ollama's local endpoint
    });
    this.modelName = modelName;
  }

  async triageText(rawText: string, domainContextText: string): Promise<TriageResult> {
    const prompt = `
You are an expert Triage AI for a case management system.
Given the customer's raw request text and the domain configuration below, classify the ticket.

[Domain Configuration]
${domainContextText}

[Customer Request]
${rawText}

Respond ONLY in raw, valid JSON with the following exact keys:
{
  "category": "matching category id from domain config (string)",
  "subcategory": "matching subcategory id from domain config (string)",
  "priority": "low" | "medium" | "high" | "urgent",
  "confidence_score": numeric value between 0.0 and 1.0,
  "requires_human_review": boolean (set true if ambiguous, hostile, or missing info),
  "short_summary": "1 sentence string summary of what the customer wants"
}
`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.modelName,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
      });

      let jsonStr = response.choices[0].message.content || "{}";
      jsonStr = jsonStr.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(jsonStr) as TriageResult;
    } catch (error) {
      console.error("LLM Triage failed (Is Ollama running?):", error);
      return {
        category: "unknown",
        subcategory: "general",
        priority: "high",
        confidence_score: 0.1,
        requires_human_review: true,
        short_summary: "AI failed to classify this ticket. Please verify LLM connection."
      };
    }
  }

  async extractActionsAndDraft(ticketShim: any, domainContextText: string): Promise<{ customer_required_actions: any[]; customer_reply_draft: string; }> {
    const prompt = `
You are an expert Customer Support Agent AI.
Based on the ticket's triaged category and context, decide if we need customer documentation and draft a polite email reply.

[Context]
${domainContextText}
Ticket Category assigned: ${ticketShim.category}
Customer Name: ${ticketShim.requester_name || 'Customer'}

Respond ONLY in raw, valid JSON with the following exact keys:
{
  "customer_required_actions": [ array of objects e.g. { "type": "upload_document", "description": "Need w2 form" } ],
  "customer_reply_draft": "Professional string response addressing the customer's request."
}
`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.modelName,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3, 
      });

      let jsonStr = response.choices[0].message.content || "{}";
      jsonStr = jsonStr.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(jsonStr);
    } catch (error) {
       console.error("LLM Extraction failed (Is Ollama running?):", error);
       return {
         customer_required_actions: [],
         customer_reply_draft: "We received your inquiry. Unfortunately, our AI is currently offline or disconnected. A human operator will assist you shortly."
       };
    }
  }

  async transcribeAudio(audioUrlOrBase64: string): Promise<{ text: string; language: string; }> {
    return { text: "Mock audio transcription (Not implemented in LLM adapter)", language: "en" };
  }

  async summarizeDocument(documentUrlOrBase64: string, type: 'image' | 'pdf'): Promise<{ text: string; metadata: any[]; }> {
    return { text: "Mock doc summary (Vision adapter not yet implemented)", metadata: [] };
  }
}
