/** Narration speed used to estimate length from a word count. Configurable, not a rendered duration. */
export const narration = {
  wordsPerMinute: 140,
  minWords: 200,
  maxWords: 2200,
} as const;

export function estimateNarrationMs(wordCount: number, wordsPerMinute = narration.wordsPerMinute) {
  if (!Number.isFinite(wordCount) || wordCount <= 0 || wordsPerMinute <= 0) return 0;
  return Math.round((wordCount / wordsPerMinute) * 60_000);
}

export function formatSpokenLength(ms: number) {
  const seconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest} sec`;
  if (rest === 0) return `${minutes} min`;
  return `${minutes} min ${rest} sec`;
}
