# 시네마틱 인트로 로더

첫 2-3초가 전체 톤을 결정한다. 프리로더는 실제 로딩 시간을 위한 것이 아니라 첫인상을 통제하기 위한 장치다.

## 유형

- **Progress counter** — 0→100% 숫자가 올라가다 사라짐. 단순하고 완성도를 전달.
- **로고 리빌** — SVG path 애니메이션으로 브랜드 마크가 그려짐.
- **컬러 와이프** — 단색 패널이 슬라이드되어 사라지며 페이지 노출. 레이아웃 시프트를 가려준다.
- **텍스트 스크램블** — 헤드라인 글자가 스크램블되다 자리 잡음. 개발자 포트폴리오에서 흔함.

## Progress counter + wipe (React)

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export function Preloader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const start = performance.now();
    const MIN_DURATION = 2000; // 실제 로딩이 더 빨라도 최소 이만큼은 보여준다

    const tick = () => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.floor((elapsed / MIN_DURATION) * 100));
      setProgress(pct);
      if (pct < 100) {
        requestAnimationFrame(tick);
      } else {
        gsap.to(overlayRef.current, {
          yPercent: -100,
          duration: 1,
          ease: 'power4.inOut',
          delay: 0.3,
          onComplete: onDone,
        });
      }
    };
    requestAnimationFrame(tick);
  }, [onDone]);

  return (
    <div ref={overlayRef} className="fixed inset-0 z-[100] flex items-center justify-center bg-black text-white">
      {progress}%
    </div>
  );
}
```

`MIN_DURATION`으로 최소 표시 시간을 강제하는 이유: 실제 에셋이 200ms 만에 로드되면 로더가 깜빡이듯 스쳐 지나가 오히려 버그처럼 보인다 — 2-2.5초는 항상 유지한다.

`onDone` 콜백에서 본문 콘텐츠의 최초 reveal 애니메이션을 트리거한다 — 로더가 사라지는 타이밍과 본문 애니메이션 시작 타이밍이 겹치거나 벌어지면 어색한 공백/충돌이 생긴다. `scroll-cinematics` 에이전트가 이 로더를 구현할 때 `interaction-craft`가 만든 히어로 reveal 컴포넌트와 타이밍을 맞춰야 한다.

## 접근성/성능

- 로더는 `aria-live="polite"`로 진행률을 스크린 리더에 전달하거나, 로더 전체에 `aria-hidden="true"` + 별도 "Loading" 텍스트를 제공한다
- 재방문 시(세션 내 두 번째 페이지 이동)는 로더를 다시 보여주지 않는다 — `sessionStorage` 플래그로 최초 1회만 표시
