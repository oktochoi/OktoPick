# Three.js vs Spline — 언제 무엇을 쓸까

## 판단 기준

| 브리프가 이렇게 말하면 | 선택 |
|------------------------|------|
| "히어로에 회전하는 3D 오브젝트" | **Spline** — 비주얼 툴로 라이팅/머티리얼을 눈으로 디자인 |
| "커서에 반응하는 파티클" | **Three.js** — 코드로 완전히 커스텀 제어 필요 |
| "정적이거나 가볍게 인터랙티브(호버 회전, 스크롤 반응)" | **Spline** |
| "데이터/사용자 입력에 동적으로 반응하는 씬" | **Three.js** |

Three.js는 가장 강력하지만 빌드·유지보수 비용이 가장 크다. 브리프가 Spline으로 충분한 수준이면 Three.js를 선택하지 않는다.

## Three.js 최소 셋업 (React 통합)

```tsx
'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function IcosahedronScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    camera.position.z = 3;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    // 모바일에서 픽셀 비율을 제한 — performance-mobile-3d.md 참조
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(1, 0);
    const material = new THREE.MeshStandardMaterial({ color: 'var(--accent)' as unknown as number });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(2, 2, 2);
    scene.add(dirLight);

    let frameId: number;
    const animate = () => {
      mesh.rotation.y += 0.01;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" />;
}
```

`MeshStandardMaterial`의 `color`는 실제로는 CSS 변수 문자열을 받지 못한다 — 실제 구현 시 `motion-design-system`의 `ACCENT` 값을 hex/RGB 숫자로 변환해 `lib/motion.ts`에 THREE용 상수(`ACCENT_HEX`)로 함께 노출한다.

정리(`cleanup`)를 반드시 구현한다 — Next.js의 클라이언트 사이드 네비게이션에서 컴포넌트가 언마운트될 때 WebGL 컨텍스트를 해제하지 않으면 컨텍스트가 누적되어 브라우저가 "Too many active WebGL contexts" 경고와 함께 렌더링을 중단시킨다.

## Spline 임베드 (React)

```tsx
'use client';
import Spline from '@splinetool/react-spline';

export function Hero3D() {
  return <Spline scene="https://prod.spline.design/{scene-id}/scene.splinecode" />;
}
```

Spline 씬은 `@splinetool/react-spline`이 자체적으로 lazy-load하지만, 히어로처럼 최초 뷰포트에 있으면 초기 로드가 느려질 수 있다 — `next/dynamic`으로 `ssr: false` + suspense fallback(스켈레톤)을 씌워 First Contentful Paint를 막지 않게 한다.
