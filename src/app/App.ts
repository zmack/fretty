import { Store } from './store';
import { ThreeApp } from '../three/ThreeApp';
import { AppShell } from '../ui/layout/AppShell';
import { StaffRenderer } from '../ui/staff/StaffRenderer';
import { QuizPanel } from '../ui/quiz/QuizPanel';
import { NoteGenerator } from '../music/generation/NoteGenerator';
import { AnswerChecker } from '../music/evaluation/AnswerChecker';
import { Bass4 } from '../music/instruments/Bass4';
import { createVisualizer } from '../visualizers/createVisualizer';
import type { InstrumentVisualizer, InstrumentPosition } from '../visualizers/InstrumentVisualizer';
import type { InstrumentDefinition } from '../music/instruments/Bass4';

export class App {
  private store: Store;
  private threeApp: ThreeApp;
  private visualizer: InstrumentVisualizer;
  private staffRenderer: StaffRenderer;
  private noteGenerator: NoteGenerator;
  private answerChecker: AnswerChecker;
  private instrument: InstrumentDefinition;

  constructor(container: HTMLElement, instrument: InstrumentDefinition = Bass4) {
    this.store = new Store();
    this.instrument = instrument;
    this.noteGenerator = new NoteGenerator(instrument);
    this.answerChecker = new AnswerChecker();

    const shell = new AppShell(container);
    const elements = shell.getElements();

    this.threeApp = new ThreeApp(elements.canvasContainer);
    this.visualizer = createVisualizer(instrument, this.threeApp.getInstrumentGroup());
    
    const hitMeshes = this.visualizer.build();
    this.threeApp.setHitMeshes(hitMeshes);
    
    this.threeApp.setHitClickHandler((userData) => {
      this.handlePositionClick(userData as unknown as InstrumentPosition);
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

  private handlePositionClick(position: InstrumentPosition): void {
    if (this.store.getState().appState !== 'answering') return;
    
    this.visualizer.clearHighlights();
    this.visualizer.highlightPosition(position);
    
    if (this.instrument.type === 'fretted') {
      const { stringIndex, fret } = position as { stringIndex: number; fret: number };
      this.store.setFretPosition({ stringIndex, fret });
    } else {
      const { keyIndex } = position as { keyIndex: number };
      this.store.setKeyPosition(keyIndex);
    }
  }

  private submitAnswer(): void {
    if (!this.store.canSubmit()) return;
    
    const state = this.store.getState();
    if (!state.currentQuestion) return;

    const result = this.answerChecker.check(state.currentQuestion, state.userAnswer);
    
    if (this.instrument.type === 'fretted') {
      const position = state.userAnswer.fretPosition!;
      if (result.positionCorrect) {
        this.visualizer.highlightPosition(position, 0x4caf50);
      } else {
        this.visualizer.highlightPosition(position, 0xf44336);
        
        const correctPos = state.currentQuestion.acceptablePositions[0];
        if (correctPos) {
          this.visualizer.highlightPosition(correctPos, 0x4caf50);
        }
      }
    } else {
      const keyIndex = state.userAnswer.keyPosition!;
      if (result.positionCorrect) {
        this.visualizer.highlightPosition({ keyIndex }, 0x4caf50);
      } else {
        this.visualizer.highlightPosition({ keyIndex }, 0xf44336);
        
        const correctMidi = state.currentQuestion.note.midi;
        this.visualizer.highlightPosition({ keyIndex: correctMidi }, 0x4caf50);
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
    this.visualizer.clearHighlights();
    this.staffRenderer.render(question.note, question.duration, false);
  }

  private onStateChange(): void {
    const state = this.store.getState();
    
    if (state.currentQuestion && state.appState === 'answering') {
      this.staffRenderer.render(state.currentQuestion.note, state.currentQuestion.duration, false);
    }
  }
}
