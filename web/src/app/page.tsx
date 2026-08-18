import { getCategories } from "@/entities/category";
import { Container } from "@/shared/ui/Container/Container";
import { ActivityHeatmap } from "@/widgets/main/ActivityHeatmap";
import { CategoriesGrid } from "@/widgets/main/CategoriesGrid";
import { StatsOverview } from "@/widgets/main/StatsOverview";
import { StudyCta } from "@/widgets/main/StudyCta";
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
        <StudyCta />
        <StatsOverview totalWords={totalWords} />
        <ActivityHeatmap />
        <section>
          <h2 className={styles.sectionTitle}>Categories</h2>
          <CategoriesGrid categories={categories} />
        </section>
      </Container>
    </div>
  );
}
