import { describe, it, expect } from 'vitest';
import { NoteGenerator } from './NoteGenerator';
import { Bass4 } from '../instruments/Bass4';
import { DURATIONS } from '../theory/Duration';

describe('NoteGenerator', () => {
  const generator = new NoteGenerator(Bass4);

  describe('generate', () => {
    it('generates a valid quiz question', () => {
      const question = generator.generate();

      expect(question).toHaveProperty('note');
      expect(question).toHaveProperty('duration');
      expect(question).toHaveProperty('acceptablePositions');
    });

    it('generates note within bass range', () => {
      const question = generator.generate();
      const midi = question.note.midi;

      // Bass range: E1 (28) to G3 (55) for 12 frets
      expect(midi).toBeGreaterThanOrEqual(28);
      expect(midi).toBeLessThanOrEqual(55);
    });

    it('always has at least one acceptable position', () => {
      for (let i = 0; i < 20; i++) {
        const question = generator.generate();
        expect(question.acceptablePositions.length).toBeGreaterThan(0);
      }
    });

    it('generates valid durations', () => {
      for (let i = 0; i < 20; i++) {
        const question = generator.generate();
        expect(DURATIONS).toContain(question.duration);
      }
    });

    it('generates note with correct properties', () => {
      const question = generator.generate();

      expect(question.note).toHaveProperty('midi');
      expect(question.note).toHaveProperty('name');
      expect(question.note).toHaveProperty('octave');
    });
  });
});
