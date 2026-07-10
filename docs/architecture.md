# 아키텍처

옥토픽 프론트엔드는 **콘텐츠를 생성하지 않는다.** 별도 시스템(현재는 사람, 향후 로컬 LLM 자동화)이 조사·작성한 글을 DB에 저장하면, 이 프론트엔드는 그 데이터를 읽어 보여주기만 한다.

```text
[외부 콘텐츠 생성 시스템]              [OKTO PICK 프론트엔드]
인터넷 탐색 → 질문 발견 → 주제 평가
→ 자료 조사 → 글 작성 → 품질 검수        DB → Repository → 페이지 → Renderer
→ DB 저장 (Article, published)   ─▶    → 새 URL에서 즉시 접근 가능
```

두 시스템은 직접 연결되지 않는다. 외부 시스템(Discord 채널로 구성된 research/editorial/supervisor 파이프라인)은 이 프론트엔드의 코드를 몰라도 되고, 이 프론트엔드는 그 파이프라인이 Discord로 동작하는지, 어떤 모델을 쓰는지 몰라도 된다. 연결 지점은 오직 Supabase `articles` 테이블과 데이터 계약(`lib/types.ts`)뿐이다 — 이 저장소에는 Discord/봇 관련 코드를 두지 않는다.

## 콘텐츠 저장 형식: 구조화된 content_blocks

Article 본문은 Markdown이나 자유 HTML 문자열이 아니라, **정해진 10종 Block Type의 배열**(`content_blocks: ContentBlock[]`)로 저장한다. 각 block은 `type` 필드로 구분되는 TypeScript discriminated union이다 (`lib/types.ts`).

| type | 필드 | 렌더링 |
|------|------|--------|
| `h2` / `h3` | `text` | 헤딩 |
| `paragraph` | `text` | 문단 |
| `ul` / `ol` | `items: string[]` | 목록 |
| `table` | `caption`, `columns`, `rows` | 시맨틱 `<table>`, 가로 스크롤은 테이블 영역에만 적용 |
| `code` | `language`, `code` | 코드블록, 언어 라벨 표시 |
| `quote` | `text`, `source` | `<blockquote>` (+ 출처, 없으면 생략) |
| `callout` | `variant`(`summary`\|`note`\|`warning`), `title`, `text` | 강조 박스 |
| `divider` | — | 절제된 구분선 |

구조화 block을 선택한 이유:

- **자유 HTML을 절대 저장하지 않는다** — AI가 실수로(또는 프롬프트 인젝션으로) 임의 태그/스크립트를 넣을 방법 자체가 없다. `ArticleRenderer`는 `dangerouslySetInnerHTML`을 쓰지 않고 각 block을 신뢰된 React 컴포넌트로 렌더링한다.
- **표·코드블록의 모바일 레이아웃을 프론트가 완전히 통제한다** — 파싱된 Markdown보다 열 너비, 캡션, 가로 스크롤 범위를 정확히 제어할 수 있다.
- **알 수 없는 block이 들어와도 안전하다** — `ArticleRenderer`의 switch문에 없는 type은 개발 환경에서 경고만 남기고 건너뛴다. 전체 페이지가 죽지 않는다.
- **콘텐츠와 프레젠테이션이 완전히 분리된다** — 외부 시스템은 각 block의 의미(제목/문단/표 등)만 채우면 되고, 디자인(색상·간격·타이포)은 전적으로 `ArticleRenderer`가 책임진다.

목차(`toc`)는 DB에도 문자열 배열로 저장되지만, 화면에 실제로 표시하는 목차와 anchor id는 `lib/content/toc.ts`의 `extractToc()`가 `content_blocks`의 `h2`만 훑어 직접 생성한다 — 저장된 `toc` 필드와 실제 렌더링이 어긋날 가능성을 없앤다.

## 데이터 계약

핵심 타입은 `lib/types.ts`에 정의한다. Article 관련 필드명은 DB가 실제로 내려주는 형식과 동일한 snake_case를 그대로 쓴다(변환 계층 없음).

