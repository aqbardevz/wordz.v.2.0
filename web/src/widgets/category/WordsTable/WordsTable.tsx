"use client";

import type { Word } from "@/entities/category";
import { getCard, getWordId, isKnown, useSrsReady } from "@/entities/srs";
import styles from "./WordsTable.module.css";

type WordsTableProps = {
  words: Word[];
  category: string;
  subcategory: string;
};

export function WordsTable({ words, category, subcategory }: WordsTableProps) {
  // Subscribes to the SRS store so rows light up green as soon as card
  // state is hydrated (and live, if a word gets marked known elsewhere).
  useSrsReady();

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Word</th>
            <th>Transcription</th>
            <th>Translation</th>
          </tr>
        </thead>
        <tbody>
          {words.map((word, index) => {
            const card = getCard(getWordId(category, subcategory, word.word));
            const known = card ? isKnown(card) : false;

            return (
              <tr key={`${word.word}-${index}`}>
                <td className={known ? styles.known : undefined}>
                  {word.word}
                </td>
                <td className={styles.transcription}>{word.transcription}</td>
                <td>{word.translation}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
