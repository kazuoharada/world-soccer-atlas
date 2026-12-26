import React, { useMemo, useState } from 'react';
import { getAllCountries } from '../../data/countryRepository';
import {
  computeCollectionProgress,
  type CollectionState,
} from '../../domain/collection/collectionStore';
import { REGION_LABELS, type Country, type RegionId } from '../../types/country';
import { CountryFlag } from '../common/CountryFlag';
import { CountryNameRuby } from '../common/RubyText';

interface CollectionViewProps {
  collection: CollectionState;
  onOpenCountry: (country: Country) => void;
  onResetCollection: () => void;
}

const REGION_ORDER: RegionId[] = [
  'asia',
  'europe',
  'south-america',
  'north-america',
  'africa',
  'oceania',
];

export const CollectionView: React.FC<CollectionViewProps> = ({
  collection,
  onOpenCountry,
  onResetCollection,
}) => {
  const [filter, setFilter] = useState<'all' | 'soccer' | 'solved'>('all');
  const allCountries = useMemo(() => getAllCountries(), []);
  const progress = useMemo(
    () => computeCollectionProgress(allCountries, collection),
    [allCountries, collection]
  );

  const viewedSet = useMemo(() => new Set(collection.viewedCodes), [collection.viewedCodes]);
  const solvedSet = useMemo(() => new Set(collection.solvedCodes), [collection.solvedCodes]);

  const list = useMemo(() => {
    return allCountries.filter((c) => {
      if (filter === 'soccer') return Boolean(c.soccer);
      if (filter === 'solved') return solvedSet.has(c.code);
      return true;
    });
  }, [allCountries, filter, solvedSet]);

  return (
    <div className="detail-stack">
      <section className="card">
        <h1 style={{ margin: '0 0 12px', fontSize: '1.35rem' }}>🏆 マイずかんコレクション</h1>
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-label">📖 しらべた国</div>
            <div className="stat-value">
              {progress.viewedCount} / {progress.totalCountries} か国
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.round((progress.viewedCount / progress.totalCountries) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-label">⭐ クイズでせいかい</div>
            <div className="stat-value">
              {progress.solvedCount} / {progress.totalCountries} か国
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.round((progress.solvedCount / progress.totalCountries) * 100)}%`,
                  background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                }}
              />
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-label">⚽ サッカー主要国</div>
            <div className="stat-value">
              {progress.soccerViewedCount} / {progress.soccerTotal} か国（せいかい{' '}
              {progress.soccerSolvedCount}）
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.round((progress.soccerViewedCount / progress.soccerTotal) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 10px', fontSize: '1.08rem' }}>🌍 地域ごとのたっせい率</h2>
        <div className="stats-grid">
          {REGION_ORDER.map((r) => {
            const st = progress.byRegion[r];
            const pct = st.total > 0 ? Math.round((st.viewed / st.total) * 100) : 0;
            return (
              <div key={r} className="stat-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700 }}>
                  <span>{REGION_LABELS[r].label}</span>
                  <span>
                    {st.viewed} / {st.total}
                  </span>
                </div>
                <div className="progress-bar-track">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${pct}%`, background: REGION_LABELS[r].color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              ぜんぶ ({allCountries.length})
            </button>
            <button
              type="button"
              className={`chip ${filter === 'soccer' ? 'active' : ''}`}
              onClick={() => setFilter('soccer')}
            >
              ⚽ サッカー主要国 ({progress.soccerTotal})
            </button>
            <button
              type="button"
              className={`chip ${filter === 'solved' ? 'active' : ''}`}
              onClick={() => setFilter('solved')}
            >
              ⭐ せいかい済み ({progress.solvedCount})
            </button>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            style={{ fontSize: '0.82rem', minHeight: 36, padding: '4px 12px' }}
            onClick={() => {
              if (window.confirm('あつめたスタンプをさいしょにもどしますか？')) {
                onResetCollection();
              }
            }}
          >
            リセット
          </button>
        </div>

        <div className="stamp-grid">
          {list.map((c) => {
            const isViewed = viewedSet.has(c.code);
            const isSolved = solvedSet.has(c.code);
            return (
              <button
                key={c.code}
                type="button"
                className={`stamp-tile ${isViewed ? '' : 'unseen'} ${isSolved ? 'solved' : ''}`}
                onClick={() => onOpenCountry(c)}
              >
                {isSolved && <span className="stamp-star" aria-label="クイズ正解">⭐</span>}
                <CountryFlag code={c.code} name={c.name} size="sm" />
                <div style={{ fontSize: '0.78rem', fontWeight: 700, lineHeight: 1.25 }}>
                  <CountryNameRuby name={c.name} reading={c.reading} />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