- **Topic** — `id`, `slug`, `name`, `parentSlug`(부모, 대주제는 `null`), `description`, `status`(`active` | `growing`). 대주제 → 중주제 → 소주제로 이어지는 Topic Tree를 구성한다. Article 데이터 계약과는 독립적인, 사이트 자체의 내비게이션 구조다.
- **Article** — `title`, `slug`, `summary`, `core_question`, `seo_title`, `seo_description`, `keywords`, `topic_path`(Topic 이름 배열, 예: `["IT","AI","로컬 LLM"]`), `published_at`, `updated_at`(nullable), `toc`, `content_blocks`, `sources`, `related_articles`, `status`(`approved`만 공개 렌더링).
- **Source** — `title`, `url`, `publisher`, `accessed_at`(nullable).
- **RelatedArticleSummary** — `title`, `slug`, `summary`, `topic_path`. Article 자신에 미리 채워진 데이터이며, 프론트가 다른 Article을 다시 조회해 계산하지 않는다.

Article의 `topic_path`(이름 배열)는 사이트의 Topic 엔티티(slug 기반)와 별개의 값이다. `repository.resolveTopicBreadcrumb(topicPath)`가 이름을 Topic과 매칭해 링크가 가능하면 링크를, 매칭되지 않으면 텍스트만 있는 breadcrumb 아이템으로 변환한다.

"대표 Article", "핵심 Article" 같은 개념은 별도 DB 컬럼으로 관리하지 않는다. `lib/repository`의 함수(`getFeaturedArticle` 등)가 결정 로직을 캡슐화하므로, 나중에 결정 방식이 바뀌어도(예: 수동 플래그 도입) 페이지 코드는 바뀌지 않는다.

## 데이터 접근 계층

```
lib/repository/
  types.ts       ContentRepository 인터페이스 — 페이지가 의존하는 유일한 계약 (전부 Promise 반환)
  shared.ts      정렬/콘텐츠 분량 추정 등 mock·supabase 공통 순수 유틸
  topics.ts      Topic Tree 조회 (mock-data.ts의 topics 배열 기준 — mock/supabase 둘 다 이걸 그대로 씀)
  mock.ts        로컬 개발/오프라인용 구현체. mock-data.ts의 Article 배열을 필터링해 반환
  mock-data.ts   Topic 12개(사이트 IA) + mock Article 6개(UI 검증/오프라인 개발용)
  supabase.ts    실제 구현체. Article은 Supabase articles 테이블에서, Topic은 topics.ts에서
  index.ts       SUPABASE_URL 존재 여부로 mock/supabase를 고른다 — 페이지는 이 export 한 줄만 참조
```

페이지/컴포넌트는 `import { repository } from "@/lib/repository"` 후 `await repository.getArticleBySlug(slug)`처럼 함수를 호출할 뿐, 데이터가 배열인지 DB 쿼리 결과인지 알지 못한다. 실제 네트워크 호출이 포함될 수 있으므로 `ContentRepository`의 모든 메서드는 `Promise`를 반환한다 — Topic 조회처럼 실제로는 로컬 배열만 읽는 함수도 인터페이스 일관성을 위해 async로 감싼다. 이후 Topic도 DB로 옮기게 되어도 인터페이스가 이미 async라 페이지 코드를 또 바꿀 필요가 없다. 별도의 DI 컨테이너나 Repository 프레임워크는 두지 않는다.

### Supabase 스키마

`supabase/schema.sql`(테이블 정의)과 `supabase/seed.sql`(연동 확인용 테스트 글 1건)을 Supabase SQL Editor에서 직접 실행한다. 프론트엔드는 `SUPABASE_URL` + `SUPABASE_SECRET_KEY`(서버 전용, 브라우저에 노출되지 않음)로 `articles` 테이블을 읽기만 한다 — 쓰기는 하지 않는다. `SUPABASE_URL`이 없으면(로컬 개발 등) 자동으로 mock으로 대체된다.

## 페이지/라우팅 구조

| 경로 | 파일 | 역할 |
|------|------|------|
| `/` | `app/page.tsx` | 편집 상태와 지식 지형을 보여주는 홈 (최신 글 목록이 아님) |
| `/topics` | `app/topics/page.tsx` | 전체 Topic Tree 탐색 |
| `/topics/{slug}` | `app/topics/[slug]/page.tsx` | 하나의 Topic — breadcrumb, 하위 Topic, 핵심/관련 Article |
| `/articles/{slug}` | `app/articles/[slug]/page.tsx` | Article 본문 (가장 공들인 페이지) |
| `/about` | `app/about/page.tsx` | 소개 |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Next.js 네이티브 라우트, Repository의 전체 목록에서 자동 생성 |

