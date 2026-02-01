import type { Note } from '../theory/Note';
import type { Duration } from '../theory/Duration';
import type { InstrumentDefinition } from '../instruments/Bass4';
import type { FretPosition } from '../instruments/FretMapping';
import { midiToNote } from '../theory/Note';
import { DURATIONS } from '../theory/Duration';
import { midiToFretPositions } from '../instruments/FretMapping';
import { getInstrumentMidiRange } from '../instruments/Bass4';

export interface QuizQuestion {
  note: Note;
  duration: Duration;
  acceptablePositions: FretPosition[];
}

export class NoteGenerator {
  private instrument: InstrumentDefinition;
  private midiRange: { min: number; max: number };

  constructor(instrument: InstrumentDefinition) {
    this.instrument = instrument;
    this.midiRange = getInstrumentMidiRange(instrument);
  }

  generate(): QuizQuestion {
    const midi = this.randomMidi();
    const note = midiToNote(midi);
    const duration = this.randomDuration();
    const acceptablePositions = midiToFretPositions(this.instrument, midi);

    return {
      note,
      duration,
      acceptablePositions
    };
  }

  private randomMidi(): number {
    const { min, max } = this.midiRange;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private randomDuration(): Duration {
    const weights = [1, 2, 4, 2, 1];
    const total = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * total;
    
    for (let i = 0; i < DURATIONS.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return DURATIONS[i];
      }
    }
    
    return 'quarter';
  }
}
