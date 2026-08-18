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
        lastGrade: card.lastGrade,
      })),
      studyLog: Object.fromEntries(
        studyLogs.map((entry) => [entry.date, entry.count]),
      ),
    });
  }),
);

type CatalogWord = {
  word: string;
  transcription: string;
  translation: string;
  category: string;
  subcategory: string;
  wordId: string;
};

async function loadCatalog(): Promise<CatalogWord[]> {
  const words = await prisma.word.findMany({
    include: { subcategory: { include: { category: true } } },
    orderBy: [
      { subcategory: { category: { id: "asc" } } },
      { subcategory: { id: "asc" } },
      { id: "asc" },
    ],
  });

  return words.map((word) => {
    const category = word.subcategory.category.title;
    const subcategory = word.subcategory.title;
    return {
      word: word.word,
      transcription: word.transcription,
      translation: word.translation,
      category,
      subcategory,
      wordId: `${category}::${subcategory}::${word.word}`,
    };
  });
}

// Computes what *would* be due / still-to-learn right now, with no cap
// applied — used both to freeze a new daily batch and to report the true
// backlog size (independent of what's actually shown today).
function splitDueAndToLearn(
  allCards: { wordId: string; repetitions: number; dueDate: string }[],
  catalog: CatalogWord[],
  todayIso: string,
) {
  const catalogByWordId = new Map(catalog.map((word) => [word.wordId, word]));

  const allDue = allCards
    .filter((card) => card.repetitions >= 1 && card.dueDate <= todayIso)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0))
    .map((card) => catalogByWordId.get(card.wordId))
    .filter((word) => word !== undefined);

  const learnedWordIds = new Set(
    allCards.filter((card) => card.repetitions >= 1).map((card) => card.wordId),
  );
  const allToLearn = catalog.filter((word) => !learnedWordIds.has(word.wordId));

  return { allDue, allToLearn };
}

srsRouter.get(
  "/today",
  asyncHandler(async (req, res) => {
    const deviceId = req.deviceId!;
    const todayIso = toIsoDate(new Date());

    const [device, catalog] = await Promise.all([
      prisma.device.findUniqueOrThrow({ where: { id: deviceId } }),
      loadCatalog(),
    ]);
    const catalogByWordId = new Map(catalog.map((word) => [word.wordId, word]));

    let batchItems = await prisma.dailyBatchItem.findMany({
      where: { deviceId, date: todayIso },
      orderBy: { position: "asc" },
    });

    // First time today's batch is requested: freeze it. Every later call
    // this same day reuses these exact rows — the pool never grows or
    // backfills mid-day, no matter how many words get resolved.
    if (batchItems.length === 0) {
      const allCards = await prisma.card.findMany({ where: { deviceId } });
      const { allDue, allToLearn } = splitDueAndToLearn(
        allCards,
        catalog,
        todayIso,
      );

      const dueSlice = allDue.slice(0, device.dailyWordsLimit);
      const remainingSlots = Math.max(0, device.dailyWordsLimit - dueSlice.length);
      const newSlice = allToLearn.slice(0, remainingSlots);

      const rows = [
        ...dueSlice.map((word, index) => ({
          deviceId,
          date: todayIso,
          wordId: word.wordId,
          kind: "due",
          position: index,
        })),
        ...newSlice.map((word, index) => ({
          deviceId,
          date: todayIso,
          wordId: word.wordId,
          kind: "new",
          position: dueSlice.length + index,
        })),
      ];

      if (rows.length > 0) {
        await prisma.dailyBatchItem.createMany({ data: rows });
      }

      batchItems = await prisma.dailyBatchItem.findMany({
        where: { deviceId, date: todayIso },
        orderBy: { position: "asc" },
      });
    }

    const batchWordIds = batchItems.map((item) => item.wordId);
    const batchCards = await prisma.card.findMany({
      where: { deviceId, wordId: { in: batchWordIds } },
    });
    const cardsByWordId = new Map(batchCards.map((card) => [card.wordId, card]));

    const due: (CatalogWord & { status: string; lastGrade: string | null })[] = [];
    const newWords: (CatalogWord & { status: string; lastGrade: string | null })[] =
      [];

    for (const item of batchItems) {
      const details = catalogByWordId.get(item.wordId);
      if (!details) continue;

      const card = cardsByWordId.get(item.wordId);
      // "Done" means: touched today AND it actually graduated (repetitions
      // >= 1) — an "again" grade today keeps it pending, so it stays live
      // in today's rotation instead of silently disappearing.
      const touchedToday = card?.lastReviewedAt === todayIso;
      const status = touchedToday && card!.repetitions >= 1 ? "done" : "pending";
      const lastGrade = touchedToday ? card!.lastGrade : null;

      const entry = { ...details, status, lastGrade };
      (item.kind === "due" ? due : newWords).push(entry);
    }

    // Backlog totals are live (not frozen) — "how much more is waiting
    // beyond today's fixed pool", shown on the completion screen.
    const allCardsNow = await prisma.card.findMany({ where: { deviceId } });
    const { allDue: liveDue, allToLearn: liveToLearn } = splitDueAndToLearn(
      allCardsNow,
      catalog,
      todayIso,
    );

    res.json({
      due,
      new: newWords,
      dailyWordsLimit: device.dailyWordsLimit,
      dueBacklogTotal: liveDue.length,
      toLearnBacklogTotal: liveToLearn.length,
    });
  }),
);

srsRouter.get(
  "/settings",
  asyncHandler(async (req, res) => {
    const device = await prisma.device.findUniqueOrThrow({
      where: { id: req.deviceId! },
    });
    res.json({ dailyWordsLimit: device.dailyWordsLimit });
  }),
);

srsRouter.patch(
  "/settings",
  asyncHandler(async (req, res) => {
    const { dailyWordsLimit } = req.body ?? {};
    if (
      typeof dailyWordsLimit !== "number" ||
      !Number.isInteger(dailyWordsLimit) ||
      dailyWordsLimit < 1 ||
      dailyWordsLimit > 200
    ) {
      res.status(400).json({ error: "Invalid dailyWordsLimit" });
      return;
    }

    const device = await prisma.device.update({
      where: { id: req.deviceId! },
      data: { dailyWordsLimit },
    });

    res.json({ dailyWordsLimit: device.dailyWordsLimit });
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
      lastGrade,
    } = req.body ?? {};

    if (
      typeof category !== "string" ||
      typeof subcategory !== "string" ||
      typeof repetitions !== "number" ||
      typeof easeFactor !== "number" ||
      typeof interval !== "number" ||
      typeof dueDate !== "string" ||
      typeof lastReviewedAt !== "string" ||
      (lastGrade !== "again" && lastGrade !== "good" && lastGrade !== "easy")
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
        lastGrade,
      },
      update: {
        category,
        subcategory,
        repetitions,
        easeFactor,
        interval,
        dueDate,
        lastReviewedAt,
        lastGrade,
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
      lastGrade: card.lastGrade,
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
