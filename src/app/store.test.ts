import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Store } from './store';
import type { QuizQuestion } from '../music/generation/NoteGenerator';
import type { AnswerResult } from '../music/evaluation/AnswerChecker';

function createMockQuestion(): QuizQuestion {
  return {
    note: { midi: 40, name: 'E', octave: 2 },
    duration: 'quarter',
    acceptablePositions: [{ stringIndex: 0, fret: 0 }]
  };
}

describe('Store', () => {
  let store: Store;

  beforeEach(() => {
    store = new Store();
  });

  describe('initial state', () => {
    it('starts with no current question', () => {
      expect(store.getState().currentQuestion).toBeNull();
    });

    it('starts with empty user answer', () => {
      expect(store.getState().userAnswer).toEqual({});
    });

    it('starts in answering state', () => {
      expect(store.getState().appState).toBe('answering');
    });

    it('starts with zero score', () => {
      expect(store.getState().score).toBe(0);
      expect(store.getState().totalQuestions).toBe(0);
    });
  });

  describe('setQuestion', () => {
    it('sets the current question', () => {
      const question = createMockQuestion();
      store.setQuestion(question);
      expect(store.getState().currentQuestion).toBe(question);
    });

    it('resets user answer when setting new question', () => {
      store.setFretPosition({ stringIndex: 1, fret: 5 });
      store.setQuestion(createMockQuestion());
      expect(store.getState().userAnswer).toEqual({});
    });

    it('resets to answering state', () => {
      const question = createMockQuestion();
      store.setQuestion(question);
      store.submitAnswer({ allCorrect: true, positionCorrect: true, noteNameCorrect: true, durationCorrect: true });
      
      store.setQuestion(createMockQuestion());
      expect(store.getState().appState).toBe('answering');
    });

    it('clears last result', () => {
      store.setQuestion(createMockQuestion());
      store.submitAnswer({ allCorrect: true, positionCorrect: true, noteNameCorrect: true, durationCorrect: true });
      
      store.setQuestion(createMockQuestion());
      expect(store.getState().lastResult).toBeNull();
    });
  });

  describe('setNoteName', () => {
    it('updates user answer with note name', () => {
      store.setNoteName('C');
      expect(store.getState().userAnswer.noteName).toBe('C');
    });

    it('preserves other answer fields', () => {
      store.setFretPosition({ stringIndex: 0, fret: 3 });
      store.setNoteName('G');
      expect(store.getState().userAnswer.fretPosition).toEqual({ stringIndex: 0, fret: 3 });
      expect(store.getState().userAnswer.noteName).toBe('G');
    });
  });

  describe('setDuration', () => {
    it('updates user answer with duration', () => {
      store.setDuration('half');
      expect(store.getState().userAnswer.duration).toBe('half');
    });
  });

  describe('setFretPosition', () => {
    it('updates user answer with fret position', () => {
      store.setFretPosition({ stringIndex: 2, fret: 7 });
      expect(store.getState().userAnswer.fretPosition).toEqual({ stringIndex: 2, fret: 7 });
    });
  });

  describe('submitAnswer', () => {
    it('stores the result', () => {
      const result: AnswerResult = {
        allCorrect: false,
        positionCorrect: true,
        noteNameCorrect: false,
        durationCorrect: true
      };
      store.submitAnswer(result);
      expect(store.getState().lastResult).toBe(result);
    });

    it('increments score when all correct', () => {
      store.submitAnswer({ allCorrect: true, positionCorrect: true, noteNameCorrect: true, durationCorrect: true });
      expect(store.getState().score).toBe(1);
    });

    it('does not increment score when incorrect', () => {
      store.submitAnswer({ allCorrect: false, positionCorrect: false, noteNameCorrect: true, durationCorrect: true });
      expect(store.getState().score).toBe(0);
    });

    it('increments total questions', () => {
      store.submitAnswer({ allCorrect: true, positionCorrect: true, noteNameCorrect: true, durationCorrect: true });
      store.submitAnswer({ allCorrect: false, positionCorrect: false, noteNameCorrect: true, durationCorrect: true });
      expect(store.getState().totalQuestions).toBe(2);
    });

    it('transitions to feedback state', () => {
      store.submitAnswer({ allCorrect: true, positionCorrect: true, noteNameCorrect: true, durationCorrect: true });
      expect(store.getState().appState).toBe('feedback');
    });
  });

  describe('canSubmit', () => {
    it('returns false when no answer provided', () => {
      expect(store.canSubmit()).toBe(false);
    });

    it('returns false when only note name provided', () => {
      store.setNoteName('A');
      expect(store.canSubmit()).toBe(false);
    });

    it('returns false when only duration provided', () => {
      store.setDuration('quarter');
      expect(store.canSubmit()).toBe(false);
    });

    it('returns false when only fret position provided', () => {
      store.setFretPosition({ stringIndex: 0, fret: 0 });
      expect(store.canSubmit()).toBe(false);
    });

    it('returns false when missing fret position', () => {
      store.setNoteName('E');
      store.setDuration('quarter');
      expect(store.canSubmit()).toBe(false);
    });

    it('returns true when all fields provided', () => {
      store.setNoteName('E');
      store.setDuration('quarter');
      store.setFretPosition({ stringIndex: 0, fret: 0 });
      expect(store.canSubmit()).toBe(true);
    });
  });

  describe('reset', () => {
    it('resets all state to initial values', () => {
      store.setQuestion(createMockQuestion());
      store.setNoteName('G');
      store.setDuration('half');
      store.setFretPosition({ stringIndex: 1, fret: 3 });
      store.submitAnswer({ allCorrect: true, positionCorrect: true, noteNameCorrect: true, durationCorrect: true });
      
      store.reset();
      
      const state = store.getState();
      expect(state.currentQuestion).toBeNull();
      expect(state.userAnswer).toEqual({});
      expect(state.lastResult).toBeNull();
      expect(state.score).toBe(0);
      expect(state.totalQuestions).toBe(0);
      expect(state.appState).toBe('answering');
    });
  });

  describe('subscribe', () => {
    it('calls listener on state changes', () => {
      const listener = vi.fn();
      store.subscribe(listener);
      
      store.setNoteName('C');
      expect(listener).toHaveBeenCalledTimes(1);
      
      store.setDuration('quarter');
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('returns unsubscribe function', () => {
      const listener = vi.fn();
      const unsubscribe = store.subscribe(listener);
      
      store.setNoteName('C');
      expect(listener).toHaveBeenCalledTimes(1);
      
      unsubscribe();
      store.setNoteName('D');
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('supports multiple listeners', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      
      store.subscribe(listener1);
      store.subscribe(listener2);
      
      store.setNoteName('E');
      expect(listener1).toHaveBeenCalledTimes(1);
      expect(listener2).toHaveBeenCalledTimes(1);
    });
  });
});
