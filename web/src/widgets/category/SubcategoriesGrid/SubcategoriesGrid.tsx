import type { Subcategory } from "@/entities/category";
import { CardsGrid } from "@/shared/ui/CardsGrid/CardsGrid";
import { CountCard } from "@/shared/ui/CountCard/CountCard";

type SubcategoriesGridProps = {
  categoryTitle: string;
  subcategories: Subcategory[];
};

export function SubcategoriesGrid({
  categoryTitle,
  subcategories,
}: SubcategoriesGridProps) {
  return (
    <CardsGrid>
      {subcategories.map((subcategory) => (
        <CountCard
          key={subcategory.title}
          title={subcategory.title}
          wordsCount={subcategory.wordsCount}
          href={`/category/${encodeURIComponent(categoryTitle)}/${encodeURIComponent(subcategory.title)}`}
          progressScope={{ category: categoryTitle, subcategory: subcategory.title }}
        />
      ))}
    </CardsGrid>
  );
}
