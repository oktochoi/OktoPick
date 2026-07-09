---
name: award-site-builder
description: "award-winning 인터랙티브 웹사이트/포트폴리오 구축 오케스트레이터. '어워드급 웹사이트 만들어줘', '인터랙티브 포트폴리오', '10K 사이트', '프리미엄 웹사이트', '커서 이펙트/메뉴 애니메이션/무한 캐러셀/스크롤 스토리텔링/3D 씬/이미지 시퀀스/프리로더 추가해줘' 등 이 프로젝트(oktopick)의 프론트엔드 인터랙션·모션·3D 작업 요청 시 사용. 후속 작업(결과 수정, 특정 섹션만 다시, 체크리스트 재점검, 감사/QA, 업데이트, 보완)에도 반드시 이 스킬을 사용."
---

# Award Site Builder Orchestrator

`interaction-craft`, `scroll-cinematics`, `launch-qa` 세 전문 에이전트를 조율해 award-winning 수준의 인터랙티브 웹사이트를 만든다. 단일 기능 요청은 가볍게, 전체 빌드는 팀으로 처리한다.

## 실행 모드: 하이브리드 (요청 규모에 따라 분기)

| 요청 유형 | 모드 | 이유 |
|-----------|------|------|
| 단일 기능 (예: "커서 효과만 추가해줘") | 서브 에이전트 | 팀 통신 오버헤드 불필요, 해당 전문 에이전트 1개면 충분 |
| 전체 빌드 (예: "어워드급 포트폴리오 사이트 만들어줘") | 에이전트 팀 | 3개 영역이 공유 토큰(accent/easing)과 타이밍으로 상호 의존 — 실시간 조율 필요 |
| 런칭 전 감사만 | 서브 에이전트 (`launch-qa` 1개) | 검증만 필요, 생성 불필요 |

## 에이전트 구성

| 에이전트 | 타입 | 역할 | 스킬 | 출력 |
|----------|------|------|------|------|
| interaction-craft | 커스텀 | 커서/메뉴/캐러셀/마이크로인터랙션/타이포 | `polish-interactions`, `motion-design-system` | `app/`, `components/` 내 UI 컴포넌트 |
| scroll-cinematics | 커스텀 | 스크롤 스토리텔링, 3D, 이미지 시퀀스, 로더, 성능 | `scroll-cinematics-stack`, `motion-design-system` | `app/`, `components/` 내 모션/3D 컴포넌트, `public/{sequence}/` |
| launch-qa | 커스텀 (general-purpose 기반) | 10K 체크리스트 + 경계면 감사 | `launch-audit` | 감사 리포트 |

## 워크플로우

### Phase 0: 컨텍스트 확인 (후속 작업 지원)

1. `_workspace/` 디렉토리 존재 여부 확인
2. 실행 모드 결정:
   - **`_workspace/` 미존재** → 초기 실행. Phase 1로 진행
   - **`_workspace/` 존재 + 사용자가 특정 섹션/컴포넌트만 수정 요청** → 부분 재실행. 해당 에이전트만 재호출하고, 기존 산출물 중 수정 대상만 덮어쓴다
   - **`_workspace/` 존재 + 완전히 새로운 빌드 요청** → 새 실행. 기존 `_workspace/`를 `_workspace_{YYYYMMDD_HHMMSS}/`로 이동 후 Phase 1 진행
3. 부분 재실행 시: 이전 산출물 경로와 사용자 피드백을 에이전트 프롬프트에 포함해, 기존 결과를 읽고 개선하도록 지시

### Phase 1: 요청 규모 판단

사용자 요청을 다음 두 갈래로 분류한다:

- **단일 기능 요청** — 특정 이펙트/컴포넌트 하나 (예: "마그네틱 커서 추가", "이미지 시퀀스 스크롤줌 섹션 만들어줘", "런칭 전 체크리스트 점검해줘") → **Phase 2A**
- **전체 사이트 빌드 요청** — 포트폴리오/랜딩 전체 (예: "award-winning 포트폴리오 사이트 만들어줘") → **Phase 2B**

판단이 애매하면 사용자에게 범위를 확인한다 (예: "네비게이션만 프리미엄하게 바꾸시나요, 사이트 전체를 새로 빌드하나요?").

### Phase 2A: 단일 기능 경로 (서브 에이전트)

1. 요청 내용으로 담당 에이전트를 결정한다:
   - 커서/메뉴/캐러셀/마이크로인터랙션/타이포 → `interaction-craft`
   - 스크롤/3D/이미지시퀀스/로더/성능 → `scroll-cinematics`
   - 감사/체크리스트/QA → `launch-qa`
