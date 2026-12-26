# World Soccer Atlas Implementation Plan

**Goal:** 小学3年生と親御さんが世界の国旗・国の特徴・サッカー（代表チーム・有名クラブ・スター選手）を視覚的に学べるWeb図鑑＆クイズアプリを構築する。

**Architecture:** React + TypeScript + Vite の静的Webアプリ。`countries-base.json`（全約196か国）と `soccer-featured.json`（主要42か国）をクライアントに同梱し、`d3-geo` + `world-atlas` で世界地図、`flag-icons` でSVG国旗を描画。ドメインロジック（検索・比較・クイズ・コレクション保存）はUIから分離してVitestでテストする。

**Tech Stack:** React 19, TypeScript, Vite, Vitest, d3-geo, topojson-client, world-atlas, flag-icons

---

## Tasks

- [ ] **Task 1: Project Scaffold & Dependencies**
  - Create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`
  - Install dependencies and verify `npm test` / `npm run build` baseline
- [ ] **Task 2: World 196 Countries + 42 Soccer Featured Data**
  - Create `src/types/country.ts`
  - Generate `src/data/countries-base.json` (all UN/recognized ~196 countries with Japanese names, readings, regions, area, population, currency, languages, religions, specialties, summary, wikiUrl, latLng, numericCode)
  - Create `src/data/soccer-featured.json` (42 major soccer nations with team nicknames, WC titles, clubs, players, trivia, history, food/culture)
  - Write data integrity tests in `src/data/dataIntegrity.test.ts`
- [ ] **Task 3: Domain Logic & Unit Tests**
  - Implement `src/data/countryRepository.ts` + `countryRepository.test.ts`
  - Implement `src/domain/quiz/hintQuiz.ts` + `hintQuiz.test.ts`
  - Implement `src/domain/quiz/choiceQuiz.ts` + `choiceQuiz.test.ts`
  - Implement `src/domain/collection/collectionStore.ts` + `collectionStore.test.ts`
- [ ] **Task 4: UI Components & Styling**
  - `src/styles/global.css` (tablet/mobile-first, child-friendly readable design, ruby toggle support)
  - `src/components/common/` (`RubyText.tsx`, `CountryFlag.tsx`, `BottomNav.tsx`)
  - `src/components/map/` (`InteractiveMap.tsx`, `WorldMapView.tsx`)
  - `src/components/atlas/` (`ComparisonBar.tsx`, `SoccerCard.tsx`, `CountryDetail.tsx`)
  - `src/components/quiz/` (`QuizHub.tsx`, `HintQuizView.tsx`, `ChoiceQuizView.tsx`)
  - `src/components/collection/` (`CollectionView.tsx`)
  - `src/App.tsx`, `src/main.tsx`
- [ ] **Task 5: Verification**
  - Run `npm test` and `npm run build`
  - Launch dev server and verify UI in browser (tablet & mobile viewports, map, detail, both quizzes, collection, ruby toggle)
