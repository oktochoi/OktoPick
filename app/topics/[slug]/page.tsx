import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { repository } from "@/lib/repository";
import { TopicBreadcrumb } from "@/components/topic/TopicBreadcrumb";
import { TopicCard } from "@/components/topic/TopicCard";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PickBadge } from "@/components/ui/PickBadge";

export async function generateStaticParams() {
  const topics = await repository.getAllTopics();
  return topics.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = await repository.getTopicBySlug(slug);
  if (!topic) return {};

  return {
    title: topic.name,
    description: topic.description,
    alternates: { canonical: `/topics/${topic.slug}` },
    openGraph: {
      title: topic.name,
      description: topic.description,
      type: "website",
    },
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = await repository.getTopicBySlug(slug);
  if (!topic) notFound();

  const [path, childTopics, articles] = await Promise.all([
    repository.getTopicPath(slug),
    repository.getChildTopics(slug),
    repository.getArticlesByTopic(slug),
  ]);
  const breadcrumbItems = path.map((t) => ({ name: t.name, href: `/topics/${t.slug}` }));
  const [leadArticle, ...restArticles] = articles;

  const childTopicsWithCount = await Promise.all(
    childTopics.map(async (child) => ({
      child,
      count: (await repository.getArticlesByTopic(child.slug)).length,
    })),
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <TopicBreadcrumb items={breadcrumbItems} />
      <h1 className="mt-4 font-serif text-2xl font-bold text-foreground sm:text-3xl">
        {topic.name}
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{topic.description}</p>

      {childTopics.length > 0 && (
        <section className="mt-12 border-t-2 border-accent pt-8">
          <Eyebrow>하위 Topic</Eyebrow>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {childTopicsWithCount.map(({ child, count }) => (
              <TopicCard key={child.id} topic={child} articleCount={count} />
            ))}
          </div>
        </section>
      )}

      {leadArticle && (
        <section className="mt-12 border-t-2 border-accent pt-8">
          <div className="flex items-center gap-3">
            <Eyebrow>이 Topic에서 먼저 읽으면 좋은 글</Eyebrow>
            <PickBadge />
          </div>
          <Link href={`/articles/${leadArticle.slug}`} className="group mt-4 block">
            <h2 className="font-serif text-xl font-bold text-foreground group-hover:text-accent">
              {leadArticle.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              {leadArticle.summary}
            </p>
          </Link>

          {restArticles.length > 0 && (
            <div className="mt-6">
              {restArticles.map((article) => (
                <ArticleCard
                  key={article.slug}
                  slug={article.slug}
                  title={article.title}
                  summary={article.summary}
                  publishedAt={article.published_at}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {childTopics.length === 0 && articles.length === 0 && (
        <p className="mt-12 border-t-2 border-accent pt-8 text-sm text-muted">
          아직 이 Topic에 등록된 Article이 없습니다. 준비되는 대로 이곳에서 볼 수 있습니다.
        </p>
      )}
    </div>
  );
}
