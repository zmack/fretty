import type { QuizQuestion } from '../music/generation/NoteGenerator';
import type { UserAnswer, AnswerResult } from '../music/evaluation/AnswerChecker';
import type { NoteName } from '../music/theory/Note';
import type { Duration } from '../music/theory/Duration';
import type { FretPosition } from '../music/instruments/FretMapping';

export type AppState = 'answering' | 'submitted' | 'feedback';

export interface StoreState {
  currentQuestion: QuizQuestion | null;
  userAnswer: UserAnswer;
  lastResult: AnswerResult | null;
  score: number;
  totalQuestions: number;
  appState: AppState;
}

type Listener = () => void;

export class Store {
  private state: StoreState = {
    currentQuestion: null,
    userAnswer: {},
    lastResult: null,
    score: 0,
    totalQuestions: 0,
    appState: 'answering'
  };

  private listeners: Set<Listener> = new Set();

  getState(): StoreState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach(listener => listener());
  }

  setQuestion(question: QuizQuestion): void {
    this.state = {
      ...this.state,
      currentQuestion: question,
      userAnswer: {},
      lastResult: null,
      appState: 'answering'
    };
    this.notify();
  }

  setNoteName(name: NoteName): void {
    this.state = {
      ...this.state,
      userAnswer: { ...this.state.userAnswer, noteName: name }
    };
    this.notify();
  }

  setDuration(duration: Duration): void {
    this.state = {
      ...this.state,
      userAnswer: { ...this.state.userAnswer, duration }
    };
    this.notify();
  }

  setFretPosition(position: FretPosition): void {
    this.state = {
      ...this.state,
      userAnswer: { ...this.state.userAnswer, fretPosition: position }
    };
    this.notify();
  }

  setKeyPosition(keyIndex: number): void {
    this.state = {
      ...this.state,
      userAnswer: { ...this.state.userAnswer, keyPosition: keyIndex }
    };
    this.notify();
  }

  submitAnswer(result: AnswerResult): void {
    this.state = {
      ...this.state,
      lastResult: result,
      score: this.state.score + (result.allCorrect ? 1 : 0),
      totalQuestions: this.state.totalQuestions + 1,
      appState: 'feedback'
    };
    this.notify();
  }

  canSubmit(): boolean {
    const { userAnswer } = this.state;
    const hasPosition = userAnswer.fretPosition !== undefined || userAnswer.keyPosition !== undefined;
    return !!(userAnswer.noteName && userAnswer.duration && hasPosition);
  }

  reset(): void {
    this.state = {
      currentQuestion: null,
      userAnswer: {},
      lastResult: null,
      score: 0,
      totalQuestions: 0,
      appState: 'answering'
    };
    this.notify();
  }
}
