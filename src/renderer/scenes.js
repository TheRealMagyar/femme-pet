// What the stage shows at each point of a song, by beat.
// Scenes: intro, party, a wilder party ("frenzy"), break, drip, outro.

// The game's intro song: 126 BPM, counted from its first beat.
const THEME = [[0, 'intro'], [5, 'party'], [32, 'break'], [36, 'frenzy'], [64, 'drip'], [68, 'outro']];
export const THEME_BEATS = 72;

export function sceneAt(beat, theme) {
  if (theme && beat < THEME_BEATS) {
    const index = THEME.findLastIndex(([from]) => beat >= from);
    return { name: THEME[index][1], since: beat - THEME[index][0], length: (THEME[index + 1]?.[0] ?? THEME_BEATS) - THEME[index][0] };
  }
  // Any other song: 28 beats of party, 4 of rest, every second round wilder.
  const round = Math.floor(beat / 32);
  const at = beat % 32;
  if (at >= 28) return { name: 'break', since: at - 28, length: 4 };
  return { name: round % 2 ? 'frenzy' : 'party', since: at, length: 28 };
}
