import type { Article, ContentBlock, Topic } from "@/lib/types";

export const topics: Topic[] = [
  {
    id: "t-it",
    slug: "it",
    name: "IT",
    parentSlug: null,
    description: "소프트웨어, 하드웨어, AI를 포함한 기술 전반을 다룹니다.",
    status: "active",
  },
  {
    id: "t-ai",
    slug: "ai",
    name: "AI",
    parentSlug: "it",
    description: "인공지능 모델과 도구를 실제로 써보며 확인한 것들을 정리합니다.",
    status: "growing",
  },
  {
    id: "t-local-llm",
    slug: "local-llm",
    name: "로컬 LLM",
    parentSlug: "ai",
    description:
      "개인 PC에서 직접 돌리는 대형 언어모델 — 하드웨어 요구사항과 실사용 체감을 다룹니다.",
    status: "growing",
  },
  {
    id: "t-ai-harness",
    slug: "ai-harness",
    name: "AI 하네스",
    parentSlug: "ai",
    description: "에이전트를 실제 업무에 굴리기 위한 구조와 설계 방식을 다룹니다.",
    status: "growing",
  },
  {
    id: "t-dev",
    slug: "dev",
    name: "개발",
    parentSlug: null,
    description: "소프트웨어를 만드는 과정 전반을 다룹니다.",
    status: "active",
  },
  {
    id: "t-productivity",
    slug: "productivity",
    name: "생산성",
    parentSlug: "dev",
    description: "개발 작업의 속도와 품질을 높이는 도구와 방법을 다룹니다.",
    status: "active",
  },
  {
    id: "t-coding-agent",
    slug: "coding-agent",
    name: "코딩 에이전트",
    parentSlug: "productivity",
    description: "코드를 대신 작성하고 검증하는 AI 도구를 비교하고 정리합니다.",
    status: "active",
  },
  {
    id: "t-life",
    slug: "life",
    name: "생활",
    parentSlug: null,
    description: "일상에서 실제로 도움이 되는 정보를 다룹니다.",
    status: "active",
  },
  {
    id: "t-saving",
    slug: "saving",
    name: "절약",
    parentSlug: "life",
    description: "생활비를 아끼는 데 실질적으로 도움이 되는 정보를 다룹니다.",
    status: "active",
  },
  {
    id: "t-electricity-bill",
    slug: "electricity-bill",
    name: "전기요금",
    parentSlug: "saving",
    description: "전기요금 청구서를 이해하고 실제로 줄이는 방법을 다룹니다.",
    status: "active",
  },
  {
    id: "t-education",
    slug: "education",
    name: "교육",
    parentSlug: null,
    description: "배움의 방법 자체를 다룹니다.",
    status: "active",
  },
  {
    id: "t-study",
    slug: "study",
    name: "공부",
    parentSlug: "education",
    description: "효율적으로 배우는 방법을 다룹니다.",
    status: "active",
  },
  {
    id: "t-ai-study",
    slug: "ai-study",
    name: "AI 학습",
    parentSlug: "study",
    description: "AI 도구를 활용해 새로운 것을 배우는 방법을 다룹니다.",
    status: "active",
  },
];

const LOCAL_LLM_PATH = ["IT", "AI", "로컬 LLM"];
const AI_HARNESS_PATH = ["IT", "AI", "AI 하네스"];
const CODING_AGENT_PATH = ["개발", "생산성", "코딩 에이전트"];
const ELECTRICITY_PATH = ["생활", "절약", "전기요금"];

