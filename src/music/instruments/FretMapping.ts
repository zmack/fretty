import type { InstrumentDefinition, FrettedInstrumentDefinition } from './Bass4';
import type { Note } from '../theory/Note';
import { midiToNote } from '../theory/Note';

export interface FretPosition {
  stringIndex: number;
  fret: number;
}

export function fretToMidi(instrument: FrettedInstrumentDefinition, stringIndex: number, fret: number): number {
  const string = instrument.strings.find(s => s.index === stringIndex);
  if (!string) throw new Error(`Invalid string index: ${stringIndex}`);
  return string.openMidi + fret;
}

export function fretToNote(instrument: FrettedInstrumentDefinition, stringIndex: number, fret: number): Note {
  const midi = fretToMidi(instrument, stringIndex, fret);
  return midiToNote(midi);
}

export function midiToFretPositions(instrument: InstrumentDefinition, midi: number): FretPosition[] {
  if (instrument.type === 'keyboard') {
    return [];
  }
  
  const positions: FretPosition[] = [];
  
  for (const string of instrument.strings) {
    const fret = midi - string.openMidi;
    if (fret >= 0 && fret <= instrument.fretCount) {
      positions.push({ stringIndex: string.index, fret });
    }
  }
  
  return positions;
}

export function getAllPlayableNotes(instrument: FrettedInstrumentDefinition): Map<number, FretPosition[]> {
  const noteMap = new Map<number, FretPosition[]>();
  
  for (const string of instrument.strings) {
    for (let fret = 0; fret <= instrument.fretCount; fret++) {
      const midi = string.openMidi + fret;
      if (!noteMap.has(midi)) {
        noteMap.set(midi, []);
      }
      noteMap.get(midi)!.push({ stringIndex: string.index, fret });
    }
  }
  
  return noteMap;
}
