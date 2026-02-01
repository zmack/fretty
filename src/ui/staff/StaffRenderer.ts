import { Renderer, Stave, StaveNote, Voice, Formatter, Accidental } from 'vexflow';
import type { Note } from '../../music/theory/Note';
import type { Duration } from '../../music/theory/Duration';
import { noteToVexFlowKey, getAccidental } from '../../music/theory/StaffPosition';
import { toVexFlowDuration } from '../../music/theory/Duration';

export class StaffRenderer {
  private container: HTMLElement;
  private renderer: Renderer | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  render(note: Note, duration: Duration): void {
    this.container.innerHTML = '';

    const width = Math.min(this.container.clientWidth - 20, 400);
    const height = 120;

    this.renderer = new Renderer(this.container as HTMLDivElement, Renderer.Backends.SVG);
    this.renderer.resize(width, height);

    const context = this.renderer.getContext();
    context.setFont('Arial', 10);

    const stave = new Stave(10, 10, width - 20);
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

    new Formatter().joinVoices([voice]).format([voice], width - 100);
    voice.draw(context, stave);
  }

  clear(): void {
    this.container.innerHTML = '';
  }
}
