import { describe, it, expect } from 'vitest';
import { fretToNote, fretToMidi, midiToFretPositions, getAllPlayableNotes } from './FretMapping';
import { Bass4 } from './Bass4';

describe('FretMapping', () => {
  describe('fretToNote', () => {
    it('returns E1 for open E string (string 0, fret 0)', () => {
      const note = fretToNote(Bass4, 0, 0);
      expect(note.name).toBe('E');
      expect(note.octave).toBe(1);
      expect(note.midi).toBe(28);
    });

    it('returns A1 for open A string (string 1, fret 0)', () => {
      const note = fretToNote(Bass4, 1, 0);
      expect(note.name).toBe('A');
      expect(note.octave).toBe(1);
    });

    it('returns D2 for open D string (string 2, fret 0)', () => {
      const note = fretToNote(Bass4, 2, 0);
      expect(note.name).toBe('D');
      expect(note.octave).toBe(2);
    });

    it('returns G2 for open G string (string 3, fret 0)', () => {
      const note = fretToNote(Bass4, 3, 0);
      expect(note.name).toBe('G');
      expect(note.octave).toBe(2);
    });

    it('returns F1 for E string 1st fret', () => {
      const note = fretToNote(Bass4, 0, 1);
      expect(note.name).toBe('F');
      expect(note.midi).toBe(29);
    });

    it('returns G1 for E string 3rd fret', () => {
      const note = fretToNote(Bass4, 0, 3);
      expect(note.name).toBe('G');
      expect(note.midi).toBe(31);
    });

    it('returns A1 for E string 5th fret (same as open A)', () => {
      const note = fretToNote(Bass4, 0, 5);
      expect(note.name).toBe('A');
      expect(note.octave).toBe(1);
      expect(note.midi).toBe(33);
    });

    it('returns C2 for A string 3rd fret', () => {
      const note = fretToNote(Bass4, 1, 3);
      expect(note.name).toBe('C');
      expect(note.octave).toBe(2);
      expect(note.midi).toBe(36);
    });
  });

  describe('fretToMidi', () => {
    it('returns correct MIDI for open strings', () => {
      expect(fretToMidi(Bass4, 0, 0)).toBe(28); // E1
      expect(fretToMidi(Bass4, 1, 0)).toBe(33); // A1
      expect(fretToMidi(Bass4, 2, 0)).toBe(38); // D2
      expect(fretToMidi(Bass4, 3, 0)).toBe(43); // G2
    });

    it('adds fret number to open string MIDI', () => {
      expect(fretToMidi(Bass4, 0, 5)).toBe(33); // E1 + 5 = A1
      expect(fretToMidi(Bass4, 1, 5)).toBe(38); // A1 + 5 = D2
    });
  });

  describe('midiToFretPositions', () => {
    it('finds multiple positions for A1 (MIDI 33)', () => {
      const positions = midiToFretPositions(Bass4, 33);
      expect(positions.length).toBeGreaterThanOrEqual(2);

      // Open A string
      expect(positions).toContainEqual({ stringIndex: 1, fret: 0 });
      // E string 5th fret
      expect(positions).toContainEqual({ stringIndex: 0, fret: 5 });
    });

    it('finds multiple positions for D2 (MIDI 38)', () => {
      const positions = midiToFretPositions(Bass4, 38);
      expect(positions.length).toBeGreaterThanOrEqual(2);

      // Open D string
      expect(positions).toContainEqual({ stringIndex: 2, fret: 0 });
      // A string 5th fret
      expect(positions).toContainEqual({ stringIndex: 1, fret: 5 });
    });

    it('finds only one position for E1 (lowest note)', () => {
      const positions = midiToFretPositions(Bass4, 28);
      expect(positions).toHaveLength(1);
      expect(positions[0]).toEqual({ stringIndex: 0, fret: 0 });
    });

    it('returns empty array for notes below bass range', () => {
      const positions = midiToFretPositions(Bass4, 20);
      expect(positions).toHaveLength(0);
    });

    it('returns empty array for notes above bass range', () => {
      const positions = midiToFretPositions(Bass4, 80);
      expect(positions).toHaveLength(0);
    });
  });

  describe('getAllPlayableNotes', () => {
    it('returns a map of MIDI values to positions', () => {
      const noteMap = getAllPlayableNotes(Bass4);
      expect(noteMap.size).toBeGreaterThan(0);
    });

    it('includes open string positions', () => {
      const noteMap = getAllPlayableNotes(Bass4);
      
      // E1 (MIDI 28) should have open E string
      expect(noteMap.get(28)).toContainEqual({ stringIndex: 0, fret: 0 });
      // A1 (MIDI 33) should have open A string
      expect(noteMap.get(33)).toContainEqual({ stringIndex: 1, fret: 0 });
    });

    it('includes 12th fret positions', () => {
      const noteMap = getAllPlayableNotes(Bass4);
      
      // E2 at 12th fret of E string (MIDI 40)
      expect(noteMap.get(40)).toContainEqual({ stringIndex: 0, fret: 12 });
    });
  });
});
