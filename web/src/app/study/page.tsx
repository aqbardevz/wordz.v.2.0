import { Container } from "@/shared/ui/Container/Container";
import { DailySession } from "@/widgets/study/DailySession";
import { DailySettingsButton } from "@/widgets/study/DailySettingsButton";
import styles from "./page.module.css";

export default function StudyPage() {
  return (
    <div className={styles.page}>
      <DailySettingsButton />
      <Container>
        <DailySession />
      </Container>
    </div>
  );
}
