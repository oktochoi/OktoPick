---
name: scroll-cinematics-stack
description: "GSAP ScrollTrigger + Lenis 스무스 스크롤, Three.js/Spline 3D 씬, Apple 스타일 이미지 시퀀스 스크롤줌, 시네마틱 프리로더, 모바일 3D 성능 최적화 구현 시 사용. AI 이미지 생성(Whisk)→WebP 변환(ezgif)→Canvas 스크러버까지의 에셋 파이프라인도 포함. '스크롤 애니메이션', '핀 섹션', '3D 씬', '이미지 시퀀스', '프리로더', '스크롤 줌' 요청 시 반드시 이 스킬을 사용할 것."
---

# Scroll Cinematics Stack — Awwwards급 스크롤/3D 엔지니어링

award-winning 사이트는 하나의 비밀 도구가 아니라, 검증된 라이브러리 조합(Three.js, GSAP+ScrollTrigger, Lenis, Spline)을 매번 같은 방식으로 쓴다. 화려함보다 **모바일에서 60fps**가 우선순위다.

## 세부 참조

| 필요한 것 | 참조 파일 |
|-----------|-----------|
| Three.js vs Spline 중 무엇을 쓸지, 최소 셋업 코드 | `references/three-vs-spline.md` |
| AI로 프레임 생성 → WebP 변환 → Canvas 스크럽 애니메이션 | `references/image-sequence-pipeline.md` |
| 프리로더(progress counter, 로고 리빌, 컬러 와이프) | `references/cinematic-loaders.md` |
| 모바일 3D 최적화, Core Web Vitals, 스크롤 재크 방지 | `references/performance-mobile-3d.md` |

## 기본 스택 셋업 (Next.js + GSAP + Lenis)

거의 모든 스크롤 스토리텔링의 출발점. 클라이언트 컴포넌트에서 한 번만 초기화한다:

```tsx
'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
```

`app/layout.tsx`에서 최상위에 한 번만 감싼다 — 페이지마다 새 Lenis 인스턴스를 만들면 스크롤 이벤트가 중복 등록되어 버벅인다.

## 핀 + 스크럽 타임라인 패턴

```tsx
useEffect(() => {
  const ctx = gsap.context(() => {
    gsap.timeline({
      scrollTrigger: {
        trigger: '.pin-section',
        start: 'top top',
        end: '+=2000',
        pin: true,
        scrub: 1,
      },
    })
      .to('.title', { scale: 0.6, y: -200, ease: 'power3.inOut' })
      .from('.cards', { opacity: 0, stagger: 0.15, ease: 'power3.inOut' });
  });
  return () => ctx.revert();
}, []);
```

`gsap.context()` + `ctx.revert()`로 감싸는 이유: React StrictMode/재마운트 시 이전 ScrollTrigger 인스턴스가 정리되지 않고 누적되면, 같은 트리거가 중복 등록되어 핀 애니메이션이 두 번 실행되거나 어긋난다.

## 공통 원칙

1. **`motion-design-system`의 `EASE`/`DURATION`을 그대로 쓴다** — `power3.inOut`을 이 스킬과 `polish-interactions`가 각자 다르게 정의하면 사이트 전체 모션이 어긋난다.
2. **하나의 페이지에 개별 `ScrollTrigger` 인스턴스를 남발하지 않는다** — 관련 애니메이션은 하나의 timeline으로 묶는다. `references/performance-mobile-3d.md` 참조.
3. **이 프로젝트는 표준 create-next-app 스캐폴드가 아닌 부분이 있을 수 있다** — 코드를 작성하기 전 `AGENTS.md` 지시대로 `node_modules/next/dist/docs/`를 확인한다.
