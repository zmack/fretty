import * as THREE from 'three';
import { FretboardFactory, type FretboardMeshes } from '../objects/FretboardFactory';
import type { FrettedInstrumentDefinition } from '../../music/instruments/Bass4';
import type { InstrumentVisualizer, InstrumentPosition } from '../../visualizers/InstrumentVisualizer';
import type { FretPosition } from '../../music/instruments/FretMapping';

export class FretboardScene implements InstrumentVisualizer {
  private group: THREE.Group;
  private factory: FretboardFactory;
  private meshes: FretboardMeshes | null = null;

  constructor(group: THREE.Group, instrument: FrettedInstrumentDefinition) {
    this.group = group;
    this.factory = new FretboardFactory(instrument);
  }

  build(): THREE.Mesh[] {
    this.meshes = this.factory.create();

    this.group.add(this.meshes.neck);
    this.meshes.frets.forEach(f => this.group.add(f));
    this.meshes.strings.forEach(s => this.group.add(s));
    this.meshes.hitAreas.forEach(h => this.group.add(h));
    this.meshes.markers.forEach(m => this.group.add(m));

    // Slight tilt for better 3D perception
    this.group.rotation.x = -0.15;
    
    // Shift fretboard to the right to avoid overlapping with staff UI
    this.group.position.x = 4.0;

    return this.meshes.hitAreas;
  }

  highlightPosition(position: InstrumentPosition, color?: number): void {
    const { stringIndex, fret } = position as FretPosition;
    if (this.meshes) {
      this.factory.highlightPosition(this.meshes.hitAreas, stringIndex, fret, color);
    }
  }

  clearHighlights(): void {
    if (this.meshes) {
      this.factory.clearHighlights(this.meshes.hitAreas);
    }
  }

  getHitAreas(): THREE.Mesh[] {
    return this.meshes?.hitAreas ?? [];
  }
}
