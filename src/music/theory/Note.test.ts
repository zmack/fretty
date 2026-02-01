import { describe, it, expect } from 'vitest';
import { midiToNote, noteToMidi, noteToString, NOTE_NAMES } from './Note';

describe('Note', () => {
  describe('midiToNote', () => {
    it('converts MIDI 28 to E1 (open E string)', () => {
      const note = midiToNote(28);
      expect(note.name).toBe('E');
      expect(note.octave).toBe(1);
      expect(note.midi).toBe(28);
    });

    it('converts MIDI 33 to A1 (open A string)', () => {
      const note = midiToNote(33);
      expect(note.name).toBe('A');
      expect(note.octave).toBe(1);
    });

    it('converts MIDI 38 to D2 (open D string)', () => {
      const note = midiToNote(38);
      expect(note.name).toBe('D');
      expect(note.octave).toBe(2);
    });

    it('converts MIDI 43 to G2 (open G string)', () => {
      const note = midiToNote(43);
      expect(note.name).toBe('G');
      expect(note.octave).toBe(2);
    });

    it('handles sharps correctly', () => {
      const note = midiToNote(30); // F#1
      expect(note.name).toBe('F#');
    });

    it('converts MIDI 60 to C4 (middle C)', () => {
      const note = midiToNote(60);
      expect(note.name).toBe('C');
      expect(note.octave).toBe(4);
    });
  });

  describe('noteToMidi', () => {
    it('converts E1 to MIDI 28', () => {
      expect(noteToMidi('E', 1)).toBe(28);
    });

    it('converts A1 to MIDI 33', () => {
      expect(noteToMidi('A', 1)).toBe(33);
    });

    it('converts F#1 to MIDI 30', () => {
      expect(noteToMidi('F#', 1)).toBe(30);
    });

    it('converts C4 to MIDI 60', () => {
      expect(noteToMidi('C', 4)).toBe(60);
    });
  });

  describe('noteToString', () => {
    it('formats notes correctly', () => {
      const note = midiToNote(28);
      expect(noteToString(note)).toBe('E1');
    });

    it('formats sharp notes correctly', () => {
      const note = midiToNote(30);
      expect(noteToString(note)).toBe('F#1');
    });
  });

  describe('NOTE_NAMES', () => {
    it('contains all 12 note names', () => {
      expect(NOTE_NAMES).toHaveLength(12);
    });

    it('starts with C', () => {
      expect(NOTE_NAMES[0]).toBe('C');
    });
  });
});
