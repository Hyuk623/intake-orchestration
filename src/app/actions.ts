"use server";

import { AgentWorkframe } from '@/core';
import { MockAdapter } from '@/models/mock';
import { OpenSourceAdapter } from '@/models/opensource';
import { domainPacks } from '@/domain-packs';
import { IngestionInput } from '@/core/ingestion';
import { prisma } from '@/lib/db';
import { Request, Case, Task, Reply, Thread } from '@prisma/client';

// 기본 렌더링/UI 작동 확인을 위해 MockAdapter를 사용합니다.
// const engine = new AgentWorkframe(new MockAdapter());

// 실제 로컬 오픈소스 AI (Ollama 등)나 API (OpenAI 호환)를 붙일 때는 아래의 주석을 해제하여 교체하세요. 
// 💡 만약 터미널에서 `ollama run llama3` 또는 `llama3.2` 등을 치셨다면, 아래 `"llama3"` 부분을 똑같이 수정해주시면 됩니다.
const engine = new AgentWorkframe(new OpenSourceAdapter("dummy-key", "http://localhost:11434/v1", "llama3"));

export async function seedMockData() {
  const domain = domainPacks.tax_office;

  // Clear existing for fresh MVP state
  await prisma.reply.deleteMany();
  await prisma.task.deleteMany();
  await prisma.case.deleteMany();
  await prisma.request.deleteMany();
  await prisma.thread.deleteMany();
  
  const inputs: IngestionInput[] = [
    {
      domainId: 'tax_office',
      sourceChannel: 'email',
      rawInputType: 'text',
      rawPayload: 'Hi, I got a notice from the IRS about a missed deadline. It says final notice!',
      requesterName: 'Alice Johnson',
      subject: 'IRS Notice Help',
      direction: 'external_inbound'
    },
    {
      domainId: 'tax_office',
      sourceChannel: 'web_form',
      rawInputType: 'text',
      rawPayload: 'I would like to consult whether I should form an LLC for my small business.',
      requesterName: 'Bob Smith',
      subject: 'Consultation request',
      direction: 'external_inbound'
    },
    {
      domainId: 'tax_office',
      sourceChannel: 'email',
      rawInputType: 'text',
      rawPayload: 'Attached my W2. Can you return my status soon?',
      requesterName: 'Charlie',
      subject: 'Tax Filing W2',
      direction: 'external_inbound'
    },
    {
       domainId: 'tax_office',
       sourceChannel: 'email',
       rawInputType: 'text',
       rawPayload: 'I demand a refund right now. You messed up my return last year!',
       requesterName: 'Angry Customer',
       subject: 'Refund immediately',
       direction: 'external_inbound'
    }
  ];

  for (const input of inputs) {
    await engine.processIncomingTicket(input, domain);
  }

  return fetchDashData('tax_office');
}

export type DashData = {
  cases: (Case & { request: Request, tasks: Task[], thread: { replies: Reply[] } })[];
  requests: Request[];
};

export async function fetchDashData(domainId: string): Promise<DashData> {
  const activeCases = await prisma.case.findMany({
    where: {
      thread: {
        domainId: domainId
      }
    },
    include: {
      request: true,
      tasks: true,
      thread: {
        include: { replies: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const rawRequests = await prisma.request.findMany({
    where: {
      thread: { domainId: domainId }
    },
    orderBy: { createdAt: 'desc' }
  });

  return {
    cases: activeCases,
    requests: rawRequests
  };
}

export async function updateCaseStatusAction(caseId: string, status: string) {
  await prisma.case.update({
    where: { id: caseId },
    data: { status }
  });
  return true;
}
