import { describe, it, expect } from 'vitest';
import countriesBase from './countries-base.json';
import soccerFeatured from './soccer-featured.json';
import type { CountryBase, SoccerDetail } from '../types/country';

describe('World & Soccer data integrity', () => {
  const baseList = countriesBase as CountryBase[];
  const soccerList = soccerFeatured as SoccerDetail[];

  it('contains at least 190 countries with unique ISO codes', () => {
    expect(baseList.length).toBeGreaterThanOrEqual(190);
    const codes = baseList.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('has required fields populated for every country', () => {
    for (const c of baseList) {
      expect(c.code).toMatch(/^[a-z]{2}$/);
      expect(c.name.length).toBeGreaterThan(0);
      expect(c.reading.length).toBeGreaterThan(0);
      expect(c.areaKm2).toBeGreaterThan(0);
      expect(c.population).toBeGreaterThan(0);
      expect(c.wikiUrl).toMatch(/^https:\/\/ja\.wikipedia\.org\/wiki\//);
      expect(c.languages.length).toBeGreaterThan(0);
      expect(c.religions.length).toBeGreaterThan(0);
      expect(c.specialties.length).toBeGreaterThan(0);
    }
  });

  it('links every soccer-featured country to a valid base country', () => {
    const baseCodes = new Set(baseList.map((c) => c.code));
    expect(soccerList.length).toBeGreaterThanOrEqual(35);

    for (const s of soccerList) {
      expect(baseCodes.has(s.code)).toBe(true);
      expect(s.teamNickname.length).toBeGreaterThan(0);
      expect(s.clubs.length).toBeGreaterThan(0);
      expect(s.players.length).toBeGreaterThan(0);
      expect(s.historyNote.length).toBeGreaterThan(0);
    }
  });
});
