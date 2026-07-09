@AGENTS.md

# 옥토픽 (OKTOPIC)

## 프로젝트 목적

옥토픽은 1인이 운영하는 **AI 콘텐츠 실험실이자 SEO 기반 블로그**다. 초기에는 다양한 주제의 글을 발행하고, 검색 유입 데이터를 확인하면서 성과가 좋은 주제를 점차 강화하는 방식으로 방향을 좁혀간다.

핵심은 **좋은 글을 빠르게 발행하고 SEO 성과를 실험하는 것**이다. 모든 엔지니어링 결정은 이 목표를 방해하지 않는 선에서 최소한으로 유지한다. 콘텐츠 프로젝트이므로 과도한 엔지니어링(불필요한 추상화, 상태 관리, 테스트 프레임워크 등)을 도입하지 않는다.

옥토픽은 별도의 외부 AI 파이프라인(Discord 기반 research/editorial/supervisor 봇 협업 — 이 저장소 밖에서 동작)이 콘텐츠를 만들어 Supabase DB에 저장하고, 이 저장소(리포지토리)는 그 데이터를 읽어 보여주는 **공개 프론트엔드**다. 콘텐츠 생성 로직(크롤링, 주제 평가, 글 작성, Discord 봇, AI 연동)은 이 저장소의 책임이 아니다 — **이 프로젝트에 Discord 연동 코드를 추가하지 않는다.** 유일한 연결 지점은 Supabase `articles` 테이블이다.

## 기술 스택

- **Next.js 16** (App Router) — `node_modules/next/dist/docs/`에 로컬 문서가 포함되어 있다. 이 프로젝트의 Next.js는 학습 데이터 시점과 다를 수 있으므로, 관련 기능을 쓰기 전 위 문서를 먼저 확인한다 (`AGENTS.md` 참조).
- **React 19**, **TypeScript** (strict), **Tailwind CSS v4**, **ESLint** (`eslint-config-next`)
- **`@supabase/supabase-js`** — 서버 사이드 전용 조회 클라이언트 (`lib/repository/supabase.ts`). `@supabase/server`는 incoming Request가 필요한 API 라우트/인증용 패키지라 Server Component·`generateStaticParams`에는 맞지 않아 쓰지 않는다.
- 별도 Markdown 렌더링 라이브러리는 쓰지 않는다 — 본문은 구조화된 `content_blocks` JSON이며 React 컴포넌트로 직접 렌더링한다 (`components/article/ArticleRenderer.tsx`). 이유는 `docs/architecture.md` 참조.

## 폴더 구조와 역할

```
app/                    App Router 페이지·라우팅 (/, /topics, /topics/[slug], /articles/[slug], /about)
lib/types.ts            Topic, ContentBlock(10종 discriminated union), Article, Source 등 데이터 계약
lib/repository/         데이터 접근 계층 — 페이지는 이 모듈의 함수만 호출한다 (전부 async)
  types.ts                ContentRepository 인터페이스 (계약)
  mock.ts, mock-data.ts   로컬 개발/오프라인용 mock 구현체
  supabase.ts             실제 구현체 — Article은 Supabase에서, Topic은 topics.ts(사이트 자체 IA)에서
  topics.ts               Topic Tree 조회 로직 (mock/supabase 공통, Article과 무관하게 항상 로컬 데이터)
  shared.ts               두 구현체가 공유하는 순수 유틸(정렬, 콘텐츠 분량 추정 등)
  index.ts                SUPABASE_URL 존재 여부로 mock/supabase 자동 선택, 페이지는 이 export만 참조
lib/content/toc.ts      content_blocks의 h2를 기준으로 목차 + anchor id 생성
lib/format.ts            날짜 등 표시용 포맷 유틸
components/layout/      SiteHeader, SiteFooter
components/topic/       TopicBreadcrumb, TopicCard
components/article/     ArticleCard, ArticleRenderer(content_blocks 렌더러), TableOfContents, SourceList
public/                 정적 자산, 이미지
supabase/               schema.sql(테이블 정의), seed.sql(연동 확인용 테스트 글) — Supabase SQL Editor에서 직접 실행
docs/                   architecture.md, current-state.md
CHANGELOG.md            변경 이력 누적 기록 (날짜별, 최신이 위)
```

새 폴더를 만들기 전에 이미 있는 폴더 중 역할이 맞는 곳이 있는지 먼저 확인한다.

## 콘텐츠 관리 방식

