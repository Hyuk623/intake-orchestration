import { DomainPack } from '../types';
import { ModelAdapter } from '../models';
import { prisma } from '../lib/db';
import { Case, Request } from '@prisma/client';

export class OrchestrationEngine {
  constructor(private adapter: ModelAdapter) {}

  async processPlaybookExecution(caseObj: Case, request: Request, domainContext: DomainPack) {
    
    // Find applicable playbooks
    const matchingPlaybooks = domainContext.playbooks.filter(pb => {
      if (pb.trigger_conditions.category === caseObj.category) {
        if (!pb.trigger_conditions.subcategory || pb.trigger_conditions.subcategory === caseObj.subcategory) {
          return true;
        }
      }
      return false;
    });

    let status = caseObj.status;
    let selectedPlaybook = null;

    if (matchingPlaybooks.length > 0) {
      const playbook = matchingPlaybooks[0];
      selectedPlaybook = playbook.id;
      status = 'in_progress';

      for (const action of playbook.actions) {
        if (action.type === 'create_task') {
          await prisma.task.create({
            data: {
              caseId: caseObj.id,
              type: "internal_action",
              title: action.title || 'Auto-generated Task',
              description: action.description || '',
              status: 'pending',
            }
          });
        }
      }

      // Convert DB object to legacy interface expected by adapter (for MVP)
      const shimTicket = {
        requester_name: request.requesterName,
        category: caseObj.category,
      } as any;

      // Extract actions & reply
      const aiResult = await this.adapter.extractActionsAndDraft(shimTicket, JSON.stringify(domainContext, null, 2));
      
      const requiresAction = playbook.actions.some(a => a.type === 'request_customer_action');
      if (requiresAction) {
        status = 'waiting_customer';
      }

      if (aiResult.customer_reply_draft) {
         // Create a draft Reply in DB
         await prisma.reply.create({
            data: {
               threadId: caseObj.threadId,
               replyChannel: "email", // default fallback
               replyTarget: request.requesterContact || "unknown",
               status: "draft",
               content: aiResult.customer_reply_draft
            }
         });
      }

    } else {
      status = 'in_progress'; // No playbook found
    }

    const updatedCase = await prisma.case.update({
      where: { id: caseObj.id },
      data: {
        status,
        selectedPlaybook
      }
    });

    return updatedCase;
  }
}
