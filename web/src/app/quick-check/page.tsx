import { getAllWords } from "@/entities/category";
import { Container } from "@/shared/ui/Container/Container";
import { QuickCheck } from "@/widgets/study/QuickCheck";
import styles from "./page.module.css";

export default async function QuickCheckPage() {
  const words = await getAllWords();

  return (
    <div className={styles.page}>
      <Container>
        <QuickCheck words={words} backHref="/" />
      </Container>
    </div>
  );
}
