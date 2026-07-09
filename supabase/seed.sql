-- 연동 확인용 테스트 Article. schema.sql 실행 후 이 파일을 실행하면
-- 사이트에 approved 상태의 글이 하나 뜨는지 바로 확인할 수 있다.
-- 확인 후에는 지워도 된다: delete from articles where slug = 'supabase-connection-test';

insert into articles (
  title, slug, summary, core_question, seo_title, seo_description,
  keywords, topic_path, published_at, updated_at, toc, content_blocks, sources, related_articles, status
) values (
  'Supabase 연동 테스트 글',
  'supabase-connection-test',
  '이 글이 사이트에 보이면 Supabase 연동이 정상 동작하는 것입니다.',
  'Supabase 연동이 잘 되고 있을까?',
  '', '',
  array['테스트']::text[],
  array['IT', 'AI', '로컬 LLM']::text[],
  now(),
  null,
  array[]::text[],
  '[{"type":"paragraph","text":"이 글은 DB에서 직접 읽어온 테스트 Article입니다. 확인 후 삭제해도 됩니다."}]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  'approved'
)
on conflict (slug) do nothing;
