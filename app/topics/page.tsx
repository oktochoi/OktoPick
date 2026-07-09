import type { Metadata } from "next";
import Link from "next/link";
import { repository } from "@/lib/repository";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = {
  title: "Topics",
  description: "옥토픽의 전체 Topic 구조를 살펴봅니다.",
};

async function GrandchildTopics({ parentSlug }: { parentSlug: string }) {
  const children = await repository.getChildTopics(parentSlug);
  if (children.length === 0) return null;

  const items = await Promise.all(
    children.map(async (child) => ({
      child,
      count: (await repository.getArticlesByTopic(child.slug)).length,
    })),
  );

  return (
    <ul className="mt-2 space-y-2 pl-4 text-sm">
      {items.map(({ child, count }) => (
        <li key={child.id}>
          <Link href={`/topics/${child.slug}`} className="text-muted hover:text-accent">
            {child.name}
          </Link>
          <span className="ml-2 text-xs text-muted">Article {count}건</span>
        </li>
      ))}
    </ul>
  );
}

async function ChildTopics({ parentSlug }: { parentSlug: string }) {
  const children = await repository.getChildTopics(parentSlug);
  if (children.length === 0) return null;

  return (
    <ul className="mt-4 space-y-3 pl-4">
      {children.map((child) => (
        <li key={child.id}>
          <Link
            href={`/topics/${child.slug}`}
            className="font-medium text-foreground hover:text-accent"
          >
            {child.name}
          </Link>
          <span className="ml-2 text-xs text-muted">{child.description}</span>
          <GrandchildTopics parentSlug={child.slug} />
        </li>
      ))}
    </ul>
  );
}

export default async function TopicsPage() {
  const allTopics = await repository.getAllTopics();
  const topLevelTopics = allTopics.filter((topic) => topic.parentSlug === null);

  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <Eyebrow>Topics</Eyebrow>
      <h1 className="mt-3 font-serif text-2xl font-bold text-foreground">전체 Topic 구조</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
        옥토픽은 대주제 → 중주제 → 소주제로 이어지는 Topic Tree로 콘텐츠를 정리합니다.
      </p>

      <div className="mt-10 space-y-10">
        {topLevelTopics.map((topic) => (
          <section key={topic.id} className="border-t-2 border-accent pt-6">
            <Link
              href={`/topics/${topic.slug}`}
              className="font-serif text-lg font-bold text-foreground hover:text-accent"
            >
              {topic.name}
            </Link>
            <p className="mt-1 text-sm text-muted">{topic.description}</p>
            <ChildTopics parentSlug={topic.slug} />
          </section>
        ))}
      </div>
    </div>
  );
}
