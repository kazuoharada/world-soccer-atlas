import React, { useMemo, useState } from 'react';
import {
  getAllCountries,
  getSoccerFeaturedCountries,
} from '../../data/countryRepository';
import {
  createHintQuizRound,
  pickRandomCountry,
} from '../../domain/quiz/hintQuiz';
import type { Country } from '../../types/country';
import { CountryFlag } from '../common/CountryFlag';
import { CountryNameRuby, RubyText } from '../common/RubyText';

interface HintQuizViewProps {
  initialCountry?: Country | null;
  onSolved: (code: string) => void;
  onOpenCountry: (country: Country) => void;
  onBack: () => void;
}

export const HintQuizView: React.FC<HintQuizViewProps> = ({
  initialCountry,
  onSolved,
  onOpenCountry,
  onBack,
}) => {
  const [poolType, setPoolType] = useState<'soccer' | 'all'>('soccer');

  const [country, setCountry] = useState<Country>(() =>
    initialCountry ?? pickRandomCountry(getSoccerFeaturedCountries())
  );
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [showSecondChar, setShowSecondChar] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);
  const [stamped, setStamped] = useState(false);

  const round = useMemo(() => createHintQuizRound(country), [country]);

  const toggleHint = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const nextQuestion = (nextPoolType: 'soccer' | 'all' = poolType) => {
    const nextPool =
      nextPoolType === 'soccer' ? getSoccerFeaturedCountries() : getAllCountries();
    const nextCountry = pickRandomCountry(nextPool, country.code);
    setCountry(nextCountry);
    setRevealedIds(new Set());
    setShowSecondChar(false);
    setAnswerOpen(false);
    setStamped(false);
  };

  const handleMarkSolved = () => {
    onSolved(country.code);
    setStamped(true);
  };

  return (
    <div className="detail-stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← クイズ選択にもどる
        </button>
        <div className="chip-row">
          <button
            type="button"
            className={`chip ${poolType === 'soccer' ? 'active' : ''}`}
            onClick={() => {
              setPoolType('soccer');
              nextQuestion('soccer');
            }}
          >
            ⚽ サッカー主要国
          </button>
          <button
            type="button"
            className={`chip ${poolType === 'all' ? 'active' : ''}`}
            onClick={() => {
              setPoolType('all');
              nextQuestion('all');
            }}
          >
            🌍 全197か国
          </button>
        </div>
      </div>

      <section className="card">
        <h1 style={{ margin: '0 0 6px', fontSize: '1.3rem' }}>
          👨‍👦 おやこで「ヒントめくりクイズ」
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          ヒントカードをタップして1まいずつめくりながら、どこの国かあてっこしよう！
        </p>

        <div className="hint-grid">
          {round.hints.map((hint) => {
            const isRevealed = revealedIds.has(hint.id);
            return (
              <div
                key={hint.id}
                role="button"
                tabIndex={0}
                className={`hint-card ${isRevealed ? 'revealed' : ''}`}
                onClick={() => toggleHint(hint.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleHint(hint.id);
                  }
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '0.96rem', color: isRevealed ? 'var(--pitch-dark)' : '#0369a1' }}>
                  {hint.icon} ヒント{hint.order}：{hint.title}
                </div>

                {!isRevealed ? (
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    タップしてひらく 👆
                  </div>
                ) : (
                  <div style={{ fontSize: '0.93rem', lineHeight: 1.6 }}>
                    {hint.isFlag ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <CountryFlag code={country.code} name="ヒントの国旗" size="lg" />
                      </div>
                    ) : (
                      <>
                        <div>
                          <RubyText text={hint.body} />
                        </div>
                        {hint.id === 'initial' && hint.extraBody && (
                          <div style={{ marginTop: 6 }}>
                            {showSecondChar ? (
                              <strong>{hint.extraBody}</strong>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ minHeight: 34, padding: '4px 12px', fontSize: '0.82rem' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowSecondChar(true);
                                }}
                              >
                                2文字めも見る
                              </button>
                            )}
                          </div>
                        )}
                        {hint.id !== 'initial' && hint.extraBody && (
                          <div style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                            <RubyText text={hint.extraBody} />
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 10 }}>
          {!answerOpen ? (
            <button
              type="button"
              className="btn btn-primary"
              style={{ fontSize: '1.05rem', padding: '12px 26px' }}
              onClick={() => setAnswerOpen(true)}
            >
              🎉 こたえを見る！
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              style={{ fontSize: '1.05rem', padding: '12px 26px' }}
              onClick={() => nextQuestion()}
            >
              ➡️ つぎのもんだいへ
            </button>
          )}
        </div>

        {answerOpen && (
          <div
            className="card"
            style={{
              marginTop: 16,
              background: 'var(--pitch-soft)',
              borderColor: 'var(--pitch)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--pitch-dark)' }}>
              せいかいは…
            </div>
            <div style={{ margin: '10px 0' }}>
              <CountryFlag code={country.code} name={country.name} size="lg" />
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900 }}>
              <CountryNameRuby name={country.name} reading={country.reading} />
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 14 }}>
              首都：{country.capital}
              {country.soccer ? ` ／ ⚽ ${country.soccer.teamNickname}` : ''}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-gold"
                onClick={handleMarkSolved}
                disabled={stamped}
              >
                {stamped ? '⭐ スタンプをおしたよ！' : '⭐ せいかい！スタンプをおす'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onOpenCountry(country)}
              >
                📖 この国のずかんを見る
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
