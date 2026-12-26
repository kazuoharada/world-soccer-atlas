export type RegionId =
  | 'asia'
  | 'europe'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'oceania';

export const REGION_LABELS: Record<RegionId, { label: string; reading: string; color: string }> = {
  asia: { label: 'アジア', reading: 'あじあ', color: '#f59e0b' },
  europe: { label: 'ヨーロッパ', reading: 'よーろっぱ', color: '#3b82f6' },
  africa: { label: 'アフリカ', reading: 'あふりか', color: '#10b981' },
  'north-america': { label: '北中米・カリブ', reading: 'ほくちゅうべい・かりぶ', color: '#ec4899' },
  'south-america': { label: '南米', reading: 'なんべい', color: '#8b5cf6' },
  oceania: { label: 'オセアニア', reading: 'おせあにあ', color: '#06b6d4' },
};

export interface CountryBase {
  code: string;
  numericCode: string;
  name: string;
  reading: string;
  englishName: string;
  region: RegionId;
  capital: string;
  capitalReading: string;
  areaKm2: number;
  population: number;
  currency: string;
  languages: string[];
  religions: string[];
  specialties: string[];
  summary: string;
  wikiUrl: string;
  latLng: [number, number];
}

export interface SoccerClub {
  name: string;
  note: string;
}

export interface SoccerPlayer {
  name: string;
  position: string;
  note: string;
}

export interface SoccerDetail {
  code: string;
  teamNickname: string;
  worldCupTitles: number;
  clubs: SoccerClub[];
  players: SoccerPlayer[];
  soccerTrivia: string;
  historyNote: string;
  foodAndCulture: string[];
}

export interface Country extends CountryBase {
  soccer?: SoccerDetail;
}
