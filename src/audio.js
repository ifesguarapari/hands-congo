import { bandEvents, beatSeconds, countIn } from './music.js';

const assets = import.meta.glob('./media/*.mp3', { eager: true, query: '?url', import: 'default' });
const instruments = ['rasp-long', 'bass', 'cuica', 'whistle', 'shaker-down', 'triangle-open', 'pandeiro'];
const volumes = [.72, .83, .67, .27, .58, .46, .56];
const samples = Object.keys(assets)
  .map(path => path.split('/').at(-1).replace(/\.mp3$/, ''));

let context;
let output;
const buffers = new Map();

async function unlock() {
  if (!context) {
    context = new AudioContext();
    output = context.createDynamicsCompressor();
    output.threshold.value = -12;
    output.ratio.value = 3;
    output.connect(context.destination);
  }
  await context.resume();
}

function load(name) {
  if (!buffers.has(name)) {
    const pending = (async () => {
      const response = await fetch(assets[`./media/${name}.mp3`]);
      if (!response.ok) throw new Error(`Áudio indisponível: ${name}`);
      return context.decodeAudioData(await response.arrayBuffer());
    })().catch(error => {
      buffers.delete(name);
      throw error;
    });
    buffers.set(name, pending);
  }
  return buffers.get(name);
}

function playBuffer(buffer, destination, when, volume, rate = 1) {
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = volume;
  source.connect(gain);
  gain.connect(destination);
  source.start(when);
  return source;
}

export async function prepareInstrument(id) {
  await unlock();
  const buffer = await load(instruments[id]);
  return (offsets) => {
    const start = context.currentTime;
    const sources = offsets.map(offset => playBuffer(buffer, output, start + offset, volumes[id]));
    return () => sources.forEach(source => source.stop());
  };
}

export async function prepareRound(song) {
  await unlock();
  const decoded = await Promise.all(samples.map(load));
  const percussion = Object.fromEntries(samples.map((name, index) => [name, decoded[index]]));
  const events = bandEvents(song);

  return () => {
    const start = context.currentTime + .25;
    const end = start + song.end * beatSeconds;
    const mix = context.createGain();
    mix.connect(output);
    mix.gain.setValueAtTime(1, end - .12);
    mix.gain.linearRampToValueAtTime(0, end);

    // Schedule buffered audio ahead of time so playback never follows UI frame timing.
    let next = 0;
    const schedule = (until = context.currentTime + .25) => {
      const now = context.currentTime;
      while (next < events.length) {
        const event = events[next];
        const when = start + event.beat * beatSeconds;
        if (when > until) break;
        if (when >= now - .025) playBuffer(percussion[event.sound], mix, when, event.volume);
        next++;
      }
    };
    // Queue all four entrance hits and the first band beat before starting the clock.
    schedule(start + countIn * beatSeconds + .25);
    const timer = setInterval(() => schedule(), 40);

    return {
      position: () => (context.currentTime - start) / beatSeconds,
      play(id) {
        playBuffer(percussion[instruments[id]], mix, context.currentTime, volumes[id]);
      },
      stop() {
        clearInterval(timer);
        mix.disconnect();
      }
    };
  };
}
