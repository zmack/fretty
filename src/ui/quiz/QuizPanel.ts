import type { Store } from '../../app/store';
import { NOTE_NAMES, type NoteName, formatNoteName } from '../../music/theory/Note';
import { DURATIONS, DURATION_SYMBOLS, type Duration } from '../../music/theory/Duration';
import { fretToNote } from '../../music/instruments/FretMapping';
import { Bass4 } from '../../music/instruments/Bass4';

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
      <div class="quiz-row">
        <div class="quiz-group notes-group">
          <div class="quiz-buttons" id="note-buttons"></div>
        </div>
        
        <div class="quiz-group duration-group">
          <div class="quiz-buttons" id="duration-buttons"></div>
        </div>
        
        <div class="quiz-group action-group">
          <div class="score-badge">${state.score}/${state.totalQuestions}</div>
          <div id="action-buttons"></div>
        </div>
      </div>
      
      <div class="feedback-bar ${state.lastResult?.allCorrect ? 'correct' : state.lastResult ? 'incorrect' : ''}">
        ${this.getFeedbackText()}
      </div>
    `;

    this.renderNoteButtons();
    this.renderDurationButtons();
    this.renderActionButtons();
  }

  private getFeedbackText(): string {
    const state = this.store.getState();
    if (!state.lastResult) {
      if (state.userAnswer.fretPosition) {
        const pos = state.userAnswer.fretPosition;
        const selectedNote = fretToNote(Bass4, pos.stringIndex, pos.fret);
        return `Selected: ${selectedNote.name}${selectedNote.octave} (String ${['E', 'A', 'D', 'G'][pos.stringIndex]}, Fret ${pos.fret})`;
      }
      return 'Tap a fret position on the bass';
    }

    if (state.lastResult.allCorrect) {
      return '✓ Correct!';
    }

    const correctNote = state.currentQuestion?.note;
    const userPos = state.userAnswer.fretPosition;
    let userNoteText = '';
    if (userPos) {
      const userNote = fretToNote(Bass4, userPos.stringIndex, userPos.fret);
      userNoteText = ` | You played: ${userNote.name}${userNote.octave}`;
    }
    return `✗ Answer: ${correctNote?.name}${correctNote?.octave}${userNoteText}`;
  }

  private renderNoteButtons(): void {
    const container = this.container.querySelector('#note-buttons')!;
    const state = this.store.getState();

    NOTE_NAMES.forEach((name) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn note-btn';
      btn.textContent = formatNoteName(name);

      if (state.userAnswer.noteName === name) {
        btn.classList.add('selected');
      }

      if (state.appState === 'feedback' && state.lastResult) {
        if (name === state.currentQuestion?.note.name) {
          btn.classList.add('correct');
          if (state.userAnswer.noteName === name) {
            btn.textContent = '✓ ' + formatNoteName(name);
          }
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

    DURATIONS.forEach((duration) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-btn duration-btn';
      btn.innerHTML = DURATION_SYMBOLS[duration];

      if (state.userAnswer.duration === duration) {
        btn.classList.add('selected');
      }

      if (state.appState === 'feedback' && state.lastResult) {
        if (duration === state.currentQuestion?.duration) {
          btn.classList.add('correct');
          if (state.userAnswer.duration === duration) {
            btn.innerHTML = '✓ ' + DURATION_SYMBOLS[duration];
          }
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
      nextBtn.textContent = 'Next';
      nextBtn.addEventListener('click', () => this.onNext());
      nextBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.onNext();
      });
      container.appendChild(nextBtn);
    } else {
      const submitBtn = document.createElement('button');
      submitBtn.className = 'action-btn submit-btn';
      submitBtn.textContent = 'Check';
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