모든 라우트는 `generateStaticParams`로 빌드 타임에 정적 생성(SSG)된다. 새 Article/Topic이 DB에 추가되면 다음 빌드에서 자동으로 새 정적 페이지가 생성된다 — 라우트 파일을 추가하지 않는다.

## 글 작성 → 저장 → 렌더링 → SEO 노출 과정

1. **작성/저장**: 외부 AI 파이프라인(Discord 기반 research/editorial/supervisor 협업)이 최종 승인한 Article을 Supabase `articles` 테이블에 `status: "approved"`로 기록한다. `draft` 등 다른 상태로 저장된 레코드는 존재해도 프론트엔드가 걸러낸다.
2. **렌더링**: `/articles/[slug]` 라우트가 `repository.getArticleBySlug(slug)`로 레코드를 읽고, `content_blocks`를 `ArticleRenderer`가 순서대로 컴포넌트로 렌더링한다. `generateStaticParams`가 승인된 Article의 slug 목록으로만 정적 페이지를 만든다.
3. **SEO 노출**: `generateMetadata`가 `seo_title`/`seo_description`(비어 있으면 `title`/`summary`로 대체) · `keywords`로 메타 태그·OG를 생성하고, `app/sitemap.ts`가 새 글의 URL을 사이트맵에 자동 포함시킨다.

이 흐름에서 사람이 손으로 건드리는 파일은 없다 — DB 레코드 추가만으로 충분하다. Vercel 배포 시에는 **on-demand revalidation**으로 재배포 없이 새 글이 반영된다.

### 승인 글 자동 반영 (Vercel)

Discord incoming webhook(`DISCORD_APPROVED_WEBHOOK_URL` 등)은 **전송 전용**이다 — 외부 파이프라인이 Discord 채널에 글을 올려도, 이 프론트엔드는 Discord API로 그 메시지를 읽을 수 없다. 자동 반영은 아래 두 경로 중 하나로 한다.

| 경로 | 누가 DB에 쓰나 | 사이트 갱신 |
|------|----------------|-------------|
| **A. Article 웹훅** (권장) | `POST /api/webhooks/articles`가 Supabase upsert | 같은 요청 안에서 `revalidatePath` |
| **B. DB Webhook** | 외부 파이프라인이 Supabase에 직접 insert | Supabase Database Webhook → `POST /api/revalidate` |

공통 인증: `ARTICLE_WEBHOOK_SECRET` (`Authorization: Bearer …`, `x-webhook-secret` 헤더, 또는 `?secret=` 쿼리).

외부 파이프라인은 Discord 승인 알림을 보낸 **직후** 경로 A의 API를 한 번 더 호출하면 된다. 요청 본문은 `lib/types.ts`의 Article 계약(JSON, `status: "approved"`).

## Topic Tree와 레이아웃 안정성

Topic은 3단계 고정 트리(대주제 → 중주제 → 소주제)로 취급한다. `getTopicPath(slug)`가 breadcrumb용 조상 경로를, `getChildTopics(parentSlug)`가 자식 목록을 반환한다. Topic 페이지는 다음 세 가지 상태를 모두 자연스럽게 처리한다.

- 하위 Topic만 있고 직접 Article이 없는 경우(중/대주제) — 하위 Topic 카드 그리드만 표시
- Article이 1개뿐인 경우 — "핵심 Article" 하나만 강조 표시
- Article이 여러 개인 경우 — 핵심 Article + 나머지 목록. 목록은 개수에 관계없이 같은 컴포넌트(`ArticleCard`)를 반복하므로 레이아웃이 무너지지 않는다
- 하위 Topic도 Article도 없는 경우 — "아직 등록된 Article이 없습니다" 안내 문구

## 이미지 관리 방식

v1은 이미지 없이 완성도를 만드는 것을 목표로 하므로 이미지 파이프라인을 두지 않았다. 향후 Article에 이미지가 추가되면 `next/image` + `public/` 정적 자산으로 처리하는 것을 기본안으로 하되, 실제 도입 시점에 폴더 구조를 확정한다 (`docs/current-state.md` 다음 우선순위 참조).

## 광고/수익화를 위한 여지

본문이 이미 `content_blocks` 배열이므로, 나중에 광고를 넣어야 한다면 `ArticleRenderer`가 배열을 순회하는 지점에서 N번째 block 뒤에 광고 슬롯을 끼워 넣기만 하면 된다 — 별도 파싱이나 구조 변경이 필요 없다. v1에서는 광고 컴포넌트나 placeholder를 만들지 않는다.
