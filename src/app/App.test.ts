/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { App } from './App';

// Mock Three.js and related modules
const mockThreeApp = {
  getInstrumentGroup: vi.fn().mockReturnValue({}),
  setHitMeshes: vi.fn(),
  setHitClickHandler: vi.fn(),
  animate: vi.fn(),
  resetView: vi.fn(),
};

const mockFretboardScene = {
  build: vi.fn().mockReturnValue([]),
  highlightPosition: vi.fn(),
  clearHighlights: vi.fn(),
};

const mockStaffRenderer = {
  render: vi.fn(),
  clear: vi.fn(),
};

vi.mock('../three/ThreeApp', () => ({
  ThreeApp: class {
    getInstrumentGroup = mockThreeApp.getInstrumentGroup;
    setHitMeshes = mockThreeApp.setHitMeshes;
    setHitClickHandler = mockThreeApp.setHitClickHandler;
    animate = mockThreeApp.animate;
    resetView = mockThreeApp.resetView;
  },
}));

vi.mock('../visualizers/createVisualizer', () => ({
  createVisualizer: () => mockFretboardScene,
}));

vi.mock('../ui/staff/StaffRenderer', () => ({
  StaffRenderer: class {
    render = mockStaffRenderer.render;
    clear = mockStaffRenderer.clear;
  },
}));

vi.mock('../ui/quiz/QuizPanel', () => ({
  QuizPanel: class {},
}));

describe('App', () => {
  let container: HTMLElement;

  beforeEach(() => {
    // Create a container element
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
    vi.clearAllMocks();
    // Reset mock function calls
    Object.values(mockThreeApp).forEach(fn => fn.mockClear());
    Object.values(mockFretboardScene).forEach(fn => fn.mockClear());
    Object.values(mockStaffRenderer).forEach(fn => fn.mockClear());
  });

  describe('initialization', () => {
    it('creates app without throwing', () => {
      expect(() => {
        new App(container);
      }).not.toThrow();
    });

    it('creates the app shell DOM structure', () => {
      new App(container);
      expect(container.querySelector('.app-shell')).not.toBeNull();
      expect(container.querySelector('.canvas-container')).not.toBeNull();
      expect(container.querySelector('.staff-container')).not.toBeNull();
      expect(container.querySelector('.quiz-panel')).not.toBeNull();
    });

    it('initializes and calls getInstrumentGroup', () => {
      new App(container);
      expect(mockThreeApp.getInstrumentGroup).toHaveBeenCalled();
    });

    it('builds the fretboard scene', () => {
      new App(container);
      expect(mockFretboardScene.build).toHaveBeenCalled();
    });

    it('sets hit meshes on ThreeApp', () => {
      new App(container);
      expect(mockThreeApp.setHitMeshes).toHaveBeenCalled();
    });

    it('starts animation loop', () => {
      new App(container);
      expect(mockThreeApp.animate).toHaveBeenCalled();
    });

    it('generates first question on startup', () => {
      new App(container);
      expect(mockStaffRenderer.render).toHaveBeenCalled();
    });
  });

  describe('fret click handling', () => {
    it('registers hit click handler with ThreeApp', () => {
      new App(container);
      expect(mockThreeApp.setHitClickHandler).toHaveBeenCalledWith(expect.any(Function));
    });

    it('highlights position when fret is clicked', () => {
      new App(container);
      
      // Get the click handler that was registered
      const clickHandler = mockThreeApp.setHitClickHandler.mock.calls[0][0];
      
      // Simulate a fret click
      clickHandler({ stringIndex: 1, fret: 5 });
      
      expect(mockFretboardScene.clearHighlights).toHaveBeenCalled();
      expect(mockFretboardScene.highlightPosition).toHaveBeenCalledWith({ stringIndex: 1, fret: 5 });
    });
  });

  describe('reset view button', () => {
    it('creates reset view button', () => {
      new App(container);
      const btn = container.querySelector('.reset-view-btn');
      expect(btn).not.toBeNull();
    });

    it('calls resetView on ThreeApp when clicked', () => {
      new App(container);
      
      const btn = container.querySelector('.reset-view-btn') as HTMLElement;
      btn.click();
      
      expect(mockThreeApp.resetView).toHaveBeenCalled();
    });
  });
});
