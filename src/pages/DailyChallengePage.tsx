import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  GameLogic,
  algebraicToCoord,
  coordToAlgebraic,
} from '../chess/gameLogic.ts';
import type {
  PieceCode,
  PromotionPiece,
  SquareCoord,
} from '../chess/gameLogic.ts';
import {
  DAILY_PUZZLES,
  getDailyPuzzleIndex,
  getLocalDateKey,
} from '../chess/puzzlesData.ts';
import type { DailyPuzzle } from '../chess/puzzlesData.ts';
import { playSound } from '../chess/sounds.ts';
import { ChessPiece } from '../components/ChessPiece.tsx';

interface DailyChallengePageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
}

interface DailyStats {
  streak: number;
  lastSolvedDate: string | null;
  solvedIds: string[];
}

const DAILY_STORAGE_KEY = 'chesskid_daily_stats';
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PROMOTION_PIECES: PromotionPiece[] = ['Q', 'R', 'B', 'N'];

function loadDailyStats(): DailyStats {
  try {
    const raw = localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) {
      return { streak: 0, lastSolvedDate: null, solvedIds: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastSolvedDate:
        typeof parsed.lastSolvedDate === 'string'
          ? parsed.lastSolvedDate
          : null,
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
    };
  } catch {
    return { streak: 0, lastSolvedDate: null, solvedIds: [] };
  }
}