2. 해당 에이전트를 `Agent` 도구로 직접 호출한다 (`subagent_type: "{agent-name}"`, `model: "opus"`).
3. 결과를 사용자에게 요약 보고한다. `_workspace/`는 생성하지 않는다 (단일 기능은 팀 조율 산출물이 필요 없다).

### Phase 2B: 전체 빌드 경로 (에이전트 팀)

1. `_workspace/` 생성 (또는 Phase 0 판단에 따라 재생성)
2. 사용자 입력(디자인 레퍼런스, 콘텐츠, 원하는 accent color 등)을 `_workspace/00_input.md`에 저장
3. 팀 생성:
   ```
   TeamCreate(
     team_name: "award-site-team",
     members: [
       { name: "interaction-craft", agent_type: "interaction-craft", model: "opus",
         prompt: "polish-interactions와 motion-design-system 스킬을 사용해 커서/메뉴/캐러셀/마이크로인터랙션/타이포 시스템을 구현하라. scroll-cinematics와 accent color/easing을 SendMessage로 조율하라." },
       { name: "scroll-cinematics", agent_type: "scroll-cinematics", model: "opus",
         prompt: "scroll-cinematics-stack과 motion-design-system 스킬을 사용해 스크롤 스토리텔링/3D/이미지 시퀀스/프리로더/성능 최적화를 구현하라. interaction-craft와 accent color/easing을 SendMessage로 조율하라." },
       { name: "launch-qa", agent_type: "launch-qa", model: "opus",
         prompt: "launch-audit 스킬을 사용해 interaction-craft와 scroll-cinematics의 산출물을 각 컴포넌트 완성 직후 점진적으로 검증하라. 발견 즉시 담당 에이전트에게 SendMessage로 구체적 수정을 요청하라." }
     ]
   )
   ```
4. 작업 등록 (`TaskCreate`) — 예시 분배:
   ```
   TaskCreate(tasks: [
     { title: "디자인 토큰 확정", description: "motion-design-system 기준 accent color/easing을 lib/motion.ts에 정의", assignee: "interaction-craft" },
     { title: "내비게이션 구현", description: "메뉴 이펙트 + sticky header", assignee: "interaction-craft", depends_on: ["디자인 토큰 확정"] },
     { title: "커서 이펙트 구현", description: "요청된 커서 유형", assignee: "interaction-craft", depends_on: ["디자인 토큰 확정"] },
     { title: "마이크로인터랙션/타이포 구현", description: "버튼/폼/스크롤리빌/타입스케일", assignee: "interaction-craft", depends_on: ["디자인 토큰 확정"] },
     { title: "스크롤 스토리텔링 셋업", description: "Lenis+GSAP ScrollTrigger 기본 셋업, 핀/스크럽 섹션", assignee: "scroll-cinematics", depends_on: ["디자인 토큰 확정"] },
     { title: "3D/이미지 시퀀스 히어로", description: "브리프에 맞춰 Three.js/Spline 또는 이미지 시퀀스 결정 후 구현", assignee: "scroll-cinematics", depends_on: ["스크롤 스토리텔링 셋업"] },
     { title: "프리로더 구현", description: "시네마틱 인트로 로더 + 본문 reveal 타이밍 동기화", assignee: "scroll-cinematics", depends_on: ["마이크로인터랙션/타이포 구현"] },
     { title: "점진적 QA", description: "각 작업 완료 시마다 해당 산출물 즉시 감사", assignee: "launch-qa" },
     { title: "최종 10K 체크리스트 감사", description: "전체 완성 후 최종 리포트", assignee: "launch-qa", depends_on: ["프리로더 구현", "커서 이펙트 구현"] }
   ])
   ```
   > 팀원당 3-4개 작업. 의존성으로 "디자인 토큰 확정"이 먼저 끝나야 나머지가 시작되도록 강제한다.

### Phase 3: 팀 자체 조율

**실행 방식:** 팀원들이 공유 작업 목록에서 자체적으로 작업을 요청(claim)하고 수행한다.

- `interaction-craft`가 먼저 `lib/motion.ts`의 accent color/easing을 확정하면 `scroll-cinematics`에게 SendMessage로 알린다
- `launch-qa`는 각 팀원이 컴포넌트를 완성할 때마다 SendMessage로 완료 알림을 받고, 즉시 해당 부분만 점진적으로 검증한다 (전체 완성까지 기다리지 않는다)
- 리더(오케스트레이터)는 `TaskGet`으로 진행률을 모니터링하고, 팀원이 유휴 상태가 되면 알림을 받아 필요 시 개입한다

