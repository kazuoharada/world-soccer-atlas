import React, { useState } from 'react';
import type {
  ChoiceQuizCategory,
  ChoiceQuizDifficulty,
} from '../../domain/quiz/choiceQuiz';
import type { Country } from '../../types/country';
import { ChoiceQuizView } from './ChoiceQuizView';
import { HintQuizView } from './HintQuizView';

interface QuizHubProps {
  preselectedHintCountry?: Country | null;
  onClearPreselected: () => void;
  onSolved: (code: string) => void;
  onOpenCountry: (country: Country) => void;
}

type QuizScreen =
  | { kind: 'hub' }
  | { kind: 'hint'; initialCountry?: Country | null }
  | { kind: 'choice'; category: ChoiceQuizCategory; difficulty: ChoiceQuizDifficulty };

export const QuizHub: React.FC<QuizHubProps> = ({
  preselectedHintCountry,
  onClearPreselected,
  onSolved,
  onOpenCountry,
}) => {
  const [screen, setScreen] = useState<QuizScreen>(() =>
    preselectedHintCountry
      ? { kind: 'hint', initialCountry: preselectedHintCountry }
      : { kind: 'hub' }
  );
  const [difficulty, setDifficulty] = useState<ChoiceQuizDifficulty>('easy');

  if (screen.kind === 'hint') {
    return (
      <HintQuizView
        initialCountry={screen.initialCountry}
        onSolved={onSolved}
        onOpenCountry={onOpenCountry}
        onBack={() => {
          onClearPreselected();
          setScreen({ kind: 'hub' });
        }}
      />
    );
  }

  if (screen.kind === 'choice') {
    return (
      <ChoiceQuizView
        category={screen.category}
        difficulty={screen.difficulty}
        onSolved={onSolved}
        onOpenCountry={onOpenCountry}
        onBack={() => setScreen({ kind: 'hub' })}
      />
    );
  }

  return (
    <div className="detail-stack">
      <section className="card">
        <h1 style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>❓ クイズであそぼう！</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.94rem' }}>
          おやこでヒントを出しあうモードと、ひとりでチャレンジできる4たくクイズがあるよ。
        </p>
      </section>

      <div className="quiz-mode-grid">
        <section className="card" style={{ borderColor: '#f59e0b', background: 'linear-gradient(180deg, #ffffff 0%, #fffbeb 100%)' }}>
          <div style={{ fontSize: '2rem' }}>👨‍👦</div>
          <h2 style={{ margin: '6px 0', fontSize: '1.2rem' }}>
            おやこで「ヒントめくりクイズ」
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            頭文字・面積・人口・通貨・特産物・有名サッカー選手などのヒントを1まいずつめくって出題！子どもが出題者、親が回答者になっても楽しいよ。
          </p>
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => setScreen({ kind: 'hint' })}
          >
            🎯 ヒントめくりクイズをはじめる
          </button>
        </section>

        <section className="card" style={{ borderColor: 'var(--pitch)', background: 'linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%)' }}>
          <div style={{ fontSize: '2rem' }}>⚽</div>
          <h2 style={{ margin: '6px 0', fontSize: '1.2rem' }}>
            ひとりで4たくクイズ（5もん）
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            むずかしさをえらんで、すきなジャンルにチャレンジしよう！
          </p>

          <div className="chip-row" style={{ marginBottom: 14 }}>
            <button
              type="button"
              className={`chip ${difficulty === 'easy' ? 'active' : ''}`}
              onClick={() => setDifficulty('easy')}
            >
              かんたん（サッカー主要国）
            </button>
            <button
              type="button"
              className={`chip ${difficulty === 'all' ? 'active' : ''}`}
              onClick={() => setDifficulty('all')}
            >
              むずかしい（全197か国）
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                setScreen({ kind: 'choice', category: 'flag', difficulty })
              }
            >
              🚩 国旗あてクイズ
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                setScreen({ kind: 'choice', category: 'soccer', difficulty: 'easy' })
              }
            >
              ⚽ サッカー（選手・チーム）から国あて
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                setScreen({ kind: 'choice', category: 'fact', difficulty })
              }
            >
              📘 首都・面積・特産物から国あて
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
