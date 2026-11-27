import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

type Cell = 'X' | 'O' | null;

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const winnerOf = (b: Cell[]): { mark: Cell; line: number[] } | null => {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { mark: b[a], line };
  }
  return null;
};

// Computer: win if possible, block if needed, else centre, corner, any. Beatable on purpose.
const computerMove = (b: Cell[]): number => {
  const empty = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  const completes = (mark: Cell) =>
    empty.find((i) => {
      const next = [...b];
      next[i] = mark;
      return winnerOf(next)?.mark === mark;
    });
  const win = completes('O');
  if (win !== undefined) return win;
  const block = completes('X');
  if (block !== undefined && Math.random() < 0.85) return block;
  if (b[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => b[i] === null);
  const pool = corners.length ? corners : empty;
  return pool[Math.floor(Math.random() * pool.length)];
};

const TicTacToe: React.FC = () => {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [score, setScore] = useState({ you: 0, cpu: 0, draw: 0 });
  const result = winnerOf(board);
  const full = board.every(Boolean);
  const over = Boolean(result) || full;
  const xTurn = board.filter(Boolean).length % 2 === 0;

  // Computer plays O shortly after the player's move
  useEffect(() => {
    if (over || xTurn) return;
    const t = setTimeout(() => {
      setBoard((b) => {
        const next = [...b];
        next[computerMove(b)] = 'O';
        return next;
      });
    }, 350);
    return () => clearTimeout(t);
  }, [board, over, xTurn]);

  // Record the result once per game
  useEffect(() => {
    if (!over) return;
    setScore((s) =>
      result?.mark === 'X' ? { ...s, you: s.you + 1 }
        : result?.mark === 'O' ? { ...s, cpu: s.cpu + 1 }
          : { ...s, draw: s.draw + 1 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const play = (i: number) => {
    if (over || !xTurn || board[i]) return;
    const next = [...board];
    next[i] = 'X';
    setBoard(next);
  };

  const status = result?.mark === 'X' ? 'You win!' : result?.mark === 'O' ? 'Computer wins' : full ? 'Draw' : xTurn ? 'Your turn (X)' : 'Computer is thinking…';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
        <span>You <span className="text-indigo-600">{score.you}</span></span>
        <span>Draw {score.draw}</span>
        <span>Computer <span className="text-rose-600">{score.cpu}</span></span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 bg-slate-200 p-1.5 rounded-xl" role="grid" aria-label="Noughts and crosses">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            onClick={() => play(i)}
            aria-label={`Cell ${i + 1}${cell ? `, ${cell}` : ''}`}
            className={cn(
              'h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem] rounded-lg bg-white text-3xl font-black transition-colors',
              !cell && !over && xTurn && 'hover:bg-indigo-50 cursor-pointer',
              cell === 'X' && 'text-indigo-600',
              cell === 'O' && 'text-rose-500',
              result?.line.includes(i) && 'bg-amber-100',
            )}
          >
            {cell}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-slate-700">{status}</span>
        {(over || board.some(Boolean)) && (
          <button
            type="button"
            onClick={() => setBoard(Array(9).fill(null))}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> New game
          </button>
        )}
      </div>
    </div>
  );
};

export default TicTacToe;
