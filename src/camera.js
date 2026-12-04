import { Holistic } from '@mediapipe/holistic';

const initializationTimeout = 15000;

export async function startCamera(video, onResults, signal) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480 },
    audio: false
  });
  let stopped = false;
  let frame;
  let model;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    signal.removeEventListener('abort', stop);
    cancelAnimationFrame(frame);
    stream.getTracks().forEach(track => track.stop());
    if (video.srcObject === stream) video.srcObject = null;
    void model?.close().catch(() => {});
  };

  try {
    signal.addEventListener('abort', stop, { once: true });
    signal.throwIfAborted();
    video.srcObject = stream;
    await video.play();
    model = new Holistic({
      locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/holistic@0.5.1675471629/${file}`
    });
    model.setOptions({
      modelComplexity: 0, smoothLandmarks: true,
      minDetectionConfidence: .6, minTrackingConfidence: .6
    });
    model.onResults(onResults);

    // Finish the first inference before starting the four audible entrance beats.
    let timeout;
    try {
      await Promise.race([
        model.send({ image: video }),
        new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Rastreamento demorou para iniciar.')), initializationTimeout);
        })
      ]);
    } finally {
      clearTimeout(timeout);
    }
    signal.throwIfAborted();

    const loop = async () => {
      if (stopped) return;
      try {
        await model.send({ image: video });
        if (!stopped) frame = requestAnimationFrame(loop);
      } catch {
        if (!stopped) onResults({ error: true });
        stop();
      }
    };
    return {
      stop,
      begin() {
        if (!stopped) frame = requestAnimationFrame(loop);
      }
    };
  } catch (error) {
    stop();
    throw error;
  }
}
