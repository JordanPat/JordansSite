import React, { useEffect, useRef, useState } from 'react';
import {
  Difficulty, GOAL_W, HEIGHT, LEVELS, PADDLE_R, PUCK_R, State, WIDTH, newGame, predictX, step, winner,
} from './physics';
import { adaptiveProfile, playStyle } from './analytics';
import AnalyticsPanel from './AnalyticsPanel';
import { useWide } from './useWide';
import WinChance from './WinChance';
import { config, countMatches, isSharing, setSharing, shareMatch } from './share';
import { Input, Recorder, loadMatches, resetData } from './stats';

const DT = 1 / 120;

function draw(ctx: CanvasRenderingContext2D, state: State, showPrediction: boolean) {
  const disc = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  ctx.fillStyle = '#0f1c2e';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  line(0, HEIGHT / 2, WIDTH, HEIGHT / 2, '#2f4a6b', 2);
  line((WIDTH - GOAL_W) / 2, 0, (WIDTH + GOAL_W) / 2, 0, '#f97316', 10);
  line((WIDTH - GOAL_W) / 2, HEIGHT, (WIDTH + GOAL_W) / 2, HEIGHT, '#38bdf8', 10);

  const { puck, player, cpu } = state;
  if (showPrediction && puck.vy < 0) {
    const x = predictX(puck, cpu.y);
    if (x !== null) {
      ctx.setLineDash([6, 6]);
      line(x, 0, x, HEIGHT / 2, '#facc15', 2);
      ctx.setLineDash([]);
      disc(x, cpu.y, 6, '#facc15');
    }
  }
  disc(cpu.x, cpu.y, PADDLE_R, '#f97316');
  disc(player.x, player.y, PADDLE_R, '#38bdf8');
  disc(puck.x, puck.y, PUCK_R, '#f8fafc');
}

