import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubcategories } from "@/entities/category";
import { Container } from "@/shared/ui/Container/Container";
import { SubcategoriesGrid } from "@/widgets/category/SubcategoriesGrid";
import styles from "./page.module.css";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryTitle = decodeURIComponent(category);
  const subcategories = await getSubcategories(categoryTitle);

  if (!subcategories) {
    notFound();
  }

  return (
    <div className={styles.page}>
      <Container>
        <Link href="/" className={styles.back}>
          ← All categories
        </Link>
        <h1 className={styles.title}>{categoryTitle}</h1>
        <SubcategoriesGrid
          categoryTitle={categoryTitle}
          subcategories={subcategories}
        />
      </Container>
    </div>
  );
}
