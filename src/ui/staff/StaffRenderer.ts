import {
  Renderer,
  Stave,
  StaveNote,
  Voice,
  Formatter,
  Accidental,
} from "vexflow";
import type { Note } from "../../music/theory/Note";
import type { Duration } from "../../music/theory/Duration";
import {
  noteToVexFlowKey,
  getAccidental,
} from "../../music/theory/StaffPosition";
import { toVexFlowDuration } from "../../music/theory/Duration";

// Bass clef positions with note name and octave
// Staff lines (bottom to top): G2, B2, D3, F3, A3 = "Good Burritos Don't Fall Apart"
// Staff spaces (bottom to top): A2, C3, E3, G3 = "All Cows Eat Grass"
interface StaffNote {
  name: string;
  octave: number;
}

// All line positions from low to high
// Going DOWN from G2 by lines: G2 -> E2 -> C2 -> A1 -> F1
// Index 4 = bottom staff line (G2), Index 8 = top staff line (A3)
const LINE_NOTES: StaffNote[] = [
  { name: "F", octave: 1 }, // index 0: 4 ledger lines below staff
  { name: "A", octave: 1 }, // index 1: 3 ledger lines below
  { name: "C", octave: 2 }, // index 2: 2 ledger lines below
  { name: "E", octave: 2 }, // index 3: 1 ledger line below
  { name: "G", octave: 2 }, // index 4: bottom staff line (vexLine 4)
  { name: "B", octave: 2 }, // index 5: staff line 2 (vexLine 3)
  { name: "D", octave: 3 }, // index 6: staff line 3 (vexLine 2)
  { name: "F", octave: 3 }, // index 7: staff line 4 (vexLine 1)
  { name: "A", octave: 3 }, // index 8: top staff line (vexLine 0)
  { name: "C", octave: 4 }, // index 9: middle C, 1 ledger line above
  { name: "E", octave: 4 }, // index 10: 2 ledger lines above
];

// Spaces: going DOWN from A2 (first staff space) by spaces:
// A2 -> F2 -> D2 -> B1 -> G1
const SPACE_NOTES: StaffNote[] = [
  { name: "G", octave: 1 }, // index 0: 4 spaces below staff
  { name: "B", octave: 1 }, // index 1: 3 spaces below
  { name: "D", octave: 2 }, // index 2: 2 spaces below
  { name: "F", octave: 2 }, // index 3: 1 space below staff
  { name: "A", octave: 2 }, // index 4: bottom staff space
  { name: "C", octave: 3 }, // index 5: staff space 2
  { name: "E", octave: 3 }, // index 6: staff space 3
  { name: "G", octave: 3 }, // index 7: top staff space
  { name: "B", octave: 3 }, // index 8: 1 space above staff
  { name: "D", octave: 4 }, // index 9: space above middle C
];

// Staff line indices
const STAFF_LINE_MIN = 4;  // G2
const STAFF_LINE_MAX = 8;  // A3
// Staff space indices
const STAFF_SPACE_MIN = 4; // A2
const STAFF_SPACE_MAX = 7; // G3