const AirHockey: React.FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(newGame());
  const target = useRef({ x: WIDTH / 2, y: HEIGHT - 75 });
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [showPrediction, setShowPrediction] = useState(false);
  const [score, setScore] = useState({ player: 0, cpu: 0 });
  const [matches, setMatches] = useState(loadMatches);
  // Shared matches from all visitors. Stays hidden without a database or if it can't be read.
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    if (config) countMatches(config).then(setTotal, () => {});
  }, []);
  const recorder = useRef(new Recorder());
  const [sharing, setShared] = useState(isSharing);
  const [panel, setPanel] = useState(false);
  const wide = useWide();
  // Only the drawer pauses the game; the side-by-side pane is meant to be watched while playing.
  const paused = useRef(false);
  paused.current = panel && !wide;

  // Widening the window replaces an open drawer with the pane.
  useEffect(() => {
    if (wide) setPanel(false);
  }, [wide]);
  const input = useRef<Input>('mouse');
  const level = useRef(difficulty);
  level.current = difficulty;
  // Nothing moves until the player asks it to.
  const [started, setStarted] = useState(false);
  const running = useRef(false);
  const [inMatch, setInMatch] = useState(false);
  running.current = started;
  // Rebuilt at the start of each match, so the opponent doesn't change mid-match.
  const adaptive = useRef(adaptiveProfile(matches));

  // Reads only refs, so it is safe to call from listeners set up once.
  const saveMatch = () => {
    const match = recorder.current.save({
      difficulty: level.current,
      input: input.current,
      completed: winner(game.current) !== null,
      score: game.current.score,
    });
    if (match) {
      setMatches(loadMatches());
      void shareMatch(match).then((stored) => {
        if (stored) setTotal((n) => (n === null ? n : n + 1));
      });
    }
  };

  const restart = () => {
    saveMatch();
    recorder.current = new Recorder();
    game.current = newGame();
    setStarted(false);
    setInMatch(false);
  };

  const start = () => {
    if (winner(game.current)) restart();
    // Resuming keeps the same opponent and paddle position.
    if (!inMatch) {
      adaptive.current = adaptiveProfile(loadMatches());
      target.current = { x: WIDTH / 2, y: HEIGHT - 75 };
    }
    setStarted(true);
    setInMatch(true);
    canvas.current?.focus({ preventScroll: true });
    // On a small screen, bring the whole table into view.
    canvas.current?.scrollIntoView?.({ block: 'nearest' });
  };

  // Leaving the tab or closing the page ends the match in progress.
  useEffect(() => {
    window.addEventListener('pagehide', restart);
    return () => {
      window.removeEventListener('pagehide', restart);
      saveMatch();
    };
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let last = performance.now();
    let pending = 0;
    const loop = (now: number) => {
      // Cap the catch-up so returning to a background tab doesn't skip ahead.
      pending += Math.min((now - last) / 1000, 0.05);
      last = now;
      // Time spent reading the panel is dropped, not caught up afterwards.
      if (paused.current || !running.current) pending = 0;
      for (; pending >= DT; pending -= DT) {
        const opponent = difficulty === 'adaptive' ? adaptive.current : difficulty;
        const events = step(game.current, target.current, opponent, DT);
        recorder.current.tick(events, game.current.player, showPrediction, DT);
        if (winner(game.current)) saveMatch();
      }
      draw(ctx, game.current, showPrediction);
      const { player, cpu } = game.current.score;
      setScore((old) => (old.player === player && old.cpu === cpu ? old : { player, cpu }));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [difficulty, showPrediction]);

  const aim = (event: React.PointerEvent<HTMLCanvasElement>) => {
    input.current = event.pointerType === 'touch' ? 'touch' : 'mouse';
    const box = event.currentTarget.getBoundingClientRect();
    target.current = {
      x: ((event.clientX - box.left) / box.width) * WIDTH,
      y: ((event.clientY - box.top) / box.height) * HEIGHT,
    };
  };

  const nudge = (event: React.KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    input.current = 'keyboard';
    const { x, y } = game.current.player;
    target.current = { x: x + move[0], y: y + move[1] };
  };

  const result = winner({ ...game.current, score });

  // A click meant for the paddle as the match ends shouldn't start another one.
  const [cooling, setCooling] = useState(false);
  useEffect(() => {
    if (!result) return;
    setCooling(true);
    const timer = setTimeout(() => setCooling(false), 1500);
    return () => {
      clearTimeout(timer);
      setCooling(false);
    };
  }, [result]);

  return (
    <div className="game-layout">
    <div className="game">
      <div className="game-controls">
        <label className="level">
          Difficulty: <strong>{difficulty}</strong>
          <input
            type="range"
            min={0}
            max={LEVELS.length - 1}
            value={LEVELS.indexOf(difficulty)}
            aria-label="Difficulty"
            aria-valuetext={difficulty}
            onChange={(e) => {
              // A match is played at one difficulty, so changing it starts a new one.
              restart();
              setDifficulty(LEVELS[Number(e.target.value)]);
            }}
          />
          <span className="level-ends muted">
            <span>gimme</span>
            <span>adaptive</span>
          </span>
        </label>
        {difficulty === 'adaptive' && (
          <p className="muted level-note">
            {playStyle(matches)
              ? 'The computer is tuned to how you have played.'
              : 'Not enough of your hits yet, so this plays like medium. Play a match first.'}
          </p>
        )}
        <label>
          <input type="checkbox" checked={showPrediction} onChange={(e) => setShowPrediction(e.target.checked)} />{' '}
          Show the computer’s prediction
        </label>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={restart}>
          Restart
        </button>
        {total !== null && (
          <p className="muted level-note">
            {total.toLocaleString()} {total === 1 ? 'game' : 'games'} played by visitors
          </p>
        )}
      </div>
      <div className="score-bar">
        <p role="status">
          You {score.player} : {score.cpu} Computer
          {result && (result === 'player' ? '. You win.' : '. The computer wins.')}
        </p>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setStarted(false)}
          disabled={!started || result !== null}
        >
          Pause
        </button>
        <button type="button" className="panel-tab d-lg-none" aria-haspopup="dialog" onClick={() => setPanel(true)}>
          Analytics
        </button>
      </div>
      <div className="table-wrap">
        <canvas
          ref={canvas}
          width={WIDTH}
          height={HEIGHT}
          tabIndex={0}
          aria-label="Air hockey table. Drag or use the arrow keys to move the blue paddle."
          onPointerMove={aim}
          onPointerDown={aim}
          onKeyDown={nudge}
        />
        {(!started || result) && (
          <button type="button" className="play-overlay" onClick={start} disabled={cooling}>
            {result ? (cooling ? 'Match over' : 'Play again') : inMatch ? 'Resume' : 'Click to play'}
          </button>
        )}
      </div>
      <WinChance score={score} />
      </div>
      <AnalyticsPanel
        show={panel && !wide}
        wide={wide}
        onHide={() => setPanel(false)}
        matches={matches}
        score={score}
        sharing={sharing}
        onShare={(on) => {
          setSharing(on);
          setShared(isSharing());
        }}
        config={config}
        onReset={() => {
          resetData();
          recorder.current = new Recorder();
          game.current = newGame();
          setMatches([]);
        }}
      />
    </div>
  );
};

export default AirHockey;
