import type { QuizQuestion } from '../generation/NoteGenerator';
import type { NoteName } from '../theory/Note';
import type { Duration } from '../theory/Duration';
import type { FretPosition } from '../instruments/FretMapping';

export interface UserAnswer {
  noteName?: NoteName;
  duration?: Duration;
  fretPosition?: FretPosition;
}

export interface AnswerResult {
  noteNameCorrect: boolean;
  durationCorrect: boolean;
  positionCorrect: boolean;
  allCorrect: boolean;
}

export class AnswerChecker {
  check(question: QuizQuestion, answer: UserAnswer): AnswerResult {
    const noteNameCorrect = answer.noteName === question.note.name;
    const durationCorrect = answer.duration === question.duration;
    
    const positionCorrect = answer.fretPosition !== undefined &&
      question.acceptablePositions.some(
        pos => pos.stringIndex === answer.fretPosition!.stringIndex &&
               pos.fret === answer.fretPosition!.fret
      );

    return {
      noteNameCorrect,
      durationCorrect,
      positionCorrect,
      allCorrect: noteNameCorrect && durationCorrect && positionCorrect
    };
  }
}
