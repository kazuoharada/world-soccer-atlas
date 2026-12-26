import { describe, it, expect } from 'vitest';
import { getCountryByCode } from '../../data/countryRepository';
import { createHintQuizRound, pickRandomCountry } from './hintQuiz';

describe('hintQuiz', () => {
  it('generates 6 ordered hints including initial letters and soccer hint for featured country', () => {
    const br = getCountryByCode('br')!;
    const round = createHintQuizRound(br);

    expect(round.hints).toHaveLength(6);
    expect(round.hints[0].body).toContain('ぶ');
    expect(round.hints[0].extraBody).toContain('ぶら');
    expect(round.hints[4].id).toBe('soccer');
    expect(round.hints[4].body).toContain('カナリア');
    expect(round.hints[5].isFlag).toBe(true);
  });

  it('falls back to capital/summary hint when country has no soccer detail', () => {
    const np = getCountryByCode('np')!;
    const round = createHintQuizRound(np);

    expect(round.hints).toHaveLength(6);
    expect(round.hints[4].id).toBe('capital');
    expect(round.hints[4].body).toContain(np.capital);
  });

  it('avoids repeating the excluded country when pool has multiple countries', () => {
    const jp = getCountryByCode('jp')!;
    const br = getCountryByCode('br')!;
    const picked = pickRandomCountry([jp, br], 'jp', () => 0);
    expect(picked.code).toBe('br');
  });
});
