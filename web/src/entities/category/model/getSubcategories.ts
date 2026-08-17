import { API_URL } from "./apiUrl";
import type { Subcategory } from "./types";

export async function getSubcategories(
  categoryTitle: string,
): Promise<Subcategory[] | null> {
  const res = await fetch(
    `${API_URL}/api/categories/${encodeURIComponent(categoryTitle)}/subcategories`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load subcategories");
  return res.json();
}
