import { IngestionService, IngestionInput } from './ingestion';
import { TriageEngine } from './triage';
import { OrchestrationEngine } from './orchestration';
import { ModelAdapter } from '../models';
import { DomainPack } from '../types';

export class AgentWorkframe {
  private ingestion: IngestionService;
  private triage: TriageEngine;
  private orchestration: OrchestrationEngine;

  constructor(public modelAdapter: ModelAdapter) {
    this.ingestion = new IngestionService(this.modelAdapter);
    this.triage = new TriageEngine(this.modelAdapter);
    this.orchestration = new OrchestrationEngine(this.modelAdapter);
  }

  /**
   * Complete Flow: Ingest -> Triage -> Orchestrate
   */
  async processIncomingTicket(input: IngestionInput, domainContext: DomainPack) {
    
    // 1. Ingestion / Normalization (Creates Thread + Request)
    const request = await this.ingestion.processInput(input, domainContext);

    // 2. Triage Engine (Creates Case)
    let caseObj = await this.triage.processRequest(request, domainContext);

    // 3. Ensure human review queue bypass playbook execution if required
    if (caseObj.status === 'human_review') {
      return { request, caseObj };
    }

    // 4. Orchestrator executes playbook (Updates Case, Creates Tasks, Reply Draft)
    caseObj = await this.orchestration.processPlaybookExecution(caseObj, request, domainContext);

    return { request, caseObj };
  }
}
