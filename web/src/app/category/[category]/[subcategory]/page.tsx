import Link from "next/link";
import { notFound } from "next/navigation";
import { getWords } from "@/entities/category";
import { Container } from "@/shared/ui/Container/Container";
import { WordsTable } from "@/widgets/category/WordsTable";
import styles from "./page.module.css";

export default async function SubcategoryPage({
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
        <Link
          href={`/category/${encodeURIComponent(categoryTitle)}`}
          className={styles.back}
        >
          ← {categoryTitle}
        </Link>
        <h1 className={styles.title}>{subcategoryTitle}</h1>
        <WordsTable
          words={words}
          category={categoryTitle}
          subcategory={subcategoryTitle}
        />
      </Container>
    </div>
  );
}
