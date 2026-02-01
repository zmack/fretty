import { describe, it, expect } from 'vitest';
import { noteToVexFlowKey, getAccidental } from './StaffPosition';
import { midiToNote } from './Note';

describe('StaffPosition', () => {
  describe('noteToVexFlowKey', () => {
    it('converts E1 to VexFlow format', () => {
      const note = midiToNote(28); // E1
      const key = noteToVexFlowKey(note);
      expect(key).toBe('e/1');
    });

    it('converts A1 to VexFlow format', () => {
      const note = midiToNote(33); // A1
      const key = noteToVexFlowKey(note);
      expect(key).toBe('a/1');
    });

    it('converts G2 to VexFlow format', () => {
      const note = midiToNote(43); // G2
      const key = noteToVexFlowKey(note);
      expect(key).toBe('g/2');
    });

    it('handles sharp notes correctly', () => {
      const note = midiToNote(30); // F#1
      const key = noteToVexFlowKey(note);
      expect(key).toBe('f#/1');
    });

    it('converts middle C (C4) to VexFlow format', () => {
      const note = midiToNote(60); // C4
      const key = noteToVexFlowKey(note);
      expect(key).toBe('c/4');
    });
  });

  describe('getAccidental', () => {
    it('returns null for natural notes', () => {
      expect(getAccidental('C')).toBeNull();
      expect(getAccidental('D')).toBeNull();
      expect(getAccidental('E')).toBeNull();
    });

    it('returns # for sharp notes', () => {
      expect(getAccidental('C#')).toBe('#');
      expect(getAccidental('F#')).toBe('#');
      expect(getAccidental('G#')).toBe('#');
    });
  });
});
