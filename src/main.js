import Alpine from 'alpinejs';
import './style.css';
import './play.css';
import { instruments, detectGesture, judge, targetForBeat, beatsPerInstrument } from './engine.js';
import { prepareRound, prepareInstrument } from './audio.js';
import { startCamera } from './camera.js';
import { instrumentArt, landscape, historicPlaces, dancers } from './art.js';
import { gestureArt, gestureContacts } from './gesture-art.js';
import { songs, bpm, beatSeconds, countIn, karaokeAt, preparationAt, pulseAt } from './music.js';

const secondsPerPlace = 9;

const gestures = [
  'Mão direita no ombro esquerdo',
  'Mão direita na cabeça',
  'Mão esquerda no ombro direito',
  'Mão esquerda na cabeça'
];
const concepts = [
  'Timbre: compare a raspagem da casaca com o som dos tambores.',
  'Ritmo: marque as batidas e escute o repique entre elas.',
  'Frequência: compare uma cuíca grave com um apito agudo.',
  'Harmonia: perceba a combinação das vozes na resposta do coro.'
];

Alpine.data('game', () => ({
  state: 'intro',
  step: 0,
  names: instruments,
  art: instrumentArt,
  gestureArt,
  gestureRequest: 0,
  stopGestureSound: null,
  reducedMotion: false,
  landscape,
  historicPlaces,
  dancers,
  placeIndex: 0,
  placePaused: false,
  placeSince: 0,
  cameraRatio: 4 / 3,
  gestures,
  concepts,
  bpm,
  beatsPerInstrument,
  songIndex: 0,
  cameraOn: false,
  loading: false,
  message: '',
  beat: -1,
  preparation: null,
  target: null,
  active: null,
  markers: [],
  hits: new Set(),
  verseIndex: -1,
  wordIndex: -1,
  nextLine: '',
  shakerPulse: false,
  trianglePulse: false,
  track: null,
  frame: null,
  markerTimer: null,
  cameraStartup: null,
  stopCamera: null,
  beginTracking: null,
  round: 0,
  lastGesture: null,
  lastStrike: -Infinity,
  pose: null,

  get song() { return songs[this.songIndex]; },
  get total() { return this.song.total; },
  get verse() { return this.song.verses[this.verseIndex]; },
  get score() { return Math.round(this.hits.size / this.total * 100); },

  init() {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = motionPreference.matches;
    this.placePaused = motionPreference.matches;
    motionPreference.addEventListener('change', event => {
      this.stopDemo();
      this.reducedMotion = event.matches;
      this.placePaused = event.matches;
    });
    window.addEventListener('keydown', event => {
      if (this.state !== 'playing' || event.repeat || event.altKey || event.ctrlKey ||
          event.metaKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName)) return;
      if (!/^[1-5]$/.test(event.key)) return;
      event.preventDefault();
      const index = Number(event.key) - 1;
      this.strike(index === 4 ? 6 : index);
    });
    window.addEventListener('pagehide', () => this.cleanup());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') this.finish();
    });
  },

  nextIntro() {
    if (this.step < 3) void this.demonstrate(this.step + 1);
    else this.ready();
  },
  ready() {
    this.stopDemo();
    this.message = '';
    this.state = 'ready';
  },
  intro() {
    this.cleanup();
    this.state = 'intro';
    void this.demonstrate(0);
  },
  stopDemo() {
    this.gestureRequest++;
    this.stopGestureSound?.();
    this.stopGestureSound = null;
  },
  async demonstrate(step = this.step) {
    this.stopDemo();
    const request = this.gestureRequest;
    this.step = step;
    this.message = '';
    // Start unlocking during the click, but wait for the sample before moving the hand.
    const prepared = prepareInstrument(step).catch(() => null);
    await this.$nextTick();
    if (request !== this.gestureRequest) return;
    const drawing = this.$refs.gestureDrawing.querySelector('svg');
    drawing.pauseAnimations();
    drawing.setCurrentTime(0);
    const play = await prepared;
    if (request !== this.gestureRequest) return;
    if (play) {
      this.stopGestureSound = play(this.reducedMotion ? [0] : gestureContacts);
    } else {
      this.message = 'O som não carregou. Tente novamente.';
    }
    drawing.unpauseAnimations();
  },

  async start() {
    if (this.loading) return;
    const round = ++this.round;
    this.loading = true;
    this.message = '';
    try {
      const startTrack = await prepareRound(this.song);
      if (round !== this.round) return;
      const startup = new AbortController();
      this.cameraStartup = startup;
      try {
        const camera = await startCamera(this.$refs.video, result => {
          if (round === this.round) this.results(result);
        }, startup.signal);
        if (round !== this.round) {
          camera.stop();
          return;
        }
        this.stopCamera = camera.stop;
        this.beginTracking = camera.begin;
        this.updateCameraSize(this.$refs.video);
        this.cameraOn = true;
      } catch {
        if (round !== this.round) return;
        this.message = 'Câmera indisponível. Use os botões ou as teclas 1 a 4 para tocar.';
      } finally {
        if (round === this.round) this.cameraStartup = null;
      }
      this.hits = new Set();
      this.placeIndex = this.songIndex % this.historicPlaces.length;
      this.placeSince = 0;
      this.beat = -1;
      this.preparation = null;
      this.target = null;
      this.verseIndex = -1;
      this.wordIndex = -1;
      this.nextLine = this.song.verses[0].text;
      this.lastGesture = null;
      this.lastStrike = -Infinity;
      this.state = 'playing';
      await this.$nextTick();
      if (round !== this.round) return;
      this.track = startTrack();
      this.tick();
    } catch {
      if (round === this.round) {
        this.cleanup();
        this.state = 'ready';
        this.message = 'O áudio da cantiga não carregou. Tente jogar novamente.';
      }
    } finally {
      if (round === this.round) this.loading = false;
    }
  },

  updateCameraSize(video) {
    if (video.videoWidth > 0 && video.videoHeight > 0) {
      this.cameraRatio = video.videoWidth / video.videoHeight;
    }
  },

  nextPlace() {
    this.placeIndex = (this.placeIndex + 1) % this.historicPlaces.length;
    this.placeSince = (this.track?.position() ?? 0) * beatSeconds;
  },

  togglePlacePause() {
    this.placePaused = !this.placePaused;
    this.placeSince = (this.track?.position() ?? 0) * beatSeconds;
  },

  tick() {
    const position = this.track.position();
    if (position >= this.song.end) {
      this.finish();
      return;
    }
    const atBeat = position - countIn;
    this.beat = Math.floor(atBeat);
    if (!this.placePaused && position * beatSeconds - this.placeSince >= secondsPerPlace) this.nextPlace();
    this.preparation = preparationAt(position);
    // The highlight anticipates the next pulse by half a beat, as does scoring.
    const nearest = Math.round(atBeat);
    this.target = atBeat < 0 ? null : targetForBeat(nearest, this.total);
    const cue = karaokeAt(this.song, position);
    this.verseIndex = cue.verseIndex;
    this.wordIndex = cue.wordIndex;
    this.nextLine = cue.next;
    this.shakerPulse = pulseAt(position, .5, countIn);
    this.trianglePulse = pulseAt(position, 1, countIn + .5);
    this.frame = requestAnimationFrame(() => this.tick());
    if (atBeat >= 0 && this.beginTracking) {
      this.beginTracking();
      this.beginTracking = null;
    }
  },

  results(result) {
    if (result.error) {
      this.cameraOn = false;
      this.message = 'Rastreamento interrompido. Continue pelos botões ou teclado.';
      return;
    }
    if (this.state !== 'playing' || this.beat < 0) return;
    this.pose = result.poseLandmarks;
    const gesture = detectGesture(result.poseLandmarks, result.rightHandLandmarks?.[0], result.leftHandLandmarks?.[0]);
    const now = performance.now();
    if (gesture !== null && gesture !== this.lastGesture && now - this.lastStrike > 300) {
      this.strike(gesture);
      this.lastStrike = now;
    }
    this.lastGesture = gesture;
  },

  strike(index) {
    if (!this.track) return;
    const elapsed = (this.track.position() - countIn) * beatSeconds * 1000;
    if (elapsed < 0) return;
    this.track.play(index);
    this.active = index;
    const result = judge(elapsed, beatSeconds * 1000, index, this.total, 320);
    if (result.hit && !this.hits.has(result.beat)) {
      this.hits.add(result.beat);
      this.message = 'No tempo!';
    }
    const joint = [11, 0, 12, 0][index];
    const point = this.pose?.[joint];
    this.markers = this.cameraOn && point ? [{ x: point.x, y: point.y, index }] : [];
    clearTimeout(this.markerTimer);
    this.markerTimer = setTimeout(() => {
      this.active = null;
      this.markers = [];
    }, 300);
  },

  cleanup() {
    this.stopDemo();
    this.round++;
    this.loading = false;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.markerTimer);
    this.track?.stop();
    this.track = null;
    this.cameraStartup?.abort();
    this.cameraStartup = null;
    this.stopCamera?.();
    this.stopCamera = null;
    this.beginTracking = null;
    this.cameraOn = false;
    this.pose = null;
    this.active = null;
    this.markers = [];
  },
  finish() {
    this.cleanup();
    this.state = 'results';
  },
  nextSong() {
    this.songIndex = (this.songIndex + 1) % songs.length;
    this.ready();
  }
}));

Alpine.start();
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.getElementById('boot-loader')?.remove());
});
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
