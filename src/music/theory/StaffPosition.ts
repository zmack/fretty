import type { Note, NoteName } from './Note';



export interface StaffPosition {
  line: number;
  ledgerLines: number;
}

export function noteToVexFlowKey(note: Note): string {
  const baseName = note.name.charAt(0).toLowerCase();
  const accidental = note.name.includes('#') ? '#' : '';
  return `${baseName}${accidental}/${note.octave}`;
}

export function getAccidental(name: NoteName): string | null {
  return name.includes('#') ? '#' : null;
}
