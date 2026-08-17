import Link from "next/link";
import { getCategories } from "@/entities/category";
import { Container } from "@/shared/ui/Container/Container";
import { ActivityHeatmap } from "@/widgets/main/ActivityHeatmap";
import { CategoriesGrid } from "@/widgets/main/CategoriesGrid";
import { StatsOverview } from "@/widgets/main/StatsOverview";
import styles from "./page.module.css";

export default async function Home() {
  const categories = await getCategories();
  const totalWords = categories.reduce(
    (sum, category) => sum + category.wordsCount,
    0,
  );

  return (
    <div className={styles.page}>
      <Container className={styles.sections}>
        <StatsOverview totalWords={totalWords} />
        <ActivityHeatmap />
        <section>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Categories</h2>
            <Link href="/quick-check" className={styles.quickCheckButton}>
              Quick check
            </Link>
          </div>
          <CategoriesGrid categories={categories} />
        </section>
      </Container>
    </div>
  );
}
