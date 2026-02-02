# Fretty - Agent Guidelines

## Commands

```bash
npm run dev      # Start dev server
npm run build    # TypeScript check + Vite build
npm test         # Run Vitest tests (93 tests)
```

## Architecture

```
src/
├── app/           # App orchestration & state
│   ├── App.ts     # Main orchestrator, wires everything together
│   └── store.ts   # Simple reactive state store
├── music/         # Domain logic (instrument-agnostic)
│   ├── instruments/   # Instrument definitions (Bass4, Piano)
│   ├── evaluation/    # Answer checking
│   ├── generation/    # Quiz question generation
│   └── theory/        # Notes, durations, staff positions
├── three/         # 3D rendering (Three.js)
│   ├── ThreeApp.ts    # Scene, camera, controls, raycasting
│   ├── scenes/        # Instrument visualizers (FretboardScene, PianoScene)
│   └── objects/       # Mesh factories (FretboardFactory, PianoFactory)
├── ui/            # DOM-based UI
│   ├── layout/        # AppShell (DOM structure)
│   ├── quiz/          # Quiz panel buttons
│   └── staff/         # Staff notation renderer
├── visualizers/   # Abstraction layer for instruments
│   ├── InstrumentVisualizer.ts   # Interface
│   └── createVisualizer.ts       # Factory
└── main.ts        # Entry point, instrument switching
```

## Key Patterns

### Instrument Abstraction

Instruments are defined with a discriminated union:

```typescript
type InstrumentDefinition = FrettedInstrumentDefinition | KeyboardInstrumentDefinition;

interface FrettedInstrumentDefinition {
  type: 'fretted';
  name: string;
  strings: StringDefinition[];
  fretCount: number;
}

interface KeyboardInstrumentDefinition {
  type: 'keyboard';
  name: string;
  midiRange: { min: number; max: number };
}
```

Use `instrument.type` to branch logic for different instrument types.

### Visualizer Interface

All instrument visualizers implement `InstrumentVisualizer`:

```typescript
interface InstrumentVisualizer {
  build(): THREE.Mesh[];
  highlightPosition(position: InstrumentPosition, color?: number): void;
  clearHighlights(): void;
}
```

Position types vary by instrument:
- Fretted: `{ stringIndex: number; fret: number }`
- Keyboard: `{ keyIndex: number }` (keyIndex = MIDI number)

### State Management

Store uses simple pub/sub pattern. Position tracking supports both instrument types:
- `store.setFretPosition({ stringIndex, fret })` for fretted
- `store.setKeyPosition(midiNumber)` for keyboard

### Adding New Instruments

1. Create definition in `src/music/instruments/` (e.g., `Guitar6.ts`)
2. If new instrument type, add to discriminated union in `Bass4.ts`
3. Create Factory in `src/three/objects/` for 3D meshes
4. Create Scene in `src/three/scenes/` implementing `InstrumentVisualizer`
5. Update `createVisualizer.ts` factory
6. Add to instrument map in `main.ts`

## Conventions

- Factory classes create Three.js meshes, handle highlighting
- Scene classes implement `InstrumentVisualizer`, manage group positioning
- Hit meshes store instrument-specific position in `userData`
- MIDI numbers are the universal note representation
- Tests are co-located with source files (`*.test.ts`)
