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

    // Width for clef + time sig + note, tall for ledger lines
    const width = 180;
    const height = 200;

    this.renderer = new Renderer(this.container as HTMLDivElement, Renderer.Backends.SVG);
    this.renderer.resize(width, height);

    const context = this.renderer.getContext();
    context.setFont('Arial', 10);

    // Center vertically with room for ledger lines above and below
    const stave = new Stave(0, 50, width - 10);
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
