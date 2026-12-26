import React from 'react';
import {
  compareMetricToJapan,
  formatAreaJa,
  formatPopulationJa,
  JAPAN_AREA_KM2,
  JAPAN_POPULATION,
} from '../../data/countryRepository';
import { REGION_LABELS, type Country } from '../../types/country';
import { CountryFlag } from '../common/CountryFlag';
import { CountryNameRuby, RubyText } from '../common/RubyText';
import { ComparisonBar } from './ComparisonBar';
import { SoccerCard } from './SoccerCard';

interface CountryDetailProps {
  country: Country;
  isSolved: boolean;
  onBackToMap: () => void;
  onStartHintQuizForCountry: (country: Country) => void;
}

export const CountryDetail: React.FC<CountryDetailProps> = ({
  country,
  isSolved,
  onBackToMap,
  onStartHintQuizForCountry,
}) => {
  const areaComp = compareMetricToJapan(country.areaKm2, JAPAN_AREA_KM2);
  const popComp = compareMetricToJapan(country.population, JAPAN_POPULATION);
  const foods = country.soccer?.foodAndCulture ?? country.specialties;
  const historyText = country.soccer?.historyNote ?? country.summary;

  return (
    <div className="detail-stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-outline" onClick={onBackToMap}>
          ← せかい地図にもどる
        </button>
        <button
          type="button"
          className="btn btn-gold"
          onClick={() => onStartHintQuizForCountry(country)}
        >
          ❓ この国でおやこクイズを出す
        </button>
      </div>

      <section className="card detail-hero">
        <CountryFlag code={country.code} name={country.name} size="lg" />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <span className="pill-badge pill-region">
              {REGION_LABELS[country.region].label}
            </span>
            {country.soccer && (
              <span className="pill-badge pill-soccer">⚽ サッカー主要国</span>
            )}
            {isSolved && (
              <span
                className="pill-badge"
                style={{ background: 'var(--gold-soft)', color: '#92400e' }}
              >
                ⭐ クイズせいかい！
              </span>
            )}
          </div>
          <h1 className="detail-title">
            <CountryNameRuby name={country.name} reading={country.reading} />
          </h1>
          <div className="detail-en">
            {country.englishName} ／ 首都：
            <CountryNameRuby name={country.capital} reading={country.capitalReading} />
          </div>
        </div>
      </section>

      {country.soccer ? (
        <SoccerCard countryName={country.name} soccer={country.soccer} />
      ) : (
        <section className="card" style={{ background: '#f8fbf9', borderColor: '#cde7d8' }}>
          <div style={{ fontWeight: 800, color: 'var(--pitch-dark)' }}>
            ⚽ サッカーメモ
          </div>
          <p style={{ margin: '6px 0 0', fontSize: '0.94rem' }}>
            <RubyText
              text={`${country.name}のサッカー{代表|だいひょう}や{有名|ゆうめい}{選手|せんしゅ}を、おうちの{人|ひと}といっしょにしらべてみよう！`}
            />
          </p>
        </section>
      )}

      <section className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem' }}>
          📊 <RubyText text="{日本|にほん}とくらべてみよう" />
        </h2>
        <div className="stats-grid">
          <ComparisonBar
            title="📐 広さ（面積）"
            countryName={country.name}
            formattedValue={formatAreaJa(country.areaKm2)}
            japanFormattedValue={formatAreaJa(JAPAN_AREA_KM2)}
            comparison={areaComp}
          />
          <ComparisonBar
            title="👥 人の数（人口）"
            countryName={country.name}
            formattedValue={formatPopulationJa(country.population)}
            japanFormattedValue={formatPopulationJa(JAPAN_POPULATION)}
            comparison={popComp}
          />
        </div>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem' }}>
          📘 <RubyText text="{国|くに}のステータス" />
        </h2>
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-label">🔤 さいしょの文字（よみ）</div>
            <div className="stat-value">
              「{country.reading.slice(0, 1)}」（{country.reading}）
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">💰 お金（通貨）</div>
            <div className="stat-value">{country.currency}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">💬 ことば（言語）</div>
            <div className="stat-value">{country.languages.join('・')}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">🕊️ 主な宗教</div>
            <div className="stat-value">{country.religions.join('・')}</div>
          </div>
        </div>

        <div className="stat-box" style={{ marginTop: 12 }}>
          <div className="stat-label">🍽️ 特産物・有名なもの・文化</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            {foods.map((item) => (
              <span
                key={item}
                className="pill-badge"
                style={{ background: '#ffffff', border: '1px solid var(--border)', color: 'var(--text)' }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="card">
        <h2 style={{ margin: '0 0 8px', fontSize: '1.15rem' }}>
          📜 <RubyText text="{歴史|れきし}・{文化|ぶんか}メモ" />
        </h2>
        <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.8 }}>
          <RubyText text={historyText} />
        </p>

        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            ※ 外部サイトがひらきます（おとなといっしょにみてね）
          </span>
          <a
            href={country.wikiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ textDecoration: 'none' }}
          >
            🔗 Wikipediaでもっとしらべる
          </a>
        </div>
      </section>
    </div>
  );
};
