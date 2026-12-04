import score from './score.json' with { type: 'json' };

export const bpm = score.bpm;
export const countIn = score.countIn;
export const beatSeconds = 60 / bpm;

export const songs = score.songs.map(song => {
  let cursor = countIn;
  const startedSections = new Set();
  const verses = song.order.flatMap(key => {
    const { label, lines } = song.sections[key];
    const sectionLabel = startedSections.has(key) ? label + ' · repetição' : label;
    startedSections.add(key);

    return lines.map(line => {
      const start = cursor;
      const words = line.map(([text, length]) => {
        const word = { text, start: cursor, end: cursor + length };
        cursor = word.end;
        return word;
      });
      cursor = start + 2 * Math.ceil((cursor - start + 0.35) / 2);
      return { start, words, sectionLabel, text: words.map(word => word.text).join(' ') };
    });
  });
  return { title: song.title, verses, end: cursor + 2, total: cursor + 2 - countIn };
});

export function preparationAt(position) {
  return position >= 0 && position < countIn ? countIn - Math.floor(position) : null;
}

export function karaokeAt(song, position) {
  const verseIndex = song.verses.findLastIndex(verse => verse.start <= position);
  const verse = song.verses[verseIndex];
  const next = song.verses[verseIndex + 1]?.text ?? '';
  return { verseIndex, wordIndex: verse?.words.findIndex(word => word.end > position) ?? -1, next };
}

// Offsets use quarter-note beats. A two-bar phrase gives the repique room to answer.
const shaker = [
  [0, 'shaker-down', .21], [.5, 'shaker-up', .16],
  [1, 'shaker-down', .16], [1.5, 'shaker-up', .20],
  [2, 'shaker-down', .19], [2.5, 'shaker-up', .16],
  [3, 'shaker-down', .16], [3.5, 'shaker-up', .22],
];
const triangle = [
  [.5, 'triangle-muted', .17], [1.5, 'triangle-open', .14],
  [2.5, 'triangle-muted', .17], [3.5, 'triangle-open', .19],
];
const drums = [
  [0, 'bass', .59], [.75, 'repique', .29], [1, 'bass-soft', .44],
  [1.5, 'repique', .33], [2, 'bass', .56], [2.75, 'repique', .24],
  [3, 'bass-soft', .42], [3.5, 'repique', .28], [3.75, 'repique', .21],
];
const rasp = [
  [0, 'rasp-long', .19], [.5, 'rasp-short', .25], [.75, 'rasp-short', .13],
  [1, 'rasp-long', .15], [1.5, 'rasp-short', .23], [1.75, 'rasp-short', .12],
  [2, 'rasp-long', .19], [2.5, 'rasp-short', .22], [2.75, 'rasp-short', .13],
  [3, 'rasp-long', .15], [3.5, 'rasp-short', .24], [3.75, 'rasp-short', .15],
];

export function bandEvents(song) {
  const events = Array.from({ length: countIn }, (_, beat) => ({
    beat, sound: 'repique', volume: beat === 0 ? .72 : .56
  }));
  for (let start = countIn; start < song.end; start += 4) {
    for (const [offset, sound, volume] of [...shaker, ...triangle, ...drums, ...rasp]) {
      if (start + offset < song.end) {
        events.push({ beat: start + offset, sound, volume });
      }
    }
  }
  return events.sort((a, b) => a.beat - b.beat);
}

export function pulseAt(position, interval, offset) {
  const phase = position - offset;
  return phase >= 0 && phase % interval < .22;
}
