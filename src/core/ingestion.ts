import { ChannelType, RequestDirection } from '../types';
import { ModelAdapter } from '../models';
import { prisma } from '../lib/db';
import { DomainPack } from '../types';

export interface IngestionInput {
  domainId: string;
  sourceChannel: ChannelType;
  rawInputType: 'text' | 'image' | 'audio' | 'pdf';
  rawPayload: string; // text body, or base64 / URL for media
  requesterName?: string;
  requesterContact?: string;
  organizationName?: string;
  subject?: string;
  direction?: RequestDirection;
}

export class IngestionService {
  constructor(private adapter: ModelAdapter) {}

  async processInput(input: IngestionInput, _domainContext: DomainPack) {
    let rawText = '';
    let attachmentSummary: string | null = null;
    let metadata: any = [];

    if (input.rawInputType === 'audio') {
      const result = await this.adapter.transcribeAudio(input.rawPayload);
      rawText = result.text;
    } else if (input.rawInputType === 'image' || input.rawInputType === 'pdf') {
       const result = await this.adapter.summarizeDocument(input.rawPayload, input.rawInputType);
       rawText = `[Document Text / Summary]\n${result.text}`;
       attachmentSummary = result.text;
       metadata = result.metadata;
    } else {
      rawText = input.rawPayload;
    }

    // Wrap everything in a transaction if possible, or just sequentially
    // Create new Thread
    const thread = await prisma.thread.create({
      data: {
        domainId: input.domainId,
        status: "active"
      }
    });

    // Create Request
    const request = await prisma.request.create({
      data: {
        threadId: thread.id,
        direction: input.direction || "external_inbound",
        sourceChannel: input.sourceChannel,
        rawInputType: input.rawInputType,
        requesterName: input.requesterName,
        requesterContact: input.requesterContact,
        organizationName: input.organizationName,
        subject: input.subject,
        rawText,
        normalizedText: rawText, // MVP
        attachmentMetadata: metadata ? JSON.stringify(metadata) : null,
        attachmentSummary: attachmentSummary
      }
    });

    return request;
  }
}
