import { notFound } from "next/navigation";
import { getWords } from "@/entities/category";
import { Container } from "@/shared/ui/Container/Container";
import { StudySession } from "@/widgets/study/StudySession";
import styles from "./page.module.css";

export default async function LearnPage({
  params,
}: {
  params: Promise<{ category: string; subcategory: string }>;
}) {
  const { category, subcategory } = await params;
  const categoryTitle = decodeURIComponent(category);
  const subcategoryTitle = decodeURIComponent(subcategory);
  const words = await getWords(categoryTitle, subcategoryTitle);

  if (!words) {
    notFound();
  }

  return (
    <div className={styles.page}>
      <Container>
        <StudySession
          category={categoryTitle}
          subcategory={subcategoryTitle}
          words={words}
          backHref={`/category/${encodeURIComponent(categoryTitle)}/${encodeURIComponent(subcategoryTitle)}`}
        />
      </Container>
    </div>
  );
}
