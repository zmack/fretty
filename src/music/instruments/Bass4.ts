export interface StringDefinition {
  index: number;
  openMidi: number;
  name: string;
}

export interface FrettedInstrumentDefinition {
  type: 'fretted';
  name: string;
  strings: StringDefinition[];
  fretCount: number;
}

export interface KeyboardInstrumentDefinition {
  type: 'keyboard';
  name: string;
  midiRange: { min: number; max: number };
}

export type InstrumentDefinition = FrettedInstrumentDefinition | KeyboardInstrumentDefinition;

export const Bass4: FrettedInstrumentDefinition = {
  type: 'fretted',
  name: '4-String Bass',
  strings: [
    { index: 0, openMidi: 28, name: 'E' },  // E1
    { index: 1, openMidi: 33, name: 'A' },  // A1
    { index: 2, openMidi: 38, name: 'D' },  // D2
    { index: 3, openMidi: 43, name: 'G' },  // G2
  ],
  fretCount: 12
};

export function getStringMidiRange(string: StringDefinition, fretCount: number): { min: number; max: number } {
  return {
    min: string.openMidi,
    max: string.openMidi + fretCount
  };
}

export function getInstrumentMidiRange(instrument: InstrumentDefinition): { min: number; max: number } {
  if (instrument.type === 'keyboard') {
    return instrument.midiRange;
  }
  const strings = instrument.strings;
  return {
    min: Math.min(...strings.map(s => s.openMidi)),
    max: Math.max(...strings.map(s => s.openMidi + instrument.fretCount))
  };
}
