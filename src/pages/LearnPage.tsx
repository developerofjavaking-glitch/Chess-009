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
  CHESS_LESSONS,
  LESSON_TRACK_LABELS,
} from '../chess/lessonsData.ts';
import type { ChessLesson, LessonTrack } from '../chess/lessonsData.ts';
import { playSound } from '../chess/sounds.ts';
import { ChessPiece } from '../components/ChessPiece.tsx';

interface LearnPageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
}

const LEARN_STORAGE_KEY = 'chesskid_learn_completed';
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const PROMOTION_PIECES: PromotionPiece[] = ['Q', 'R', 'B', 'N'];

function loadCompletedLessons(): string[] {
  try {
    const raw = localStorage.getItem(LEARN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const LearnPage: React.FC<LearnPageProps> = ({
  soundMuted,
  onNavigate,
}) => {
  const logicRef = useRef<GameLogic>(new GameLogic());
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;

  const [trackFilter, setTrackFilter] = useState<'all' | LessonTrack>('all');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    CHESS_LESSONS[0].id
  );
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    loadCompletedLessons()
  );

  const [selectedSquare, setSelectedSquare] = useState<SquareCoord | null>(
    null
  );
  const [validMoves, setValidMoves] = useState<SquareCoord[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [lessonState, setLessonState] = useState<'playing' | 'solved' | 'retry'>(
    'playing'
  );
  const [feedback, setFeedback] = useState<string>('');
  const [boardRevision, setBoardRevision] = useState(0);
  const [lastMoveSquares, setLastMoveSquares] = useState<{
    from: SquareCoord;
    to: SquareCoord;
  } | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
  } | null>(null);

  const activeLesson: ChessLesson =
    CHESS_LESSONS.find((l) => l.id === activeLessonId) || CHESS_LESSONS[0];

  const loadLesson = useCallback((lesson: ChessLesson) => {
    const logic = logicRef.current;
    logic.loadPosition(lesson.placements, lesson.turn, lesson.preHistory || []);
    setSelectedSquare(null);
    setValidMoves([]);
    setShowHint(false);
    setLessonState('playing');
    setFeedback(lesson.objective);
    setLastMoveSquares(null);
    setPendingPromotion(null);
    setBoardRevision((r) => r + 1);
  }, []);

  useEffect(() => {
    loadLesson(activeLesson);
  }, [activeLesson, loadLesson]);

  const markCompleted = (id: string) => {
    setCompletedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(LEARN_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const executeLessonMove = (
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    promotion: PromotionPiece | null = null
  ) => {
    const logic = logicRef.current;
    const outcome = logic.makeMove(fromRow, fromCol, toRow, toCol, promotion);
    if (!outcome.success) return false;

    setSelectedSquare(null);
    setValidMoves([]);
    setLastMoveSquares({
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
    });
    setBoardRevision((r) => r + 1);

    const movedFrom = coordToAlgebraic(fromRow, fromCol);
    const movedTo = coordToAlgebraic(toRow, toCol);
    const matchesTarget =
      movedFrom === activeLesson.solution.from &&
      movedTo === activeLesson.solution.to &&
      (!activeLesson.solution.promotion ||
        promotion === activeLesson.solution.promotion);

    if (matchesTarget) {
      playSound(outcome.inCheck ? 'check' : 'capture', soundMutedRef.current);
      setLessonState('solved');
      setFeedback(activeLesson.successNote);
      markCompleted(activeLesson.id);
    } else {
      playSound('move', soundMutedRef.current);
      setLessonState('retry');
      setFeedback(
        'Legal move, but not the lesson goal! Tap Reset Board or try the Hint.'
      );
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

    const moved = executeLessonMove(fromRow, fromCol, toRow, toCol);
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
    if (lessonState !== 'playing' || pendingPromotion) return;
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
    if (lessonState !== 'playing' || pendingPromotion) {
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
    if (lessonState !== 'playing' || pendingPromotion) return;
    const raw = e.dataTransfer.getData('text/plain');
    if (!raw) return;
    const [r, c] = raw.split(',').map(Number);
    if (Number.isNaN(r) || Number.isNaN(c)) return;
    tryMoveOrSelect(r, c, toRow, toCol);
  };

  const hintFrom = showHint
    ? algebraicToCoord(activeLesson.solution.from)
    : null;
  const hintTo = showHint ? algebraicToCoord(activeLesson.solution.to) : null;

  const visibleLessons =
    trackFilter === 'all'
      ? CHESS_LESSONS
      : CHESS_LESSONS.filter((l) => l.track === trackFilter);

  const currentIdx = CHESS_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const nextLesson = CHESS_LESSONS[(currentIdx + 1) % CHESS_LESSONS.length];

  const board = logicRef.current.boardState;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 md:pb-8 animate-page-enter">
      {/* Header */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-400">
            Interactive Chess Academy
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Learn Chess by Playing
          </h1>
          <p className="text-sm text-slate-300">
            Master special rules, forks, pins, skewers, and checkmate patterns
            directly on the board.
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-xs text-slate-400">Academy Progress</p>
            <p className="text-lg font-bold font-notation text-emerald-400">
              {completedIds.length} / {CHESS_LESSONS.length} Mastered
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/daily');
            }}
            className="min-h-[42px] px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-medium text-slate-100 cursor-pointer whitespace-nowrap"
          >
            Daily Challenge
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Lesson Board */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-3">
          <div className="w-full max-w-[540px] bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-2xl shadow-2xl space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-emerald-400">
                Lesson {activeLesson.order} ·{' '}
                {LESSON_TRACK_LABELS[activeLesson.track]}
              </span>
              {completedIds.includes(activeLesson.id) && (
                <span className="text-emerald-300 font-medium flex items-center gap-1">
                  <i className="fa-solid fa-circle-check" />
                  Mastered
                </span>
              )}
            </div>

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
                  const isHintSquare =
                    (hintFrom?.row === row && hintFrom?.col === col) ||
                    (hintTo?.row === row && hintTo?.col === col);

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
                      {isHintSquare && (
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
                          draggable={lessonState === 'playing'}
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

            {/* Coaching Banner & Controls */}
            <div
              className={`rounded-xl px-4 py-3 border text-xs sm:text-sm ${
                lessonState === 'solved'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : lessonState === 'retry'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-200'
              }`}
            >
              <p className="font-medium">{feedback}</p>
              {showHint && lessonState === 'playing' && (
                <p className="mt-1 text-xs text-amber-300">
                  Hint: {activeLesson.hint}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  setShowHint((prev) => !prev);
                }}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-lightbulb text-amber-400 mr-1.5" />
                {showHint ? 'Hide Hint' : 'Hint'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  loadLesson(activeLesson);
                }}
                className="min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap"
              >
                <i className="fa-solid fa-rotate-left mr-1.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  setActiveLessonId(nextLesson.id);
                }}
                className={`min-h-[42px] text-xs font-semibold rounded-xl cursor-pointer whitespace-nowrap ${
                  lessonState === 'solved'
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200'
                }`}
              >
                Next Lesson
                <i className="fa-solid fa-arrow-right ml-1.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Lesson Curriculum & Active Guide */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2">
            <h2 className="text-lg font-bold text-white">
              {activeLesson.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {activeLesson.summary}
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'fundamentals', label: 'Pieces' },
                  { id: 'tactics', label: 'Tactics' },
                  { id: 'checkmates', label: 'Mates' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSound('ui-click', soundMuted);
                    setTrackFilter(tab.id);
                  }}
                  className={`flex-1 min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                    trackFilter === tab.id
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {visibleLessons.map((lesson) => {
                const isActive = lesson.id === activeLesson.id;
                const isDone = completedIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      playSound('ui-click', soundMuted);
                      setActiveLessonId(lesson.id);
                    }}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                        : 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {lesson.order}. {lesson.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {LESSON_TRACK_LABELS[lesson.track]}
                      </p>
                    </div>
                    <i
                      className={`fa-solid ${
                        isDone
                          ? 'fa-circle-check text-emerald-400'
                          : isActive
                            ? 'fa-play text-emerald-400'
                            : 'fa-chevron-right text-slate-600'
                      } text-xs shrink-0`}
                    />
                  </button>
                );
              })}
            </div>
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
                    executeLessonMove(fromRow, fromCol, toRow, toCol, promo);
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