// ---------------------------------------------------------------------------
// RTX 4060 Ti 8GB — 10개 Block Type을 모두 포함하는 flagship 테스트 Article
// ---------------------------------------------------------------------------
const rtx4060Blocks: ContentBlock[] = [
  {
    type: "callout",
    variant: "summary",
    title: "핵심 요약",
    text: "RTX 4060 Ti 8GB는 vRAM이 넉넉하지 않지만, 양자화된 7B~14B급 모델은 실제로 꽤 쾌적하게 돌릴 수 있습니다. 다만 32B 이상으로 올라가면 vRAM보다 시스템 RAM과 오프로딩 전략이 성능을 좌우합니다.",
  },
  { type: "h2", text: "vRAM 8GB가 실제로 의미하는 것" },
  {
    type: "paragraph",
    text: "로컬 LLM을 돌릴 때 vRAM 용량은 모델을 통째로 GPU에 올릴 수 있는지 없는지를 가르는 가장 직접적인 기준입니다. 파라미터 수가 같아도 양자화(quantization) 방식에 따라 실제로 차지하는 용량이 두 배 가까이 달라지기 때문에, \"8GB니까 8B 모델까지\"라는 단순 계산은 자주 틀립니다. 예를 들어 Q4_K_M으로 양자화된 7B 모델은 대략 4~5GB, 같은 7B 모델을 Q8로 양자화하면 7~8GB 근처까지 올라갑니다. 여기에 컨텍스트 길이(대화 기록)를 늘릴수록 KV 캐시가 추가로 vRAM을 잡아먹기 때문에, 벤치마크 상 \"들어간다\"는 모델도 긴 대화에서는 금방 vRAM이 부족해질 수 있습니다.",
  },
  {
    type: "paragraph",
    text: "그래픽카드 스펙표의 \"8GB\"라는 숫자만 보고 모델 선택을 끝내면 실제 사용 단계에서 당황하기 쉽습니다.",
  },
  { type: "h3", text: "실제로 돌려본 모델 크기별 체감" },
  { type: "paragraph", text: "짧게 정리하면 이렇습니다." },
  {
    type: "ul",
    items: [
      "7B~8B급 (Q4 양자화): 매우 쾌적. 초당 30~50 토큰 근처.",
      "13B~14B급 (Q4 양자화): 대체로 쾌적. 초당 15~25 토큰.",
      "32B급: Q4로도 8GB에 온전히 들어가지 않는 경우가 많아 일부 레이어를 CPU로 오프로딩해야 함.",
      "70B급: GPU만으로는 사실상 불가능. 오프로딩 비중이 커지며 속도가 크게 느려짐.",
    ],
  },
  { type: "h3", text: "오프로딩이 시작되면 벌어지는 일" },
  {
    type: "paragraph",
    text: "vRAM이 부족해지면 Ollama나 llama.cpp 계열 런타임은 모델의 일부 레이어를 시스템 RAM(CPU)으로 자동으로 내려보냅니다. 이 과정 자체는 실행이 멈추지 않게 해주는 안전장치지만, GPU와 CPU 사이를 데이터가 오가는 비용이 붙기 때문에 체감 속도가 급격히 떨어집니다. 32B 모델을 4060 Ti 8GB에서 돌리면 온전히 vRAM에 들어가는 7B 모델보다 5~10배 느려지는 경우도 흔합니다.",
  },
  { type: "h2", text: "모델 크기별 실사용 가능성 비교" },
  {
    type: "table",
    caption: "모델 크기별 vRAM 적합도와 체감 속도",
    columns: ["모델 크기", "양자화", "vRAM 적합도", "체감 속도"],
    rows: [
      ["7B~8B", "Q4_K_M", "여유 있음", "빠름"],
      ["13B~14B", "Q4_K_M", "적합", "준수함"],
      ["32B", "Q4_K_M", "빠듯함 (오프로딩 필요)", "느림"],
      ["70B", "Q4_K_M", "부적합", "매우 느림"],
    ],
  },
  { type: "h2", text: "그래서 무엇을 선택해야 할까" },
  {
    type: "callout",
    variant: "warning",
    title: "주의",
    text: "\"돌아간다\"와 \"쓸만하다\"는 다른 이야기입니다. 벤치마크 상 실행 가능하다고 나와도 초당 토큰 수가 낮으면 실사용에는 부적합할 수 있습니다.",
  },
  { type: "paragraph", text: "목적에 따라 추천이 갈립니다." },
  {
    type: "ol",
    items: [
      "일반적인 질의응답, 코드 설명: 7B~14B급 Q4 양자화 모델로 충분합니다.",
      "복잡한 추론이나 긴 문서 요약: 가능하면 13B~14B급을 우선 고려하고, 응답 속도보다 품질이 중요하다면 32B를 오프로딩 감수하고 시도해볼 수 있습니다.",
      "실시간 응답이 중요한 용도(코딩 에이전트 등): vRAM에 완전히 들어가는 크기를 벗어나지 않는 것이 안전합니다.",
    ],
  },
  { type: "h3", text: "Ollama로 빠르게 확인하는 방법" },
  { type: "paragraph", text: "모델을 내려받고 실행하는 명령은 다음과 같습니다." },
  { type: "code", language: "bash", code: "ollama pull qwen2.5:14b\nollama run qwen2.5:14b" },
  { type: "paragraph", text: "실행 중 vRAM 사용량은 별도 터미널에서 다음 명령으로 확인할 수 있습니다." },
  {
    type: "code",
    language: "bash",
    code: "nvidia-smi --query-gpu=memory.used,memory.total --format=csv -l 1",
  },
  {
    type: "quote",
    text: "양자화 비트를 낮출수록 속도는 빨라지지만, 특정 임계치 아래로 내려가면 응답 품질이 눈에 띄게 나빠진다는 의견이 반복적으로 나옵니다.",
    source: "로컬 LLM 커뮤니티 벤치마크 스레드",
  },
  { type: "divider" },
  { type: "h2", text: "결론" },
  {
    type: "paragraph",
    text: "RTX 4060 Ti 8GB는 \"가성비 좋은 로컬 LLM 입문 카드\"로는 충분히 합리적인 선택입니다. 다만 vRAM 용량 자체보다 양자화 방식과 컨텍스트 길이가 실사용 체감을 좌우한다는 점을 기억해야 합니다.",
  },
];

