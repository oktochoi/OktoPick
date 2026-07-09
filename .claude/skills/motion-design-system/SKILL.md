---
name: motion-design-system
description: "사이트 전체의 accent color·easing·duration을 단일 소스로 관리하는 디자인 토큰 시스템. 커서/메뉴/캐러셀/스크롤 애니메이션 등 어떤 인터랙션을 구현하든, 새 색상이나 이징 곡선을 도입하기 전에 반드시 이 스킬을 먼저 확인할 것. '색상 통일', '이징 통일', '디자인 토큰', '일관성 있게' 요청 시에도 사용."
---

# Motion Design System — 사이트 전체 일관성의 기준

Award-winning 사이트와 일반적인 3D 데모를 가르는 것은 기술이 아니라, 모든 색상·이징·타이밍 결정이 같은 방향을 가리키는지 여부다. 인터랙션 하나마다 새로운 accent color나 easing curve를 즉흥적으로 고르면, 개별 이펙트는 멋있어도 사이트 전체는 뒤죽박죽으로 느껴진다.

## 원칙

1. **accent color는 하나만 쓴다** — 커서, 링크, hover 하이라이트, 스크롤 인디케이터까지 전부 동일한 한 가지 accent color를 재사용한다. 두 번째 accent를 도입하지 않는다.
2. **easing curve도 하나만 쓴다** — 사이트 전체에서 `power3.inOut` 같은 하나의 이징을 재사용한다. 섹션마다 다른 이징을 섞지 않는다.
3. **모션 속도는 요소 크기에 비례한다** — 작은 UI(버튼, 토글)는 빠르게(200-300ms), 페이지 전환처럼 큰 단위는 느리게(800ms-1.2s) 움직인다.

## 구현: 공유 상수 파일

프로젝트에 아직 없으면 `lib/motion.ts` (또는 프로젝트 컨벤션에 맞는 경로)에 다음을 정의하고, 모든 인터랙션 구현에서 이 파일을 import해서 쓴다. 하드코딩된 색상값(`#`, `rgb(`, `oklch(`)이나 이징 문자열(`ease-`, `power`, `cubic-bezier`)을 컴포넌트에 직접 새로 쓰지 않는다.

```ts
// lib/motion.ts
export const ACCENT = "oklch(0.65 0.15 200)"; // 프로젝트의 단일 accent color
export const EASE = "power3.inOut";
export const DURATION = { fast: 0.3, base: 0.6, slow: 1.1 } as const;
```

CSS 변수가 필요한 곳(Tailwind, plain CSS)에는 `globals.css`의 `:root`에 동일한 값을 등록한다:

```css
:root {
  --accent: oklch(0.65 0.15 200);
  --ease-base: cubic-bezier(0.65, 0, 0.35, 1); /* power3.inOut 근사치 */
}
```

GSAP을 쓰는 컴포넌트는 `lib/motion.ts`의 `EASE`/`DURATION`을, 순수 CSS 컴포넌트는 `--ease-base` CSS 변수를 사용한다 — 둘이 서로 다른 값을 갖지 않도록 한다.

## 새 accent color/easing이 필요하다고 느껴질 때

다른 색/이징이 필요해 보이면, 먼저 "정말 새 accent가 필요한가, 아니면 기존 accent의 명도/투명도 변형으로 충분한가"를 검토한다. 예: 다크 섹션에서 살짝 밝은 톤이 필요하면 `ACCENT`에 opacity를 조정하거나 `oklch`의 lightness만 바꾼 변형을 쓴다 — 완전히 새로운 색상을 정의하지 않는다.

정말로 브랜드 요구사항상 두 번째 색이 필요하면(예: 성공/실패 상태 색상처럼 의미가 다른 경우), 그 색은 accent와 별도 역할로 명명하고(`SUCCESS`, `DANGER` 등) accent 자리를 대체하지 않는다.
