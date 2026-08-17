import { Router } from "express";
import { prisma } from "../db";
import { asyncHandler } from "../lib/asyncHandler";

export const srsRouter = Router();

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

srsRouter.get(
  "/state",
  asyncHandler(async (req, res) => {
    const deviceId = req.deviceId!;

    const [cards, studyLogs] = await Promise.all([
      prisma.card.findMany({ where: { deviceId } }),
      prisma.studyLogEntry.findMany({ where: { deviceId } }),
    ]);

    res.json({
      cards: cards.map((card) => ({
        wordId: card.wordId,
        category: card.category,
        subcategory: card.subcategory,
        repetitions: card.repetitions,
        easeFactor: card.easeFactor,
        interval: card.interval,
        dueDate: card.dueDate,
        lastReviewedAt: card.lastReviewedAt,
      })),
      studyLog: Object.fromEntries(
        studyLogs.map((entry) => [entry.date, entry.count]),
      ),
    });
  }),
);

srsRouter.put(
  "/cards/:wordId",
  asyncHandler(async (req, res) => {
    const deviceId = req.deviceId!;
    const wordId = req.params.wordId;
    const {
      category,
      subcategory,
      repetitions,
      easeFactor,
      interval,
      dueDate,
      lastReviewedAt,
    } = req.body ?? {};

    if (
      typeof category !== "string" ||
      typeof subcategory !== "string" ||
      typeof repetitions !== "number" ||
      typeof easeFactor !== "number" ||
      typeof interval !== "number" ||
      typeof dueDate !== "string" ||
      typeof lastReviewedAt !== "string"
    ) {
      res.status(400).json({ error: "Invalid card payload" });
      return;
    }

    const card = await prisma.card.upsert({
      where: { deviceId_wordId: { deviceId, wordId } },
      create: {
        deviceId,
        wordId,
        category,
        subcategory,
        repetitions,
        easeFactor,
        interval,
        dueDate,
        lastReviewedAt,
      },
      update: {
        category,
        subcategory,
        repetitions,
        easeFactor,
        interval,
        dueDate,
        lastReviewedAt,
      },
    });

    res.json({
      wordId: card.wordId,
      category: card.category,
      subcategory: card.subcategory,
      repetitions: card.repetitions,
      easeFactor: card.easeFactor,
      interval: card.interval,
      dueDate: card.dueDate,
      lastReviewedAt: card.lastReviewedAt,
    });
  }),
);

srsRouter.post(
  "/study-log/today",
  asyncHandler(async (req, res) => {
    const deviceId = req.deviceId!;
    const date = toIsoDate(new Date());

    const existing = await prisma.studyLogEntry.findUnique({
      where: { deviceId_date: { deviceId, date } },
    });

    const entry = existing
      ? await prisma.studyLogEntry.update({
          where: { id: existing.id },
          data: { count: existing.count + 1 },
        })
      : await prisma.studyLogEntry.create({
          data: { deviceId, date, count: 1 },
        });

    res.json({ date: entry.date, count: entry.count });
  }),
);