const aiHarnessBlocks: ContentBlock[] = [
  {
    type: "callout",
    variant: "summary",
    title: "핵심 요약",
    text: "AI 하네스는 하나의 거대한 프롬프트가 아니라, 여러 개의 특화된 에이전트와 도구, 그리고 그 사이를 조율하는 오케스트레이션 구조를 뜻합니다. \"에이전트를 잘 굴린다\"는 것은 결국 하네스를 잘 설계한다는 것과 같습니다.",
  },
  { type: "h2", text: "하네스라는 이름이 붙은 이유" },
  {
    type: "paragraph",
    text: "에이전트라는 말과 비교해보면 하네스의 역할이 더 분명해집니다. 에이전트가 한 번에 한 가지 역할을 수행하는 실행 단위라면, 하네스는 그 실행 단위들을 엮어 하나의 일관된 작업 흐름으로 만드는 틀입니다. 마차를 끄는 말에 채우는 마구(harness)가 여러 마리의 말을 한 방향으로 이끌듯, AI 하네스도 여러 에이전트와 도구 호출을 하나의 목표를 향해 정렬시키는 역할을 합니다.",
  },
  {
    type: "paragraph",
    text: "실제로 복잡한 작업을 시켜보면 단일 프롬프트만으로는 금방 한계에 부딪힙니다. 코드베이스를 탐색하고, 파일을 수정하고, 테스트를 돌리고, 결과를 검증하는 과정을 하나의 긴 프롬프트로 몰아넣으면 컨텍스트가 뒤섞이고 에이전트가 자기가 무엇을 하고 있었는지 잊어버리기 쉽습니다. 하네스는 이 과정을 역할별로 쪼개고, 각 역할이 필요한 정보만 받도록 설계해 이 문제를 완화합니다.",
  },
  { type: "h3", text: "하네스를 구성하는 세 가지 요소" },
  {
    type: "ul",
    items: [
      "에이전트(Agent): 특정 역할(탐색, 구현, 검증 등)에 집중하는 실행 단위",
      "스킬(Skill): 에이전트가 특정 작업을 수행하는 절차적 지식과 도구 모음",
      "오케스트레이터(Orchestrator): 에이전트와 스킬을 조합해 하나의 워크플로우로 엮는 상위 로직",
    ],
  },
  { type: "h2", text: "왜 지금 이 구조가 주목받는가" },
  {
    type: "paragraph",
    text: "에이전트형 코딩 도구가 널리 쓰이기 시작하면서, 얼마나 똑똑한 모델을 쓰는가보다 그 모델을 어떤 구조 안에서 굴리는가가 결과물의 품질을 더 크게 좌우한다는 사실이 분명해졌습니다. 같은 모델이라도 하네스 설계에 따라 결과 품질이 크게 달라집니다.",
  },
  { type: "h3", text: "자주 쓰이는 하네스 패턴" },
  {
    type: "ol",
    items: [
      "파이프라인: 분석 → 설계 → 구현 → 검증 순서로 이전 단계의 결과물이 다음 단계의 입력이 되는 구조",
      "팬아웃/팬인: 여러 전문 에이전트가 같은 입력을 병렬로 조사한 뒤 결과를 하나로 통합하는 구조",
      "생성-검증: 생성 에이전트와 검증 에이전트가 쌍으로 동작하며 품질을 담보하는 구조",
    ],
  },
  { type: "h2", text: "실제 하네스 구조 비교" },
  {
    type: "table",
    caption: "하네스 패턴별 장단점",
    columns: ["패턴", "적합한 작업", "장점", "주의점"],
    rows: [
      ["파이프라인", "순차 의존이 강한 작업", "흐름이 명확함", "병목 구간이 전체를 지연시킴"],
      ["팬아웃/팬인", "다각도 조사가 필요한 작업", "병렬로 빠름", "통합 단계 품질이 핵심"],
      ["생성-검증", "품질 보증이 중요한 작업", "재작업이 줄어듦", "무한 재시도 방지 장치 필요"],
    ],
  },
  {
    type: "callout",
    variant: "warning",
    title: "주의",
    text: "하네스가 복잡해질수록 조율 비용(토큰, 시간)도 함께 늘어납니다. 작업 규모에 맞지 않는 과도한 하네스는 오히려 속도를 떨어뜨립니다.",
  },
  { type: "h2", text: "최소 구성으로 시작하는 법" },
  {
    type: "paragraph",
    text: "거창한 다중 에이전트 시스템부터 만들 필요는 없습니다. 다음 순서로 시작하는 것이 현실적입니다.",
  },
  {
    type: "code",
    language: "text",
    code: "1. 반복되는 작업 하나를 정한다\n2. 그 작업에 필요한 절차를 스킬 문서로 정리한다\n3. 결과물을 검증하는 별도 단계를 추가한다\n4. 실제로 반복 실행하며 스킬을 다듬는다",
  },
  { type: "h2", text: "결론" },
  {
    type: "paragraph",
    text: "AI 하네스는 특정 제품이나 라이브러리의 이름이 아니라, 에이전트를 신뢰할 수 있게 운용하기 위한 설계 방식입니다. 모델 자체보다 이 구조를 얼마나 잘 짜느냐가 실제 결과물의 품질을 가릅니다.",
  },
];