export const DailyChallengePage: React.FC<DailyChallengePageProps> = ({
  soundMuted,
  onNavigate,
}) => {
  const todayIndex = getDailyPuzzleIndex();
  const todayPuzzle = DAILY_PUZZLES[todayIndex];
  const todayDateKey = getLocalDateKey();

  const logicRef = useRef<GameLogic>(new GameLogic());
  const replyTimerRef = useRef<number | null>(null);
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;

  const [selectedIndex, setSelectedIndex] = useState<number>(todayIndex);
  const [stats, setStats] = useState<DailyStats>(() => loadDailyStats());
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(
    null
  );
  const [validMoves, setValidMoves] = useState<SquareCoord[]>([]);
  const [hintTier, setHintTier] = useState<0 | 1 | 2>(0);
  const [status, setStatus] = useState<'playing' | 'waiting' | 'wrong' | 'solved'>(
    'playing'
  );
  const [feedback, setFeedback] = useState<string>(todayPuzzle.prompt);
  const [lastMoveSquares, setLastMoveSquares] = useState<{
    from: SquareCoord;
    to: SquareCoord;
  } | null>(null);
  const [boardRevision, setBoardRevision] = useState(0);
  const [pendingPromotion, setPendingPromotion] = useState<{
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
  } | null>(null);

  const activePuzzle: DailyPuzzle = DAILY_PUZZLES[selectedIndex] || todayPuzzle;

  const clearReplyTimer = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  };

  const loadPuzzle = useCallback((puzzle: DailyPuzzle) => {
    clearReplyTimer();
    logicRef.current.loadPosition(puzzle.placements, puzzle.turn);
    setStepIndex(0);
    setSelectedSquare(null);
    setValidMoves([]);
    setHintTier(0);
    setStatus('playing');
    setFeedback(puzzle.prompt);
    setLastMoveSquares(null);
    setPendingPromotion(null);
    setBoardRevision((r) => r + 1);
  }, []);

  useEffect(() => {
    loadPuzzle(activePuzzle);
    return () => clearReplyTimer();
  }, [activePuzzle, loadPuzzle]);

  const recordPuzzleSolved = (puzzleId: string) => {
    setStats((prev) => {
      const nextSolvedIds = prev.solvedIds.includes(puzzleId)
        ? prev.solvedIds
        : [...prev.solvedIds, puzzleId];

      let nextStreak = prev.streak;
      let nextLastDate = prev.lastSolvedDate;

      if (puzzleId === todayPuzzle.id && prev.lastSolvedDate !== todayDateKey) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = getLocalDateKey(yesterday);
        nextStreak =
          prev.lastSolvedDate === yesterdayKey ? prev.streak + 1 : 1;
        nextLastDate = todayDateKey;
      }

      const updated: DailyStats = {
        streak: nextStreak,
        lastSolvedDate: nextLastDate,
        solvedIds: nextSolvedIds,
      };
      try {
        localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  };

  const executePuzzleMove = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    promotion: PromotionPiece | null = null
  ) => {
    const logic = logicRef.current;
    const expectedStep = activePuzzle.steps[stepIndex];
    if (!expectedStep) return false;

    const outcome = logic.makeMove(fromRow, fromCol, toRow, toCol, promotion);
    if (!outcome.success) return false;

    setSelectedSquare(null);
    setValidMoves([]);
    setLastMoveSquares({
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
    });
    setBoardRevision((r) => r + 1);

    const playedFrom = coordToAlgebraic(fromRow, fromCol);
    const playedTo = coordToAlgebraic(toRow, toCol);

    const isExpected =
      (playedFrom === expectedStep.from &&
        playedTo === expectedStep.to &&
        (!expectedStep.promotion || promotion === expectedStep.promotion)) ||
      (stepIndex === activePuzzle.steps.length - 1 && logic.isCheckmate('black'));

    if (!isExpected) {
      playSound('move', soundMutedRef.current);
      setStatus('wrong');
      setFeedback('Not quite! That misses the winning continuation. Try again.');
      return true;
    }

    if (expectedStep.reply) {
      playSound(outcome.inCheck ? 'check' : 'capture', soundMutedRef.current);
      setStatus('waiting');
      setFeedback('Great move! Opponent responds...');
      const reply = expectedStep.reply;
      const nextStepIdx = stepIndex + 1;

      clearReplyTimer();
      replyTimerRef.current = window.setTimeout(() => {
        const currentLogic = logicRef.current;
        const rf = algebraicToCoord(reply.from);
        const rt = algebraicToCoord(reply.to);
        const rOutcome = currentLogic.makeMove(
          rf.row,
          rf.col,
          rt.row,
          rt.col,
          reply.promotion || null
        );
        if (rOutcome.success) {
          playSound('move', soundMutedRef.current);
          setLastMoveSquares({ from: rf, to: rt });
          setStepIndex(nextStepIdx);
          setStatus('playing');
          setHintTier(0);
          setFeedback('Now deliver the finishing blow!');
          setBoardRevision((r) => r + 1);
        }
        replyTimerRef.current = null;
      }, 420);
    } else {
      playSound('check', soundMutedRef.current);
      setStatus('solved');
      setFeedback(
        `Checkmate! "${activePuzzle.title}" solved cleanly.`
      );
      recordPuzzleSolved(activePuzzle.id);
    }

    return true;
  };

  const tryMoveOrSelect = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number
  ) => {
    const logic = logicRef.current;
    const piece = logic.getPieceAt(fromRow, fromCol);
    const legal = logic.getValidMoves(fromRow, fromCol);
    const isTargetLegal = legal.some((m) => m.row === toRow && m.col === toCol);

    if (isTargetLegal && logic.isPawnPromotion(piece, toRow)) {
      setPendingPromotion({ fromRow, fromCol, toRow, toCol });
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    const moved = executePuzzleMove(fromRow, fromCol, toRow, toCol);
    if (!moved) {
      const target = logic.getPieceAt(toRow, toCol);
      if (target && logic.getPieceColor(target) === logic.currentPlayer) {
        playSound('ui-click', soundMuted);
        setSelectedSquare({ row: toRow, col: toCol });
        setValidMoves(logic.getValidMoves(toRow, toCol));
      } else {
        setSelectedSquare(null);
        setValidMoves([]);
      }
    }
  };

  const handleSquareClick = (row: number, col: number) => {
    if (status !== 'playing' || pendingPromotion) return;
    const logic = logicRef.current;
    const piece = logic.getPieceAt(row, col);

    if (selectedSquare) {
      tryMoveOrSelect(selectedSquare.row, selectedSquare.col, row, col);
    } else if (piece && logic.getPieceColor(piece) === logic.currentPlayer) {
      playSound('ui-click', soundMuted);
      setSelectedSquare({ row, col });
      setValidMoves(logic.getValidMoves(row, col));
    }
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    row: number,
    col: number
  ) => {
    if (status !== 'playing' || pendingPromotion) {
      e.preventDefault();
      return;
    }
    const logic = logicRef.current;
    const piece = logic.getPieceAt(row, col);
    if (!piece || logic.getPieceColor(piece) !== logic.currentPlayer) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', `${row},${col}`);
    setSelectedSquare({ row, col });
    setValidMoves(logic.getValidMoves(row, col));
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    toRow: number,
    toCol: number
  ) => {
    e.preventDefault();
    if (status !== 'playing' || pendingPromotion) return;
    const raw = e.dataTransfer.getData('text/plain');
    if (!raw) return;
    const [r, c] = raw.split(',').map(Number);
    if (Number.isNaN(r) || Number.isNaN(c)) return;
    tryMoveOrSelect(r, c, toRow, toCol);
  };

  const activeStep = activePuzzle.steps[stepIndex];
  const hintFrom =
    hintTier >= 1 && activeStep ? algebraicToCoord(activeStep.from) : null;
  const hintTo =
    hintTier >= 2 && activeStep ? algebraicToCoord(activeStep.to) : null;

  const isTodayPuzzle = selectedIndex === todayIndex;
  const isTodaySolved = stats.solvedIds.includes(todayPuzzle.id);
  const nextChallengeIndex = (selectedIndex + 1) % DAILY_PUZZLES.length;
  const board = logicRef.current.boardState;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-8 animate-page-enter">
      {/* Header & Streak Bar */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-400">
            {isTodayPuzzle
              ? `Today's Daily Challenge · ${todayDateKey}`
              : 'Bonus Tactical Challenge'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {activePuzzle.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {activePuzzle.theme} · Difficulty: {activePuzzle.difficulty}
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div>
            <p className="text-xs text-slate-400">Daily Streak</p>
            <p className="text-xl font-bold font-notation text-amber-400">
              {stats.streak} {stats.streak === 1 ? 'Day' : 'Days'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Solved</p>
            <p className="text-xl font-bold font-notation text-emerald-400">
              {stats.solvedIds.length} / {DAILY_PUZZLES.length}
            </p>
          </div>
          {!isTodayPuzzle && (
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                setSelectedIndex(todayIndex);
              }}
              className="min-h-[42px] px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs rounded-xl cursor-pointer whitespace-nowrap"
            >
              Today's Puzzle
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Puzzle Board */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[540px] bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-2xl space-y-3">
            <div className="grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-lg overflow-hidden border-2 border-slate-700/90 shadow-inner">
              {board.map((rowArr, row) =>
                rowArr.map((piece, col) => {
                  const isLight = (row + col) % 2 === 0;
                  const isSelected =
                    selectedSquare?.row === row && selectedSquare?.col === col;
                  const isValidMove = validMoves.some(
                    (m) => m.row === row && m.col === col
                  );
                  const isLast =
                    (lastMoveSquares?.from.row === row &&
                      lastMoveSquares?.from.col === col) ||
                    (lastMoveSquares?.to.row === row &&
                      lastMoveSquares?.to.col === col);
                  const isHintFrom =
                    hintFrom?.row === row && hintFrom?.col === col;
                  const isHintTo = hintTo?.row === row && hintTo?.col === col;

                  let bg = isLight ? 'bg-[#edece4]' : 'bg-[#347353]';
                  if (isLast) {
                    bg = isLight ? 'bg-[#f4e47c]' : 'bg-[#a49c36]';
                  }
                  if (isSelected) {
                    bg = isLight ? 'bg-[#fbbf24]' : 'bg-[#d97706]';
                  }

                  return (
                    <div
                      key={`${row}-${col}-${boardRevision}`}
                      onClick={() => handleSquareClick(row, col)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, row, col)}
                      className={`chess-square relative flex items-center justify-center w-full h-full aspect-square cursor-pointer ${bg}`}
                    >
                      {(isHintFrom || isHintTo) && (
                        <span className="absolute inset-0.5 rounded-md ring-2 ring-amber-400 bg-amber-400/20 pointer-events-none" />
                      )}
                      {isValidMove && piece && (
                        <span className="absolute inset-1 rounded-full border-[3px] border-slate-950/35 pointer-events-none" />
                      )}
                      {col === 0 && (
                        <span
                          className={`absolute top-0.5 left-1 text-[9px] font-notation font-semibold leading-none pointer-events-none ${
                            isLight ? 'text-slate-700' : 'text-emerald-100/90'
                          }`}
                        >
                          {8 - row}
                        </span>
                      )}
                      {row === 7 && (
                        <span
                          className={`absolute bottom-0.5 right-1 text-[9px] font-notation font-semibold leading-none pointer-events-none ${
                            isLight ? 'text-slate-700' : 'text-emerald-100/90'
                          }`}
                        >
                          {FILES[col]}
                        </span>
                      )}
                      {piece && (
                        <div
                          draggable={status === 'playing'}
                          onDragStart={(e) => handleDragStart(e, row, col)}
                          className={`relative z-10 flex items-center justify-center w-full h-full ${
                            isSelected ? 'scale-105' : 'hover:scale-105'
                          } transition-transform duration-150`}
                        >
                          <ChessPiece piece={piece} className="w-[82%] h-[82%]" />
                        </div>
                      )}
                      {isValidMove && !piece && (
                        <div className="relative z-10 w-[28%] h-[28%] rounded-full bg-slate-950/30 pointer-events-none" />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Status & Feedback */}
            <div
              className={`rounded-xl px-4 py-3 border text-xs sm:text-sm ${
                status === 'solved'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : status === 'wrong'
                    ? 'bg-red-500/15 border-red-500/40 text-red-200'
                    : 'bg-slate-950 border-slate-800 text-slate-200'
              }`}
            >
              <p className="font-medium">{feedback}</p>
              {hintTier >= 1 && status === 'playing' && (
                <p className="mt-1 text-xs text-amber-300">
                  {hintTier === 1
                    ? activePuzzle.hint
                    : `Move ${activeStep?.from} to ${activeStep?.to}${
                        activeStep?.promotion
                          ? `=${activeStep.promotion}`
                          : ''
                      }.`}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={status !== 'playing'}
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  setHintTier((prev) => (prev === 0 ? 1 : 2));
                }}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 disabled:opacity-45 border border-slate-700 text-slate-200 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-lightbulb text-amber-400 mr-1.5" />
                {hintTier === 0
                  ? 'Hint'
                  : hintTier === 1
                    ? 'Show Move'
                    : 'Shown'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  loadPuzzle(activePuzzle);
                }}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-rotate-left mr-1.5" />
                Retry
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  setSelectedIndex(nextChallengeIndex);
                }}
                className={`min-h-[42px] text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap ${
                  status === 'solved'
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200'
                }`}
              >
                Next Puzzle
                <i className="fa-solid fa-arrow-right ml-1.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bonus Challenges & Daily Archive */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Challenge Vault
              </h2>
              <span className="text-xs text-slate-400">
                {isTodaySolved ? 'Today Completed' : 'Today Pending'}
              </span>
            </div>

            <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
              {DAILY_PUZZLES.map((puzzle, idx) => {
                const isSelected = idx === selectedIndex;
                const isToday = idx === todayIndex;
                const isDone = stats.solvedIds.includes(puzzle.id);
                return (
                  <button
                    key={puzzle.id}
                    type="button"
                    onClick={() => {
                      playSound('ui-click', soundMuted);
                      setSelectedIndex(idx);
                    }}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                        : 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {isToday ? 'Today · ' : ''}
                        {puzzle.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {puzzle.theme} · {puzzle.difficulty}
                      </p>
                    </div>
                    <i
                      className={`fa-solid ${
                        isDone
                          ? 'fa-circle-check text-emerald-400'
                          : isSelected
                            ? 'fa-chess-queen text-emerald-400'
                            : 'fa-chevron-right text-slate-600'
                      } text-xs shrink-0`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                Want to practice tactics?
              </p>
              <p className="text-xs text-slate-400">
                Review forks, pins, and mates in Learn Chess.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/learn');
              }}
              className="min-h-[40px] px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Academy
            </button>
          </div>
        </div>
      </div>

      {/* Promotion Modal */}
      {pendingPromotion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setPendingPromotion(null)}
        >
          <div
            className="bg-slate-900 p-6 rounded-2xl border border-slate-700 shadow-2xl space-y-4 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-center text-base font-semibold text-white">
              Promote Pawn
            </h3>
            <div className="flex gap-3">
              {PROMOTION_PIECES.map((promo) => (
                <button
                  key={promo}
                  type="button"
                  onClick={() => {
                    const { fromRow, fromCol, toRow, toCol } = pendingPromotion;
                    setPendingPromotion(null);
                    executePuzzleMove(fromRow, fromCol, toRow, toCol, promo);
                  }}
                  className="w-16 h-16 rounded-xl bg-slate-700 hover:bg-emerald-500/30 border border-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <ChessPiece
                    piece={`w${promo}` as PieceCode}
                    className="w-12 h-12"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
