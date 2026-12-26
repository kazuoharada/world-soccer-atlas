import React from 'react';
import type { SoccerDetail } from '../../types/country';
import { RubyText } from '../common/RubyText';

interface SoccerCardProps {
  countryName: string;
  soccer: SoccerDetail;
}

export const SoccerCard: React.FC<SoccerCardProps> = ({ countryName, soccer }) => {
  return (
    <section className="card soccer-section" aria-label={`${countryName}のサッカー情報`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: '0.82rem', opacity: 0.9, fontWeight: 700 }}>
            ⚽ サッカーコーナー
          </div>
          <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>
            <RubyText text={soccer.teamNickname} />
          </h2>
        </div>
        <div
          style={{
            background: 'rgba(255,255,255,0.2)',
            borderRadius: 12,
            padding: '8px 14px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '0.75rem', opacity: 0.92 }}>
            <RubyText text="W{杯|はい}{優勝|ゆうしょう}" />
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 900 }}>
            {soccer.worldCupTitles > 0
              ? `${'⭐'.repeat(soccer.worldCupTitles)} (${soccer.worldCupTitles}回)`
              : 'これからめざす！'}
          </div>
        </div>
      </div>

      <div className="soccer-subgrid">
        <div className="soccer-mini-card">
          <h3 style={{ fontSize: '0.96rem' }}>
            🏟️ <RubyText text="{有名|ゆうめい}なクラブチーム" />
          </h3>
          <ul className="soccer-item-list">
            {soccer.clubs.map((club) => (
              <li key={club.name} className="soccer-item">
                <div className="soccer-item-title">{club.name}</div>
                <div className="soccer-item-note">
                  <RubyText text={club.note} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="soccer-mini-card">
          <h3 style={{ fontSize: '0.96rem' }}>
            🌟 <RubyText text="{有名|ゆうめい}なスター{選手|せんしゅ}" />
          </h3>
          <ul className="soccer-item-list">
            {soccer.players.map((player) => (
              <li key={player.name} className="soccer-item">
                <div className="soccer-item-title">
                  <span>{player.name}</span>
                  <span className="pos-badge">{player.position}</span>
                </div>
                <div className="soccer-item-note">
                  <RubyText text={player.note} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        style={{
          marginTop: 14,
          background: 'rgba(255,255,255,0.16)',
          borderRadius: 12,
          padding: '10px 14px',
          fontSize: '0.93rem',
        }}
      >
        <strong>💡 サッカーまめちしき：</strong>
        <RubyText text={soccer.soccerTrivia} />
      </div>
    </section>
  );
};
