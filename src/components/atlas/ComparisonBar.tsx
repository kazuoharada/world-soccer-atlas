import React from 'react';
import type { JapanComparison } from '../../data/countryRepository';

interface ComparisonBarProps {
  title: string;
  countryName: string;
  formattedValue: string;
  japanFormattedValue: string;
  comparison: JapanComparison;
}

export const ComparisonBar: React.FC<ComparisonBarProps> = ({
  title,
  countryName,
  formattedValue,
  japanFormattedValue,
  comparison,
}) => {
  return (
    <div className="compare-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 800, fontSize: '0.96rem' }}>{title}</span>
        <span className="pill-badge pill-region">{comparison.label}</span>
      </div>

      <div className="compare-bar-row">
        <span style={{ fontSize: '0.82rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {countryName}
        </span>
        <div className="compare-track" aria-hidden="true">
          <div
            className="compare-fill-country"
            style={{ width: `${comparison.countryBarPct}%` }}
          />
        </div>
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: 2 }}>
        {formattedValue}
      </div>

      <div className="compare-bar-row">
        <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>日本</span>
        <div className="compare-track" aria-hidden="true">
          <div
            className="compare-fill-japan"
            style={{ width: `${comparison.japanBarPct}%` }}
          />
        </div>
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: 2 }}>
        {japanFormattedValue}
      </div>
    </div>
  );
};
