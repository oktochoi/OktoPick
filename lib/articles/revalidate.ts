import { revalidatePath } from "next/cache";
import { getAllTopicsSync } from "@/lib/repository/topics";

export async function revalidateArticlePages(slug: string): Promise<void> {
  revalidatePath(`/articles/${slug}`);
  revalidatePath("/");
  revalidatePath("/topics");

  for (const topic of getAllTopicsSync()) {
    revalidatePath(`/topics/${topic.slug}`);
  }

  revalidatePath("/sitemap.xml");
}
