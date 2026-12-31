// Short synthesized sounds, off until the visitor turns them on.
let context = null;
let enabled = false;

function tone(frequency, length, volume, type = 'triangle') {
  if (!enabled) return;
  const start = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.5, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

export const sound = {
  toggle() {
    enabled = !enabled;
    context ??= new AudioContext();
    if (enabled) context.resume();
    sound.click();
    return enabled;
  },
  key: () => tone(260 + Math.random() * 120, 0.05, 0.05, 'square'),
  click: () => tone(620, 0.06, 0.08),
  knock: () => tone(170, 0.18, 0.4),
  switch: () => tone(980, 0.04, 0.1, 'square'),
};
