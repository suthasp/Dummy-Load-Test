// Realistic VRLA discharge curve: SOC (%) -> per-string voltage (V) at -53.5V nominal (24 cells x 2V).
// Points sourced from the spec. Interpolated with a monotonic cubic (Fritsch-Carlson) so the
// curve is smooth (no kinks) but never overshoots between the reference points.

interface CurvePoint {
  soc: number;
  voltage: number;
}

// Ordered ascending by SOC for interpolation convenience.
const CURVE_POINTS: CurvePoint[] = [
  { soc: 0, voltage: 42.0 },
  { soc: 5, voltage: 46.8 },
  { soc: 10, voltage: 47.7 },
  { soc: 20, voltage: 48.9 },
  { soc: 30, voltage: 49.8 },
  { soc: 40, voltage: 50.4 },
  { soc: 50, voltage: 50.9 },
  { soc: 60, voltage: 51.4 },
  { soc: 70, voltage: 51.9 },
  { soc: 80, voltage: 52.4 },
  { soc: 90, voltage: 52.9 },
  { soc: 100, voltage: 53.5 },
];

const n = CURVE_POINTS.length;
const xs = CURVE_POINTS.map((p) => p.soc);
const ys = CURVE_POINTS.map((p) => p.voltage);

// Compute Fritsch-Carlson monotonic cubic Hermite tangents.
function computeTangents(): number[] {
  const m: number[] = new Array(n).fill(0);
  const d: number[] = new Array(n - 1).fill(0);

  for (let i = 0; i < n - 1; i++) {
    d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  }

  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1] === 0 || d[i] === 0 || (d[i - 1] > 0) !== (d[i] > 0) ? 0 : (d[i - 1] + d[i]) / 2;
  }

  // Limit tangents to preserve monotonicity (Fritsch-Carlson).
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }

  return m;
}

const tangents = computeTangents();

/**
 * Returns the open-circuit/under-load string voltage for a given state of charge (0-100).
 */
export function voltageForSoc(soc: number): number {
  const clamped = Math.max(0, Math.min(100, soc));

  // Find segment
  let i = 0;
  while (i < n - 2 && clamped > xs[i + 1]) i++;

  const x0 = xs[i];
  const x1 = xs[i + 1];
  const y0 = ys[i];
  const y1 = ys[i + 1];
  const m0 = tangents[i];
  const m1 = tangents[i + 1];

  const h = x1 - x0;
  const t = (clamped - x0) / h;
  const t2 = t * t;
  const t3 = t2 * t;

  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;

  return h00 * y0 + h10 * h * m0 + h01 * y1 + h11 * h * m1;
}

/** Scales a per-string (24-cell) curve voltage to the full battery bus voltage. */
export function busVoltageForSoc(soc: number): number {
  return voltageForSoc(soc);
}
