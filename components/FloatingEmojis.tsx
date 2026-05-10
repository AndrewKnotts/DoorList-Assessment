"use client";

import { useMemo } from "react";

const COUNT = 8;
const COLS = 4;
const ROWS = 2;

interface Props {
  emoji?: string;
}

export default function FloatingEmojis({ emoji = "🎉" }: Props) {
  const emojis = useMemo(() => {
    // Build one zone per emoji in a COLS×ROWS grid, then shuffle so
    // the same emoji type doesn't always land in the same corner.
    const zones = Array.from({ length: COUNT }, (_, i) => ({
      col: i % COLS,
      row: Math.floor(i / COLS),
    }));
    for (let i = zones.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [zones[i], zones[j]] = [zones[j], zones[i]];
    }

    const cellW = 100 / COLS; // 25%
    const cellH = 100 / ROWS; // 50%

    return zones.map(({ col, row }, i) => ({
      id: i,
      // Place within 15-85% of each cell so emojis don't hug the cell edge
      top:  `${row * cellH  + cellH  * 0.15 + Math.random() * cellH  * 0.7}%`,
      left: `${col * cellW  + cellW  * 0.15 + Math.random() * cellW  * 0.7}%`,
      size: `${Math.random() * 10 + 18}px`,
      duration: `${Math.random() * 4 + 4}s`,
      delay: `${Math.random() * -7}s`,
    }));
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden">
      {emojis.map((e) => (
        <span
          key={e.id}
          className="float-emoji absolute"
          style={{
            top: e.top,
            left: e.left,
            fontSize: e.size,
            animationDuration: e.duration,
            animationDelay: e.delay,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}
