import { motion } from "framer-motion";

interface FlowLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  active: boolean;
  /** when true particles travel from (x2,y2) back to (x1,y1) */
  reverse?: boolean;
  color?: string;
  particleCount?: number;
}

/**
 * Renders a power conductor between two points: a static base line, an animated
 * dashed "energized" overlay, and traveling particle dots indicating flow direction.
 */
export function FlowLine({
  x1,
  y1,
  x2,
  y2,
  active,
  reverse = false,
  color = "#4da3ff",
  particleCount = 3,
}: FlowLineProps) {
  const from = reverse ? { x: x2, y: y2 } : { x: x1, y: y1 };
  const to = reverse ? { x: x1, y: y1 } : { x: x2, y: y2 };

  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#283142" strokeWidth={3} strokeLinecap="round" />
      {active && (
        <motion.line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={color}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="10 8"
          initial={{ strokeDashoffset: 0 }}
          animate={{ strokeDashoffset: reverse ? 36 : -36 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      )}
      {active &&
        Array.from({ length: particleCount }).map((_, i) => (
          <motion.circle
            key={i}
            r={3.2}
            fill={color}
            initial={{ cx: from.x, cy: from.y, opacity: 0 }}
            animate={{ cx: [from.x, to.x], cy: [from.y, to.y], opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "linear",
              delay: (i * 1.6) / particleCount,
            }}
          />
        ))}
    </g>
  );
}
