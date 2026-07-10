# Changelog

옥토픽의 변경 이력을 최신순으로 기록한다. `docs/current-state.md`가 "지금 상태"만 담는 것과 달리, 이 파일은 무엇이 언제·왜 바뀌었는지 누적해서 남긴다.

## 2026-07-10

### Topic 매칭·홈 목록 표시 수정
- `getArticlesByTopic`이 `topic_path` **완전 일치**만 보던 문제 수정 — Topic 경로 **접두사 일치**로 상위 Topic에도 글이 보이게 함
- 글이 1~2개뿐일 때 홈 "최근 글"이 비어 보이던 문제 수정 (대표 글 제외 로직을 글이 충분할 때만 적용)
- DB에 잘못 들어간 `topic_path`(`세부주제`)를 `로컬 LLM`으로 수정 — `/topics/local-llm`에서도 노출

### 브랜드 카피 정리 (옥토픽 / AI 실험실)
- 메타데이터·About·푸터에서 "옥토가 고른 것", "OKTO PICK" 등 개인 큐레이션 뉘앙스 제거 — 사이트 이름은 **옥토픽**만 사용
- 기본 description을 "AI가 질문을 탐색하고 답을 실험하는 콘텐츠 아카이브"로 통일
- 워드마크를 OKTO+PIC(OKTOPIC)로 변경, "Pick" 배지 컴포넌트 제거

### DB 신규 글 화면 미반영 수정 (ISR + 캐시 태그)
- 빌드 시점 SSG 캐시 때문에 Supabase에 글이 추가돼도 홈·Topic·Article 목록이 갱신되지 않던 문제 수정
- `lib/repository/article-cache.ts` — Article 캐시 태그·주기(60초) 상수
- `lib/repository/supabase.ts` — `unstable_cache` + `articles` 태그로 조회 결과 캐시, 웹훅 `revalidateTag`로 즉시 무효화
- 홈·Article·Topic·sitemap에 `export const revalidate = 60` (ISR) 추가 — 웹훅 없이 DB에 직접 insert해도 최대 60초 내 반영
- `revalidateArticlePages`에 `revalidateTag('articles', 'max')` 및 layout 단위 `revalidatePath` 보강

### 승인 글 자동 반영 (Vercel on-demand revalidation)
- Discord incoming webhook은 전송 전용이라 사이트가 Discord 채널 메시지를 직접 읽을 수 없음 — 외부 파이프라인이 Discord 알림과 함께 `POST /api/webhooks/articles`를 호출하거나, Supabase에 직접 저장 후 DB Webhook으로 `POST /api/revalidate`를 호출하는 방식으로 자동 반영
- `lib/articles/ingest.ts` — 승인 Article JSON 검증·Supabase upsert
- `lib/articles/revalidate.ts` — 홈·Topic·Article·sitemap 경로 on-demand revalidation
- `app/api/webhooks/articles/route.ts` — 글 수신 + DB 저장 + 캐시 갱신 (`ARTICLE_WEBHOOK_SECRET` 인증)
- `app/api/revalidate/route.ts` — DB에 이미 저장된 글의 캐시만 갱신 (Supabase Database Webhook 연동용)
- `lib/supabase/client.ts` — 서버 전용 Supabase 클라이언트 공유 (조회·쓰기)
- `.env.example`에 `ARTICLE_WEBHOOK_SECRET` 추가

### Supabase 연동 (Discord 기반 AI 파이프라인의 승인 글 수신)
- 사용자가 Discord webhook으로 승인 글을 "받아오는" 방식을 요청했으나, Discord incoming webhook은 전송 전용(POST-only)이라 채널 메시지를 읽어올 수 없고, 이를 구현하려면 별도 상시 실행 봇이 필요해 기존 원칙("AI 파이프라인과 웹사이트는 DB로만 연결")과 충돌함을 설명 후, DB 연동으로 방향을 확정
- `ContentRepository` 인터페이스를 전면 async로 전환 (`Promise<T>` 반환) — 네트워크 조회가 가능해짐에 따라 모든 페이지(`app/page.tsx`, `app/topics/page.tsx`, `app/topics/[slug]/page.tsx`, `app/articles/[slug]/page.tsx`, `app/sitemap.ts`)를 await 기반으로 갱신
- `lib/repository/supabase.ts` 추가 — `@supabase/supabase-js`로 `articles` 테이블을 서버에서만 조회(`SUPABASE_SECRET_KEY`). 기존 `@supabase/server` 패키지는 Request 객체가 필요해 Server Component/generateStaticParams에는 맞지 않아 사용하지 않음
- Topic 조회 로직을 `lib/repository/topics.ts`로, 공통 유틸을 `lib/repository/shared.ts`로 분리 — mock/supabase 두 구현체가 Topic 로직을 공유(Topic은 AI 파이프라인이 아니라 사이트 자체가 정의하는 구조라 DB로 옮기지 않음)
- `lib/repository/index.ts`가 `SUPABASE_URL` 존재 여부로 mock/supabase를 자동 선택하도록 구성 — 로컬 개발은 DB 없이도 가능
- `supabase/schema.sql`(테이블 정의), `supabase/seed.sql`(연동 확인용 테스트 글) 작성 — Supabase SQL Editor에서 사용자가 직접 실행해야 함 (아직 미실행)

