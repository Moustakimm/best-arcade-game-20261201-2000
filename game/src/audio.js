// Tiny WebAudio synth: every sound is generated at run time, so the game
// ships no audio files and makes no network request. Silent until the
// first user gesture unlocks the AudioContext.
export function createAudio() {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    catch(combo) {
      tone(520 + combo * 70, 0.12, 'sine', 0.16, 880 + combo * 70);
    },
    nova() {
      tone(660, 0.1, 'triangle', 0.18, 1320);
      setTimeout(() => tone(990, 0.16, 'triangle', 0.16, 1980), 70);
    },
    heart() {
      tone(523, 0.12, 'sine', 0.18, 784);
      setTimeout(() => tone(784, 0.2, 'sine', 0.18, 1046), 90);
    },
    hit() {
      tone(180, 0.25, 'sawtooth', 0.22, 60);
    },
    wave() {
      tone(392, 0.1, 'square', 0.1, 523);
      setTimeout(() => tone(523, 0.14, 'square', 0.1, 659), 100);
    },
    over() {
      tone(392, 0.22, 'triangle', 0.18, 330);
      setTimeout(() => tone(330, 0.22, 'triangle', 0.18, 262), 200);
      setTimeout(() => tone(262, 0.4, 'triangle', 0.18, 196), 400);
    },
  };
}
