export type Grade = "again" | "good" | "easy";

export type CardState = {
  wordId: string;
  category: string;
  subcategory: string;
  repetitions: number;
  easeFactor: number;
  interval: number;
  dueDate: string;
  lastReviewedAt: string;
  lastGrade: Grade;
};
