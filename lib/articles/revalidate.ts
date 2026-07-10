import { revalidatePath, revalidateTag } from "next/cache";
import { ARTICLES_CACHE_TAG } from "@/lib/repository/article-cache";
import { getAllTopicsSync } from "@/lib/repository/topics";

export async function revalidateArticlePages(slug: string): Promise<void> {
  revalidateTag(ARTICLES_CACHE_TAG, "max");

  revalidatePath("/", "layout");
  revalidatePath(`/articles/${slug}`);
  revalidatePath("/topics", "layout");

  for (const topic of getAllTopicsSync()) {
    revalidatePath(`/topics/${topic.slug}`);
  }

  revalidatePath("/sitemap.xml");
}
