/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { App } from './App';

// Mock Three.js and related modules
const mockThreeApp = {
  getFretboardGroup: vi.fn().mockReturnValue({}),
  setHitMeshes: vi.fn(),
  setFretClickHandler: vi.fn(),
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
    getFretboardGroup = mockThreeApp.getFretboardGroup;
    setHitMeshes = mockThreeApp.setHitMeshes;
    setFretClickHandler = mockThreeApp.setFretClickHandler;
    animate = mockThreeApp.animate;
    resetView = mockThreeApp.resetView;
  },
}));

vi.mock('../three/scenes/FretboardScene', () => ({
  FretboardScene: class {
    build = mockFretboardScene.build;
    highlightPosition = mockFretboardScene.highlightPosition;
    clearHighlights = mockFretboardScene.clearHighlights;
  },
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
  let app: App;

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
        app = new App(container);
      }).not.toThrow();
    });

    it('creates the app shell DOM structure', () => {
      app = new App(container);
      expect(container.querySelector('.app-shell')).not.toBeNull();
      expect(container.querySelector('.canvas-container')).not.toBeNull();
      expect(container.querySelector('.staff-container')).not.toBeNull();
      expect(container.querySelector('.quiz-panel')).not.toBeNull();
    });

    it('initializes and calls getFretboardGroup', () => {
      app = new App(container);
      expect(mockThreeApp.getFretboardGroup).toHaveBeenCalled();
    });

    it('builds the fretboard scene', () => {
      app = new App(container);
      expect(mockFretboardScene.build).toHaveBeenCalled();
    });

    it('sets hit meshes on ThreeApp', () => {
      app = new App(container);
      expect(mockThreeApp.setHitMeshes).toHaveBeenCalled();
    });

    it('starts animation loop', () => {
      app = new App(container);
      expect(mockThreeApp.animate).toHaveBeenCalled();
    });

    it('generates first question on startup', () => {
      app = new App(container);
      expect(mockStaffRenderer.render).toHaveBeenCalled();
    });
  });

  describe('fret click handling', () => {
    it('registers fret click handler with ThreeApp', () => {
      app = new App(container);
      expect(mockThreeApp.setFretClickHandler).toHaveBeenCalledWith(expect.any(Function));
    });

    it('highlights position when fret is clicked', () => {
      app = new App(container);
      
      // Get the click handler that was registered
      const clickHandler = mockThreeApp.setFretClickHandler.mock.calls[0][0];
      
      // Simulate a fret click
      clickHandler(1, 5);
      
      expect(mockFretboardScene.clearHighlights).toHaveBeenCalled();
      expect(mockFretboardScene.highlightPosition).toHaveBeenCalledWith(1, 5);
    });
  });

  describe('reset view button', () => {
    it('creates reset view button', () => {
      app = new App(container);
      const btn = container.querySelector('.reset-view-btn');
      expect(btn).not.toBeNull();
    });

    it('calls resetView on ThreeApp when clicked', () => {
      app = new App(container);
      
      const btn = container.querySelector('.reset-view-btn') as HTMLElement;
      btn.click();
      
      expect(mockThreeApp.resetView).toHaveBeenCalled();
    });
  });
});
