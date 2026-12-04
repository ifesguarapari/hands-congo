export const instruments = ['Casaca', 'Tambores', 'Cuíca', 'Apito'];
export function detectGesture(pose, right, left) {
  if (!pose) return null;
  const near = (hand, target, radius) => hand && target && (target.visibility ?? 1) > .6 && Math.hypot(hand.x-target.x, hand.y-target.y) < radius;
  const scale = Math.max(.12, Math.hypot(pose[11].x-pose[12].x, pose[11].y-pose[12].y));
  if (near(right, pose[11], scale*.5)) return 0;
  if (near(right, pose[0], scale*.65)) return 1;
  if (near(left, pose[12], scale*.5)) return 2;
  if (near(left, pose[0], scale*.65)) return 3;
  return null;
}
export const beatsPerInstrument = 4;

export function targetForBeat(beat, total) {
  if (beat < 0 || beat >= total) return null;
  return Math.floor(beat / beatsPerInstrument) % instruments.length;
}

export function judge(elapsed, beatMs, instrument, total, windowMs = 250) {
  const beat = Math.round(elapsed / beatMs);
  const target = targetForBeat(beat, total);
  return {
    beat,
    hit: target !== null && instrument === target && Math.abs(elapsed - beat * beatMs) <= windowMs
  };
}
