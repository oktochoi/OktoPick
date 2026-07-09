-- OKTO PICK — articles 테이블
-- Supabase SQL Editor에서 그대로 실행한다.
-- 컬럼명은 lib/types.ts의 Article 타입과 1:1로 대응한다 (snake_case, 변환 계층 없음).

create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null,
  core_question text not null,
  seo_title text not null default '',
  seo_description text not null default '',
  keywords text[] not null default '{}',
  topic_path text[] not null default '{}',
  published_at timestamptz not null,
  updated_at timestamptz,
  toc text[] not null default '{}',
  content_blocks jsonb not null default '[]',
  sources jsonb not null default '[]',
  related_articles jsonb not null default '[]',
  status text not null default 'draft' check (status in ('approved', 'draft', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists articles_status_published_at_idx
  on articles (status, published_at desc);

-- 프론트엔드는 SUPABASE_SECRET_KEY(서버 전용 키)로만 접근하므로
-- RLS를 켜두고 별도 select 정책은 만들지 않는다 — service key는 RLS를 우회한다.
alter table articles enable row level security;