const ollamaBlocks: ContentBlock[] = [
  {
    type: "paragraph",
    text: "Ollama는 로컬 환경에서 대형 언어모델을 내려받고 실행할 수 있게 해주는 오픈소스 런타임입니다. 모델 파일을 직접 관리하고, 양자화 방식을 고르고, 실행 파라미터를 설정하는 번거로운 과정을 하나의 명령줄 도구로 압축해 제공합니다.",
  },
  { type: "h2", text: "왜 입문용으로 많이 추천되는가" },
  {
    type: "paragraph",
    text: "로컬 LLM을 처음 시도할 때 가장 큰 진입장벽은 모델 파일 형식, 양자화 종류, 실행 엔진 설정을 스스로 이해해야 한다는 점입니다. Ollama는 이 과정을 다음처럼 단순화합니다.",
  },
  {
    type: "ul",
    items: [
      "모델 이름 하나만 알면 다운로드부터 실행까지 한 번에 처리",
      "자주 쓰는 오픈소스 모델(Llama, Qwen, Mistral 계열 등)을 표준화된 방식으로 제공",
      "로컬에서 API 서버처럼 동작해 다른 프로그램에서 쉽게 호출 가능",
    ],
  },
  {
    type: "paragraph",
    text: "명령 하나로 원하는 모델을 실행할 수 있다는 점이 진입장벽을 크게 낮춥니다.",
  },
  { type: "code", language: "bash", code: "ollama run llama3.1:8b" },
  {
    type: "paragraph",
    text: "이 한 줄이면 모델 다운로드부터 대화형 실행까지 끝나기 때문에, 로컬 AI를 처음 접하는 사람도 복잡한 설정 없이 바로 결과를 볼 수 있습니다.",
  },
  {
    type: "callout",
    variant: "note",
    title: "참고",
    text: "Ollama는 Windows, macOS, Linux를 모두 지원하며, 설치 방식은 공식 사이트에서 운영체제별로 안내합니다.",
  },
];

