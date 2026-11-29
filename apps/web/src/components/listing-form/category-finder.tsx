'use client';

import { useId, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@marktat/ui';
import { suggestCategories, type CategoryNode } from '@marktat/shared';

/**
 * Kategorie per Stichwort finden („Nähmaschine“, „AirPods“), statt sich durch 37 Hauptkategorien und drei Ebenen
 * zu klicken. Ohne Suchwort schlägt sie Kategorien zum Titel vor, solange noch keine gewählt ist.
 */
export function CategoryFinder({
  categories,
  title,
  hasCategory,
  onPick,
}: {
  categories: CategoryNode[];
  title: string;
  hasCategory: boolean;
  onPick: (chain: CategoryNode[]) => void;
}) {
  const id = useId();
  const [query, setQuery] = useState('');
  const text = query.trim() || (hasCategory ? '' : title.trim());
  const suggestions = useMemo(() => (text.length >= 2 ? suggestCategories(categories, text, 4) : []), [categories, text]);
  const pick = (chain: CategoryNode[]) => {
    onPick(chain);
    setQuery('');
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-ink-900">
        Kategorie suchen
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
        <Input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // Enter wählt den ersten Vorschlag, statt das ganze Formular abzuschicken
            if (e.key === 'Enter') {
              e.preventDefault();
              if (suggestions[0]) pick(suggestions[0]);
            }
          }}
          placeholder="z. B. Nähmaschine, Kinderwagen, Laptop"
          autoComplete="off"
          enterKeyHint="search"
          aria-describedby={`${id}-hint`}
          className="pl-10"
        />
      </div>
      <p id={`${id}-hint`} className="text-sm text-ink-500">
        Oder wähle unten Schritt für Schritt.
      </p>
      {suggestions.length ? (
        <div className="space-y-1.5" role="group" aria-label={query.trim() ? 'Passende Kategorien' : 'Vorschläge zu deinem Titel'}>
          {!query.trim() ? <p className="text-sm font-medium text-ink-700">Passt eine dieser Kategorien?</p> : null}
          <ul className="flex flex-col gap-1.5">
            {suggestions.map((chain) => {
              const leaf = chain.at(-1)!;
              return (
                <li key={leaf.id}>
                  <button
                    type="button"
                    onClick={() => pick(chain)}
                    className="tap w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-left text-sm hover:border-brand-500 hover:bg-brand-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                  >
                    <span className="font-semibold text-ink-950">{leaf.name}</span>
                    <span className="block text-ink-500">{chain.slice(0, -1).map((n) => n.name).join(' › ')}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : query.trim().length >= 2 ? (
        <p className="text-sm text-ink-600" role="status">
          Keine passende Kategorie gefunden – wähle unten Schritt für Schritt.
        </p>
      ) : null}
    </div>
  );
}