### Article 데이터 계약을 content_blocks 구조로 전환
- 외부 시스템이 DB에 저장할 Public Article Data Contract(snake_case: `core_question`, `topic_path`, `published_at`, `content_blocks` 등)에 맞춰 `lib/types.ts` 전면 개정
- 본문 저장 형식을 Markdown 문자열에서 **10종 Block Type 배열**(h2/h3/paragraph/ul/ol/table/code/quote/callout/divider)로 전환 — `lib/content/markdown.ts`(remark/rehype 파이프라인) 삭제, 관련 npm 의존성 8종 제거
- `ArticleRenderer`를 `content_blocks`를 순회하며 각 block을 React 컴포넌트로 렌더링하도록 재작성 (`dangerouslySetInnerHTML` 미사용, 알 수 없는 type은 경고 후 스킵)
- 목차를 `content_blocks`의 h2 기준으로 직접 생성하도록 변경 (`lib/content/toc.ts`, 저장된 `toc` 필드와 별개로 항상 실제 본문과 일치)
- `related_articles`를 Topic 기반 자동 계산에서 Article에 미리 채워진 데이터를 그대로 렌더링하는 방식으로 변경 (`getRelatedArticles` 제거)
- `topic_path`(Topic 이름 배열)를 실제 Topic 엔티티와 매칭해 breadcrumb 링크를 만드는 `resolveTopicBreadcrumb` 추가 — Topic 엔티티/라우트 구조는 그대로 유지
- `status: "approved"`만 공개 렌더링하도록 전 Repository 함수에 필터 적용, draft mock Article로 404 동작 검증
- Mock 데이터를 새 계약 형태로 전면 변환, RTX 4060 Ti 글에 quote·divider 블록을 자연스럽게 추가해 10종 Block Type을 모두 검증

### Article 페이지 구조 정리
- 순서를 제목 → 발행일/수정일 → 요약 → 핵심 질문 → 목차 → 본문 → 출처 → 관련 Article로 정리
- 날짜를 제목 바로 아래로 옮기고 "발행"/"수정" 라벨 추가
- 목차·출처 라벨을 사이트 공통 `Eyebrow` 스타일로 통일 (출처는 `<h2>`로 시맨틱 처리)

### 컴포넌트 경계 강조
- Naver Blog 홈을 참고해, 흰/종이톤 배경에서도 accent를 확실히 쓰도록 조정
- 섹션 구분선을 accent 2px 선으로, `Eyebrow` 라벨에 accent 밑줄 추가
- `TopicCard`에 카드 배경(`--card`)과 그림자를 줘서 페이지 배경과 명확히 분리
- `ArticleCard`에 hover 시 좌측 accent 바 추가
- 브랜드명을 딴 "PICK" 배지를 대표 글 · Topic 핵심 글에 추가

### 배경/브랜드 리프레시
- 배경을 흰색에서 따뜻한 종이톤(`#f7f2e7`)으로 변경 — 눈부심 완화
- accent 컬러를 네이비에서 테라코타(`#b7472a`)로 교체 (사이트 전체 단일 accent 원칙 유지)
- 로고 이미지 제작 없이 CSS만으로 "OKTO"(accent)+"PICK"(foreground) 투톤 워드마크, 상단 3px accent 바 추가

### OKTO PICK v1 콘텐츠 프론트엔드 구현
- 데이터 계약(`Topic`, `Article`, `ArticleContent`, `Source`)과 Repository 패턴(현재 mock, 추후 DB로 교체 가능) 설계
- Markdown 렌더링 파이프라인 구축 (remark/rehype, GFM 표, GitHub 스타일 콜아웃, `rehype-sanitize`)
- 라우트 구현: `/`, `/topics`, `/topics/[slug]`, `/articles/[slug]`, `/about`, `sitemap.ts`, `robots.ts`
- 검증용 mock 데이터 작성 (Topic 12개, Article 5개, 그중 2개는 장문 검증용)

### 초기 엔지니어링 세팅
- `CLAUDE.md`, `docs/architecture.md`, `docs/current-state.md` 작성
- 최소 검증 체계(`typecheck`/`lint`/`build`) + GitHub Actions CI 구성
- `.gitignore`, `.env.example`, Prettier 최소 설정 정비
- 이전 세션에서 만든 "인터랙티브 웹사이트" 하네스(`.claude/agents`, `.claude/skills`) 제거 — 프로젝트 방향이 미니멀 SEO 블로그로 확정됨에 따른 정리
