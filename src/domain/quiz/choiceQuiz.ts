import {
  compareMetricToJapan,
  JAPAN_AREA_KM2,
} from '../../data/countryRepository';
import { REGION_LABELS, type Country } from '../../types/country';

export type ChoiceQuizCategory = 'flag' | 'soccer' | 'fact';
export type ChoiceQuizDifficulty = 'easy' | 'all';

export interface ChoiceQuizQuestion {
  id: string;
  category: ChoiceQuizCategory;
  answer: Country;
  prompt: string;
  subPrompt?: string;
  showFlag: boolean;
  choices: Country[];
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestion(
  answer: Country,
  pool: Country[],
  category: ChoiceQuizCategory,
  index: number,
  rng: () => number
): ChoiceQuizQuestion {
  const distractors = shuffle(
    pool.filter((c) => c.code !== answer.code),
    rng
  ).slice(0, 3);

  const choices = shuffle([answer, ...distractors], rng);

  if (category === 'flag') {
    return {
      id: `q-${index}-${answer.code}`,
      category,
      answer,
      prompt: 'この国旗はどこの国でしょう？',
      showFlag: true,
      choices,
    };
  }

  if (category === 'soccer' && answer.soccer) {
    const player = answer.soccer.players[0];
    const club = answer.soccer.clubs[0];
    return {
      id: `q-${index}-${answer.code}`,
      category,
      answer,
      prompt: `代表愛称「${answer.soccer.teamNickname}」、選手「${player.name}」で有名な国はどこ？`,
      subPrompt: club ? `有名クラブ：${club.name}` : undefined,
      showFlag: false,
      choices,
    };
  }

  // fact category
  const areaComp = compareMetricToJapan(answer.areaKm2, JAPAN_AREA_KM2);
  const foods = answer.soccer?.foodAndCulture ?? answer.specialties;
  return {
    id: `q-${index}-${answer.code}`,
    category: 'fact',
    answer,
    prompt: `地域は「${REGION_LABELS[answer.region].label}」、首都は「${answer.capital}」、面積は${areaComp.label}の国はどこ？`,
    subPrompt: `通貨：${answer.currency} ／ 有名なもの：${foods.slice(0, 2).join('・')}`,
    showFlag: false,
    choices,
  };
}

export function generateChoiceQuizSet(
  pool: Country[],
  category: ChoiceQuizCategory,
  count = 5,
  rng: () => number = Math.random
): ChoiceQuizQuestion[] {
  const eligible =
    category === 'soccer' ? pool.filter((c) => Boolean(c.soccer)) : pool;

  if (eligible.length < 4) {
    throw new Error('Not enough countries to generate 4-choice quiz');
  }

  const picked = shuffle(eligible, rng).slice(0, Math.min(count, eligible.length));
  return picked.map((answer, idx) =>
    buildQuestion(answer, eligible, category, idx, rng)
  );
}
