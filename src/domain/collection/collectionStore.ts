import type { Country, RegionId } from '../../types/country';

export const STORAGE_KEY = 'world-soccer-atlas:collection:v1';

export interface CollectionState {
  viewedCodes: string[];
  solvedCodes: string[];
}

export const EMPTY_COLLECTION: CollectionState = {
  viewedCodes: [],
  solvedCodes: [],
};

export function loadCollection(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): CollectionState {
  if (!storage) return { ...EMPTY_COLLECTION };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_COLLECTION };
    const parsed = JSON.parse(raw) as Partial<CollectionState>;
    return {
      viewedCodes: Array.isArray(parsed.viewedCodes)
        ? parsed.viewedCodes.filter((x): x is string => typeof x === 'string')
        : [],
      solvedCodes: Array.isArray(parsed.solvedCodes)
        ? parsed.solvedCodes.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { ...EMPTY_COLLECTION };
  }
}

export function saveCollection(
  state: CollectionState,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function markCountryViewed(state: CollectionState, code: string): CollectionState {
  const norm = code.toLowerCase();
  if (state.viewedCodes.includes(norm)) return state;
  return {
    ...state,
    viewedCodes: [...state.viewedCodes, norm],
  };
}

export function markCountrySolved(state: CollectionState, code: string): CollectionState {
  const norm = code.toLowerCase();
  const viewedCodes = state.viewedCodes.includes(norm)
    ? state.viewedCodes
    : [...state.viewedCodes, norm];
  const solvedCodes = state.solvedCodes.includes(norm)
    ? state.solvedCodes
    : [...state.solvedCodes, norm];
  return { viewedCodes, solvedCodes };
}

export interface CollectionProgress {
  totalCountries: number;
  viewedCount: number;
  solvedCount: number;
  soccerTotal: number;
  soccerViewedCount: number;
  soccerSolvedCount: number;
  byRegion: Record<RegionId, { total: number; viewed: number; solved: number }>;
}

export function computeCollectionProgress(
  allCountries: Country[],
  state: CollectionState
): CollectionProgress {
  const viewedSet = new Set(state.viewedCodes);
  const solvedSet = new Set(state.solvedCodes);

  const byRegion: Record<RegionId, { total: number; viewed: number; solved: number }> = {
    asia: { total: 0, viewed: 0, solved: 0 },
    europe: { total: 0, viewed: 0, solved: 0 },
    africa: { total: 0, viewed: 0, solved: 0 },
    'north-america': { total: 0, viewed: 0, solved: 0 },
    'south-america': { total: 0, viewed: 0, solved: 0 },
    oceania: { total: 0, viewed: 0, solved: 0 },
  };

  let viewedCount = 0;
  let solvedCount = 0;
  let soccerTotal = 0;
  let soccerViewedCount = 0;
  let soccerSolvedCount = 0;

  for (const c of allCountries) {
    const isViewed = viewedSet.has(c.code);
    const isSolved = solvedSet.has(c.code);

    byRegion[c.region].total += 1;
    if (isViewed) {
      viewedCount += 1;
      byRegion[c.region].viewed += 1;
    }
    if (isSolved) {
      solvedCount += 1;
      byRegion[c.region].solved += 1;
    }
    if (c.soccer) {
      soccerTotal += 1;
      if (isViewed) soccerViewedCount += 1;
      if (isSolved) soccerSolvedCount += 1;
    }
  }

  return {
    totalCountries: allCountries.length,
    viewedCount,
    solvedCount,
    soccerTotal,
    soccerViewedCount,
    soccerSolvedCount,
    byRegion,
  };
}
