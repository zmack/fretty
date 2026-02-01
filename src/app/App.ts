import { Store } from './store';
import { ThreeApp } from '../three/ThreeApp';
import { FretboardScene } from '../three/scenes/FretboardScene';
import { AppShell } from '../ui/layout/AppShell';
import { StaffRenderer } from '../ui/staff/StaffRenderer';
import { QuizPanel } from '../ui/quiz/QuizPanel';
import { NoteGenerator } from '../music/generation/NoteGenerator';
import { AnswerChecker } from '../music/evaluation/AnswerChecker';
import { Bass4 } from '../music/instruments/Bass4';

export class App {
  private store: Store;
  private threeApp: ThreeApp;
  private fretboardScene: FretboardScene;
  private staffRenderer: StaffRenderer;
  private noteGenerator: NoteGenerator;
  private answerChecker: AnswerChecker;

  constructor(container: HTMLElement) {
    this.store = new Store();
    this.noteGenerator = new NoteGenerator(Bass4);
    this.answerChecker = new AnswerChecker();

    const shell = new AppShell(container);
    const elements = shell.getElements();

    this.threeApp = new ThreeApp(elements.canvasContainer);
    this.fretboardScene = new FretboardScene(this.threeApp.getFretboardGroup(), Bass4);
    
    const hitMeshes = this.fretboardScene.build();
    this.threeApp.setHitMeshes(hitMeshes);
    
    this.threeApp.setFretClickHandler((stringIndex, fret) => {
      this.handleFretClick(stringIndex, fret);
    });

    this.staffRenderer = new StaffRenderer(elements.staffContainer);

    new QuizPanel(
      elements.quizPanel,
      this.store,
      () => this.submitAnswer(),
      () => this.nextQuestion()
    );

    // Reset view button
    elements.resetViewBtn.addEventListener('click', () => this.threeApp.resetView());
    elements.resetViewBtn.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.threeApp.resetView();
    });

    this.store.subscribe(() => this.onStateChange());
    
    this.threeApp.animate();
    this.nextQuestion();
  }

  private handleFretClick(stringIndex: number, fret: number): void {
    if (this.store.getState().appState !== 'answering') return;
    
    this.fretboardScene.clearHighlights();
    this.fretboardScene.highlightPosition(stringIndex, fret);
    this.store.setFretPosition({ stringIndex, fret });
  }

  private submitAnswer(): void {
    if (!this.store.canSubmit()) return;
    
    const state = this.store.getState();
    if (!state.currentQuestion) return;

    const result = this.answerChecker.check(state.currentQuestion, state.userAnswer);
    
    if (result.positionCorrect) {
      this.fretboardScene.highlightPosition(
        state.userAnswer.fretPosition!.stringIndex,
        state.userAnswer.fretPosition!.fret,
        0x4caf50
      );
    } else {
      this.fretboardScene.highlightPosition(
        state.userAnswer.fretPosition!.stringIndex,
        state.userAnswer.fretPosition!.fret,
        0xf44336
      );
      
      const correctPos = state.currentQuestion.acceptablePositions[0];
      if (correctPos) {
        this.fretboardScene.highlightPosition(correctPos.stringIndex, correctPos.fret, 0x4caf50);
      }
    }

    this.store.submitAnswer(result);
    
    // Re-render staff with mnemonics after answering
    if (state.currentQuestion) {
      this.staffRenderer.render(state.currentQuestion.note, state.currentQuestion.duration, true);
    }
  }

  private nextQuestion(): void {
    const question = this.noteGenerator.generate();
    this.store.setQuestion(question);
    this.fretboardScene.clearHighlights();
    this.staffRenderer.render(question.note, question.duration, false);
  }

  private onStateChange(): void {
    const state = this.store.getState();
    
    if (state.currentQuestion && state.appState === 'answering') {
      this.staffRenderer.render(state.currentQuestion.note, state.currentQuestion.duration, false);
    }
  }
}
