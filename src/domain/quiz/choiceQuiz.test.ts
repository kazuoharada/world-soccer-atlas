import { describe, it, expect } from 'vitest';
import { getAllCountries, getSoccerFeaturedCountries } from '../../data/countryRepository';
import { generateChoiceQuizSet } from './choiceQuiz';

describe('choiceQuiz', () => {
  it('generates 5 flag questions with 4 unique choices including the answer', () => {
    const questions = generateChoiceQuizSet(getAllCountries(), 'flag', 5, () => 0.42);
    expect(questions).toHaveLength(5);

    for (const q of questions) {
      expect(q.showFlag).toBe(true);
      expect(q.choices).toHaveLength(4);
      const codes = q.choices.map((c) => c.code);
      expect(new Set(codes).size).toBe(4);
      expect(codes).toContain(q.answer.code);
    }
  });

  it('generates soccer questions exclusively from soccer-featured countries', () => {
    const questions = generateChoiceQuizSet(getAllCountries(), 'soccer', 5, () => 0.3);
    expect(questions).toHaveLength(5);

    for (const q of questions) {
      expect(q.answer.soccer).toBeDefined();
      expect(q.showFlag).toBe(false);
      expect(q.choices).toHaveLength(4);
      expect(q.choices.every((c) => Boolean(c.soccer))).toBe(true);
    }
  });

  it('generates fact questions from featured pool', () => {
    const questions = generateChoiceQuizSet(getSoccerFeaturedCountries(), 'fact', 5, () => 0.7);
    expect(questions).toHaveLength(5);
    for (const q of questions) {
      expect(q.prompt.length).toBeGreaterThan(10);
      expect(q.choices).toHaveLength(4);
    }
  });
});
