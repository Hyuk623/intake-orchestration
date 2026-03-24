export const dictionaries = {
  en: {
    sidebar: {
      appName: "Intake Orchestrator",
      activeDomain: "Active Domain",
      menus: {
        inbox: "Inbox",
        tickets: "Tickets",
        humanReview: "Human Review",
        domainEditor: "Domain Editor",
        settings: "Settings"
      },
      engineStatus: "MVP Core Engine active"
    },
    dashboard: {
      inboxProps: {
        title: "Inbox",
        desc: "Overview of recent incoming requests and orchestrated cases.",
        total: "Total Cases",
        urgent: "Urgent",
        human: "Needs Human",
        recentQueue: "Recent Cases Queue",
        dbStatus: "DB Persisted",
        noCases: "No cases found for this domain."
      },
      humanReview: {
        title: "Human Review Queue",
        desc: "Cases requiring manual triage due to low confidence, sensitive keywords, or exceptions.",
        pending: "Pending Review",
        itemsCount: "Items",
        noCases: "No cases waiting for human review.",
        reviewCase: "Review Case"
      },
      tickets: {
        back: "Back to Inbox",
        markResolved: "Mark Resolved",
        originalReq: "Original Request",
        orchestratedTasks: "Orchestrated Tasks",
        draftReply: "Draft Customer Reply",
        triageMeta: "Triage Meta",
        requester: "Requester",
        assignedQueue: "Assigned Queue",
        category: "Category",
        priority: "Priority",
        playbook: "Selected Playbook",
        confidence: "AI Confidence"
      },
      domainEditor: {
        title: "Domain Pack Editor",
        desc: "Configure rules, categories, and playbooks for domain:",
        addCategory: "Add Category",
        currentCategories: "Current Categories",
        playbooks: "Automation Playbooks",
        createPlaybook: "Create Playbook",
        rawConfig: "Advanced Raw Config",
        save: "Save to Memory"
      }
    },
    error: {
      dbError: "Database Connection Failed! Please start PostgreSQL via docker-compose up -d and verify."
    }
  },
  ko: {
    sidebar: {
      appName: "요청 통합 자동화 도구",
      activeDomain: "활성 도메인",
      menus: {
        inbox: "수신함",
        tickets: "케이스 상세",
        humanReview: "수동 검수 필요",
        domainEditor: "도메인 에디터",
        settings: "설정"
      },
      engineStatus: "MVP 코어 엔진 가동중"
    },
    dashboard: {
      inboxProps: {
        title: "수신함",
        desc: "최근 인입된 고객 요청과 워크플로우 처리 현황을 확인합니다.",
        total: "전체 케이스",
        urgent: "긴급 요청",
        human: "수동 검수",
        recentQueue: "실시간 접수 큐",
        dbStatus: "DB 저장됨",
        noCases: "이 도메인에 대한 접수 건이 없습니다."
      },
      humanReview: {
        title: "수동 검수 (Human Review)",
        desc: "AI 신뢰도 부족, 정책 위반 키워드, 혹은 알 수 없는 요청으로 인해 수동 분류가 필요합니다.",
        pending: "검수 대기중",
        itemsCount: "건",
        noCases: "수동 검수가 필요한 안건이 없습니다.",
        reviewCase: "사건 상세 보기"
      },
      tickets: {
        back: "수신함으로 돌아가기",
        markResolved: "처리 완료",
        originalReq: "원본 요청 (Raw Request)",
        orchestratedTasks: "자동화된 후속 작업",
        draftReply: "AI 초안 작성된 답변",
        triageMeta: "오케스트레이션 메타정보",
        requester: "요청자",
        assignedQueue: "배정된 큐",
        category: "카테고리",
        priority: "우선순위",
        playbook: "실행된 플레이북",
        confidence: "AI 신뢰도"
      },
      domainEditor: {
        title: "도메인 규칙 에디터",
        desc: "도메인별로 분류 규칙과 워크플로우를 수정합니다:",
        addCategory: "카테고리 추가",
        currentCategories: "현재 카테고리 설정",
        playbooks: "자동화 플레이북",
        createPlaybook: "플레이북 생성",
        rawConfig: "Raw 데이터 환경설정",
        save: "메모리에 저장"
      }
    },
    error: {
      dbError: "데이터베이스 연결에 실패했습니다! docker-compose up -d 를 실행하여 PostgreSQL을 구동해주세요."
    }
  }
};

export type LocaleType = 'en' | 'ko';
