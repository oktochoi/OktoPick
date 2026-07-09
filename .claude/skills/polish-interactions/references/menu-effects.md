# 메뉴/내비게이션 이펙트

내비게이션은 모든 페이지에서 보이므로, 여기에 들이는 폴리시가 ROI가 가장 높다.

## 유형

- **풀스크린 오버레이 메뉴** — 전체 화면으로 열리며 텍스트가 stagger 애니메이션. 럭셔리/크리에이티브 브랜드.
- **슬라이드 드로어** — 좌/우에서 패널이 슬라이드. 데스크톱/모바일 모두 무난.
- **메가 메뉴** — 호버 시 이미지+설명이 있는 풍부한 패널 노출.
- **Sticky + hide-on-scroll** — 아래로 스크롤 시 숨고, 위로 스크롤 시 재등장. 수직 공간 절약.

## 풀스크린 오버레이 메뉴 (React + Framer Motion)

```tsx
'use client';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const links = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/contact', label: 'Contact' },
];

export default function FullscreenMenu() {
  const [open, setOpen] = useState(false);

  return (
    <nav>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Close' : 'Menu'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }}
          >
            <ul>
              {links.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.08, duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
                >
                  <a href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
```

`transition`의 이징 배열(`[0.65, 0, 0.35, 1]`)은 `motion-design-system`의 공유 이징과 동일한 커브로 맞춘다 — Framer Motion은 GSAP 이징 이름 문자열을 직접 못 쓰므로 근사 cubic-bezier 배열로 변환해서 통일한다.

## Sticky + hide-on-scroll 헤더

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';

export function AutoHideHeader({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > lastY.current && y > 80);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className="sticky top-0 transition-transform duration-300"
      style={{ transform: hidden ? 'translateY(-100%)' : 'translateY(0)' }}
    >
      {children}
    </header>
  );
}
```

`{ passive: true }`를 반드시 명시한다 — scroll 리스너가 기본적으로 non-passive면 브라우저가 스크롤을 막을 가능성에 대비해 매 프레임 확인하므로 스크롤이 버벅인다.

## 접근성 필수 사항

- 메뉴 토글 버튼에 `aria-expanded` 반영
- 풀스크린 메뉴가 열리면 포커스를 메뉴 내부로 이동(포커스 트랩), 닫히면 트리거 버튼으로 복귀
- `Escape` 키로 메뉴 닫기 지원
