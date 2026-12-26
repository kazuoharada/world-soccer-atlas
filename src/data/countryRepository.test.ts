import { describe, it, expect } from 'vitest';
import {
  compareMetricToJapan,
  formatAreaJa,
  formatPopulationJa,
  getAllCountries,
  getCountryByCode,
  getSoccerFeaturedCountries,
  JAPAN_AREA_KM2,
  searchCountries,
} from './countryRepository';

describe('countryRepository', () => {
  it('merges soccer details onto matching base countries', () => {
    const jp = getCountryByCode('jp');
    expect(jp).toBeDefined();
    expect(jp?.name).toBe('日本');
    expect(jp?.soccer?.teamNickname).toBe('サムライブルー');

    const br = getCountryByCode('br');
    expect(br?.soccer?.worldCupTitles).toBe(5);
  });

  it('searches by Japanese name, hiragana reading, player name, and club name', () => {
    expect(searchCountries({ query: 'にほん' }).some((c) => c.code === 'jp')).toBe(true);
    expect(searchCountries({ query: 'メッシ' }).some((c) => c.code === 'ar')).toBe(true);
    expect(searchCountries({ query: 'バルセロナ' }).some((c) => c.code === 'es')).toBe(true);
    expect(searchCountries({ query: 'ハーランド' }).some((c) => c.code === 'no')).toBe(true);
  });

  it('filters by region and soccerOnly flag', () => {
    const southAmericaSoccer = searchCountries({ region: 'south-america', soccerOnly: true });
    expect(southAmericaSoccer.length).toBeGreaterThanOrEqual(5);
    expect(southAmericaSoccer.every((c) => c.region === 'south-america' && Boolean(c.soccer))).toBe(true);
    expect(getSoccerFeaturedCountries().length).toBeLessThan(getAllCountries().length);
  });

  it('computes Japan comparison labels cleanly', () => {
    expect(compareMetricToJapan(JAPAN_AREA_KM2, JAPAN_AREA_KM2).label).toBe('日本とほぼおなじ');
    expect(compareMetricToJapan(JAPAN_AREA_KM2 * 22.5, JAPAN_AREA_KM2).label).toBe('日本の約23倍');
    expect(compareMetricToJapan(JAPAN_AREA_KM2 / 4, JAPAN_AREA_KM2).label).toBe('日本の約4分の1');
  });

  it('formats area and population in child-friendly Japanese', () => {
    expect(formatPopulationJa(124000000)).toBe('約1億2,400万人');
    expect(formatPopulationJa(5000000)).toBe('約500万人');
    expect(formatAreaJa(377975)).toBe('約37.8万km²');
    expect(formatAreaJa(450)).toBe('約450km²');
  });
});
