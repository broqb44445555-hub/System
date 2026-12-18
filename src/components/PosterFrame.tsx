import React from 'react';
import { POSTER_HEIGHT, POSTER_WIDTH } from '../types/orgChart';

interface PosterFrameProps {
  framePrimary?: string;
  frameHighlight?: string;
  canvasBg?: string;
}

interface CornerDiamondProps {
  cx: number;
  cy: number;
  framePrimary: string;
  frameHighlight: string;
  canvasBg: string;
}

const CornerDiamond: React.FC<CornerDiamondProps> = ({
  cx,
  cy,
  framePrimary,
  frameHighlight,
  canvasBg,
}) => {
  return (
    <g>
      <polygon
        points={`${cx},${cy - 17} ${cx + 17},${cy} ${cx},${cy + 17} ${cx - 17},${cy}`}
        fill={canvasBg}
      />
      <polygon
        points={`${cx},${cy - 14} ${cx + 14},${cy} ${cx},${cy + 14} ${cx - 14},${cy}`}
        fill={canvasBg}
        stroke={framePrimary}
        strokeWidth="2.5"
      />
      <polygon
        points={`${cx},${cy - 7.5} ${cx + 7.5},${cy} ${cx},${cy + 7.5} ${cx - 7.5},${cy}`}
        fill={frameHighlight}
        stroke={framePrimary}
        strokeWidth="1.2"
      />
      <circle cx={cx} cy={cy} r="2" fill="#FFFDF5" />
    </g>
  );
};

/**
 * Classical double gold frame with decorative corner diamonds
 * and a straight, clean bottom border (no center lotus graphic).
 */
export const PosterFrame: React.FC<PosterFrameProps> = ({
  framePrimary = '#C59B27',
  frameHighlight = '#E5B842',
  canvasBg = '#FAF8F2',
}) => {
  const outerInset = 24;
  const innerInset = 36;
  const w = POSTER_WIDTH;
  const h = POSTER_HEIGHT;

  const corners = [
    { cx: innerInset, cy: innerInset },
    { cx: w - innerInset, cy: innerInset },
    { cx: innerInset, cy: h - innerInset },
    { cx: w - innerInset, cy: h - innerInset },
  ];

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
      aria-hidden="true"
    >
      {/* Outer thick classical gold border */}
      <rect
        x={outerInset}
        y={outerInset}
        width={w - outerInset * 2}
        height={h - outerInset * 2}
        fill="none"
        stroke={framePrimary}
        strokeWidth="4.5"
      />

      {/* Fine gold hairline accent between outer and inner borders */}
      <rect
        x={outerInset + 5}
        y={outerInset + 5}
        width={w - (outerInset + 5) * 2}
        height={h - (outerInset + 5) * 2}
        fill="none"
        stroke={frameHighlight}
        strokeWidth="1"
      />

      {/* Inner crisp gold border (straight clean bottom border, no center lotus) */}
      <rect
        x={innerInset}
        y={innerInset}
        width={w - innerInset * 2}
        height={h - innerInset * 2}
        fill="none"
        stroke={framePrimary}
        strokeWidth="2"
      />

      {/* Subtle corner bracket ticks */}
      <path
        d={`M ${innerInset + 22} ${innerInset + 8} H ${innerInset + 8} V ${innerInset + 22}`}
        fill="none"
        stroke={framePrimary}
        strokeWidth="1.5"
      />
      <path
        d={`M ${w - innerInset - 22} ${innerInset + 8} H ${w - innerInset - 8} V ${innerInset + 22}`}
        fill="none"
        stroke={framePrimary}
        strokeWidth="1.5"
      />
      <path
        d={`M ${innerInset + 22} ${h - innerInset - 8} H ${innerInset + 8} V ${h - innerInset - 22}`}
        fill="none"
        stroke={framePrimary}
        strokeWidth="1.5"
      />
      <path
        d={`M ${w - innerInset - 22} ${h - innerInset - 8} H ${w - innerInset - 8} V ${h - innerInset - 22}`}
        fill="none"
        stroke={framePrimary}
        strokeWidth="1.5"
      />

      {corners.map((c, idx) => (
        <CornerDiamond
          key={idx}
          cx={c.cx}
          cy={c.cy}
          framePrimary={framePrimary}
          frameHighlight={frameHighlight}
          canvasBg={canvasBg}
        />
      ))}
    </svg>
  );
};
