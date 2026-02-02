import * as THREE from 'three';
import type { FrettedInstrumentDefinition } from '../../music/instruments/Bass4';

export interface FretboardMeshes {
  neck: THREE.Group;
  frets: THREE.Mesh[];
  strings: THREE.Mesh[];
  hitAreas: THREE.Mesh[];
  markers: THREE.Mesh[];
}

export class FretboardFactory {
  private instrument: FrettedInstrumentDefinition;

  private readonly stringSpacing = 0.5;
  private readonly fretSpacing = 0.55;
  private readonly neckWidth: number;
  private readonly neckDepth = 0.15;
  private readonly neckThickness = 0.08;

  constructor(instrument: FrettedInstrumentDefinition) {
    this.instrument = instrument;
    this.neckWidth = (instrument.strings.length - 1) * this.stringSpacing + 0.6;
  }

  create(): FretboardMeshes {
    const neck = this.createNeck();
    const frets = this.createFrets();
    const strings = this.createStrings();
    const hitAreas = this.createHitAreas();
    const markers = this.createMarkers();

    return { neck, frets, strings, hitAreas, markers };
  }

  private createNeck(): THREE.Group {
    const group = new THREE.Group();
    const length = (this.instrument.fretCount + 1) * this.fretSpacing;

    // Main neck body (wood)
    const neckGeometry = new THREE.BoxGeometry(length, this.neckWidth, this.neckDepth);
    const neckMaterial = new THREE.MeshStandardMaterial({
      color: 0x2d1810,
      roughness: 0.8,
      metalness: 0.1,
    });
    const neckMesh = new THREE.Mesh(neckGeometry, neckMaterial);
    // Flip X: center the neck with fret 0 on right
    neckMesh.position.x = -(length / 2 - this.fretSpacing / 2);
    neckMesh.position.z = -this.neckDepth / 2;
    group.add(neckMesh);

    // Fretboard surface (rosewood/darker)
    const fretboardGeometry = new THREE.BoxGeometry(length, this.neckWidth - 0.05, this.neckThickness);
    const fretboardMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a0f0a,
      roughness: 0.6,
      metalness: 0.05,
    });
    const fretboardMesh = new THREE.Mesh(fretboardGeometry, fretboardMaterial);
    fretboardMesh.position.x = -(length / 2 - this.fretSpacing / 2);
    fretboardMesh.position.z = this.neckThickness / 2;
    group.add(fretboardMesh);

    // Nut (at fret 0) - now on the right side
    const nutGeometry = new THREE.BoxGeometry(0.08, this.neckWidth - 0.1, 0.12);
    const nutMaterial = new THREE.MeshStandardMaterial({
      color: 0xf5f5dc,
      roughness: 0.4,
      metalness: 0.1,
    });
    const nutMesh = new THREE.Mesh(nutGeometry, nutMaterial);
    nutMesh.position.x = this.fretSpacing / 2 - 0.04;
    nutMesh.position.z = this.neckThickness + 0.04;
    group.add(nutMesh);

    return group;
  }

  private createFrets(): THREE.Mesh[] {
    const frets: THREE.Mesh[] = [];
    const fretGeometry = new THREE.BoxGeometry(0.04, this.neckWidth - 0.15, 0.06);
    const fretMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4d4d4,
      roughness: 0.3,
      metalness: 0.9,
    });

    for (let i = 1; i <= this.instrument.fretCount; i++) {
      const mesh = new THREE.Mesh(fretGeometry, fretMaterial);
      // Flip X: higher fret numbers go left (negative X)
      mesh.position.x = -(i * this.fretSpacing - this.fretSpacing / 2);
      mesh.position.z = this.neckThickness + 0.02;
      frets.push(mesh);
    }

    return frets;
  }

  private createStrings(): THREE.Mesh[] {
    const strings: THREE.Mesh[] = [];
    const length = (this.instrument.fretCount + 1) * this.fretSpacing;

    const stringColors = [
      0xb87333, // E - copper/bronze (thickest)
      0xc0c0c0, // A - silver
      0xd4d4d4, // D - lighter silver
      0xe8e8e8, // G - brightest (thinnest)
    ];

    const stringRadii = [0.025, 0.02, 0.015, 0.012];

    for (let i = 0; i < this.instrument.strings.length; i++) {
      const radius = stringRadii[i] || 0.015;
      const geometry = new THREE.CylinderGeometry(radius, radius, length, 8);
      geometry.rotateZ(Math.PI / 2);

      const material = new THREE.MeshStandardMaterial({
        color: stringColors[i] || 0xc0c0c0,
        roughness: 0.4,
        metalness: 0.8,
      });

      const mesh = new THREE.Mesh(geometry, material);
      // Flip string order: E (index 0) at top, G (index 3) at bottom
      const yPos = ((this.instrument.strings.length - 1) / 2 - i) * this.stringSpacing;
      mesh.position.y = yPos;
      // Flip X: center strings with fret 0 on right
      mesh.position.x = -(length / 2 - this.fretSpacing / 2);
      mesh.position.z = this.neckThickness + 0.08 + radius;

      strings.push(mesh);
    }

    return strings;
  }

  private createHitAreas(): THREE.Mesh[] {
    const hitAreas: THREE.Mesh[] = [];
    const hitGeometry = new THREE.BoxGeometry(
      this.fretSpacing * 0.85,
      this.stringSpacing * 0.7,
      0.15
    );
    const hitMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      transparent: true,
      opacity: 0,
    });

    for (let stringIdx = 0; stringIdx < this.instrument.strings.length; stringIdx++) {
      for (let fret = 0; fret <= this.instrument.fretCount; fret++) {
        const mesh = new THREE.Mesh(hitGeometry, hitMaterial.clone());

        // Flip X: fret 0 on right (positive X), higher frets go left (negative X)
        const xPos = fret === 0
          ? this.fretSpacing / 2
          : -((fret - 0.5) * this.fretSpacing);
        // Flip string order: E (index 0) at top, G (index 3) at bottom
        const yPos = ((this.instrument.strings.length - 1) / 2 - stringIdx) * this.stringSpacing;

        mesh.position.x = xPos;
        mesh.position.y = yPos;
        mesh.position.z = this.neckThickness + 0.1;

        mesh.userData = { stringIndex: stringIdx, fret };
        hitAreas.push(mesh);
      }
    }

    return hitAreas;
  }

  private createMarkers(): THREE.Mesh[] {
    const markers: THREE.Mesh[] = [];
    const markerPositions = [3, 5, 7, 9, 12];
    const geometry = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16);
    geometry.rotateX(Math.PI / 2);

    const material = new THREE.MeshStandardMaterial({
      color: 0xf0e6d3,
      roughness: 0.5,
      metalness: 0.1,
    });

    for (const fret of markerPositions) {
      if (fret <= this.instrument.fretCount) {
        // Markers go in the CENTER of the fret space (between fret wires)
        // Fret 3 marker goes between fret wire 2 and fret wire 3
        const xPos = -((fret - 1) * this.fretSpacing);
        
        if (fret === 12) {
          // Double dot for 12th fret
          const mesh1 = new THREE.Mesh(geometry, material);
          const mesh2 = new THREE.Mesh(geometry, material);
          mesh1.position.x = xPos;
          mesh1.position.y = this.stringSpacing * 0.7;
          mesh1.position.z = this.neckThickness + 0.01;
          mesh2.position.x = xPos;
          mesh2.position.y = -this.stringSpacing * 0.7;
          mesh2.position.z = this.neckThickness + 0.01;
          markers.push(mesh1, mesh2);
        } else {
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.x = xPos;
          mesh.position.y = 0;
          mesh.position.z = this.neckThickness + 0.01;
          markers.push(mesh);
        }
      }
    }

    return markers;
  }

  highlightPosition(
    hitAreas: THREE.Mesh[],
    stringIndex: number,
    fret: number,
    color: number = 0x4caf50
  ): void {
    for (const mesh of hitAreas) {
      const userData = mesh.userData as { stringIndex: number; fret: number };
      const mat = mesh.material as THREE.MeshBasicMaterial;

      if (userData.stringIndex === stringIndex && userData.fret === fret) {
        mat.color.setHex(color);
        mat.opacity = 0.6;
      } else {
        mat.opacity = 0;
      }
    }
  }

  clearHighlights(hitAreas: THREE.Mesh[]): void {
    for (const mesh of hitAreas) {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0;
    }
  }
}
