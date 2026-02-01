import type { Store } from '../../app/store';
import { NOTE_NAMES, type NoteName, formatNoteName } from '../../music/theory/Note';
import { DURATIONS, DURATION_NAMES, type Duration } from '../../music/theory/Duration';

export class QuizPanel {
  private container: HTMLElement;
  private store: Store;
  private onSubmit: () => void;
  private onNext: () => void;

  constructor(
    container: HTMLElement, 
    store: Store,
    onSubmit: () => void,
    onNext: () => void
  ) {
    this.container = container;
    this.store = store;
    this.onSubmit = onSubmit;
    this.onNext = onNext;
    
    this.store.subscribe(() => this.render());
    this.render();
  }

  private render(): void {
    const state = this.store.getState();
    
    this.container.innerHTML = `
      <div class="score-display">
        <span>Score</span>
        <span class="score-value">${state.score} / ${state.totalQuestions}</span>
      </div>
      
      <div class="feedback ${state.lastResult?.allCorrect ? 'correct' : state.lastResult ? 'incorrect' : ''}">
        ${this.getFeedbackText()}
      </div>
      
      <div class="quiz-section">
        <div class="quiz-label">Note Name</div>
        <div class="button-grid" id="note-buttons"></div>
      </div>
      
      <div class="quiz-section">
        <div class="quiz-label">Duration</div>
        <div class="button-grid" id="duration-buttons"></div>
      </div>
      
      <div class="quiz-section">
        <div class="quiz-label">Fret Position</div>
        <div class="button-grid">
          <button class="quiz-btn ${state.userAnswer.fretPosition ? 'selected' : ''}" disabled>
            ${state.userAnswer.fretPosition 
              ? `String ${state.userAnswer.fretPosition.stringIndex + 1}, Fret ${state.userAnswer.fretPosition.fret}`
              : 'Tap fretboard'}
          </button>
        </div>
      </div>
      
      <div class="action-buttons" id="action-buttons"></div>
    `;

    this.renderNoteButtons();
    this.renderDurationButtons();
    this.renderActionButtons();
  }

  private getFeedbackText(): string {
    const state = this.store.getState();
    if (!state.lastResult) return 'Answer all questions and submit';
    
    if (state.lastResult.allCorrect) {
      return '✓ Correct!';
    }
    
    const errors: string[] = [];
    if (!state.lastResult.noteNameCorrect) errors.push('note name');
    if (!state.lastResult.durationCorrect) errors.push('duration');
    if (!state.lastResult.positionCorrect) errors.push('position');
    
    const correctNote = state.currentQuestion?.note;
    const correctDuration = state.currentQuestion?.duration;
    
    return `✗ Wrong ${errors.join(', ')}. (${correctNote?.name}${correctNote?.octave}, ${correctDuration})`;
  }

  private renderNoteButtons(): void {
    const container = this.container.querySelector('#note-buttons')!;
    const state = this.store.getState();
    
    NOTE_NAMES.forEach(name => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn';
      btn.textContent = formatNoteName(name);
      
      if (state.userAnswer.noteName === name) {
        btn.classList.add('selected');
      }
      
      if (state.appState === 'feedback' && state.lastResult) {
        if (name === state.currentQuestion?.note.name) {
          btn.classList.add('correct');
        } else if (state.userAnswer.noteName === name && !state.lastResult.noteNameCorrect) {
          btn.classList.add('incorrect');
        }
      }
      
      btn.addEventListener('click', () => this.handleNoteClick(name));
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.handleNoteClick(name);
      });
      
      container.appendChild(btn);
    });
  }

  private renderDurationButtons(): void {
    const container = this.container.querySelector('#duration-buttons')!;
    const state = this.store.getState();
    
    DURATIONS.forEach(duration => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn';
      btn.textContent = DURATION_NAMES[duration];
      
      if (state.userAnswer.duration === duration) {
        btn.classList.add('selected');
      }
      
      if (state.appState === 'feedback' && state.lastResult) {
        if (duration === state.currentQuestion?.duration) {
          btn.classList.add('correct');
        } else if (state.userAnswer.duration === duration && !state.lastResult.durationCorrect) {
          btn.classList.add('incorrect');
        }
      }
      
      btn.addEventListener('click', () => this.handleDurationClick(duration));
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.handleDurationClick(duration);
      });
      
      container.appendChild(btn);
    });
  }

  private renderActionButtons(): void {
    const container = this.container.querySelector('#action-buttons')!;
    const state = this.store.getState();
    
    if (state.appState === 'feedback') {
      const nextBtn = document.createElement('button');
      nextBtn.className = 'action-btn next-btn';
      nextBtn.textContent = 'Next Question';
      nextBtn.addEventListener('click', () => this.onNext());
      nextBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.onNext();
      });
      container.appendChild(nextBtn);
    } else {
      const submitBtn = document.createElement('button');
      submitBtn.className = 'action-btn submit-btn';
      submitBtn.textContent = 'Submit';
      submitBtn.disabled = !this.store.canSubmit();
      submitBtn.addEventListener('click', () => this.onSubmit());
      submitBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.onSubmit();
      });
      container.appendChild(submitBtn);
    }
  }

  private handleNoteClick(name: NoteName): void {
    if (this.store.getState().appState !== 'answering') return;
    this.store.setNoteName(name);
  }

  private handleDurationClick(duration: Duration): void {
    if (this.store.getState().appState !== 'answering') return;
    this.store.setDuration(duration);
  }
}
