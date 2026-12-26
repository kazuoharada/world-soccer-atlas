import countriesBaseRaw from './countries-base.json';
import soccerFeaturedRaw from './soccer-featured.json';
import type { Country, CountryBase, RegionId, SoccerDetail } from '../types/country';

export const JAPAN_AREA_KM2 = 377975;
export const JAPAN_POPULATION = 124000000;

const soccerByCode = new Map<string, SoccerDetail>(
  (soccerFeaturedRaw as SoccerDetail[]).map((s) => [s.code, s])
);

const allCountries: Country[] = (countriesBaseRaw as CountryBase[]).map((base) => {
  const soccer = soccerByCode.get(base.code);
  return soccer ? { ...base, soccer } : base;
});

const countryByCode = new Map<string, Country>(allCountries.map((c) => [c.code, c]));
const countryByNumericCode = new Map<string, Country>(
  allCountries.filter((c) => c.numericCode).map((c) => [c.numericCode, c])
);

export function getAllCountries(): Country[] {
  return allCountries;
}

export function getSoccerFeaturedCountries(): Country[] {
  return allCountries.filter((c) => Boolean(c.soccer));
}

export function getCountryByCode(code: string): Country | undefined {
  return countryByCode.get(code.toLowerCase());
}

export function getCountryByNumericCode(numericCode: string): Country | undefined {
  const padded = numericCode.padStart(3, '0');
  return countryByNumericCode.get(padded);
}

export interface SearchFilterOptions {
  query?: string;
  region?: RegionId | 'all';
  soccerOnly?: boolean;
}

function normalizeSearch(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

export function searchCountries(options: SearchFilterOptions): Country[] {
  const q = normalizeSearch(options.query ?? '');
  return allCountries.filter((c) => {
    if (options.region && options.region !== 'all' && c.region !== options.region) {
      return false;
    }
    if (options.soccerOnly && !c.soccer) {
      return false;
    }
    if (!q) return true;

    const haystacks = [
      c.name,
      c.reading,
      c.englishName,
      c.capital,
      c.capitalReading,
      c.soccer?.teamNickname ?? '',
      ...(c.soccer?.clubs.map((cl) => cl.name) ?? []),
      ...(c.soccer?.players.map((pl) => pl.name) ?? []),
    ];
    return haystacks.some((h) => normalizeSearch(h).includes(q));
  });
}

export interface JapanComparison {
  ratio: number;
  label: string;
  countryBarPct: number;
  japanBarPct: number;
}

export function compareMetricToJapan(value: number, japanValue: number): JapanComparison {
  const ratio = value / japanValue;
  let label: string;

  if (Math.abs(ratio - 1) < 0.08) {
    label = '日本とほぼおなじ';
  } else if (ratio >= 10) {
    label = `日本の約${Math.round(ratio)}倍`;
  } else if (ratio >= 1) {
    label = `日本の約${ratio.toFixed(1)}倍`;
  } else if (ratio >= 0.1) {
    const denom = Math.max(2, Math.round(1 / ratio));
    label = `日本の約${denom}分の1`;
  } else {
    const denom = Math.round(1 / ratio);
    label = `日本の約${denom.toLocaleString('ja-JP')}分の1`;
  }

  // Logarithmic scale bar so both tiny and huge countries look clear visually
  const maxVal = Math.max(value, japanValue);
  const countryBarPct = Math.max(6, Math.round((Math.log10(value + 10) / Math.log10(maxVal + 10)) * 100));
  const japanBarPct = Math.max(6, Math.round((Math.log10(japanValue + 10) / Math.log10(maxVal + 10)) * 100));

  return { ratio, label, countryBarPct, japanBarPct };
}

export function formatPopulationJa(pop: number): string {
  if (pop >= 100000000) {
    const oku = Math.floor(pop / 100000000);
    const man = Math.round((pop % 100000000) / 10000);
    return man > 0 ? `約${oku}億${man.toLocaleString('ja-JP')}万人` : `約${oku}億人`;
  }
  if (pop >= 10000) {
    return `約${Math.round(pop / 10000).toLocaleString('ja-JP')}万人`;
  }
  return `約${pop.toLocaleString('ja-JP')}人`;
}

export function formatAreaJa(areaKm2: number): string {
  if (areaKm2 >= 10000) {
    return `約${(areaKm2 / 10000).toFixed(1)}万km²`;
  }
  return `約${areaKm2.toLocaleString('ja-JP')}km²`;
}
