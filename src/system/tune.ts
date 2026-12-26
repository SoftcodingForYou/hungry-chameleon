// The jungle tune, an original melody for this game: five notes (and an F in the middle part), for wooden bars.

export interface Note {
  freq: number | null; // null: a rest
  length: number; // in eighth notes
}

export const EIGHTH = 60 / 100 / 2; // seconds, at 100 beats a minute

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C5" is one eighth, "C5:3" three, "-" a rest. Bars are divided by "|" for reading only. */
function parse(text: string): Note[] {
  return text
    .split(/[\s|]+/)
    .filter(Boolean)
    .map((token) => {
      const [name, length = '1'] = token.split(':');
      const midi = (Number(name[1]) + 1) * 12 + SEMITONES[name[0]];
      return { freq: name === '-' ? null : 440 * 2 ** ((midi - 69) / 12), length: Number(length) };
    });
}

export const LEAD = parse(`
  C5 - A4 G4 - E4 G4 - | A4 - G4 E4 - D4 C4:2 | D4 - E4 G4 - A4 G4 - | E4:4 -:4 |
  C5 - D5 C5 - A4 G4 - | A4 - C5 A4 - G4 E4:2 | G4 - A4 G4 - E4 D4 - | C4:4 -:4 |
  F4 - A4 C5 - A4 F4 - | G4 - E4 C4 - E4 G4:2 | F4 - A4 C5 - D5 C5 A4 | G4:4 -:4 |
  C5 - A4 G4 - E4 G4 - | A4 - G4 E4 - D4 C4:2 | D4 - E4 G4 - E4 D4 - | C4:4 -:4
`);

export const BASS = parse(`
  C3:3 G3:3 C3:2 | A2:3 E3:3 A2:2 | G2:3 D3:3 G2:2 | C3:3 G3:3 E3:2 |
  C3:3 G3:3 C3:2 | A2:3 E3:3 A2:2 | G2:3 D3:3 G2:2 | C3:3 G3:3 C3:2 |
  F2:3 C3:3 F2:2 | C3:3 G3:3 C3:2 | F2:3 C3:3 F2:2 | G2:3 D3:3 G2:2 |
  C3:3 G3:3 C3:2 | A2:3 E3:3 A2:2 | G2:3 D3:3 G2:2 | C3:3 G3:3 C3:2
`);
