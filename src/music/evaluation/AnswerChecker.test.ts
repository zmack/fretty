import { describe, it, expect } from 'vitest';
import { AnswerChecker } from './AnswerChecker';
import { midiToNote } from '../theory/Note';
import type { QuizQuestion } from '../generation/NoteGenerator';

describe('AnswerChecker', () => {
  const checker = new AnswerChecker();

  const createQuestion = (midi: number, duration: string = 'quarter'): QuizQuestion => ({
    note: midiToNote(midi),
    duration: duration as 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth',
    acceptablePositions: [],
  });

  describe('check', () => {
    it('returns noteNameCorrect true for exact match', () => {
      const question = createQuestion(28); // E1
      const result = checker.check(question, { noteName: 'E' });
      expect(result.noteNameCorrect).toBe(true);
    });

    it('returns noteNameCorrect false for wrong note', () => {
      const question = createQuestion(28); // E1
      const result = checker.check(question, { noteName: 'F' });
      expect(result.noteNameCorrect).toBe(false);
    });

    it('handles sharp notes correctly', () => {
      const question = createQuestion(30); // F#1
      const result = checker.check(question, { noteName: 'F#' });
      expect(result.noteNameCorrect).toBe(true);
    });

    it('returns durationCorrect true for matching duration', () => {
      const question = createQuestion(28, 'quarter');
      const result = checker.check(question, { duration: 'quarter' });
      expect(result.durationCorrect).toBe(true);
    });

    it('returns durationCorrect false for wrong duration', () => {
      const question = createQuestion(28, 'quarter');
      const result = checker.check(question, { duration: 'half' });
      expect(result.durationCorrect).toBe(false);
    });

    it('returns positionCorrect true when position matches', () => {
      const question = createQuestion(33); // A1
      question.acceptablePositions = [
        { stringIndex: 1, fret: 0 },
        { stringIndex: 0, fret: 5 },
      ];

      const result = checker.check(question, { fretPosition: { stringIndex: 1, fret: 0 } });
      expect(result.positionCorrect).toBe(true);
    });

    it('returns positionCorrect true for alternate position', () => {
      const question = createQuestion(33); // A1
      question.acceptablePositions = [
        { stringIndex: 1, fret: 0 },
        { stringIndex: 0, fret: 5 },
      ];

      const result = checker.check(question, { fretPosition: { stringIndex: 0, fret: 5 } });
      expect(result.positionCorrect).toBe(true);
    });

    it('returns positionCorrect false for wrong position', () => {
      const question = createQuestion(33); // A1
      question.acceptablePositions = [
        { stringIndex: 1, fret: 0 },
        { stringIndex: 0, fret: 5 },
      ];

      const result = checker.check(question, { fretPosition: { stringIndex: 2, fret: 0 } });
      expect(result.positionCorrect).toBe(false);
    });

    it('returns allCorrect true for perfect answer', () => {
      const question = createQuestion(28, 'quarter'); // E1
      question.acceptablePositions = [{ stringIndex: 0, fret: 0 }];

      const result = checker.check(question, {
        noteName: 'E',
        duration: 'quarter',
        fretPosition: { stringIndex: 0, fret: 0 },
      });

      expect(result.noteNameCorrect).toBe(true);
      expect(result.durationCorrect).toBe(true);
      expect(result.positionCorrect).toBe(true);
      expect(result.allCorrect).toBe(true);
    });

    it('returns allCorrect false for partial answer', () => {
      const question = createQuestion(28, 'quarter');
      question.acceptablePositions = [{ stringIndex: 0, fret: 0 }];

      const result = checker.check(question, {
        noteName: 'E',
        duration: 'half', // wrong
        fretPosition: { stringIndex: 0, fret: 0 },
      });

      expect(result.noteNameCorrect).toBe(true);
      expect(result.durationCorrect).toBe(false);
      expect(result.positionCorrect).toBe(true);
      expect(result.allCorrect).toBe(false);
    });

    it('handles empty answer', () => {
      const question = createQuestion(28, 'quarter');
      question.acceptablePositions = [{ stringIndex: 0, fret: 0 }];

      const result = checker.check(question, {});

      expect(result.noteNameCorrect).toBe(false);
      expect(result.durationCorrect).toBe(false);
      expect(result.positionCorrect).toBe(false);
      expect(result.allCorrect).toBe(false);
    });
  });
});
