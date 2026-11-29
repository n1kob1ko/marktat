import { describe, expect, it } from 'vitest';
import { updateProfileSchema } from './profile.js';
import { withHttps } from './url.js';

describe('withHttps', () => {
  it('ergänzt https:// bei Adressen ohne Schema', () => {
    expect(withHttps('radshop-huber.at')).toBe('https://radshop-huber.at');
    expect(withHttps(' www.radhaus.at/shop ')).toBe('https://www.radhaus.at/shop');
  });

  it('lässt vollständige, leere und fremde Eingaben unverändert', () => {
    expect(withHttps('https://radhaus.at')).toBe('https://radhaus.at');
    expect(withHttps('http://radhaus.at')).toBe('http://radhaus.at');
    expect(withHttps('javascript:alert(1)')).toBe('javascript:alert(1)');
    expect(withHttps('')).toBe('');
    expect(withHttps('kein link')).toBe('kein link');
  });

  it('nimmt im Händlerprofil auch eine Website ohne https:// an', () => {
    expect(updateProfileSchema.parse({ website: 'radshop-huber.at' }).website).toBe('https://radshop-huber.at');
    expect(updateProfileSchema.safeParse({ website: 'http://radshop-huber.at' }).success).toBe(false);
  });
});
