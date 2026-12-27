// Music is a locally packaged original recording. Short, reactive UI and
// firework sound effects use the Web Audio clock, independent of rendering.
export function soundEngine(music) {
  let context, muted = false, started = false;
  music.volume = .29;
  function unlock() {
    if (muted || document.hidden) return;
    started = true;
    if (music.paused) music.play().catch(() => {});
    if (!window.AudioContext) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function mute(value) {
    muted = value;
    music.muted = muted;
    if (muted) {
      music.pause();
      context?.suspend().catch(() => {});
    } else unlock();
  }

  function ping(pitch = 710, duration = .37) {
    if (muted || !context) return;
    const t = context.currentTime;
    const wave = context.createOscillator();
    const gain = context.createGain();
    wave.frequency.setValueAtTime(pitch, t);
    wave.frequency.exponentialRampToValueAtTime(pitch * .96, t+duration);
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(.08, t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001, t+duration);
    wave.connect(gain).connect(context.destination);
    wave.start(t);
    wave.stop(t+duration);
  }

  function pop() {
    if (muted || !context) return;
    const t = context.currentTime;
    const noise = context.createBuffer(1, Math.floor(context.sampleRate*.64), context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650,t);
    filter.frequency.exponentialRampToValueAtTime(110,t+.25);
    const gain = context.createGain();
    gain.gain.setValueAtTime(.21,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.64);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) music.pause();
    else if (started && !muted) unlock();
  });
  return { unlock, mute, ping, pop };
}