- 콘텐츠는 파일이 아니라 **Supabase `articles` 테이블의 레코드**다 (`SUPABASE_URL`이 없는 로컬 환경에서는 mock으로 자동 대체). 새 글이 DB에 `status: "approved"`로 추가되면, 기존 동적 라우트(`/articles/[slug]`)가 그대로 읽어 렌더링한다 — 새 페이지·새 CSS·새 배포가 필요 없다.
- Topic(사이트 IA)은 DB가 아니라 `lib/repository/mock-data.ts`의 `topics` 배열에 그대로 둔다 — 외부 AI 파이프라인이 만드는 게 아니라 사이트 자신이 정의하는 구조이기 때문이다.
- 본문은 **`content_blocks` 구조화 JSON 배열**로 저장한다 (h2/h3/paragraph/ul/ol/table/code/quote/callout/divider 10종, `lib/types.ts`의 `ContentBlock` 참조). 자유 HTML이나 Markdown 문자열이 아니다 — AI가 임의의 HTML/CSS/JS를 직접 저장하는 구조는 금지한다. `ArticleRenderer`는 `dangerouslySetInnerHTML`을 쓰지 않고 각 block을 실제 React 컴포넌트로 렌더링한다.
- 알 수 없는 block type이 들어와도 전체 페이지가 죽지 않는다 — 개발 환경에서 경고만 남기고 해당 block을 건너뛴다.
- Article의 필드명은 DB 계약과 동일한 snake_case(`core_question`, `topic_path`, `published_at` 등)를 그대로 쓴다 — 매핑 계층에서 생기는 이름 불일치 버그를 없애기 위함이다.
- 페이지/컴포넌트는 `lib/repository`의 함수(`getArticleBySlug` 등)만 호출한다. mock 배열을 직접 import해 필터링하지 않는다 — DB 구현으로 교체할 때 페이지 코드를 바꾸지 않기 위함이다.
- 상세 설계는 `docs/architecture.md`를 참조한다.

## 디자인 원칙

- **미니멀한 구현, 타협 없는 완성도.** 엔지니어링(라이브러리·추상화·상태 관리)은 최소화하되, 타이포그래피 스케일·여백 리듬·절제된 색상 같은 디자인 기본기는 신경 써서 세련된 인상을 만든다. "단순함"과 "허술함"은 다르다.
- 색상은 하나의 accent color를 사이트 전체에서 재사용한다. 섹션마다 새 색을 즉흥적으로 고르지 않는다.
- 글 템플릿과 컴포넌트는 재사용한다 — 글마다 다른 레이아웃/스타일을 새로 만들지 않는다.
- Tailwind 유틸리티 클래스를 기본으로 쓰고, 커스텀 CSS는 유틸리티로 표현이 안 되는 경우에만 최소로 추가한다.
- 기존에 이미 정의된 스타일/컴포넌트가 있으면 그것을 재사용한다. 임의의 색상값·spacing 값을 새로 하드코딩하지 않는다.

## SEO 원칙

- 각 글은 고유한 `title`/`description`을 가지며, Next.js `generateMetadata`로 메타 태그·OG·Twitter Card를 생성한다.
- 시맨틱 HTML을 지킨다 — 페이지당 `h1` 하나, 논리적인 heading 계층.
- `sitemap.ts`/`robots.ts` (Next.js 네이티브 라우트 컨벤션)로 사이트맵을 자동 생성한다 — 글이 늘어나도 수동으로 갱신하지 않는다.
- 정적 생성(SSG)을 기본으로 한다 — 콘텐츠 블로그는 빌드 타임 렌더링이 성능과 SEO에 유리하다.
- 이미지는 `next/image`를 사용하고 `alt` 텍스트를 반드시 채운다.
- 한 번 발행한 글의 URL(slug)은 검색 유입을 유지하기 위해 함부로 바꾸지 않는다.

## 개발 명령어

```bash
npm run dev         # 개발 서버
npm run build        # 프로덕션 빌드
npm run start        # 프로덕션 서버 실행
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
```

## Claude 작업 규칙

- 수정 전 관련 파일을 먼저 읽는다.
- 기존 구조와 패턴을 재사용한다. 같은 역할의 파일이나 컴포넌트를 중복 생성하지 않는다.
- 작은 변경을 위해 새 라이브러리를 추가하지 않는다. 라이브러리가 필요해 보이면 먼저 정말 필요한지, 기존 도구로 대체 가능한지 검토한다.
- 콘텐츠(글 데이터)와 UI(템플릿/컴포넌트)를 분리한다.
- 디자인 시스템을 무시하고 임의의 스타일을 추가하지 않는다.
- 작업 후 `typecheck`, `lint`, `build`를 실행한다. 검증 실패 상태에서는 작업을 완료했다고 판단하지 않는다.
- 큰 기능(새 라우트, 콘텐츠 파이프라인 변경 등)은 구현 전에 간단한 계획을 먼저 제시한다.
- 작업 완료 후 `docs/current-state.md`를 최신 상태로 갱신한다 — 작업 일지를 쌓지 말고 항상 "현재 상태"만 남긴다.
- 작업 완료 후 `CHANGELOG.md` 맨 위에 오늘 날짜로 변경 내용을 짧게 추가한다 — 이 파일은 반대로 이력을 계속 누적한다 (지우거나 요약하지 않는다).

## 작업 완료 기준

다음을 모두 만족해야 작업이 완료된 것으로 본다:

1. `npm run typecheck` 통과
2. `npm run lint` 통과
3. `npm run build` 통과
4. `docs/current-state.md`가 실제 변경 사항을 반영하도록 갱신됨
5. `CHANGELOG.md`에 이번 변경 내역이 추가됨
