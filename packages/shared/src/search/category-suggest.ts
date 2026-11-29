import type { CategoryNode } from '../types.js';
import { CATEGORY_KEYWORDS, titleKeywords } from './keywords.js';

/** Ein Vorschlag: die Kette von der Hauptkategorie bis zur wählbaren (untersten) Kategorie */
export type CategorySuggestion = CategoryNode[];

/** Kleinschreibung ohne Umlaute/Akzente, damit „Nähmaschine“, „Naehmaschine“ und „nahmaschine“ gleich zählen */
const fold = (value: string) =>
  value
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');

const words = (value: string) => fold(value).split(/[^a-z0-9]+/).filter((w) => w.length >= 2);

/**
 * Wie gut passt ein Suchwort zu einem Wort der Kategorie? 2 = gleiches Wort, 1 = Anfang oder Wortteil
 * („kinderrad“ → „rad“), 0 = gar nicht.
 */
function match(query: string, word: string): number {
  if (word.length < 2) return 0;
  if (word === query) return 2;
  if (query.length >= 4 && word.startsWith(query)) return 1;
  return word.length >= 4 && (query.startsWith(word) || query.endsWith(word)) ? 1 : 0;
}
const best = (query: string, list: string[]) => list.reduce((max, word) => Math.max(max, match(query, word)), 0);

/**
 * Kategorie-Vorschläge zu einem Suchbegriff oder Titel („Nähmaschine“, „AirPods Pro“): durchsucht die Namen aller
 * Kategorien und die Alltagswörter (CATEGORY_KEYWORDS) und liefert die besten wählbaren Kategorien.
 */
export function suggestCategories(tree: CategoryNode[], text: string, limit = 5): CategorySuggestion[] {
  const queryWords = [...new Set([...words(text), ...titleKeywords(text).flatMap(words)])].slice(0, 12);
  if (!queryWords.length) return [];
  const results: { chain: CategoryNode[]; score: number }[] = [];
  const walk = (nodes: CategoryNode[], chain: CategoryNode[]) => {
    for (const node of nodes) {
      const next = [...chain, node];
      if (node.children.length) {
        walk(node.children, next);
        continue;
      }
      let score = 0;
      next.forEach((part, depth) => {
        const own = depth === next.length - 1;
        const nameWords = words(part.name);
        const keywordWords = (CATEGORY_KEYWORDS[part.path] ?? []).flatMap(words);
        for (const q of queryWords) {
          score += best(q, nameWords) * (own ? 3 : 1);
          score += best(q, keywordWords) * (own ? 4 : 2);
        }
      });
      if (score > 0) results.push({ chain: next, score });
    }
  };
  walk(tree, []);
  return results
    .sort((a, b) => b.score - a.score || a.chain.length - b.chain.length)
    .slice(0, limit)
    .map((r) => r.chain);
}
