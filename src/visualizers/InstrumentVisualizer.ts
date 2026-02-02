import type * as THREE from 'three';
import type { FretPosition } from '../music/instruments/FretMapping';

export interface KeyPosition {
  keyIndex: number;
}

export type InstrumentPosition = FretPosition | KeyPosition;

export interface InstrumentVisualizer {
  build(): THREE.Mesh[];
  highlightPosition(position: InstrumentPosition, color?: number): void;
  clearHighlights(): void;
}