const claudeCodeVsLocalBlocks: ContentBlock[] = [
  {
    type: "paragraph",
    text: "Claude Code와 로컬 코딩 에이전트는 \"코드를 대신 작성해준다\"는 큰 방향은 같지만, 실제로 작업을 맡길 때 체감되는 차이는 꽤 큽니다.",
  },
  { type: "h2", text: "핵심 차이 비교" },
  {
    type: "table",
    caption: "Claude Code와 로컬 코딩 에이전트 비교",
    columns: ["항목", "Claude Code", "로컬 코딩 에이전트"],
    rows: [
      ["모델 성능", "대형 클라우드 모델", "하드웨어 제약 내 모델"],
      ["비용 구조", "사용량 기반 과금", "전기요금 외 추가 비용 없음"],
      ["오프라인 사용", "불가능", "가능"],
      ["복잡한 리팩터링", "안정적으로 수행", "모델 크기에 따라 편차 큼"],
      ["민감한 코드 처리", "외부 전송 발생", "로컬에서 완결"],
    ],
  },
  { type: "h2", text: "언제 무엇을 고를까" },
  {
    type: "paragraph",
    text: "민감한 코드를 다루거나 인터넷 연결이 제한적인 환경이라면 로컬 코딩 에이전트가 유리합니다. 반대로 복잡한 아키텍처 판단이나 대규모 코드베이스 탐색이 필요한 작업에는 아직 클라우드 기반 도구의 안정성이 앞섭니다.",
  },
];

const electricityBillBlocks: ContentBlock[] = [
  {
    type: "callout",
    variant: "summary",
    title: "핵심 요약",
    text: "전기요금 인상 뉴스가 나올 때 체감 인상폭은 각 가정의 사용 패턴에 따라 다릅니다. 실제 청구서를 확인하기 전에는 뉴스 속 평균 인상률만으로 내 요금을 예측할 수 없습니다.",
  },
  { type: "h2", text: "청구서에서 먼저 확인할 것" },
  {
    type: "ol",
    items: [
      "사용량 구간 — 현재 몇 단계 누진 구간에 속해 있는지 확인합니다.",
      "기본요금과 사용량요금의 비중 — 인상은 보통 둘 중 하나에만 적용되기도 합니다.",
      "전년 동월 대비 사용량 — 요금이 올랐다고 느껴도 실제로는 사용량 자체가 늘었을 수 있습니다.",
    ],
  },
  { type: "h2", text: "실제로 줄일 수 있는 부분" },
  {
    type: "ul",
    items: [
      "대기전력이 큰 가전(에어컨 실외기, 셋톱박스 등) 점검",
      "누진 구간 경계를 넘기지 않도록 월 사용량 분산",
      "계약 종별(주택용/일반용 등)이 실제 사용 형태와 맞는지 확인",
    ],
  },
  {
    type: "paragraph",
    text: "뉴스의 인상률보다 내 청구서의 실제 사용 패턴을 먼저 확인하는 것이 체감 요금을 이해하는 가장 정확한 방법입니다.",
  },
];

function tocFromBlocks(blocks: ContentBlock[]): string[] {
  return blocks.filter((b) => b.type === "h2").map((b) => b.text);
}

