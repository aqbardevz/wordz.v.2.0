export type Category = {
  title: string;
  wordsCount: number;
};

export type Subcategory = {
  title: string;
  wordsCount: number;
};

export type Word = {
  word: string;
  transcription: string;
  translation: string;
};

export type WordWithLocation = Word & {
  category: string;
  subcategory: string;
};
