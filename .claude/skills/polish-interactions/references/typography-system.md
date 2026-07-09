# 타이포그래피 시스템

나쁜 타이포그래피는 사이트가 싸 보이게 만드는 1순위 원인이다. 스케일과 페어링만 제대로 해도 체감 완성도가 크게 오른다.

## 폰트 페어링 공식

| 역할 | 후보 | 용도 |
|------|------|------|
| Display (헤드라인) | Clash Display, Syne, PP Editorial | 강한 인상 |
| Body (본문) | Inter, Plus Jakarta Sans, DM Sans | 가독성 |
| Mono (코드/태그) | JetBrains Mono, Geist Mono | 기술적 신뢰감 |

Next.js에서는 `next/font`로 로드해 CLS(레이아웃 시프트)를 방지한다:

```ts
// app/layout.tsx
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });
```

Display 폰트가 Google Fonts에 없으면(Clash Display 등) Fontshare.com에서 자체 호스팅하거나 `next/font/local`로 로드한다 — 외부 `<link>` 태그로 로드하면 렌더 블로킹과 CLS가 발생한다.

## Fluid 타입 스케일 (미디어 쿼리 불필요)

```css
:root {
  --text-sm: clamp(0.8rem, 1.5vw, 0.9rem);
  --text-base: clamp(1rem, 2vw, 1.1rem);
  --text-lg: clamp(1.2rem, 2.5vw, 1.4rem);
  --text-xl: clamp(1.5rem, 3vw, 2rem);
  --text-2xl: clamp(2rem, 5vw, 3.5rem);
  --text-3xl: clamp(2.5rem, 7vw, 5rem);
}
h1 { font-size: var(--text-3xl); line-height: 1.1; }
h2 { font-size: var(--text-2xl); line-height: 1.2; }
p  { font-size: var(--text-base); line-height: 1.7; }
```

Tailwind v4를 쓰는 프로젝트라면 이 변수들을 `@theme` 블록에 등록해 `text-3xl` 등 기존 유틸리티와 충돌하지 않는 이름(`text-fluid-3xl` 등)으로 노출한다.

## 체크 포인트

- 본문 line-height는 1.6-1.8 사이 유지 (너무 촘촘하면 가독성 저하)
- 헤드라인 line-height는 1.0-1.2 (넓으면 어색해 보임)
- 한 페이지에 display/body/mono 외 네 번째 폰트 패밀리를 추가하지 않는다
