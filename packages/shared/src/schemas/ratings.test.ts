import { describe, expect, it } from 'vitest';
import { rateSchema, ratingReplySchema, RATING_CONTACT_MESSAGE } from './ratings.js';

const comment = (text: string) => rateSchema.safeParse({ stars: 5, comment: text });

describe('Bewertungen ohne Kontaktdaten', () => {
  it('lehnt Telefonnummern und E-Mail-Adressen im Kommentar ab', () => {
    for (const text of ['Sehr nett. Tel 0664 1234567', 'Ruf an: +43 664/123 45 67', 'Mail: max@beispiel.at']) {
      const result = comment(text);
      expect(result.success, text).toBe(false);
      expect(result.error?.issues[0]?.message).toBe(RATING_CONTACT_MESSAGE);
    }
    expect(ratingReplySchema.safeParse({ body: 'Danke! 0699 12345678' }).success).toBe(false);
  });

  it('lässt Datum, Preise und kurze Zahlen zu', () => {
    for (const text of ['Abgeholt am 27.11.2026, alles bestens', 'Preis € 1.299 war fair', 'Top, 5 von 5, 2 Stück gekauft']) {
      expect(comment(text).success, text).toBe(true);
    }
  });
});
