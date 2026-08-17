import type { Category } from "@/entities/category";
import { CardsGrid } from "@/shared/ui/CardsGrid/CardsGrid";
import { CountCard } from "@/shared/ui/CountCard/CountCard";

type CategoriesGridProps = {
  categories: Category[];
};

export function CategoriesGrid({ categories }: CategoriesGridProps) {
  return (
    <CardsGrid>
      {categories.map((category) => (
        <CountCard
          key={category.title}
          title={category.title}
          wordsCount={category.wordsCount}
          href={`/category/${encodeURIComponent(category.title)}`}
          progressScope={{ category: category.title }}
        />
      ))}
    </CardsGrid>
  );
}
