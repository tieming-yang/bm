import type { AR } from "@/app/(works)/ar/data";

/** Keep an available selection, or choose the first collection with characters. */
export function resolveARCollectionSelection(collections: AR[], selectedId: string | null): AR | null {
  return collections.find((collection) => collection.id === selectedId && collection.items.length > 0)
    ?? collections.find((collection) => collection.items.length > 0)
    ?? null;
}
