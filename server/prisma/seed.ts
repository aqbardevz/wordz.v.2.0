import { PrismaClient } from "@prisma/client";
import raw from "./seed-data/3000_words.json";
import { categoryTranslations, subcategoryTranslations } from "./translations";

const prisma = new PrismaClient();

type RawWord = {
  word: string;
  transcription: string;
  translation: string;
  category: string;
};

async function main() {
  const wordsByCategory = raw as Record<string, RawWord[]>;

  await prisma.word.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();

  for (const [categoryKey, words] of Object.entries(wordsByCategory)) {
    const categoryTitle = categoryTranslations[categoryKey] ?? categoryKey;
    const category = await prisma.category.create({
      data: { title: categoryTitle },
    });

    const subcategoryIdByTitle = new Map<string, string>();
    for (const raw of words) {
      const subcategoryTitle =
        subcategoryTranslations[raw.category] ?? raw.category;
      if (!subcategoryIdByTitle.has(subcategoryTitle)) {
        const subcategory = await prisma.subcategory.create({
          data: { title: subcategoryTitle, categoryId: category.id },
        });
        subcategoryIdByTitle.set(subcategoryTitle, subcategory.id);
      }
    }

    await prisma.word.createMany({
      data: words.map((raw) => ({
        word: raw.word,
        transcription: raw.transcription,
        translation: raw.translation,
        subcategoryId: subcategoryIdByTitle.get(
          subcategoryTranslations[raw.category] ?? raw.category,
        )!,
      })),
    });

    console.log(`Seeded "${categoryTitle}": ${words.length} words`);
  }

  const [categoryCount, subcategoryCount, wordCount] = await Promise.all([
    prisma.category.count(),
    prisma.subcategory.count(),
    prisma.word.count(),
  ]);
  console.log(
    `Done: ${categoryCount} categories, ${subcategoryCount} subcategories, ${wordCount} words`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
