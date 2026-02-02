import type { QuizQuestion } from '../generation/NoteGenerator';
import type { NoteName } from '../theory/Note';
import type { Duration } from '../theory/Duration';
import type { FretPosition } from '../instruments/FretMapping';

export interface UserAnswer {
  noteName?: NoteName;
  duration?: Duration;
  fretPosition?: FretPosition;
  keyPosition?: number;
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
    
    let positionCorrect = false;
    
    if (answer.fretPosition !== undefined) {
      positionCorrect = question.acceptablePositions.some(
        pos => pos.stringIndex === answer.fretPosition!.stringIndex &&
               pos.fret === answer.fretPosition!.fret
      );
    } else if (answer.keyPosition !== undefined) {
      positionCorrect = answer.keyPosition === question.note.midi;
    }

    return {
      noteNameCorrect,
      durationCorrect,
      positionCorrect,
      allCorrect: noteNameCorrect && durationCorrect && positionCorrect
    };
  }
}
