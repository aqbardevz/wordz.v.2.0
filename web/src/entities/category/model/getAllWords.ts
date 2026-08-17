import { API_URL } from "./apiUrl";
import type { WordWithLocation } from "./types";

export async function getAllWords(): Promise<WordWithLocation[]> {
  const res = await fetch(`${API_URL}/api/words`);
  if (!res.ok) throw new Error("Failed to load words");
  return res.json();
}
