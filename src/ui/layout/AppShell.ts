export interface AppShellElements {
  root: HTMLElement;
  staffContainer: HTMLElement;
  canvasContainer: HTMLElement;
  quizPanel: HTMLElement;
  resetViewBtn: HTMLElement;
  instrumentToggle: HTMLElement;
}

export class AppShell {
  private elements: AppShellElements;

  constructor(container: HTMLElement) {
    this.elements = this.createLayout(container);
  }

  private createLayout(container: HTMLElement): AppShellElements {
    container.innerHTML = '';

    const root = document.createElement('div');
    root.className = 'app-shell';

    // Full-screen canvas as background
    const canvasContainer = document.createElement('div');
    canvasContainer.className = 'canvas-container';
    canvasContainer.id = 'canvas-container';

    // Overlay container for UI elements
    const overlay = document.createElement('div');
    overlay.className = 'ui-overlay';

    // Staff on the left side
    const staffContainer = document.createElement('div');
    staffContainer.className = 'staff-container';
    staffContainer.id = 'staff-container';

    // Bottom controls
    const quizPanel = document.createElement('div');
    quizPanel.className = 'quiz-panel';
    quizPanel.id = 'quiz-panel';

    // Reset view button
    const resetViewBtn = document.createElement('button');
    resetViewBtn.className = 'reset-view-btn';
    resetViewBtn.innerHTML = '⟲';
    resetViewBtn.title = 'Reset view';

    // Instrument toggle
    const instrumentToggle = document.createElement('div');
    instrumentToggle.className = 'instrument-toggle';
    instrumentToggle.innerHTML = `
      <button class="toggle-btn active" data-instrument="bass">🎸 Bass</button>
      <button class="toggle-btn" data-instrument="piano">🎹 Piano</button>
    `;

    overlay.appendChild(staffContainer);
    overlay.appendChild(quizPanel);
    overlay.appendChild(resetViewBtn);
    overlay.appendChild(instrumentToggle);

    root.appendChild(canvasContainer);
    root.appendChild(overlay);
    container.appendChild(root);

    return { root, staffContainer, canvasContainer, quizPanel, resetViewBtn, instrumentToggle };
  }

  getElements(): AppShellElements {
    return this.elements;
  }
}
