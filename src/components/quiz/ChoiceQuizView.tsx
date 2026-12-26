import React, { useMemo, useState } from 'react';
import {
  getAllCountries,
  getSoccerFeaturedCountries,
} from '../../data/countryRepository';
import {
  generateChoiceQuizSet,
  type ChoiceQuizCategory,
  type ChoiceQuizDifficulty,
} from '../../domain/quiz/choiceQuiz';
import type { Country } from '../../types/country';
import { CountryFlag } from '../common/CountryFlag';
import { CountryNameRuby, RubyText } from '../common/RubyText';

interface ChoiceQuizViewProps {
  category: ChoiceQuizCategory;
  difficulty: ChoiceQuizDifficulty;
  onSolved: (code: string) => void;
  onOpenCountry: (country: Country) => void;
  onBack: () => void;
}

const CATEGORY_TITLE: Record<ChoiceQuizCategory, string> = {
  flag: '🚩 国旗あてクイズ',
  soccer: '⚽ サッカーから国あてクイズ',
  fact: '📘 国のとくちょうクイズ',
};

export const ChoiceQuizView: React.FC<ChoiceQuizViewProps> = ({
  category,
  difficulty,
  onSolved,
  onOpenCountry,
  onBack,
}) => {
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => {
    const pool =
      category === 'soccer' || difficulty === 'easy'
        ? getSoccerFeaturedCountries()
        : getAllCountries();
    return generateChoiceQuizSet(pool, category, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, difficulty, seed]);

  const [index, setIndex] = useState(0);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [solvedCountries, setSolvedCountries] = useState<Country[]>([]);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  const handleSelect = (choice: Country) => {
    if (selectedCode) return;
    setSelectedCode(choice.code);
    if (choice.code === current.answer.code) {
      onSolved(choice.code);
      setSolvedCountries((prev) => [...prev, choice]);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelectedCode(null);
    }
  };

  const handleRetry = () => {
    setSeed((s) => s + 1);
    setIndex(0);
    setSelectedCode(null);
    setSolvedCountries([]);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="detail-stack">
        <section className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.4rem' }}>
            {solvedCountries.length >= 4 ? '🏆' : solvedCountries.length >= 2 ? '🎉' : '⚽'}
          </div>
          <h1 style={{ margin: '8px 0' }}>
            {questions.length}もん中 {solvedCountries.length}もん せいかい！
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            せいかいした国はマイずかんに ⭐ スタンプがついたよ！
          </p>

          {solvedCountries.length > 0 && (
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', margin: '16px 0' }}>
              {solvedCountries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onOpenCountry(c)}
                >
                  <CountryFlag code={c.code} name={c.name} size="sm" />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>
            <button type="button" className="btn btn-primary" onClick={handleRetry}>
              🔁 もういちどチャレンジ
            </button>
            <button type="button" className="btn btn-outline" onClick={onBack}>
              ← クイズ選択にもどる
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="detail-stack">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← やめる
        </button>
        <span className="pill-badge pill-soccer">
          {CATEGORY_TITLE[category]} （{index + 1} / {questions.length}）
        </span>
      </div>

      <section className="card" style={{ textAlign: 'center' }}>
        {current.showFlag && (
          <div style={{ marginBottom: 14 }}>
            <CountryFlag
              code={current.answer.code}
              name="もんだいの国旗"
              size="xl"
            />
          </div>
        )}

        <h1 style={{ margin: '0 0 8px', fontSize: '1.22rem', lineHeight: 1.6 }}>
          <RubyText text={current.prompt} />
        </h1>
        {current.subPrompt && (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
            <RubyText text={current.subPrompt} />
          </div>
        )}

        <div className="choice-grid">
          {current.choices.map((choice) => {
            const isAnswered = selectedCode !== null;
            const isCorrect = choice.code === current.answer.code;
            const isPicked = choice.code === selectedCode;

            let cls = 'choice-btn';
            if (isAnswered) {
              if (isCorrect) cls += ' correct';
              else if (isPicked) cls += ' wrong';
            }

            return (
              <button
                key={choice.code}
                type="button"
                className={cls}
                disabled={isAnswered}
                onClick={() => handleSelect(choice)}
              >
                <span>
                  <CountryNameRuby name={choice.name} reading={choice.reading} />
                </span>
                {isAnswered && (
                  <CountryFlag code={choice.code} name={choice.name} size="sm" />
                )}
              </button>
            );
          })}
        </div>

        {selectedCode && (
          <div style={{ marginTop: 18 }}>
            <div
              style={{
                fontWeight: 900,
                fontSize: '1.1rem',
                color: selectedCode === current.answer.code ? 'var(--pitch-dark)' : 'var(--coral)',
                marginBottom: 10,
              }}
            >
              {selectedCode === current.answer.code
                ? `⭕ せいかい！「${current.answer.name}」だよ！`
                : `❌ ざんねん！せいかいは「${current.answer.name}」だよ`}
            </div>
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              {index + 1 >= questions.length ? '🏆 けっかを見る' : '➡️ つぎのもんだい'}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
