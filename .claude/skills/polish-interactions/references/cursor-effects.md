# 커서 이펙트

## 유형

- **마그네틱 커서** — 인터랙티브 요소(버튼/링크) 근처에서 커서가 끌려가는 느낌. 촉각적 반응성을 만든다.
- **트레일/블롭 커서** — 부드럽게 지연되며 따라오는 발광/유동 형태. 크리에이티브 에이전시 사이트에서 흔하다.
- **스포트라이트 커서** — 어두운 배경 위에 커서를 따라다니는 빛 원. 포트폴리오/랜딩에 적합.
- **커스텀 SVG 커서** — 기본 화살표를 브랜드 아이콘/점으로 교체.

## 스포트라이트 커서 (React 클라이언트 컴포넌트)

```tsx
'use client';
import { useEffect, useRef } from 'react';

export default function SpotlightCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current;
    if (!cursor) return;

    const move = (e: MouseEvent) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
    };
    document.addEventListener('mousemove', move);

    const interactive = document.querySelectorAll('a, button');
    const enter = () => (cursor.style.transform = 'translate(-50%, -50%) scale(2)');
    const leave = () => (cursor.style.transform = 'translate(-50%, -50%) scale(1)');
    interactive.forEach((el) => {
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
    });

    return () => {
      document.removeEventListener('mousemove', move);
      interactive.forEach((el) => {
        el.removeEventListener('mouseenter', enter);
        el.removeEventListener('mouseleave', leave);
      });
    };
  }, []);

  return <div ref={ref} className="cursor-spotlight" />;
}
```

```css
@media (hover: hover) and (pointer: fine) {
  body { cursor: none; }
}
.cursor-spotlight {
  position: fixed;
  pointer-events: none;
  z-index: 9999;
  width: 24px; height: 24px;
  border-radius: 50%;
  background: color-mix(in oklch, var(--accent) 60%, transparent);
  transform: translate(-50%, -50%);
  transition: transform 0.1s ease, width 0.2s, height 0.2s;
}
```

`(hover: hover) and (pointer: fine)` 미디어 쿼리로 감싸는 이유: 터치 기기에는 마우스 커서가 없으므로 `cursor:none`을 무조건 적용하면 모바일에서 커서가 사라진 것처럼 보이는 버그가 된다.

## 마그네틱 버튼 (GSAP 사용 시)

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export function MagneticButton({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e: MouseEvent) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = e.clientX - (left + width / 2);
      const y = e.clientY - (top + height / 2);
      gsap.to(el, { x: x * 0.3, y: y * 0.3, duration: 0.3, ease: 'power3.out' });
    };
    const reset = () => gsap.to(el, { x: 0, y: 0, duration: 0.4, ease: 'power3.out' });
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', reset);
    return () => {
      el.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', reset);
    };
  }, []);

  return <button ref={ref}>{children}</button>;
}
```

## 모바일 처리

터치 기기에서는 커서 컴포넌트를 아예 렌더링하지 않거나 `pointer: fine` 미디어 쿼리로 숨긴다 — 존재하지 않는 마우스를 따라다니는 고정 위치 요소가 화면 구석에 남는 버그를 방지한다.
