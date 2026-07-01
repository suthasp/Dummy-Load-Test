let ctx: AudioContext | null = null;

function getContext(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

/** Plays a short synthesized alarm beep. `urgent` uses a higher pitch, double-pulse pattern. */
export function playAlarmBeep(urgent = false) {
  try {
    const audioCtx = getContext();
    const now = audioCtx.currentTime;
    const pulses = urgent ? [0, 0.18] : [0];

    pulses.forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.value = urgent ? 1200 : 800;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.15, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  } catch {
    // audio not available (autoplay policy, unsupported browser) — fail silently
  }
}
