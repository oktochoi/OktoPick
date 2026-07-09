# 무한 캐러셀 / 마퀴

로고, 테스티모니얼, 서비스 태그를 끊김 없이 자동 스크롤하는 패턴. JS 없이 순수 CSS로 구현 가능하다.

## 핵심 트릭: 트랙 복제

콘텐츠를 두 번 연속 렌더링하고, 전체 폭의 절반만큼 이동시키면 반복 지점이 안 보인다.

```tsx
export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="marquee">
      <div className="marquee-track">
        {[...items, ...items].map((item, i) => (
          <span key={i}>{item}</span>
        ))}
      </div>
    </div>
  );
}
```

```css
.marquee { overflow: hidden; white-space: nowrap; }
.marquee-track {
  display: inline-flex;
  gap: 48px;
  animation: marquee-scroll 20s linear infinite;
  width: max-content;
}
@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.marquee:hover .marquee-track { animation-play-state: paused; }

@media (prefers-reduced-motion: reduce) {
  .marquee-track { animation: none; }
}
```

`items` 배열을 map으로 두 번 렌더링해야 정확히 50% 지점에서 반복된다 — 원본 PDF의 HTML을 손으로 복붙하지 말고, React에서는 배열 스프레드로 복제해 프레임 개수/아이템 개수가 항상 일치하도록 한다.

## 변형

- 방향 반전: `to { transform: translateX(50%); }`로 반대 방향
- 2행 반대 방향 스크롤 (로고 월 효과): 두 번째 `.marquee-track`에 `animation-direction: reverse`
- 텍스트 대신 이미지 카드(로고, 썸네일)
- 테스티모니얼은 느리게(30-40s), 기술스택 로고는 빠르게(15-20s)

## 세로 방향 캐러셀 (테스티모니얼 카드)

가로 버전과 동일한 원리, `flex-direction: column` + `translateY`로 전환:

```css
.marquee-vertical { overflow: hidden; height: 400px; }
.marquee-vertical .marquee-track {
  display: flex; flex-direction: column; gap: 24px;
  animation: marquee-scroll-y 25s linear infinite;
}
@keyframes marquee-scroll-y {
  from { transform: translateY(0); }
  to { transform: translateY(-50%); }
}
```
