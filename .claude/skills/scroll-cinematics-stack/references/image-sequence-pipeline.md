# 이미지 시퀀스 스크롤줌 — Apple 스타일 트릭

Apple 제품 페이지의 "3D 스크롤줌"은 실시간 3D가 아니라, 사전 렌더링된 정지 이미지 시퀀스를 스크롤 위치에 맞춰 재생하는 것이다. 2D 이미지만 교체하므로 실시간 3D가 버벅이는 저사양 모바일에서도 60fps로 동작한다.

## 전체 파이프라인 (에셋 생성 → 웹 통합)

에이전트가 직접 실행할 수 없는 외부 브라우저 툴 단계(1-2)는 사용자에게 정확한 프롬프트/설정을 제시하고 결과물을 받는다. 코드 작업(3)은 직접 구현한다.

### 1. AI로 프레임 소스 생성 (사용자 실행, 에이전트는 프롬프트 제공)

Google Whisk(labs.google/fx/tools/whisk)에 사진을 업로드하고 아래와 같은 스타일 프롬프트로 4-6개 프레임을 생성 후 가장 극적인 것을 선택해 Animate:

```
Cinematic [subject] — high-contrast dual-tone lighting.
Mood: dramatic, premium, modern.
Camera: [고정 앵글 / 로우 앵글 등 구체적으로].
Finish: smooth, glossy, professional.
```

애니메이션 프롬프트 예: `"A smooth, cinematic 3D parallax transition — slow zoom, gentle light shift, subtle particles."`

### 2. WebP 프레임으로 변환 (사용자 실행, 에이전트는 설정값 제공)

ezgif.com/video-to-webp에서 다음 설정을 정확히 적용하도록 안내:

| 설정 | 값 |
|------|-----|
| Resolution | Original |
| FPS | 15 (또는 소스에 가장 가까운 FPS) |
| Quality | 85 |

Split 버튼으로 개별 프레임 ZIP을 받아 `public/{folder}/`에 압축 해제한다. **폴더명은 반드시 코드가 참조하는 이름과 정확히 일치**해야 한다 — 이름이 다르면 애니메이션이 로드되지 않는 조용한 실패가 발생한다. 이 스킬의 예시 폴더명은 `sequence`이지만, 프로젝트 컨벤션에 맞춰 자유롭게 정하되 한 번 정하면 코드 전체에서 일관되게 사용한다.

### 3. Canvas 스크럽 컴포넌트 (에이전트가 직접 구현)

```tsx
'use client';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 120; // public/sequence/의 실제 파일 개수와 반드시 일치시킨다
const FRAME_FOLDER = 'sequence';

export function ScrollyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const images: HTMLImageElement[] = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = `/${FRAME_FOLDER}/frame_${String(i).padStart(4, '0')}.webp`;
      images.push(img);
    }

    const render = (index: number) => {
      const img = images[index];
      if (!img?.complete) return;
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      // object-fit: cover 계산 — 이미지 비율과 캔버스 비율이 다를 때 크롭
      const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
      const w = img.width * scale, h = img.height * scale;
      ctx2d.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    };

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = window.innerHeight;
      render(0);
    };
    resize();
    window.addEventListener('resize', resize);

    const frameState = { frame: 0 };
    const st = gsap.to(frameState, {
      frame: FRAME_COUNT - 1,
      snap: 'frame',
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
      onUpdate: () => render(Math.round(frameState.frame)),
    });

    return () => {
      st.scrollTrigger?.kill();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-[500vh]">
      <canvas ref={canvasRef} className="sticky top-0 h-screen w-full" />
    </div>
  );
}
```

`img?.complete` 체크가 없으면, 아직 로드되지 않은 프레임을 그리려 할 때 캔버스가 빈 화면을 그린다 — 특히 사용자가 빠르게 스크롤할 때 눈에 띈다. 프로덕션에서는 첫 프레임만이라도 `await` preload 후 렌더링을 시작하는 로딩 게이트를 추가로 고려한다 (`cinematic-loaders.md`와 연결).

## 텍스트 오버레이 (패럴랙스)

```tsx
<div className="pointer-events-none absolute inset-0 z-10 flex items-center">
  {/* 0% 스크롤에서 중앙, 진행에 따라 좌/우로 패럴랙스 이동 — GSAP scrollTrigger 별도 타임라인으로 제어 */}
</div>
```

캔버스보다 z-index가 높아야 하며, 캔버스 스크럽과 별도의 ScrollTrigger 인스턴스로 좌/우 이동을 제어한다(같은 `container`를 trigger로 공유해 동기화).

## 체크리스트 (경계면)

- [ ] `public/{FRAME_FOLDER}/` 실제 파일 개수 == 코드의 `FRAME_COUNT`
- [ ] 프레임 파일명 패턴(`frame_0000.webp` 등)이 실제 ezgif 출력 파일명과 일치
- [ ] 폴더명이 컴포넌트 코드와 정확히 일치 (대소문자 포함)
