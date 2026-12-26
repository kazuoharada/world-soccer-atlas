import {
  compareMetricToJapan,
  formatAreaJa,
  formatPopulationJa,
  JAPAN_AREA_KM2,
  JAPAN_POPULATION,
} from '../../data/countryRepository';
import { REGION_LABELS, type Country } from '../../types/country';

export interface HintCard {
  id: string;
  order: number;
  title: string;
  icon: string;
  body: string;
  extraBody?: string;
  isFlag?: boolean;
}

export interface HintQuizRound {
  country: Country;
  hints: HintCard[];
}

export function createHintQuizRound(country: Country): HintQuizRound {
  const areaComp = compareMetricToJapan(country.areaKm2, JAPAN_AREA_KM2);
  const popComp = compareMetricToJapan(country.population, JAPAN_POPULATION);
  const regionLabel = REGION_LABELS[country.region].label;

  const firstChar = country.reading.slice(0, 1);
  const firstTwoChars = country.reading.slice(0, 2);

  const foods = country.soccer?.foodAndCulture ?? country.specialties;

  const soccerOrFeatureHint: HintCard = country.soccer
    ? {
        id: 'soccer',
        order: 5,
        title: 'サッカーのヒント',
        icon: '⚽',
        body: `代表の愛称は「${country.soccer.teamNickname}」。有名クラブ：${country.soccer.clubs
          .slice(0, 2)
          .map((c) => c.name)
          .join('・')}`,
        extraBody: `有名選手：${country.soccer.players
          .slice(0, 2)
          .map((p) => p.name)
          .join('、')}`,
      }
    : {
        id: 'capital',
        order: 5,
        title: '首都とメモのヒント',
        icon: '🏛️',
        body: `首都は「${country.capital}」。`,
        extraBody: country.summary,
      };

  const hints: HintCard[] = [
    {
      id: 'initial',
      order: 1,
      title: '国名のさいしょの文字',
      icon: '🔤',
      body: `「${firstChar}」からはじまる国だよ！（ぜんぶで${country.reading.length}もじ）`,
      extraBody: `2文字めまで：「${firstTwoChars}…」`,
    },
    {
      id: 'area',
      order: 2,
      title: 'ばしょ と 広さ',
      icon: '🗺️',
      body: `地域：${regionLabel} ／ 面積：${formatAreaJa(country.areaKm2)}（${areaComp.label}）`,
    },
    {
      id: 'stats',
      order: 3,
      title: '人口・お金・ことば',
      icon: '👥',
      body: `人口：${formatPopulationJa(country.population)}（${popComp.label}）`,
      extraBody: `通貨：${country.currency} ／ ことば：${country.languages.join('・')}`,
    },
    {
      id: 'culture',
      order: 4,
      title: '宗教・特産物・歴史',
      icon: '🍽️',
      body: `主な宗教：${country.religions.join('・')} ／ 有名なもの：${foods.slice(0, 3).join('・')}`,
      extraBody: country.soccer?.historyNote ?? country.summary,
    },
    soccerOrFeatureHint,
    {
      id: 'flag',
      order: 6,
      title: '国旗のヒント',
      icon: '🚩',
      body: 'この国旗のくにはどこかな？',
      isFlag: true,
    },
  ];

  return { country, hints };
}

export function pickRandomCountry(
  pool: Country[],
  excludeCode?: string,
  rng: () => number = Math.random
): Country {
  const candidates = excludeCode && pool.length > 1 ? pool.filter((c) => c.code !== excludeCode) : pool;
  const idx = Math.floor(rng() * candidates.length);
  return candidates[idx];
}
