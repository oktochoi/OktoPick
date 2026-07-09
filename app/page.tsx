import Link from "next/link";
import type { Metadata } from "next";
import { repository } from "@/lib/repository";
import { ArticleCard } from "@/components/article/ArticleCard";
import { TopicCard } from "@/components/topic/TopicCard";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PickBadge } from "@/components/ui/PickBadge";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "OKTO PICK — 옥토가 고른 것",
  description: "여러 분야에서 실제로 던져진 질문에 답을 쌓아가는 지식 아카이브, 옥토픽.",
};

export default async function HomePage() {
  const [featured, growingTopics, latestArticlesRaw] = await Promise.all([
    repository.getFeaturedArticle(),
    repository.getGrowingTopics(),
    repository.getLatestArticles(6),
  ]);

  const latestArticles = latestArticlesRaw
    .filter((article) => article.slug !== featured?.slug)
    .slice(0, 5);

  const growingTopicsWithCount = await Promise.all(
    growingTopics.map(async (topic) => ({
      topic,
      articleCount: (await repository.getArticlesByTopic(topic.slug)).length,
    })),
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <section>
        <p className="text-sm text-muted">
          <span className="font-medium text-accent">OKTO PICK</span> — 옥토가 고른 것
        </p>
        <h1 className="mt-3 max-w-2xl text-2xl leading-snug font-bold text-balance text-foreground sm:text-3xl">
          옥토가 실제로 마주친 질문에, 하나씩 답을 쌓아가는 자리입니다.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          하나의 분야만 다루지 않습니다. 여러 주제를 실험하고, 반응이 있는 주제부터
          Topic Tree 안에서 더 깊어집니다.
        </p>
      </section>

      {featured && (
        <section className="mt-16 border-t-2 border-accent pt-10">
          <div className="flex items-center gap-3">
            <Eyebrow>지금 가장 깊게 다룬 글</Eyebrow>
            <PickBadge />
          </div>
          <Link href={`/articles/${featured.slug}`} className="group mt-4 block">
            <h2 className="font-serif text-xl leading-snug font-bold text-balance text-foreground group-hover:text-accent sm:text-2xl">
              {featured.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              {featured.summary}
            </p>
            <p className="mt-3 text-xs text-muted">{formatDate(featured.published_at)}</p>
          </Link>
        </section>
      )}

      {growingTopics.length > 0 && (
        <section className="mt-16 border-t-2 border-accent pt-10">
          <div className="flex items-baseline justify-between gap-4">
            <Eyebrow>지금 성장 중인 Topic</Eyebrow>
            <Link href="/topics" className="text-sm text-muted hover:text-foreground">
              전체 Topic 보기
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {growingTopicsWithCount.map(({ topic, articleCount }) => (
              <TopicCard key={topic.id} topic={topic} articleCount={articleCount} />
            ))}
          </div>
        </section>
      )}

      {latestArticles.length > 0 && (
        <section className="mt-16 border-t-2 border-accent pt-10">
          <Eyebrow>최근 글</Eyebrow>
          <div className="mt-2">
            {latestArticles.map((article) => (
              <ArticleCard
                key={article.slug}
                slug={article.slug}
                title={article.title}
                summary={article.summary}
                publishedAt={article.published_at}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
