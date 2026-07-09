# 성능 리얼리티 체크 — 모바일 3D & 스크롤 재크

대부분의 튜토리얼이 건너뛰는 부분. 3D 사이트 클론이 저렴해 보이는 이유는 대개 여기서 갈린다.

## 3D 사이트가 모바일에서 죽는 지점

- **실시간 Three.js 씬이 데스크톱 해상도로 폰에서도 렌더링됨** — 기기를 감지해 픽셀 비율/파티클 수를 낮춘다:
  ```ts
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2));
  ```
- **GLTF/GLB 3D 모델이 압축 없이 로드됨** — `gltf-pipeline` 또는 Draco 압축 적용
- **비디오 배경이 unmuted거나 `playsinline` 누락** — 모바일 브라우저가 재생 자체를 차단한다:
  ```html
  <video autoPlay muted loop playsInline />
  ```

## 스크롤 애니메이션이 버벅이는 지점

- `top`/`left`/`width`를 애니메이션하면 매 프레임 레이아웃 재계산이 강제된다 — `transform`/`opacity`만 사용
- 한 페이지에 개별 `ScrollTrigger` 인스턴스가 지나치게 많으면 관련 애니메이션을 하나의 timeline으로 배치
- 격렬하게 애니메이션되는 요소에 `will-change: transform`이 없으면 GPU 레이어 승격이 안 되어 매 프레임 리페인트

```css
.heavily-animated { will-change: transform; }
```

`will-change`는 애니메이션되는 요소에만 최소한으로 적용한다 — 남용하면 오히려 GPU 메모리를 과도하게 점유해 역효과가 난다.

## 출시 전 확인

- [ ] Lighthouse **모바일** 점수 확인 (데스크톱만 확인하지 않는다)
- [ ] Core Web Vitals — LCP < 2.5s, CLS ≈ 0
- [ ] 실기기 테스트 — iPhone SE급/중저가 안드로이드 (개발 머신만으로는 부족)
- [ ] WebGL 컨텍스트 정리 — 페이지 이동 시 `renderer.dispose()` 호출 확인 (누락 시 "Too many active WebGL contexts" 경고)

이 항목들은 `launch-audit` 스킬의 성능 체크리스트와 동일한 기준을 공유한다 — 구현 단계에서 미리 확인하면 `launch-qa`의 재작업 요청을 줄일 수 있다.
