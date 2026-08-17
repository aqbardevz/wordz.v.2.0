export function getWordId(
  category: string,
  subcategory: string,
  word: string,
): string {
  return `${category}::${subcategory}::${word}`;
}
