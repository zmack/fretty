import { Renderer, Stave, StaveNote, Voice, Formatter, Accidental } from 'vexflow';
import type { Note } from '../../music/theory/Note';
import type { Duration } from '../../music/theory/Duration';
import { noteToVexFlowKey, getAccidental } from '../../music/theory/StaffPosition';
import { toVexFlowDuration } from '../../music/theory/Duration';

// Bass clef mnemonics
// Lines (bottom to top): G B D F A = "Good Burritos Don't Fall Apart"
// Spaces (bottom to top): A C E G = "All Cows Eat Grass"
const LINE_NOTES = ['G', 'B', 'D', 'F', 'A'];
const LINE_WORDS = ['Good', 'Burritos', "Don't", 'Fall', 'Apart'];
const SPACE_NOTES = ['A', 'C', 'E', 'G'];
const SPACE_WORDS = ['All', 'Cows', 'Eat', 'Grass'];

export class StaffRenderer {
  private container: HTMLElement;
  private renderer: Renderer | null = null;
  private staveTopY: number = 50;
  private lineSpacing: number = 10;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  render(note: Note, duration: Duration, showMnemonics: boolean = false): void {
    this.container.innerHTML = '';

    // Width for clef + time sig + note, tall for ledger lines
    const width = showMnemonics ? 220 : 180;
    const height = 200;

    this.renderer = new Renderer(this.container as HTMLDivElement, Renderer.Backends.SVG);
    this.renderer.resize(width, height);

    const context = this.renderer.getContext();
    context.setFont('Arial', 10);

    // Center vertically with room for ledger lines above and below
    const stave = new Stave(0, this.staveTopY, width - 10);
    stave.addClef('bass');
    stave.addTimeSignature('4/4');
    stave.setContext(context).draw();

    const vexDuration = toVexFlowDuration(duration);
    const vexKey = noteToVexFlowKey(note);
    
    const staveNote = new StaveNote({
      keys: [vexKey],
      duration: vexDuration,
      clef: 'bass'
    });

    const accidental = getAccidental(note.name);
    if (accidental) {
      staveNote.addModifier(new Accidental(accidental));
    }

    const voice = new Voice({ num_beats: 4, beat_value: 4 });
    voice.setStrict(false);
    voice.addTickables([staveNote]);

    new Formatter().joinVoices([voice]).format([voice], width - 120);
    voice.draw(context, stave);

    if (showMnemonics) {
      this.drawMnemonics(note);
    }
  }

  private drawMnemonics(currentNote: Note): void {
    const svg = this.container.querySelector('svg');
    if (!svg) return;

    const rightEdge = 210;
    
    // Draw line mnemonics (G B D F A) - lines are at positions 0, 1, 2, 3, 4 from bottom
    for (let i = 0; i < LINE_NOTES.length; i++) {
      const y = this.staveTopY + 40 - (i * this.lineSpacing);
      const isCurrentNote = currentNote.name.charAt(0) === LINE_NOTES[i];
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', String(rightEdge));
      text.setAttribute('y', String(y + 4));
      text.setAttribute('font-size', '9');
      text.setAttribute('font-family', 'Arial, sans-serif');
      text.setAttribute('fill', isCurrentNote ? '#4caf50' : '#666');
      text.setAttribute('font-weight', isCurrentNote ? 'bold' : 'normal');
      text.textContent = `${LINE_NOTES[i]}`;
      svg.appendChild(text);
    }

    // Draw space mnemonics (A C E G) - spaces are between lines
    for (let i = 0; i < SPACE_NOTES.length; i++) {
      const y = this.staveTopY + 35 - (i * this.lineSpacing);
      const isCurrentNote = currentNote.name.charAt(0) === SPACE_NOTES[i];
      
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', String(rightEdge));
      text.setAttribute('y', String(y + 4));
      text.setAttribute('font-size', '9');
      text.setAttribute('font-family', 'Arial, sans-serif');
      text.setAttribute('fill', isCurrentNote ? '#4caf50' : '#999');
      text.setAttribute('font-weight', isCurrentNote ? 'bold' : 'normal');
      text.textContent = `${SPACE_NOTES[i]}`;
      svg.appendChild(text);
    }

    // Add mnemonic legend below staff
    const legendY = this.staveTopY + 60;
    const legend1 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legend1.setAttribute('x', '5');
    legend1.setAttribute('y', String(legendY));
    legend1.setAttribute('font-size', '8');
    legend1.setAttribute('font-family', 'Arial, sans-serif');
    legend1.setAttribute('fill', '#666');
    legend1.textContent = 'Lines: Good Burritos Don\'t Fall Apart';
    svg.appendChild(legend1);

    const legend2 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    legend2.setAttribute('x', '5');
    legend2.setAttribute('y', String(legendY + 12));
    legend2.setAttribute('font-size', '8');
    legend2.setAttribute('font-family', 'Arial, sans-serif');
    legend2.setAttribute('fill', '#666');
    legend2.textContent = 'Spaces: All Cows Eat Grass';
    svg.appendChild(legend2);
  }

  clear(): void {
    this.container.innerHTML = '';
  }
}
