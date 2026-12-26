import fs from 'node:fs';
import path from 'node:path';

const COUNTRIES_URL = 'https://raw.githubusercontent.com/mledoze/countries/master/countries.json';
const POP_URL = 'https://raw.githubusercontent.com/samayo/country-json/master/src/country-by-population.json';
const REL_URL = 'https://raw.githubusercontent.com/samayo/country-json/master/src/country-by-religion.json';

function katakanaToHiragana(str) {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

const NAME_OVERRIDES = {
  JP: { name: '日本', reading: 'にほん' },
  KR: { name: '韓国', reading: 'かんこく' },
  CN: { name: '中国', reading: 'ちゅうごく' },
  KP: { name: '北朝鮮', reading: 'きたちょうせん' },
  TW: { name: '台湾', reading: 'たいわん' },
  US: { name: 'アメリカ', reading: 'あめりか' },
  GB: { name: 'イギリス', reading: 'いぎりす' },
  AE: { name: 'アラブ首長国連邦', reading: 'あらぶしゅちょうこくれんぽう' },
  CF: { name: '中央アフリカ', reading: 'ちゅうおうあふりか' },
  CD: { name: 'コンゴ民主共和国', reading: 'こんごみんしゅきょうわこく' },
  CG: { name: 'コンゴ共和国', reading: 'こんごきょうわこく' },
  DM: { name: 'ドミニカ国', reading: 'どみにかこく' },
  DO: { name: 'ドミニカ共和国', reading: 'どみにかきょうわこく' },
  GQ: { name: '赤道ギニア', reading: 'せきどうぎにあ' },
  KN: { name: 'セントクリストファー・ネイビス', reading: 'せんとくりすとふぁー・ねいびす' },
  MH: { name: 'マーシャル諸島', reading: 'まーしゃるしょとう' },
  MK: { name: '北マケドニア', reading: 'きたまけどにあ' },
  SB: { name: 'ソロモン諸島', reading: 'そろもんしょとう' },
  SS: { name: '南スーダン', reading: 'みなみすーだん' },
  TL: { name: '東ティモール', reading: 'ひがしてぃもーる' },
  ZA: { name: '南アフリカ', reading: 'みなみあふりか' },
  VA: { name: 'バチカン市国', reading: 'ばちかんしこく' },
  TR: { name: 'トルコ', reading: 'とるこ' },
  CZ: { name: 'チェコ', reading: 'ちぇこ' },
  RU: { name: 'ロシア', reading: 'ろしあ' },
  PS: { name: 'パレスチナ', reading: 'ぱれすちな' },
  XK: { name: 'コソボ', reading: 'こそぼ' },
  CI: { name: 'コートジボワール', reading: 'こーとじぼわーる' },
  SZ: { name: 'エスワティニ', reading: 'えすわてぃに' },
  CV: { name: 'カーボベルデ', reading: 'かーぼべるで' },
};

const CAPITAL_JA = {
  Tokyo: ['東京', 'とうきょう'],
  Seoul: ['ソウル', 'そうる'],
  Beijing: ['北京', 'ぺきん'],
  Taipei: ['台北', 'たいぺい'],
  Pyongyang: ['平壌', 'ぴょんやん'],
  'Washington, D.C.': ['ワシントンD.C.', 'わしんとん'],
  London: ['ロンドン', 'ろんどん'],
  Paris: ['パリ', 'ぱり'],
  Madrid: ['マドリード', 'まどりーど'],
  Berlin: ['ベルリン', 'べるりん'],
  Rome: ['ローマ', 'ろーま'],
  Lisbon: ['リスボン', 'りすぼん'],
  Amsterdam: ['アムステルダム', 'あむすてるだむ'],
  Brussels: ['ブリュッセル', 'ぶりゅっせる'],
  Zagreb: ['ザグレブ', 'ざぐれぶ'],
  Bern: ['ベルン', 'べるん'],
  Copenhagen: ['コペンハーゲン', 'こぺんはーげん'],
  Stockholm: ['ストックホルム', 'すとっくほるむ'],
  Oslo: ['オスロ', 'おすろ'],
  Warsaw: ['ワルシャワ', 'わるしゃわ'],
  Belgrade: ['ベオグラード', 'べおぐらーど'],
  Vienna: ['ウィーン', 'うぃーん'],
  Prague: ['プラハ', 'ぷらは'],
  Ankara: ['アンカラ', 'あんから'],
  Brasília: ['ブラジリア', 'ぶらじりあ'],
  'Buenos Aires': ['ブエノスアイレス', 'ぶえのすあいれす'],
  Montevideo: ['モンテビデオ', 'もんてびでお'],
  Bogotá: ['ボゴタ', 'ぼごた'],
  Santiago: ['サンティアゴ', 'さんてぃあご'],
  Quito: ['キト', 'きと'],
  Lima: ['リマ', 'りま'],
  Asunción: ['アスンシオン', 'あすんしおん'],
  'Mexico City': ['メキシコシティ', 'めきしこしてぃ'],
  Ottawa: ['オタワ', 'おたわ'],
  Rabat: ['ラバト', 'らばと'],
  Dakar: ['ダカール', 'だかーる'],
  Abuja: ['アブジャ', 'あぶじゃ'],
  Cairo: ['カイロ', 'かいろ'],
  Accra: ['アクラ', 'あくら'],
  Yaoundé: ['ヤウンデ', 'やうんで'],
  Yamoussoukro: ['ヤムスクロ', 'やむすくろ'],
  Canberra: ['キャンベラ', 'きゃんべら'],
  Riyadh: ['リヤド', 'りやど'],
  Tehran: ['テヘラン', 'てへらん'],
  Doha: ['ドーハ', 'どーは'],
  Moscow: ['モスクワ', 'もすくわ'],
  'New Delhi': ['ニューデリー', 'にゅーでりー'],
  Bangkok: ['バンコク', 'ばんこく'],
  Jakarta: ['ジャカルタ', 'じゃかるた'],
  Hanoi: ['ハノイ', 'はのい'],
  Manila: ['マニラ', 'まにら'],
  Singapore: ['シンガポール', 'しんがぽーる'],
  'Kuala Lumpur': ['クアラルンプール', 'くあらるんぷーる'],
  Athens: ['アテネ', 'あてね'],
  Helsinki: ['ヘルシンキ', 'へるしんき'],
  Dublin: ['ダブリン', 'だぶりん'],
  Kyiv: ['キーウ', 'きーう'],
  Pretoria: ['プレトリア', 'ぷれとりあ'],
  Nairobi: ['ナイロビ', 'ないろび'],
  Wellington: ['ウェリントン', 'うぇりんとん'],
  'Abu Dhabi': ['アブダビ', 'あぶだび'],
};

const LANG_JA = {
  Japanese: '日本語',
  English: '英語',
  Spanish: 'スペイン語',
  French: 'フランス語',
  Portuguese: 'ポルトガル語',
  German: 'ドイツ語',
  Italian: 'イタリア語',
  Dutch: 'オランダ語',
  Arabic: 'アラビア語',
  Russian: 'ロシア語',
  Chinese: '中国語',
  Korean: '韓国語',
  Hindi: 'ヒンディー語',
  Turkish: 'トルコ語',
  Polish: 'ポーランド語',
  Swedish: 'スウェーデン語',
  Norwegian: 'ノルウェー語',
  Danish: 'デンマーク語',
  Finnish: 'フィンランド語',
  Greek: 'ギリシャ語',
  Czech: 'チェコ語',
  Croatian: 'クロアチア語',
  Serbian: 'セルビア語',
  Persian: 'ペルシャ語',
  Thai: 'タイ語',
  Vietnamese: 'ベトナム語',
  Indonesian: 'インドネシア語',
  Malay: 'マレー語',
  Swahili: 'スワヒリ語',
  Ukrainian: 'ウクライナ語',
  Hebrew: 'ヘブライ語',
  Bengali: 'ベンガル語',
  Urdu: 'ウルドゥー語',
  Hungarian: 'ハンガリー語',
  Romanian: 'ルーマニア語',
  Bulgarian: 'ブルガリア語',
  Slovak: 'スロバキア語',
  Slovenian: 'スロベニア語',
  Tagalog: 'タガログ語',
  Filipino: 'フィリピン語',
  Mongolian: 'モンゴル語',
  Burmese: 'ビルマ語',
  Khmer: 'クメール語',
  Lao: 'ラオ語',
  Nepali: 'ネパール語',
  Sinhala: 'シンハラ語',
  Tamil: 'タミル語',
  Amharic: 'アムハラ語',
  Somali: 'ソマリ語',
  Hausa: 'ハウサ語',
  Yoruba: 'ヨルバ語',
  Zulu: 'ズールー語',
  Afrikaans: 'アフリカーンス語',
  Guarani: 'グアラニー語',
  Quechua: 'ケチュア語',
  Icelandic: 'アイスランド語',
  Irish: 'アイルランド語',
  Estonian: 'エストニア語',
  Latvian: 'ラトビア語',
  Lithuanian: 'リトアニア語',
  Georgian: 'ジョージア語',
  Armenian: 'アルメニア語',
  Azerbaijani: 'アゼルバイジャン語',
  Kazakh: 'カザフ語',
  Uzbek: 'ウズベク語',
  Albanian: 'アルバニア語',
  Macedonian: 'マケドニア語',
  Bosnian: 'ボスニア語',
  Catalan: 'カタルーニャ語',
};

const CURRENCY_JA = {
  JPY: '円（JPY）',
  USD: 'アメリカドル（USD）',
  EUR: 'ユーロ（EUR）',
  GBP: 'ポンド（GBP）',
  BRL: 'レアル（BRL）',
  ARS: 'アルゼンチンペソ（ARS）',
  KRW: 'ウォン（KRW）',
  CNY: '元（CNY）',
  CHF: 'スイスフラン（CHF）',
  AUD: 'オーストラリアドル（AUD）',
  CAD: 'カナダドル（CAD）',
  MXN: 'メキシコペソ（MXN）',
  SAR: 'サウジリヤル（SAR）',
  IRR: 'イランリアル（IRR）',
  QAR: 'カタールリヤル（QAR）',
  MAD: 'モロッコディルハム（MAD）',
  EGP: 'エジプトポンド（EGP）',
  NGN: 'ナイラ（NGN）',
  GHS: 'セディ（GHS）',
  XOF: 'CFAフラン（XOF）',
  XAF: 'CFAフラン（XAF）',
  DKK: 'デンマーククローネ（DKK）',
  SEK: 'スウェーデンクローナ（SEK）',
  NOK: 'ノルウェークローネ（NOK）',
  PLN: 'ズウォティ（PLN）',
  RSD: 'セルビアディナール（RSD）',
  CZK: 'チェココルナ（CZK）',
  TRY: 'トルコリラ（TRY）',
  UYU: 'ウルグアイペソ（UYU）',
  COP: 'コロンビアペソ（COP）',
  CLP: 'チリペソ（CLP）',
  PEN: 'ソル（PEN）',
  PYG: 'グアラニー（PYG）',
  INR: 'インドルピー（INR）',
  RUB: 'ルーブル（RUB）',
  THB: 'バーツ（THB）',
  IDR: 'ルピア（IDR）',
  VND: 'ドン（VND）',
  PHP: 'フィリピンペソ（PHP）',
  SGD: 'シンガポールドル（SGD）',
  MYR: 'リンギット（MYR）',
  NZD: 'ニュージーランドドル（NZD）',
  ZAR: 'ランド（ZAR）',
  TWD: 'ニュー台湾ドル（TWD）',
  AED: 'ディルハム（AED）',
};

const RELIGION_JA = {
  Christianity: 'キリスト教',
  Islam: 'イスラム教',
  Buddhism: '仏教',
  Hinduism: 'ヒンドゥー教',
  Judaism: 'ユダヤ教',
  'Folk Religions': '伝統宗教',
  'Unaffiliated': '無宗教・いろいろ',
  'Other Religions': 'いろいろな宗教',
};

const REGION_SPECIALTIES = {
  asia: ['お米・スパイス料理', '豊かな自然と歴史'],
  europe: ['歴史ある街なみ', 'パン・チーズ文化'],
  africa: ['豊かな自然・野生動物', 'フルーツ・農産物'],
  'north-america': ['美しい海や自然', '音楽・お祭り文化'],
  'south-america': ['コーヒー・フルーツ', '情熱的な音楽とスポーツ'],
  oceania: ['青い海とサンゴ礁', '独自の自然・動物'],
};

const REGION_SUMMARY = {
  asia: 'アジアにある{国|くに}。{歴史|れきし}や{食|た}べもの、{自然|しぜん}の{魅力|みりょく}がたくさんあります。',
  europe: 'ヨーロッパにある{国|くに}。{古|ふる}い{街|まち}なみや{文化|ぶんか}、スポーツがさかんです。',
  africa: 'アフリカにある{国|くに}。{広|ひろ}い{自然|しぜん}とあたたかい{人々|ひとびと}、{音楽|おんがく}の{文化|ぶんか}があります。',
  'north-america': '{北中米|ほくちゅうべい}・カリブにある{国|くに}。{海|うみ}や{自然|しぜん}、にぎやかな{文化|ぶんか}が{特徴|とくちょう}です。',
  'south-america': '{南米|なんべい}にある{国|くに}。{山|やま}や{森|もり}の{大自然|だいしぜん}と、サッカーなどのスポーツが{人気|にんき}です。',
  oceania: 'オセアニアにある{国|くに}。うつくしい{海|うみ}と{島|しま}ぐにの{自然|しぜん}がひろがります。',
};

function mapRegion(region, subregion) {
  if (region === 'Asia') return 'asia';
  if (region === 'Europe') return 'europe';
  if (region === 'Africa') return 'africa';
  if (region === 'Oceania') return 'oceania';
  if (region === 'Americas') {
    if (subregion === 'South America') return 'south-america';
    return 'north-america';
  }
  return 'asia';
}

function cleanReading(text) {
  return katakanaToHiragana(text).replace(/[・\s]/g, '');
}

async function main() {
  const [countriesRaw, popRaw, relRaw] = await Promise.all([
    fetch(COUNTRIES_URL).then((r) => r.json()),
    fetch(POP_URL).then((r) => r.json()),
    fetch(REL_URL).then((r) => r.json()),
  ]);

  const popMap = new Map();
  for (const row of popRaw) {
    if (row.country && row.population) {
      popMap.set(row.country.toLowerCase(), Number(row.population));
    }
  }
  const relMap = new Map();
  for (const row of relRaw) {
    if (row.country && row.religion) {
      relMap.set(row.country.toLowerCase(), row.religion);
    }
  }

  // Fallback populations for name mismatches
  const POP_FALLBACK = {
    US: 334900000,
    GB: 67800000,
    KR: 51700000,
    KP: 26100000,
    RU: 144200000,
    CZ: 10800000,
    TW: 23500000,
    PS: 5100000,
    XK: 1800000,
    CD: 102000000,
    CG: 6100000,
    CI: 28900000,
    SZ: 1200000,
    MK: 1830000,
    VA: 800,
    FM: 115000,
    TL: 1360000,
    CV: 598000,
    ST: 231000,
    KN: 47700,
    LC: 180000,
    VC: 103000,
    AG: 94000,
    BS: 412000,
    GM: 2770000,
    LY: 6880000,
    LA: 7630000,
    SY: 23200000,
    IR: 89200000,
    VN: 98800000,
    BO: 12300000,
    VE: 28800000,
    TZ: 67400000,
    MD: 2500000,
    BN: 452000,
    MM: 54500000,
  };

  const REL_FALLBACK = {
    JP: ['神道', '仏教'],
    CN: ['無宗教・いろいろ', '仏教'],
    KR: ['無宗教・いろいろ', 'キリスト教', '仏教'],
    TW: ['仏教', '道教'],
    IN: ['ヒンドゥー教', 'イスラム教'],
    IL: ['ユダヤ教', 'イスラム教'],
  };

  const selected = countriesRaw.filter(
    (c) => c.independent === true || ['TW', 'PS', 'XK'].includes(c.cca2)
  );

  const result = selected.map((c) => {
    const codeUpper = c.cca2;
    const code = codeUpper.toLowerCase();
    const override = NAME_OVERRIDES[codeUpper];
    const jpnName = override?.name || c.translations?.jpn?.common || c.name.common;
    const reading = override?.reading || cleanReading(jpnName);

    const region = mapRegion(c.region, c.subregion);
    const capEn = (c.capital && c.capital[0]) || c.name.common;
    const capJa = CAPITAL_JA[capEn];
    const capital = capJa ? capJa[0] : capEn;
    const capitalReading = capJa ? capJa[1] : capEn.toLowerCase();

    const commonLower = c.name.common.toLowerCase();
    const officialLower = c.name.official.toLowerCase();
    const population =
      POP_FALLBACK[codeUpper] ||
      popMap.get(commonLower) ||
      popMap.get(officialLower) ||
      1000000;

    const areaKm2 = Math.max(1, Math.round(Number(c.area || 1)));

    const currencyEntries = Object.entries(c.currencies || {});
    let currency = '現地通貨';
    if (currencyEntries.length > 0) {
      const [curCode, curObj] = currencyEntries[0];
      currency = CURRENCY_JA[curCode] || `${curObj.name}（${curCode}）`;
    }

    const langValues = Object.values(c.languages || {});
    const languages =
      langValues.length > 0
        ? langValues.slice(0, 3).map((l) => LANG_JA[l] || l)
        : ['公用語あり'];

    let religions = REL_FALLBACK[codeUpper];
    if (!religions) {
      const relRawVal = relMap.get(commonLower) || relMap.get(officialLower);
      religions = relRawVal ? [RELIGION_JA[relRawVal] || relRawVal] : ['キリスト教・イスラム教など'];
    }

    const wikiUrl = `https://ja.wikipedia.org/wiki/${encodeURIComponent(jpnName)}`;
    const latLng =
      Array.isArray(c.latlng) && c.latlng.length === 2
        ? [Number(c.latlng[0].toFixed(2)), Number(c.latlng[1].toFixed(2))]
        : [0, 0];

    return {
      code,
      numericCode: c.ccn3 || '',
      name: jpnName,
      reading,
      englishName: c.name.common,
      region,
      capital,
      capitalReading,
      areaKm2,
      population,
      currency,
      languages,
      religions,
      specialties: REGION_SPECIALTIES[region],
      summary: REGION_SUMMARY[region],
      wikiUrl,
      latLng,
    };
  });

  // Sort by reading (hiragana) for Japanese dictionary order
  result.sort((a, b) => a.reading.localeCompare(b.reading, 'ja'));

  const outPath = path.resolve('src/data/countries-base.json');
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2) + '\n', 'utf-8');
  console.log(`Generated ${result.length} countries -> ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
