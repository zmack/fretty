# Plan: Add Piano Mode & Isolate Visualization

## Goal
Add a piano instrument mode to the app by abstracting the visualization layer into a generic `InstrumentVisualizer` interface.

## Current Architecture

```
App.ts (orchestrator)
├── ThreeApp (3D rendering engine)
│   └── FretboardScene → FretboardFactory (bass-specific)
├── StaffRenderer (notation - already instrument-agnostic)
├── NoteGenerator (uses InstrumentDefinition)
├── AnswerChecker
└── QuizPanel UI
```

## Test Coverage (93 tests total)
- ✅ Music theory: 21 tests
- ✅ Instruments: 18 tests  
- ✅ Quiz logic: 16 tests
- ✅ Store: 27 tests
- ✅ App orchestration: 11 tests

## Implementation Steps

### 1. Create `InstrumentVisualizer` interface

```typescript
// src/visualizers/InstrumentVisualizer.ts
export interface InstrumentPosition {
  [key: string]: number;  // Generic - {stringIndex, fret} or {keyIndex}
}

export interface InstrumentVisualizer {
  build(): void;
  highlightPosition(position: InstrumentPosition, color?: number): void;
  clearHighlights(): void;
  setClickHandler(handler: (position: InstrumentPosition) => void): void;
  getHitMeshes(): THREE.Mesh[];
}
```

### 2. Refactor `FretboardScene` to implement interface

File: `src/three/scenes/FretboardScene.ts`
- Implement `InstrumentVisualizer`
- Wrap position as `{ stringIndex, fret }`

### 3. Update `InstrumentDefinition`

File: `src/music/instruments/Bass4.ts`
```typescript
export interface InstrumentDefinition {
  name: string;
  type: 'fretted' | 'keyboard';
  // ... existing fields for fretted
  // ... new fields for keyboard (range, etc.)
}
```

### 4. Create Piano components

| New File | Purpose |
|----------|---------|
| `src/music/instruments/Piano.ts` | Define keyboard range (e.g., 2 octaves, C3-C5) |
| `src/three/scenes/PianoScene.ts` | Implement `InstrumentVisualizer` for piano |
| `src/three/objects/PianoFactory.ts` | Generate 3D piano keys (white/black) |

### 5. Create visualizer factory

```typescript
// src/visualizers/createVisualizer.ts
export function createVisualizer(
  instrument: InstrumentDefinition, 
  group: THREE.Group
): InstrumentVisualizer {
  if (instrument.type === 'keyboard') {
    return new PianoScene(group, instrument);
  }
  return new FretboardScene(group, instrument);
}
```

### 6. Update `App.ts` to use interface

```typescript
// Before
private fretboardScene: FretboardScene;

// After  
private visualizer: InstrumentVisualizer;

// In constructor
this.visualizer = createVisualizer(instrument, this.threeApp.getInstrumentGroup());
```

### 7. Add instrument selector UI

- Dropdown or toggle in UI to switch between Bass/Piano
- Store selected instrument in Store
- Reinitialize visualizer on change

## Estimated Effort

| Task | Complexity | Est. Time |
|------|------------|-----------|
| Extract `InstrumentVisualizer` interface | Small | 30min |
| Refactor `FretboardScene` to implement it | Small | 30min |
| Refactor `App.ts` to use interface | Small | 30min |
| Create `PianoFactory` (3D keys) | Medium | 2-3hr |
| Create `PianoScene` | Small | 30min |
| Add Piano instrument definition | Small | 15min |
| Add instrument selector UI | Small | 1hr |
| **Total** | | **~6hr** |

## Key Files to Modify

- `src/app/App.ts` - Use `InstrumentVisualizer` interface
- `src/three/scenes/FretboardScene.ts` - Implement interface
- `src/music/instruments/Bass4.ts` - Add `type` field

## Key Files to Create

- `src/visualizers/InstrumentVisualizer.ts` - Interface definition
- `src/visualizers/createVisualizer.ts` - Factory function
- `src/music/instruments/Piano.ts` - Piano definition
- `src/three/scenes/PianoScene.ts` - Piano visualizer
- `src/three/objects/PianoFactory.ts` - 3D piano mesh generation

## Notes

- StaffRenderer already works with any note, no changes needed
- NoteGenerator will need to accept different instruments
- AnswerChecker position validation may need to become instrument-aware
