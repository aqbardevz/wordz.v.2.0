"use client";

import { useSyncExternalStore } from "react";
import { getAllCards, isKnown, subscribe } from "@/entities/srs";

type ProgressScope = {
  category: string;
  subcategory?: string;
};

function getServerSnapshot(): number {
  return 0;
}

export function useCategoryKnownCount(scope: ProgressScope): number {
  const { category, subcategory } = scope;

  return useSyncExternalStore(
    subscribe,
    () =>
      getAllCards().filter(
        (card) =>
          card.category === category &&
          (subcategory === undefined || card.subcategory === subcategory) &&
          isKnown(card),
      ).length,
    getServerSnapshot,
  );
}
