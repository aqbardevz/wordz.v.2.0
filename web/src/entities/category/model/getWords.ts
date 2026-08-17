import { API_URL } from "./apiUrl";
import type { Word } from "./types";

export async function getWords(
  categoryTitle: string,
  subcategoryTitle: string,
): Promise<Word[] | null> {
  const res = await fetch(
    `${API_URL}/api/categories/${encodeURIComponent(categoryTitle)}/subcategories/${encodeURIComponent(subcategoryTitle)}/words`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load words");
  return res.json();
}
