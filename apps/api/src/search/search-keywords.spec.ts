import { describe, expect, it } from 'vitest';
import { CATEGORY_KEYWORDS, listingKeywords, titleKeywords } from './search-keywords.js';

describe('listingKeywords', () => {
  it('sammelt Wörter aus Kategorie und Oberkategorien', () => {
    const words = listingKeywords(['marktplatz', 'marktplatz/baby-kind', 'marktplatz/baby-kind/kinderbekleidung'], false);
    expect(words).toContain('gewand');
    expect(words).toContain('babykleidung');
    expect(words).not.toContain('gratis');
  });

  it('macht Verschenk-Anzeigen über „gratis“ und „geschenkt“ auffindbar', () => {
    expect(listingKeywords([], true)).toEqual(expect.arrayContaining(['gratis', 'geschenkt', 'verschenken']));
  });

  it('enthält nur kleingeschriebene Wörter ohne Leerzeichen (Meilisearch vergleicht ganze Wörter)', () => {
    for (const words of Object.values(CATEGORY_KEYWORDS)) {
      for (const word of words) expect(word, word).toMatch(/^[a-zäöüß-]+$/);
    }
  });
});

describe('titleKeywords', () => {
  it('erkennt Fahrräder an Wortteilen', () => {
    expect(titleKeywords('Trekkingrad KTM Life 28 Zoll')).toEqual(expect.arrayContaining(['fahrrad', 'radl']));
    expect(titleKeywords('E-Bike Cube Touring')).toContain('radl');
    expect(titleKeywords('Kinderräder 16 und 20 Zoll')).toContain('fahrrad');
  });

  it('lässt Wörter, die nur zufällig so enden, aus', () => {
    expect(titleKeywords('Lenkrad VW Golf')).toEqual([]);
    expect(titleKeywords('Grad-Messer')).toEqual([]);
    expect(titleKeywords('Kühlschrank Liebherr')).toEqual(['kühlschrank', 'eiskasten']);
  });

  it('kennt österreichische Wörter', () => {
    expect(titleKeywords('Kleiderkasten weiß')).toContain('kastl');
    expect(titleKeywords('Tourenski 170 cm')).toContain('schi');
  });
});
