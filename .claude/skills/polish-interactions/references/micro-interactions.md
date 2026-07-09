# 마이크로 인터랙션

사용자가 이름 붙이지 못하지만 항상 느끼는 디테일들. 300ms를 넘기지 않는다 — 그 이상은 "느리다"고 인지된다.

## 버튼 hover

```css
.btn {
  transition: transform 0.2s var(--ease-base, ease), box-shadow 0.2s, background-color 0.2s;
}
.btn:hover {
  transform: scale(1.03);
  box-shadow: 0 8px 24px color-mix(in oklch, var(--accent) 25%, transparent);
}
```

## 폼 입력 포커스 링

```css
.input:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--accent) 40%, transparent);
  border-color: var(--accent);
  transition: box-shadow 0.2s, border-color 0.2s;
}
```

`:focus`가 아니라 `:focus-visible`을 쓴다 — 마우스 클릭 시에는 링이 안 뜨고 키보드 탐색(Tab) 시에만 떠서, 시각적 노이즈 없이 접근성을 확보한다.

## 스크롤 트리거 리빌 (IntersectionObserver)

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';

export function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el); // 한 번만 발동
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="transition-all duration-700 ease-[var(--ease-base)]"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
      }}
    >
      {children}
    </div>
  );
}
```

여러 개의 `Reveal`을 한 페이지에 쓰면 `IntersectionObserver` 인스턴스가 요소마다 생긴다 — 카드 그리드처럼 수십 개가 있으면 공유 observer 하나로 여러 요소를 observe하고 콜백에서 개별 처리하는 방식으로 리팩터링해 인스턴스 수를 줄인다.

## 스켈레톤 로딩

```css
.skeleton {
  background: linear-gradient(90deg, #e5e5e5 25%, #f0f0f0 50%, #e5e5e5 75%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.4s ease-in-out infinite;
  border-radius: 8px;
}
@keyframes skeleton-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

## 토스트 알림

```tsx
'use client';
import { AnimatePresence, motion } from 'framer-motion';

export function Toast({ message, show }: { message: string; show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 rounded-lg bg-black px-4 py-3 text-white"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

`role="status"`를 넣어야 스크린 리더 사용자에게도 토스트 메시지가 전달된다.
