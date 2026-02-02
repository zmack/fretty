# Fretty 🎸🎹

A music theory quiz app with interactive 3D instrument visualization. Learn to read sheet music by identifying notes on a bass fretboard or piano keyboard.

## Features

- **Staff Notation** - Read notes displayed on a musical staff
- **3D Instruments** - Interactive bass fretboard and piano keyboard rendered with Three.js
- **Multiple Instruments** - Switch between 4-string bass and 2-octave piano
- **Quiz Mode** - Identify note name, duration, and position on the instrument
- **Touch & Mouse** - Works on desktop and mobile with orbit controls

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## How to Play

1. A note appears on the staff
2. Select the note name (C, D, E, F, G, A, B)
3. Select the duration (whole, half, quarter, eighth, sixteenth)
4. Click the correct position on the instrument
5. Submit your answer and see if you got it right

Use the toggle in the top-left to switch between Bass and Piano modes.

## Tech Stack

- **TypeScript** - Type-safe code
- **Vite** - Fast development and builds
- **Three.js** - 3D rendering
- **Vitest** - Unit testing

## Development

```bash
npm run dev      # Start dev server with hot reload
npm run build    # Type check and build for production
npm test         # Run tests
```

## Project Structure

```
src/
├── app/           # App orchestration & state management
├── music/         # Music theory domain logic
│   ├── instruments/   # Bass, Piano definitions
│   ├── evaluation/    # Answer checking
│   ├── generation/    # Quiz question generation
│   └── theory/        # Notes, durations, staff positions
├── three/         # Three.js 3D rendering
│   ├── scenes/        # Instrument visualizers
│   └── objects/       # 3D mesh factories
├── ui/            # DOM-based UI components
└── visualizers/   # Instrument abstraction layer
```

## License

MIT