**산출물 저장:**

| 팀원 | 경로 |
|------|------|
| interaction-craft | `_workspace/interaction-craft_summary.md` |
| scroll-cinematics | `_workspace/scroll-cinematics_summary.md` |
| launch-qa | `_workspace/launch-qa_report.md` (점진적으로 갱신) |

### Phase 4: 최종 통합 및 감사

1. 모든 작업 완료 대기 (`TaskGet`)
2. `launch-qa`에게 최종 10K 체크리스트 전체 감사 요청 (Phase 3에서 이미 점진적으로 검증했으므로 최종 단계는 누락 항목 확인 위주)
3. `_workspace/launch-qa_report.md`를 Read로 수집해 실패/미검증 항목이 있으면 해당 에이전트에게 재작업 요청 (최대 2회 재시도)
4. 최종 리포트를 사용자에게 요약 보고 (구현된 컴포넌트 목록 + 감사 결과)

### Phase 5: 정리

1. 팀원들에게 종료 요청 (SendMessage)
2. `TeamDelete`로 팀 정리
3. `_workspace/` 보존 (후속 부분 수정 요청 시 재사용)
4. 사용자에게 피드백 요청 — "결과에서 개선할 부분이 있나요?"

## 데이터 흐름

```
[리더] → TeamCreate → [interaction-craft] ←SendMessage(토큰 공유)→ [scroll-cinematics]
                              │                                          │
                              └──────── SendMessage(완료 알림) ──────────┤
                                                    ↓                    ↓
                                              [launch-qa: 점진적 감사]
                                                    ↓
                                         _workspace/launch-qa_report.md
                                                    ↓
                                          [리더: 최종 통합 및 보고]
```

## 에러 핸들링

| 상황 | 전략 |
|------|------|
| 팀원 1명 실패/중지 | 리더가 유휴 알림 감지 → SendMessage로 상태 확인 → 재시작 |
| `launch-qa`가 동일 유형 문제를 반복 발견 | 개별 수정 대신 근본 원인(공유 토큰 미참조 등) 수정을 요청 |
| 이미지 시퀀스 자산이 아직 사용자로부터 준비되지 않음 | `scroll-cinematics`가 Whisk 프롬프트/ezgif 설정만 먼저 제시하고 해당 작업을 대기 상태로 표시, 다른 작업은 계속 진행 |
| 필요 의존성(GSAP/Lenis/Three.js/Framer Motion 등)이 미설치 | 작업 시작 전 리더에게 알리고 설치 여부를 사용자에게 확인 |
| 타임아웃 | 현재까지 수집된 부분 결과로 Phase 4 진행, 미완료 항목은 리포트에 명시 |

## 테스트 시나리오

### 정상 흐름 (전체 빌드)
1. 사용자가 "award-winning 포트폴리오 사이트 만들어줘, accent color는 teal로" 요청
2. Phase 1에서 전체 빌드로 분류 → Phase 2B
3. 팀 생성 (3명) + 9개 작업 등록
4. `interaction-craft`가 토큰 확정 → `scroll-cinematics`에 공유 → 양쪽 병렬 구현 → `launch-qa`가 완성 컴포넌트마다 점진 감사
5. Phase 4에서 최종 리포트 생성, 실패 항목 있으면 재작업 요청
6. 예상 결과: `app/`/`components/`에 컴포넌트 생성, `_workspace/launch-qa_report.md`에 최종 감사 결과

### 정상 흐름 (단일 기능)
1. 사용자가 "히어로에 마그네틱 커서 추가해줘" 요청
2. Phase 1에서 단일 기능으로 분류 → Phase 2A
3. `interaction-craft`를 서브 에이전트로 1회 호출
4. 결과를 사용자에게 요약 보고 (팀/워크스페이스 생성 없음)

### 에러 흐름
1. 전체 빌드 중 `scroll-cinematics`가 이미지 시퀀스 자산 부재로 멈춤
2. 리더가 유휴 알림 수신 → SendMessage로 확인 → Whisk 프롬프트/ezgif 설정을 사용자에게 먼저 제시하도록 지시
3. 사용자가 아직 자산을 준비하지 못했다면 해당 작업만 "대기" 상태로 남기고 나머지 작업(내비게이션, 마이크로인터랙션 등) 완료
4. 최종 리포트에 "이미지 시퀀스 섹션: 자산 대기 중, 프레임 폴더 준비 후 재실행 요청" 명시
