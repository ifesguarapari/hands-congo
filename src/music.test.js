import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandEvents, countIn, karaokeAt, preparationAt, songs } from './music.js';

test('a quadra de Abre a roda volta com tempos próprios', () => {
  const [song] = songs;
  const beginning = song.verses.slice(0, 4);
  const reprise = song.verses.slice(4);
  assert.deepEqual(reprise.map(verse => verse.text), beginning.map(verse => verse.text));
  assert.equal(reprise[0].sectionLabel, 'Quadra · repetição');
  assert.ok(reprise[0].start > beginning.at(-1).words.at(-1).end);
  const cue = karaokeAt(song, reprise[0].start);
  assert.deepEqual(cue, { verseIndex: 4, wordIndex: 0, next: reprise[1].text });
});

test('os refrões voltam depois das estrofes e o acompanhamento cobre a retomada', () => {
  for (const [song, firstChorusIndex] of [[songs[1], 0], [songs[2], 2]]) {
    const chorus = song.verses.slice(firstChorusIndex, firstChorusIndex + 2);
    const reprise = song.verses.slice(-2);
    assert.deepEqual(reprise.map(verse => verse.text), chorus.map(verse => verse.text));
    assert.equal(reprise[0].sectionLabel, 'Refrão · repetição');
    assert.equal(karaokeAt(song, song.verses.at(-3).start).next, chorus[0].text);
    assert.equal(karaokeAt(song, reprise[1].start).next, '');
    assert.ok(song.end > reprise[1].words.at(-1).end);
    assert.ok(bandEvents(song).at(-1).beat > reprise[1].start);
  }
});

test('a preparação tem quatro números e quatro toques antes da base e da letra', () => {
  const song = songs[0];
  assert.deepEqual([-.01, 0, .99, 1, 2, 3, 3.99, 4].map(preparationAt),
    [null, 4, 4, 3, 2, 1, 1, null]);
  const events = bandEvents(song);
  assert.deepEqual(events.filter(event => event.beat < countIn).map(({ beat, sound }) => [beat, sound]),
    [[0, 'repique'], [1, 'repique'], [2, 'repique'], [3, 'repique']]);
  assert.equal(events[countIn].beat, countIn);
  assert.equal(karaokeAt(song, countIn - .01).verseIndex, -1);
  assert.equal(karaokeAt(song, countIn).wordIndex, 0);
});
