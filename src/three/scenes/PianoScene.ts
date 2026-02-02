import * as THREE from 'three';
import { PianoFactory, type PianoMeshes } from '../objects/PianoFactory';
import type { KeyboardInstrumentDefinition } from '../../music/instruments/Bass4';
import type { InstrumentVisualizer, InstrumentPosition } from '../../visualizers/InstrumentVisualizer';

export class PianoScene implements InstrumentVisualizer {
  private group: THREE.Group;
  private factory: PianoFactory;
  private meshes: PianoMeshes | null = null;

  constructor(group: THREE.Group, instrument: KeyboardInstrumentDefinition) {
    this.group = group;
    this.factory = new PianoFactory(instrument);
  }

  build(): THREE.Mesh[] {
    this.meshes = this.factory.create();

    this.group.add(this.meshes.base);
    this.meshes.keys.forEach(k => this.group.add(k));

    // Position piano for good visibility
    this.group.rotation.x = -0.3;
    this.group.position.x = 0;

    return this.meshes.keys;
  }

  highlightPosition(position: InstrumentPosition, color?: number): void {
    const { keyIndex } = position as { keyIndex: number };
    if (this.meshes) {
      this.factory.highlightKey(this.meshes.keys, keyIndex, color);
    }
  }

  clearHighlights(): void {
    if (this.meshes) {
      this.factory.clearHighlights(this.meshes.keys);
    }
  }

  getKeys(): THREE.Mesh[] {
    return this.meshes?.keys ?? [];
  }
}
