import { DomainPack } from '../types';
import { ModelAdapter } from '../models';
import { prisma } from '../lib/db';
import { Request } from '@prisma/client';

export class TriageEngine {
  constructor(private adapter: ModelAdapter) {}

  async processRequest(request: Request, domainContext: DomainPack) {
    const domainText = JSON.stringify(domainContext, null, 2);
    
    // Call the model/adapter
    const triageRes = await this.adapter.triageText(request.normalizedText || request.rawText || "", domainText);
    
    let assignedQueue = domainContext.queue_map['default'] || 'Unassigned Queue';
    if (triageRes.category && domainContext.queue_map[triageRes.category]) {
      assignedQueue = domainContext.queue_map[triageRes.category];
    }

    let status = 'new';
    let requiresHumanReview = triageRes.requires_human_review;

    // Example condition check strictly relying on confidence and requires_human_review
    if (requiresHumanReview || (triageRes.confidence_score && triageRes.confidence_score < 0.7)) {
       assignedQueue = "Human Review Queue";
       status = "human_review";
       requiresHumanReview = true;
    } else {
      status = "triaged";
    }

    // Determine SLA
    let slaDueAt: Date | undefined;
    if (triageRes.priority && domainContext.sla_policies && domainContext.sla_policies[triageRes.priority]) {
       const hours = domainContext.sla_policies[triageRes.priority];
       const slaDate = new Date();
       slaDate.setHours(slaDate.getHours() + hours);
       slaDueAt = slaDate;
    }

    const newCase = await prisma.case.create({
      data: {
        threadId: request.threadId,
        requestId: request.id,
        status,
        
        category: triageRes.category,
        subcategory: triageRes.subcategory,
        priority: triageRes.priority,
        confidenceScore: triageRes.confidence_score,
        requiresHumanReview,
        assignedQueue,
        slaDueAt
      }
    });

    return newCase;
  }
}
