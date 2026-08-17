import { Router } from "express";
import { prisma } from "../db";
import { asyncHandler } from "../lib/asyncHandler";

export const catalogRouter = Router();

catalogRouter.get(
  "/categories",
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      include: {
        subcategories: { include: { _count: { select: { words: true } } } },
      },
    });

    res.json(
      categories.map((category) => ({
        title: category.title,
        wordsCount: category.subcategories.reduce(
          (sum, subcategory) => sum + subcategory._count.words,
          0,
        ),
      })),
    );
  }),
);

catalogRouter.get(
  "/words",
  asyncHandler(async (_req, res) => {
    const words = await prisma.word.findMany({
      include: { subcategory: { include: { category: true } } },
    });

    res.json(
      words.map((word) => ({
        word: word.word,
        transcription: word.transcription,
        translation: word.translation,
        category: word.subcategory.category.title,
        subcategory: word.subcategory.title,
      })),
    );
  }),
);

catalogRouter.get(
  "/categories/:category/subcategories",
  asyncHandler(async (req, res) => {
    const category = await prisma.category.findUnique({
      where: { title: req.params.category },
      include: {
        subcategories: { include: { _count: { select: { words: true } } } },
      },
    });

    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    res.json(
      category.subcategories.map((subcategory) => ({
        title: subcategory.title,
        wordsCount: subcategory._count.words,
      })),
    );
  }),
);

catalogRouter.get(
  "/categories/:category/subcategories/:subcategory/words",
  asyncHandler(async (req, res) => {
    const category = await prisma.category.findUnique({
      where: { title: req.params.category },
    });
    if (!category) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    const subcategory = await prisma.subcategory.findUnique({
      where: {
        categoryId_title: {
          categoryId: category.id,
          title: req.params.subcategory,
        },
      },
      include: { words: true },
    });
    if (!subcategory) {
      res.status(404).json({ error: "Subcategory not found" });
      return;
    }

    res.json(
      subcategory.words.map((word) => ({
        word: word.word,
        transcription: word.transcription,
        translation: word.translation,
      })),
    );
  }),
);
