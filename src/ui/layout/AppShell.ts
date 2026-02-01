export interface AppShellElements {
  root: HTMLElement;
  staffContainer: HTMLElement;
  canvasContainer: HTMLElement;
  quizPanel: HTMLElement;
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

    const staffContainer = document.createElement('div');
    staffContainer.className = 'staff-container';
    staffContainer.id = 'staff-container';

    const canvasContainer = document.createElement('div');
    canvasContainer.className = 'canvas-container';
    canvasContainer.id = 'canvas-container';

    const quizPanel = document.createElement('div');
    quizPanel.className = 'quiz-panel';
    quizPanel.id = 'quiz-panel';

    root.appendChild(staffContainer);
    root.appendChild(canvasContainer);
    root.appendChild(quizPanel);
    container.appendChild(root);

    return { root, staffContainer, canvasContainer, quizPanel };
  }

  getElements(): AppShellElements {
    return this.elements;
  }
}
