export type Duration = 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth';

export const DURATIONS: Duration[] = ['whole', 'half', 'quarter', 'eighth', 'sixteenth'];

export const DURATION_NAMES: Record<Duration, string> = {
  whole: 'Whole',
  half: 'Half',
  quarter: 'Quarter',
  eighth: 'Eighth',
  sixteenth: 'Sixteenth'
};

export const DURATION_SYMBOLS: Record<Duration, string> = {
  whole: '𝅝',
  half: '𝅗𝅥',
  quarter: '♩',
  eighth: '♪',
  sixteenth: '𝅘𝅥𝅯'
};

export const DURATION_VALUES: Record<Duration, number> = {
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5,
  sixteenth: 0.25
};

export function toVexFlowDuration(duration: Duration): string {
  const map: Record<Duration, string> = {
    whole: 'w',
    half: 'h',
    quarter: 'q',
    eighth: '8',
    sixteenth: '16'
  };
  return map[duration];
}
