"use client";

import {
  IoBookOutline,
  IoCheckmarkCircleOutline,
  IoFlameOutline,
} from "react-icons/io5";
import { useProgress } from "@/entities/progress";
import { CardsGrid } from "@/shared/ui/CardsGrid/CardsGrid";
import { StatCard } from "@/shared/ui/StatCard/StatCard";

type StatsOverviewProps = {
  totalWords: number;
};

export function StatsOverview({ totalWords }: StatsOverviewProps) {
  const { knownWords, streakDays } = useProgress();
  const remainingWords = totalWords - knownWords;

  return (
    <CardsGrid>
      <StatCard
        icon={<IoCheckmarkCircleOutline />}
        label="Words known"
        value={knownWords}
        accent="green"
      />
      <StatCard
        icon={<IoBookOutline />}
        label="Words to learn"
        value={remainingWords}
        accent="blue"
      />
      <StatCard
        icon={<IoFlameOutline />}
        label="Day streak"
        value={streakDays}
        accent="amber"
      />
    </CardsGrid>
  );
}
