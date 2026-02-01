export type NoteName = 'C' | 'C#' | 'D' | 'D#' | 'E' | 'F' | 'F#' | 'G' | 'G#' | 'A' | 'A#' | 'B';

export const NOTE_NAMES: NoteName[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export interface Note {
  midi: number;
  name: NoteName;
  octave: number;
}

export function midiToNote(midi: number): Note {
  const noteIndex = midi % 12;
  const octave = Math.floor(midi / 12) - 1;
  return {
    midi,
    name: NOTE_NAMES[noteIndex],
    octave
  };
}

export function noteToMidi(name: NoteName, octave: number): number {
  const noteIndex = NOTE_NAMES.indexOf(name);
  return (octave + 1) * 12 + noteIndex;
}

export function noteToString(note: Note): string {
  return `${note.name}${note.octave}`;
}

export function formatNoteName(name: NoteName): string {
  return name.replace('#', '♯');
}
