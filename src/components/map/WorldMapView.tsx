import React, { useMemo, useState } from 'react';
import {
  getSoccerFeaturedCountries,
  searchCountries,
} from '../../data/countryRepository';
import { REGION_LABELS, type Country, type RegionId } from '../../types/country';
import { CountryFlag } from '../common/CountryFlag';
import { CountryNameRuby, RubyText } from '../common/RubyText';
import { InteractiveMap } from './InteractiveMap';

interface WorldMapViewProps {
  onOpenCountry: (country: Country) => void;
  solvedCodes: Set<string>;
}

const REGION_KEYS: RegionId[] = [
  'asia',
  'europe',
  'south-america',
  'north-america',
  'africa',
  'oceania',
];

export const WorldMapView: React.FC<WorldMapViewProps> = ({
  onOpenCountry,
  solvedCodes,
}) => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<RegionId | 'all'>('all');
  const [soccerOnly, setSoccerOnly] = useState(false);
  const [previewCountry, setPreviewCountry] = useState<Country | null>(null);

  const soccerCountries = useMemo(() => getSoccerFeaturedCountries(), []);
  const filteredCountries = useMemo(
    () => searchCountries({ query, region, soccerOnly }),
    [query, region, soccerOnly]
  );

  return (
    <div>
      <div className="map-wrapper">
        <InteractiveMap
          regionFilter={region}
          selectedCountry={previewCountry}
          soccerCountries={soccerCountries}
          onSelectCountry={(c) => setPreviewCountry(c)}
        />
        <div className="map-preview-bar">
          {previewCountry ? (
            <>
              <div className="map-preview-info">
                <CountryFlag
                  code={previewCountry.code}
                  name={previewCountry.name}
                  size="md"
                />
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                    <CountryNameRuby
                      name={previewCountry.name}
                      reading={previewCountry.reading}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                    <span className="pill-badge pill-region">
                      {REGION_LABELS[previewCountry.region].label}
                    </span>
                    {previewCountry.soccer && (
                      <span className="pill-badge pill-soccer">
                        ⚽ <RubyText text={previewCountry.soccer.teamNickname} />
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenCountry(previewCountry)}
              >
                📖 ずかんをみる
              </button>
            </>
          ) : (
            <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
              ⚽ マークや{` `}
              <RubyText text="{地図|ちず}の{国|くに}をタップしてみてね！" />
            </div>
          )}
        </div>
      </div>

      <div className="filter-panel card">
        <div className="search-row">
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="国名・ひらがな・選手名・クラブ名でさがす（例：メッシ、ぶらじる）"
            aria-label="国や選手をさがす"
          />
          <button
            type="button"
            className={`chip soccer-chip ${soccerOnly ? 'active' : ''}`}
            onClick={() => setSoccerOnly((v) => !v)}
          >
            ⚽ サッカー{soccerOnly ? '主要国のみON' : '主要国だけ'}
          </button>
        </div>

        <div className="chip-row" role="group" aria-label="地域フィルター">
          <button
            type="button"
            className={`chip ${region === 'all' ? 'active' : ''}`}
            onClick={() => setRegion('all')}
          >
            ぜんせかい
          </button>
          {REGION_KEYS.map((r) => (
            <button
              key={r}
              type="button"
              className={`chip ${region === r ? 'active' : ''}`}
              onClick={() => setRegion(r)}
            >
              {REGION_LABELS[r].label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 10, fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 700 }}>
        みつかった国：{filteredCountries.length}か国
      </div>

      <div className="country-grid">
        {filteredCountries.map((c) => (
          <button
            key={c.code}
            type="button"
            className={`country-card-btn ${c.soccer ? 'has-soccer' : ''}`}
            onClick={() => onOpenCountry(c)}
          >
            <div className="country-card-top">
              <CountryFlag code={c.code} name={c.name} size="sm" />
              <div style={{ display: 'flex', gap: 4 }}>
                {c.soccer && <span title="サッカー詳細あり">⚽</span>}
                {solvedCodes.has(c.code) && <span title="クイズ正解済み">⭐</span>}
              </div>
            </div>
            <div className="country-card-name">
              <CountryNameRuby name={c.name} reading={c.reading} />
            </div>
            <div className="country-card-sub">
              {REGION_LABELS[c.region].label}
              {c.soccer ? ` ・ ${c.soccer.players[0].name.split('（')[0]}` : ''}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
