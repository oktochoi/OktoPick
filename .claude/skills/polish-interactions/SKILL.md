---
name: polish-interactions
description: "커서 이펙트(마그네틱/트레일/스포트라이트), 메뉴/내비게이션 애니메이션(풀스크린 오버레이/드로어/메가메뉴), 무한 캐러셀(마퀴/로고월), 버튼·폼·토스트 마이크로 인터랙션, fluid 타이포그래피 시스템 구현 시 사용. React/Next.js/Tailwind 컴포넌트로 실전 코드 패턴을 제공. '커서 효과 추가', '메뉴 애니메이션', '무한 스크롤 로고', '호버 효과', '타이포 스케일' 요청 시 반드시 이 스킬을 사용할 것."
---

# Polish Interactions — 프리미엄 UI 인터랙션 패턴

사용자가 명시적으로 이름 붙이지 못해도 항상 알아채는 디테일들. 각 이펙트 유형은 별도 레퍼런스 파일에 코드 패턴이 있다 — 필요한 것만 로드한다.

## 이펙트 유형 선택 가이드

| 요청 | 참조 파일 |
|------|-----------|
| 커서가 버튼에 반응, 트레일/블롭, 스포트라이트, 커스텀 커서 | `references/cursor-effects.md` |
| 풀스크린 메뉴, 슬라이드 드로어, 메가 메뉴, sticky/hide-on-scroll 헤더 | `references/menu-effects.md` |
| 로고 월, 무한 스크롤 배너, 테스티모니얼 캐러셀 | `references/carousel-marquee.md` |
| 버튼 hover, 포커스 링, 스켈레톤 로딩, 스크롤 리빌, 토스트 | `references/micro-interactions.md` |
| 폰트 페어링, fluid clamp() 타입 스케일 | `references/typography-system.md` |

## 공통 원칙

1. **`motion-design-system` 스킬을 먼저 확인한다** — accent color, easing, duration은 이 스킬에서 정의한 공유 토큰(`lib/motion.ts`, `--accent`, `--ease-base`)을 사용한다. 이펙트 코드에 새 색상/이징을 하드코딩하지 않는다.
2. **Next.js 클라이언트 컴포넌트로 구현한다** — `mousemove`, `IntersectionObserver`, `useState` 등을 쓰는 컴포넌트 파일 최상단에 `'use client'`를 선언한다. 서버 컴포넌트에서는 동작하지 않는다.
3. **가능하면 순수 CSS를 우선한다** — 마퀴, hover 상태, 포커스 링은 JS 없이 CSS `@keyframes`/`transition`만으로 충분하다. JS는 마우스 좌표 추적처럼 CSS로 불가능한 경우에만 추가한다.
4. **`prefers-reduced-motion`을 항상 존중한다** — 커서 트레일, 스크롤 리빌 등 지속적 모션에는 다음을 기본으로 포함한다:
   ```css
   @media (prefers-reduced-motion: reduce) {
     * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
   }
   ```
5. **성능**: `top`/`left`/`width` 대신 `transform`을 애니메이션한다 — 레이아웃 재계산 없이 GPU에서 처리된다.

## 10K 체크리스트와의 연결

이 스킬로 구현한 컴포넌트는 `launch-audit` 스킬의 10K 체크리스트(커스텀 커서, hover state, fluid 타이포, scroll-triggered reveal, 애니메이션 메뉴 등)로 검증받는다. 구현 시점에 체크리스트 항목을 미리 인지하고 있으면 재작업이 줄어든다.
