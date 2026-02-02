import type * as THREE from 'three';
import type { InstrumentDefinition } from '../music/instruments/Bass4';
import type { InstrumentVisualizer } from './InstrumentVisualizer';
import { FretboardScene } from '../three/scenes/FretboardScene';
import { PianoScene } from '../three/scenes/PianoScene';

export function createVisualizer(
  instrument: InstrumentDefinition,
  group: THREE.Group
): InstrumentVisualizer {
  if (instrument.type === 'keyboard') {
    return new PianoScene(group, instrument);
  }
  return new FretboardScene(group, instrument);
}
