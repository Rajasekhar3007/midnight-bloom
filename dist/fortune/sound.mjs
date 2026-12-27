import { soundEngine } from '../src/audio.mjs';
import { theme } from './rules.mjs';

// Six isolated recordings, each at a box-specific playback rate. The bell
// transient is immediate even if the MP3 is still buffering on a slow network.
export function makeSound(music, fx) {
  const audio=soundEngine(music);
  let quiet=false, end;
  fx.preservesPitch=false;
  function reveal(number) {
    if (quiet) return;
    const {sound,rate}=theme(number);
    audio.ping(410+number*6.4,.47);
    fx.pause();
    clearTimeout(end);
    fx.volume=.72;
    fx.currentTime=sound*2;
    fx.playbackRate=rate;
    fx.play().then(()=>{ end=setTimeout(()=>fx.pause(),1840/rate); }).catch(()=>{});
  }
  return {...audio,reveal,quiet(on) {
    quiet=on;
    audio.mute(on);
    if (on) fx.pause();
  }};
}