export class StaffRenderer {
  private container: HTMLElement;
  private renderer: Renderer | null = null;
  private staveTopY: number = 50;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  render(note: Note, duration: Duration, showMnemonics: boolean = false): void {
    this.container.innerHTML = "";

    // Width for clef + note + mnemonic labels on the right
    const width = showMnemonics ? 190 : 180;
    const height = 200;
    const scale = 2.0;

    this.renderer = new Renderer(
      this.container as HTMLDivElement,
      Renderer.Backends.SVG,
    );
    this.renderer.resize(width, height);

    const context = this.renderer.getContext();
    context.setFont("Arial", 10);

    // Scale up the SVG for better readability
    const svg = this.container.querySelector("svg");
    if (svg) {
      svg.style.width = `${width * scale}px`;
      svg.style.height = `${height * scale}px`;
    }

    // Center vertically with room for ledger lines above and below
    const stave = new Stave(0, this.staveTopY, width - 10);
    stave.addClef("bass");
    stave.addTimeSignature("4/4");
    stave.setContext(context).draw();

    const vexDuration = toVexFlowDuration(duration);
    const vexKey = noteToVexFlowKey(note);

    const staveNote = new StaveNote({
      keys: [vexKey],
      duration: vexDuration,
      clef: "bass",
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
      this.drawMnemonics(note, stave);
    }
  }

  private drawMnemonics(currentNote: Note, stave: Stave): void {
    const svg = this.container.querySelector("svg");
    if (!svg) return;

    const spaceX = 170;
    const lineX = 182;

    // Helper to check if this is the current note (matching name and octave)
    const isMatch = (staffNote: StaffNote) =>
      currentNote.name.charAt(0) === staffNote.name &&
      currentNote.octave === staffNote.octave;

    // Find current note's position to determine which labels to show
    const currentLineIdx = LINE_NOTES.findIndex(isMatch);
    const currentSpaceIdx = SPACE_NOTES.findIndex(isMatch);

    // Always show staff labels, extend to include current note if on a ledger line
    // Also extend the other type (lines/spaces) to maintain context
    let minLineIdx = STAFF_LINE_MIN;
    let maxLineIdx = STAFF_LINE_MAX;
    let minSpaceIdx = STAFF_SPACE_MIN;
    let maxSpaceIdx = STAFF_SPACE_MAX;

    if (currentLineIdx >= 0) {
      minLineIdx = Math.min(minLineIdx, currentLineIdx);
      maxLineIdx = Math.max(maxLineIdx, currentLineIdx);
      // Extend spaces to match
      minSpaceIdx = Math.min(minSpaceIdx, currentLineIdx);
      maxSpaceIdx = Math.max(maxSpaceIdx, currentLineIdx);
    }
    if (currentSpaceIdx >= 0) {
      minSpaceIdx = Math.min(minSpaceIdx, currentSpaceIdx);
      maxSpaceIdx = Math.max(maxSpaceIdx, currentSpaceIdx);
      // Extend lines to match
      minLineIdx = Math.min(minLineIdx, currentSpaceIdx);
      maxLineIdx = Math.max(maxLineIdx, currentSpaceIdx);
    }

    // Draw line mnemonics
    // STAFF_LINE_MIN (4) = G2 (bottom staff line, vexLine 4)
    // STAFF_LINE_MAX (8) = A3 (top staff line, vexLine 0)
    for (let i = minLineIdx; i <= maxLineIdx && i < LINE_NOTES.length; i++) {
      const vexLine = STAFF_LINE_MAX - i; // G2 (i=4) -> vexLine 4, A3 (i=8) -> vexLine 0
      const y = stave.getYForLine(vexLine);
      const staffNote = LINE_NOTES[i];
      const isCurrentNoteMatch = isMatch(staffNote);

      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text",
      );
      text.setAttribute("x", String(lineX));
      text.setAttribute("y", String(y + 3));
      text.setAttribute("font-size", "9");
      text.setAttribute("font-family", "Arial, sans-serif");
      text.setAttribute("fill", isCurrentNoteMatch ? "#4caf50" : "#666");
      text.setAttribute("font-weight", isCurrentNoteMatch ? "bold" : "normal");
      text.textContent = staffNote.name;
      svg.appendChild(text);
    }

    // Draw space mnemonics
    // STAFF_SPACE_MIN (4) = A2 (bottom staff space, between vexLines 4 and 3)
    // STAFF_SPACE_MAX (7) = G3 (top staff space, between vexLines 1 and 0)
    for (let i = minSpaceIdx; i <= maxSpaceIdx && i < SPACE_NOTES.length; i++) {
      const vexLineBelow = STAFF_LINE_MAX - i; // A2 (i=4) -> vexLine 4
      const yBelow = stave.getYForLine(vexLineBelow);
      const yAbove = stave.getYForLine(vexLineBelow - 1);
      const y = (yAbove + yBelow) / 2;
      const staffNote = SPACE_NOTES[i];
      const isCurrentNoteMatch = isMatch(staffNote);

      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text",
      );
      text.setAttribute("x", String(spaceX));
      text.setAttribute("y", String(y + 3));
      text.setAttribute("font-size", "9");
      text.setAttribute("font-family", "Arial, sans-serif");
      text.setAttribute("fill", isCurrentNoteMatch ? "#4caf50" : "#999");
      text.setAttribute("font-weight", isCurrentNoteMatch ? "bold" : "normal");
      text.textContent = staffNote.name;
      svg.appendChild(text);
    }

    // Add mnemonic legend below staff
    const legendY = stave.getYForLine(4) + 20;
    const legend1 = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "text",
    );
    legend1.setAttribute("x", "5");
    legend1.setAttribute("y", String(legendY));
    legend1.setAttribute("font-size", "8");
    legend1.setAttribute("font-family", "Arial, sans-serif");
    legend1.setAttribute("fill", "#666");
    legend1.textContent = "Lines: Good Burritos Don't Fall Apart";
    svg.appendChild(legend1);

    const legend2 = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "text",
    );
    legend2.setAttribute("x", "5");
    legend2.setAttribute("y", String(legendY + 12));
    legend2.setAttribute("font-size", "8");
    legend2.setAttribute("font-family", "Arial, sans-serif");
    legend2.setAttribute("fill", "#666");
    legend2.textContent = "Spaces: All Cows Eat Grass";
    svg.appendChild(legend2);
  }

  clear(): void {
    this.container.innerHTML = "";
  }
}
