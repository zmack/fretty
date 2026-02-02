import type { KeyboardInstrumentDefinition } from './Bass4';

export const Piano: KeyboardInstrumentDefinition = {
  type: 'keyboard',
  name: 'Piano (2 Octaves)',
  midiRange: { min: 48, max: 72 }, // C3 to C5
};
