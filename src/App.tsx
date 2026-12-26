import React, { useEffect, useMemo, useState } from 'react';
import { getCountryByCode } from './data/countryRepository';
import {
  EMPTY_COLLECTION,
  loadCollection,
  markCountrySolved,
  markCountryViewed,
  saveCollection,
  type CollectionState,
} from './domain/collection/collectionStore';
import type { Country } from './types/country';
import { BottomNav, type AppTab } from './components/common/BottomNav';
import { WorldMapView } from './components/map/WorldMapView';
import { CountryDetail } from './components/atlas/CountryDetail';
import { QuizHub } from './components/quiz/QuizHub';
import { CollectionView } from './components/collection/CollectionView';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('map');
  const [showRuby, setShowRuby] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    () => getCountryByCode('jp')!
  );
  const [preselectedHintCountry, setPreselectedHintCountry] = useState<Country | null>(null);
  const [collection, setCollection] = useState<CollectionState>(() => loadCollection());

  useEffect(() => {
    saveCollection(collection);
  }, [collection]);

  const solvedSet = useMemo(() => new Set(collection.solvedCodes), [collection.solvedCodes]);

  const handleOpenCountry = (country: Country) => {
    setSelectedCountry(country);
    setCollection((prev) => markCountryViewed(prev, country.code));
    setActiveTab('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSolved = (code: string) => {
    setCollection((prev) => markCountrySolved(prev, code));
  };

  const handleStartHintQuizForCountry = (country: Country) => {
    setPreselectedHintCountry(country);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetCollection = () => {
    setCollection(EMPTY_COLLECTION);
  };

  return (
    <div className="app-shell" data-ruby={showRuby ? 'on' : 'off'}>
      <header className="app-header">
        <div className="app-header-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => setActiveTab('map')}
          >
            <span className="brand-logo" aria-hidden="true">⚽</span>
            <span>
              <span className="brand-title">ワールドサッカーずかん</span>
              <span className="brand-sub">せかいの国旗 × サッカーで学ぼう！</span>
            </span>
          </button>

          <button
            type="button"
            className={`ruby-toggle ${showRuby ? 'active' : ''}`}
            onClick={() => setShowRuby((v) => !v)}
            aria-pressed={showRuby}
          >
            ふりがな {showRuby ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      <BottomNav activeTab={activeTab} onChange={(tab) => {
        if (tab !== 'quiz') setPreselectedHintCountry(null);
        setActiveTab(tab);
      }} />

      <main className="app-main">
        {activeTab === 'map' && (
          <WorldMapView
            onOpenCountry={handleOpenCountry}
            solvedCodes={solvedSet}
          />
        )}

        {activeTab === 'detail' && (
          <CountryDetail
            country={selectedCountry}
            isSolved={solvedSet.has(selectedCountry.code)}
            onBackToMap={() => setActiveTab('map')}
            onStartHintQuizForCountry={handleStartHintQuizForCountry}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizHub
            preselectedHintCountry={preselectedHintCountry}
            onClearPreselected={() => setPreselectedHintCountry(null)}
            onSolved={handleSolved}
            onOpenCountry={handleOpenCountry}
          />
        )}

        {activeTab === 'collection' && (
          <CollectionView
            collection={collection}
            onOpenCountry={handleOpenCountry}
            onResetCollection={handleResetCollection}
          />
        )}
      </main>
    </div>
  );
};
