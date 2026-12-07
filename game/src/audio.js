// Small sounds made by the Web Audio oscillator, no audio files: a soft click for walking,
// a bright two-note chime for picking something up, and a warm little arpeggio when the
// lamp lights. Everything is guarded, so a browser without audio simply plays silent.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, start, length, type, volume) {
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ac.currentTime + start);
      gain.gain.linearRampToValueAtTime(volume, ac.currentTime + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + length);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + start);
      osc.stop(ac.currentTime + start + length + 0.05);
    } catch {
      // A sound that cannot play is never worth an error.
    }
  }

  return {
    click() {
      tone(520, 0, 0.07, 'sine', 0.08);
    },
    pickup() {
      tone(660, 0, 0.12, 'sine', 0.1);
      tone(880, 0.09, 0.18, 'sine', 0.1);
    },
    light() {
      [523, 659, 784, 1047].forEach((freq, index) => tone(freq, index * 0.11, 0.4, 'triangle', 0.12));
    },
  };
}
