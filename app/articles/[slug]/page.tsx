import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { repository } from "@/lib/repository";
import { extractToc } from "@/lib/content/toc";
import { TopicBreadcrumb } from "@/components/topic/TopicBreadcrumb";
import { ArticleRenderer } from "@/components/article/ArticleRenderer";
import { TableOfContents } from "@/components/article/TableOfContents";
import { SourceList } from "@/components/article/SourceList";
import { ArticleCard } from "@/components/article/ArticleCard";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { formatDate } from "@/lib/format";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await repository.getAllArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await repository.getArticleBySlug(slug);
  if (!article) return {};

  const title = article.seo_title.trim() || article.title;
  const description = article.seo_description.trim() || article.summary;

  return {
    title,
    description,
    keywords: article.keywords,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: article.published_at,
      modifiedTime: article.updated_at ?? undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await repository.getArticleBySlug(slug);
  if (!article) notFound();

  const breadcrumbItems = await repository.resolveTopicBreadcrumb(article.topic_path);
  const tocEntries = extractToc(article.content_blocks);

  return (
    <div className="mx-auto max-w-[760px] px-6 py-14">
      <TopicBreadcrumb items={breadcrumbItems} />

      <h1 className="mt-4 font-serif text-2xl leading-snug font-bold text-balance text-foreground sm:text-3xl">
        {article.title}
      </h1>

      <p className="mt-3 text-xs text-muted">
        {formatDate(article.published_at)} 발행
        {article.updated_at && <> · {formatDate(article.updated_at)} 수정</>}
      </p>

      <p className="mt-5 text-base leading-relaxed text-muted">{article.summary}</p>

      <p className="mt-6 border-l-4 border-accent pl-4 text-base font-medium text-foreground">
        {article.core_question}
      </p>

      <div className="mt-12 border-t-2 border-accent pt-10">
        {tocEntries.length > 0 && (
          <div className="mb-10">
            <TableOfContents entries={tocEntries} />
          </div>
        )}
        <ArticleRenderer blocks={article.content_blocks} tocEntries={tocEntries} />
      </div>

      <SourceList sources={article.sources} />

      {article.related_articles.length > 0 && (
        <section className="mt-16 border-t-2 border-accent pt-8">
          <Eyebrow>관련 Article</Eyebrow>
          <div className="mt-4">
            {article.related_articles.map((related) => (
              <ArticleCard
                key={related.slug}
                slug={related.slug}
                title={related.title}
                summary={related.summary}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
