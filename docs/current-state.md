# 현재 상태

이 문서는 항상 "지금 시점의 상태"만 담는다. 작업 일지가 아니다 — 새로 작업할 때마다 아래 섹션을 덮어써서 최신 상태로 유지한다.

## 현재 구현 완료

- **데이터 계약** (`lib/types.ts`): Topic, `ContentBlock`(10종 discriminated union), Article(공개 데이터 계약 snake_case 필드), Source, RelatedArticleSummary
- **데이터 접근 계층** (`lib/repository/`): `ContentRepository` 인터페이스(전부 async) — **mock**과 **supabase** 두 구현체. `index.ts`가 `SUPABASE_URL` 존재 여부로 자동 선택. Topic은 두 구현체 모두 `topics.ts`(로컬 배열)를 공유해서 쓰고, Article만 구현체별로 갈린다. 모든 조회 함수가 `status: "approved"` Article만 반환. `getArticlesByTopic`은 Article `topic_path`가 Topic 이름 경로로 **시작**하면 매칭(상위 Topic 포함)
- **Supabase 연동** (`lib/repository/supabase.ts`, `lib/supabase/client.ts`): `@supabase/supabase-js`로 `articles` 테이블을 서버 사이드에서만 접근 (`SUPABASE_SECRET_KEY` 사용, 브라우저 미노출). 스키마는 `supabase/schema.sql`, 연동 확인용 테스트 글은 `supabase/seed.sql` — **아직 사용자가 Supabase 프로젝트에 두 파일을 실행하지 않아 `articles` 테이블이 없는 상태** (실행 전까지는 `SUPABASE_URL`이 있어도 조회 시 에러 발생)
- **승인 글 자동 반영** (`app/api/webhooks/articles`, `app/api/revalidate`): Vercel 배포 후 외부 파이프라인이 `POST /api/webhooks/articles`로 승인 Article JSON을 내면 Supabase에 upsert하고 홈·Topic·Article·sitemap 캐시를 즉시 갱신한다. 파이프라인이 Supabase에 직접 쓰는 경우에는 Supabase Database Webhook이 `POST /api/revalidate`만 호출해도 된다. 인증은 `ARTICLE_WEBHOOK_SECRET`(Bearer / `x-webhook-secret` / `?secret=`). **Discord incoming webhook(`DISCORD_APPROVED_WEBHOOK_URL`)은 전송 전용이라 사이트가 Discord 메시지를 읽을 수 없다** — 파이프라인이 Discord 알림과 함께 위 API를 한 번 더 호출해야 한다. Article 조회는 `unstable_cache`(태그 `articles`, 60초 ISR)로 캐시되며, 웹훅·revalidate API 호출 시 즉시 무효화된다
- **Article Renderer** (`components/article/ArticleRenderer.tsx`): `content_blocks` 배열을 순서대로 실제 React 컴포넌트로 렌더링 (`dangerouslySetInnerHTML` 미사용). 알 수 없는 block type은 개발 환경에서 경고 후 건너뜀 (crash 없음)
- **목차** (`lib/content/toc.ts`): `content_blocks`의 h2만 기준으로 anchor id + 목차 생성, 헤딩 3개 미만이면 표시 안 함
- **라우트**: `/`, `/topics`, `/topics/[slug]`, `/articles/[slug]`, `/about` — 모두 `generateStaticParams`로 SSG, draft 상태 Article은 정적 경로에서 제외되고 직접 접근 시 404
- **SEO**: `generateMetadata`(`seo_title`/`seo_description` 우선, 없으면 `title`/`summary`로 대체, `keywords` 포함, canonical/OG), `app/sitemap.ts`, `app/robots.ts`
- **디자인**: 따뜻한 종이톤 배경 + terracotta 단일 accent color, Noto Serif KR(제목) + 시스템 산세리프(본문), 다크모드 없음, 한국어 어절 단위 줄바꿈, 표/코드블록 모바일 가로 스크롤 안전 처리
- **브랜드 마크**: 로고 이미지 없이 CSS만 — OKTO+PIC(OKTOPIC) 투톤 워드마크, 상단 accent 바, eyebrow 라벨. 카피는 "옥토픽" / AI 콘텐츠 실험실 톤 (개인 큐레이션 표현 없음)
- **Mock 데이터**: Topic 12개, Article 6개(approved 5 + draft 1) — 로컬 개발/오프라인 빌드 시 자동 사용
- **검증**: `npm run typecheck` / `lint` / `build` 통과(mock 경로), Playwright 스크린샷 확인, draft Article 404 확인, `SUPABASE_URL` 설정 시 실제로 Supabase를 호출하는 것까지 확인(테이블 부재로 에러 재현됨 — 정상 동작)

## 미완성

- **Supabase `articles` 테이블 생성 필요** — `supabase/schema.sql` 실행 전이라 실제 DB 조회는 아직 실패함. 실행 후 `npm run build`로 재확인 필요
- **Vercel 환경 변수 설정** — `SUPABASE_*`, `NEXT_PUBLIC_SITE_URL`, `ARTICLE_WEBHOOK_SECRET`을 Vercel 프로젝트에 등록해야 웹훅·프로덕션 빌드가 동작함
- **외부 AI 파이프라인 연동** — Discord 승인 알림(`DISCORD_APPROVED_WEBHOOK_URL`)과 함께 `POST /api/webhooks/articles` 호출(또는 Supabase 직접 저장 + DB Webhook)을 파이프라인 쪽에 추가해야 자동 반영이 완성됨
- 이미지 저장 규칙 (v1은 이미지 없이 완성도를 만드는 것이 목표라 의도적으로 보류)
- 광고/제휴 콘텐츠 삽입 지점의 실제 구현 (`content_blocks` 배열 순회 중 슬롯 삽입만 가능하도록 구조만 열어둠)
- `next/image` 도입 여부 (아직 이미지 자체가 없어 미적용)
- 구조화 데이터(JSON-LD 등) 미구현

## 알려진 문제

- 없음 (Supabase 테이블 미생성은 "미완성"이지 버그가 아님 — 사용자 액션 대기 중)

## 다음 우선순위

1. **사용자가 Supabase SQL Editor에서 `supabase/schema.sql` → `supabase/seed.sql` 순서로 실행**, 그 후 `npm run build` 또는 `npm run dev`로 실제 DB 연동 확인
2. **Vercel 배포 + 환경 변수 등록** (`NEXT_PUBLIC_SITE_URL`, `ARTICLE_WEBHOOK_SECRET` 포함)
3. **외부 파이프라인에 웹훅 호출 추가** — Discord 승인 알림 직후 `POST https://<도메인>/api/webhooks/articles` (본문은 `lib/types.ts` Article 계약 JSON, `Authorization: Bearer <ARTICLE_WEBHOOK_SECRET>`)
4. 실제 Article 수가 늘어난 뒤 "핵심 Article" 선정 로직 재검토 (현재는 콘텐츠 분량 기준)
5. 이미지 도입 시점에 저장 규칙 확정
