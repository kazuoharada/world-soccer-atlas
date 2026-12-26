import { describe, it, expect } from 'vitest';
import { getAllCountries } from '../../data/countryRepository';
import {
  computeCollectionProgress,
  EMPTY_COLLECTION,
  loadCollection,
  markCountrySolved,
  markCountryViewed,
  saveCollection,
} from './collectionStore';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => Array.from(map.keys())[i] ?? null,
    removeItem: (k) => map.delete(k),
    setItem: (k, v) => map.set(k, v),
  };
}

describe('collectionStore', () => {
  it('saves and loads viewed and solved country codes', () => {
    const storage = createMemoryStorage();
    let state = loadCollection(storage);
    expect(state).toEqual(EMPTY_COLLECTION);

    state = markCountryViewed(state, 'jp');
    state = markCountrySolved(state, 'br');
    saveCollection(state, storage);

    const loaded = loadCollection(storage);
    expect(loaded.viewedCodes).toEqual(['jp', 'br']);
    expect(loaded.solvedCodes).toEqual(['br']);
  });

  it('recovers safely when stored JSON is corrupted', () => {
    const storage = createMemoryStorage();
    storage.setItem('world-soccer-atlas:collection:v1', '{broken-json');
    expect(loadCollection(storage)).toEqual(EMPTY_COLLECTION);
  });

  it('computes progress across all countries, soccer featured, and regions', () => {
    const all = getAllCountries();
    let state = markCountryViewed(EMPTY_COLLECTION, 'jp');
    state = markCountrySolved(state, 'br');

    const progress = computeCollectionProgress(all, state);
    expect(progress.viewedCount).toBe(2);
    expect(progress.solvedCount).toBe(1);
    expect(progress.soccerViewedCount).toBe(2);
    expect(progress.soccerSolvedCount).toBe(1);
    expect(progress.byRegion.asia.viewed).toBe(1);
    expect(progress.byRegion['south-america'].solved).toBe(1);
  });
});