export const articles: Article[] = [
  {
    title: "RTX 4060 Ti 8GB로 로컬 LLM을 어디까지 돌릴 수 있을까?",
    slug: "rtx-4060-ti-8gb-local-llm",
    summary:
      "vRAM 8GB로 실제로 돌려본 7B부터 70B급까지의 체감 속도와 오프로딩 이슈를 정리했습니다.",
    core_question: "RTX 4060 Ti 8GB로 어떤 모델까지 돌릴 수 있을까?",
    seo_title: "RTX 4060 Ti 8GB 로컬 LLM 실사용 체감 — 어디까지 돌아갈까",
    seo_description:
      "RTX 4060 Ti 8GB 환경에서 7B~70B급 로컬 LLM을 직접 돌려본 vRAM 적합도와 체감 속도 비교.",
    keywords: ["RTX 4060 Ti", "로컬 LLM", "vRAM", "양자화", "Ollama"],
    topic_path: LOCAL_LLM_PATH,
    published_at: "2026-06-20T09:00:00.000Z",
    updated_at: "2026-06-25T10:30:00.000Z",
    toc: tocFromBlocks(rtx4060Blocks),
    content_blocks: rtx4060Blocks,
    sources: [
      {
        title: "Ollama 공식 사이트",
        url: "https://ollama.com",
        publisher: "Ollama",
        accessed_at: "2026-06-18",
      },
      {
        title: "llama.cpp GitHub 저장소",
        url: "https://github.com/ggml-org/llama.cpp",
        publisher: "llama.cpp",
        accessed_at: "2026-06-18",
      },
      {
        title: "NVIDIA GeForce RTX 40 시리즈 사양",
        url: "https://www.nvidia.com/ko-kr/geforce/graphics-cards/40-series/",
        publisher: "NVIDIA",
        accessed_at: "2026-06-19",
      },
    ],
    related_articles: [
      {
        title: "Ollama는 무엇이고 왜 로컬 AI 입문에 많이 쓰일까?",
        slug: "what-is-ollama",
        summary: "로컬 LLM 실행 도구 Ollama가 입문자에게 널리 추천되는 이유를 짧게 정리했습니다.",
        topic_path: LOCAL_LLM_PATH,
      },
      {
        title: "AI 하네스란 무엇인가: 에이전트를 실제로 굴리는 구조",
        slug: "what-is-ai-harness",
        summary:
          "에이전트, 스킬, 오케스트레이터로 구성되는 AI 하네스의 개념과 대표 패턴을 정리했습니다.",
        topic_path: AI_HARNESS_PATH,
      },
    ],
    status: "approved",
  },
  {
    title: "Ollama는 무엇이고 왜 로컬 AI 입문에 많이 쓰일까?",
    slug: "what-is-ollama",
    summary: "로컬 LLM 실행 도구 Ollama가 입문자에게 널리 추천되는 이유를 짧게 정리했습니다.",
    core_question: "Ollama는 무엇이고 왜 로컬 AI 입문에 많이 쓰일까?",
    seo_title: "Ollama란 무엇인가 — 로컬 AI 입문 도구 소개",
    seo_description: "로컬 LLM 실행 도구 Ollama의 개념과 입문자에게 추천되는 이유.",
    keywords: ["Ollama", "로컬 LLM", "오픈소스"],
    topic_path: LOCAL_LLM_PATH,
    published_at: "2026-04-02T09:00:00.000Z",
    updated_at: null,
    toc: tocFromBlocks(ollamaBlocks),
    content_blocks: ollamaBlocks,
    sources: [
      {
        title: "Ollama 공식 사이트",
        url: "https://ollama.com",
        publisher: "Ollama",
        accessed_at: "2026-04-01",
      },
    ],
    related_articles: [
      {
        title: "RTX 4060 Ti 8GB로 로컬 LLM을 어디까지 돌릴 수 있을까?",
        slug: "rtx-4060-ti-8gb-local-llm",
        summary:
          "vRAM 8GB로 실제로 돌려본 7B부터 70B급까지의 체감 속도와 오프로딩 이슈를 정리했습니다.",
        topic_path: LOCAL_LLM_PATH,
      },
    ],
    status: "approved",
  },
  {
    title: "AI 하네스란 무엇인가: 에이전트를 실제로 굴리는 구조",
    slug: "what-is-ai-harness",
    summary: "에이전트, 스킬, 오케스트레이터로 구성되는 AI 하네스의 개념과 대표 패턴을 정리했습니다.",
    core_question: "AI 하네스란 무엇이고 왜 필요한가?",
    seo_title: "AI 하네스란 무엇인가 — 에이전트 오케스트레이션 구조 정리",
    seo_description: "에이전트, 스킬, 오케스트레이터로 구성되는 AI 하네스의 개념과 대표 패턴.",
    keywords: ["AI 하네스", "에이전트", "오케스트레이션", "Claude Code"],
    topic_path: AI_HARNESS_PATH,
    published_at: "2026-05-10T09:00:00.000Z",
    updated_at: "2026-05-12T09:00:00.000Z",
    toc: tocFromBlocks(aiHarnessBlocks),
    content_blocks: aiHarnessBlocks,
    sources: [
      {
        title: "Anthropic — Building Effective Agents",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
        publisher: "Anthropic",
        accessed_at: "2026-05-08",
      },
      {
        title: "Claude Code 공식 문서",
        url: "https://docs.claude.com/en/docs/claude-code",
        publisher: "Anthropic",
        accessed_at: "2026-05-08",
      },
    ],
    related_articles: [
      {
        title: "Claude Code와 로컬 코딩 에이전트는 무엇이 다를까?",
        slug: "claude-code-vs-local-coding-agent",
        summary: "클라우드 기반 코딩 에이전트와 로컬 코딩 에이전트의 실질적인 차이를 비교했습니다.",
        topic_path: CODING_AGENT_PATH,
      },
    ],
    status: "approved",
  },
  {
    title: "Claude Code와 로컬 코딩 에이전트는 무엇이 다를까?",
    slug: "claude-code-vs-local-coding-agent",
    summary: "클라우드 기반 코딩 에이전트와 로컬 코딩 에이전트의 실질적인 차이를 비교했습니다.",
    core_question: "Claude Code와 로컬 코딩 에이전트는 무엇이 다를까?",
    seo_title: "Claude Code vs 로컬 코딩 에이전트 비교",
    seo_description: "클라우드 기반과 로컬 기반 코딩 에이전트의 성능, 비용, 오프라인 사용 비교.",
    keywords: ["Claude Code", "코딩 에이전트", "로컬 LLM"],
    topic_path: CODING_AGENT_PATH,
    published_at: "2026-03-15T09:00:00.000Z",
    updated_at: null,
    toc: tocFromBlocks(claudeCodeVsLocalBlocks),
    content_blocks: claudeCodeVsLocalBlocks,
    sources: [],
    related_articles: [
      {
        title: "AI 하네스란 무엇인가: 에이전트를 실제로 굴리는 구조",
        slug: "what-is-ai-harness",
        summary:
          "에이전트, 스킬, 오케스트레이터로 구성되는 AI 하네스의 개념과 대표 패턴을 정리했습니다.",
        topic_path: AI_HARNESS_PATH,
      },
    ],
    status: "approved",
  },
  {
    title: "전기요금이 오른다는 말이 나올 때 실제로 확인해야 할 것들",
    slug: "electricity-bill-check",
    summary: "전기요금 인상 뉴스가 나올 때 내 청구서에서 실제로 확인해야 할 항목을 정리했습니다.",
    core_question: "전기요금이 오른다는 뉴스가 나오면 무엇부터 확인해야 할까?",
    seo_title: "전기요금 인상 뉴스, 내 청구서에서 확인할 것들",
    seo_description: "전기요금 인상 시 누진 구간, 기본요금, 사용량 변화를 확인하는 방법.",
    keywords: ["전기요금", "누진세", "절약"],
    topic_path: ELECTRICITY_PATH,
    published_at: "2026-02-01T09:00:00.000Z",
    updated_at: null,
    toc: tocFromBlocks(electricityBillBlocks),
    content_blocks: electricityBillBlocks,
    sources: [],
    related_articles: [],
    status: "approved",
  },
  {
    // 상태 필터링(승인된 Article만 공개)을 검증하기 위한 mock. 공개 화면에는 노출되지 않아야 한다.
    title: "테스트용 미승인 초안",
    slug: "draft-test-article",
    summary: "아직 검수가 끝나지 않은 초안입니다.",
    core_question: "이 글은 아직 공개되면 안 된다.",
    seo_title: "",
    seo_description: "",
    keywords: [],
    topic_path: LOCAL_LLM_PATH,
    published_at: "2026-07-01T00:00:00.000Z",
    updated_at: null,
    toc: [],
    content_blocks: [{ type: "paragraph", text: "이 글은 아직 검수 중입니다." }],
    sources: [],
    related_articles: [],
    status: "draft",
  },
];
