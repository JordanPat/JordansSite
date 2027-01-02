import React, { useEffect, useState } from 'react';
import { winProbability } from './analytics';
import { WIN_SCORE } from './physics';

const W = 400;
const H = 90;
const PAD = 8;
// A match has a limited number of points, so the x axis is fixed and the line grows rightwards.
const x = (point: number) => PAD + (point / (2 * WIN_SCORE - 1)) * (W - 2 * PAD);
const y = (chance: number) => PAD + (1 - chance) * (H - 2 * PAD);

type Score = { player: number; cpu: number };

const WinChance: React.FC<{ score: Score }> = ({ score }) => {
  const [history, setHistory] = useState<Score[]>([score]);

  useEffect(() => {
    setHistory((old) => {
      if (score.player + score.cpu === 0) return [score];
      const last = old[old.length - 1];
      return last.player === score.player && last.cpu === score.cpu ? old : [...old, score];
    });
  }, [score]);

  const points = history.map((s) => ({ ...s, chance: winProbability(s.player, s.cpu) }));
  const now = Math.round(points[points.length - 1].chance * 100);

  return (
    <figure className="win-chance">
      <figcaption>
        Your chance of winning: <strong>{now}%</strong>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Win chance after each point, now ${now}%`}>
        <line className="even" x1={PAD} x2={W - PAD} y1={y(0.5)} y2={y(0.5)} />
        <polyline points={points.map((p, i) => `${x(i)},${y(p.chance)}`).join(' ')} />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.chance)} r="4" />
            <circle className="hit-area" cx={x(i)} cy={y(p.chance)} r="12">
              <title>{`${p.player} : ${p.cpu}, ${Math.round(p.chance * 100)}%`}</title>
            </circle>
          </g>
        ))}
      </svg>
      <p className="muted">The dashed line is an even match. Based on the score only.</p>
    </figure>
  );
};

export default WinChance;
