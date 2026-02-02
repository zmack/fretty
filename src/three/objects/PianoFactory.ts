import * as THREE from 'three';
import type { KeyboardInstrumentDefinition } from '../../music/instruments/Bass4';

export interface PianoMeshes {
  base: THREE.Mesh;
  keys: THREE.Mesh[];
}

const BLACK_KEY_OFFSETS = [1, 3, 6, 8, 10]; // C#, D#, F#, G#, A# offsets

function isBlackKey(midi: number): boolean {
  return BLACK_KEY_OFFSETS.includes(midi % 12);
}



export class PianoFactory {
  private instrument: KeyboardInstrumentDefinition;

  private readonly whiteKeyWidth = 0.4;
  private readonly whiteKeyLength = 2.2;
  private readonly whiteKeyHeight = 0.3;
  private readonly blackKeyWidth = 0.25;
  private readonly blackKeyLength = 1.4;
  private readonly blackKeyHeight = 0.2;
  private readonly keyGap = 0.02;

  constructor(instrument: KeyboardInstrumentDefinition) {
    this.instrument = instrument;
  }

  create(): PianoMeshes {
    const base = this.createBase();
    const keys = this.createKeys();
    return { base, keys };
  }

  private getWhiteKeyCount(): number {
    let count = 0;
    for (let midi = this.instrument.midiRange.min; midi <= this.instrument.midiRange.max; midi++) {
      if (!isBlackKey(midi)) count++;
    }
    return count;
  }

  private createBase(): THREE.Mesh {
    const whiteKeyCount = this.getWhiteKeyCount();
    const totalWidth = whiteKeyCount * (this.whiteKeyWidth + this.keyGap);
    
    const geometry = new THREE.BoxGeometry(totalWidth + 0.2, this.whiteKeyLength + 0.3, 0.15);
    const material = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.8,
      metalness: 0.2,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = -0.1;
    return mesh;
  }

  private createKeys(): THREE.Mesh[] {
    const keys: THREE.Mesh[] = [];
    const { min, max } = this.instrument.midiRange;

    let whiteKeyLocalIndex = 0;

    for (let midi = min; midi <= max; midi++) {
      const black = isBlackKey(midi);
      
      if (black) {
        const mesh = this.createBlackKey(midi, whiteKeyLocalIndex);
        keys.push(mesh);
      } else {
        const mesh = this.createWhiteKey(midi, whiteKeyLocalIndex);
        keys.push(mesh);
        whiteKeyLocalIndex++;
      }
    }

    // Center the keyboard
    const whiteKeyCount = this.getWhiteKeyCount();
    const totalWidth = whiteKeyCount * (this.whiteKeyWidth + this.keyGap);
    const offsetX = -totalWidth / 2 + this.whiteKeyWidth / 2;
    
    for (const key of keys) {
      key.position.x += offsetX;
    }

    return keys;
  }

  private createWhiteKey(midi: number, localIndex: number): THREE.Mesh {
    const geometry = new THREE.BoxGeometry(
      this.whiteKeyWidth,
      this.whiteKeyLength,
      this.whiteKeyHeight
    );
    const material = new THREE.MeshStandardMaterial({
      color: 0xf5f5f5,
      roughness: 0.3,
      metalness: 0.05,
    });
    const mesh = new THREE.Mesh(geometry, material);
    
    mesh.position.x = localIndex * (this.whiteKeyWidth + this.keyGap);
    mesh.position.y = 0;
    mesh.position.z = this.whiteKeyHeight / 2;
    mesh.userData = { keyIndex: midi };
    
    return mesh;
  }

  private createBlackKey(midi: number, whiteKeyLocalIndex: number): THREE.Mesh {
    const geometry = new THREE.BoxGeometry(
      this.blackKeyWidth,
      this.blackKeyLength,
      this.blackKeyHeight + this.whiteKeyHeight
    );
    const material = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.4,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geometry, material);
    
    // Position between the previous white key and where the next one would be
    const xPos = (whiteKeyLocalIndex - 0.5) * (this.whiteKeyWidth + this.keyGap);
    mesh.position.x = xPos;
    mesh.position.y = (this.whiteKeyLength - this.blackKeyLength) / 2;
    mesh.position.z = this.whiteKeyHeight + this.blackKeyHeight / 2;
    mesh.userData = { keyIndex: midi };
    
    return mesh;
  }

  highlightKey(keys: THREE.Mesh[], keyIndex: number, color: number = 0x4caf50): void {
    for (const mesh of keys) {
      const userData = mesh.userData as { keyIndex: number };
      if (userData.keyIndex === keyIndex) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(color);
        mat.emissiveIntensity = 0.4;
      }
    }
  }

  clearHighlights(keys: THREE.Mesh[]): void {
    for (const mesh of keys) {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
    }
  }
}
