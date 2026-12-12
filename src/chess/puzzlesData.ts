import type { BoardPlacement, PieceColor, PromotionPiece } from './gameLogic.ts';

export interface PuzzleStep {
  from: string;
  to: string;
  promotion?: PromotionPiece;
  reply?: {
    from: string;
    to: string;
    promotion?: PromotionPiece;
  };
}

export interface DailyPuzzle {
  id: string;
  title: string;
  theme: string;
  difficulty: 'Warmup' | 'Intermediate' | 'Master';
  prompt: string;
  hint: string;
  turn: PieceColor;
  placements: BoardPlacement[];
  steps: PuzzleStep[];
}

export const DAILY_PUZZLES: DailyPuzzle[] = [
  {
    id: 'arabian-mate',
    title: 'The Arabian Checkmate',
    theme: 'Mate in 1 · Rook & Knight',
    difficulty: 'Warmup',
    prompt: 'White to move and deliver checkmate in 1.',
    hint: 'Your Knight on f6 guards g8—bring your Rook straight to the corner!',
    turn: 'white',
    placements: [
      { square: 'c1', piece: 'wK' },
      { square: 'f6', piece: 'wN' },
      { square: 'b7', piece: 'wR' },
      { square: 'h8', piece: 'bK' },
      { square: 'a6', piece: 'bP' },
    ],
    steps: [{ from: 'b7', to: 'h7' }],
  },
  {
    id: 'phili-legacy',
    title: "Philidor's Legacy",
    theme: 'Mate in 2 · Queen Sacrifice',
    difficulty: 'Master',
    prompt: 'White to move and force a smothered checkmate in 2 moves.',
    hint: 'Sacrifice your Queen on g8 while protected by your Knight on h6.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'b3', piece: 'wQ' },
      { square: 'h6', piece: 'wN' },
      { square: 'h8', piece: 'bK' },
      { square: 'a8', piece: 'bR' },
      { square: 'g7', piece: 'bP' },
      { square: 'h7', piece: 'bP' },
    ],
    steps: [
      {
        from: 'b3',
        to: 'g8',
        reply: { from: 'a8', to: 'g8' },
      },
      { from: 'h6', to: 'f7' },
    ],
  },
  {
    id: 'opera-mate',
    title: "Morphy's Opera Mate",
    theme: 'Mate in 1 · Rook & Bishop',
    difficulty: 'Warmup',
    prompt: 'White to move and finish the game with a classic Opera Mate.',
    hint: 'Your Bishop on g5 guards d8—send the Rook to the back rank.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'd1', piece: 'wR' },
      { square: 'g5', piece: 'wB' },
      { square: 'e8', piece: 'bK' },
      { square: 'f8', piece: 'bB' },
      { square: 'f7', piece: 'bP' },
    ],
    steps: [{ from: 'd1', to: 'd8' }],
  },
  {
    id: 'back-rank-decoy',
    title: 'Back Rank Deflection',
    theme: 'Mate in 2 · Decoy Sacrifice',
    difficulty: 'Intermediate',
    prompt: 'White to move and force checkmate in 2.',
    hint: 'Sacrifice your Rook on e8 so your Queen can recapture for mate.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'e2', piece: 'wR' },
      { square: 'e1', piece: 'wQ' },
      { square: 'g8', piece: 'bK' },
      { square: 'c8', piece: 'bR' },
      { square: 'f7', piece: 'bP' },
      { square: 'g7', piece: 'bP' },
      { square: 'h7', piece: 'bP' },
    ],
    steps: [
      {
        from: 'e2',
        to: 'e8',
        reply: { from: 'c8', to: 'e8' },
      },
      { from: 'e1', to: 'e8' },
    ],
  },
  {
    id: 'anastasia-mate',
    title: "Anastasia's Trap",
    theme: 'Mate in 1 · Rook & Knight',
    difficulty: 'Intermediate',
    prompt: 'White to move and deliver checkmate in 1 on the h-file.',
    hint: 'Your Knight on e7 seals g8 and g6—bring your Rook onto the h-file.',
    turn: 'white',
    placements: [
      { square: 'b1', piece: 'wK' },
      { square: 'e7', piece: 'wN' },
      { square: 'a4', piece: 'wR' },
      { square: 'h7', piece: 'bK' },
      { square: 'g7', piece: 'bP' },
    ],
    steps: [{ from: 'a4', to: 'h4' }],
  },
  {
    id: 'battery-strike',
    title: 'Diagonal Battery Mate',
    theme: 'Mate in 1 · Queen & Bishop',
    difficulty: 'Warmup',
    prompt: 'White to move and checkmate on the long diagonal.',
    hint: 'Your Bishop on b2 backs up the g7 square for your Queen.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'b2', piece: 'wB' },
      { square: 'd4', piece: 'wQ' },
      { square: 'g8', piece: 'bK' },
      { square: 'f8', piece: 'bR' },
      { square: 'f7', piece: 'bP' },
      { square: 'h7', piece: 'bP' },
    ],
    steps: [{ from: 'd4', to: 'g7' }],
  },
  {
    id: 'bodens-mate',
    title: "Boden's Criss-Cross",
    theme: 'Mate in 1 · Double Bishops',
    difficulty: 'Intermediate',
    prompt: 'White to move and finish with intersecting Bishops.',
    hint: 'Swing your e2 Bishop to a6 to slice across c8.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'e2', piece: 'wB' },
      { square: 'g3', piece: 'wB' },
      { square: 'c8', piece: 'bK' },
      { square: 'd8', piece: 'bR' },
      { square: 'd7', piece: 'bP' },
    ],
    steps: [{ from: 'e2', to: 'a6' }],
  },
  {
    id: 'queen-knight-punch',
    title: 'Knight-Supported Queen Mate',
    theme: 'Mate in 1 · Capture Checkmate',
    difficulty: 'Warmup',
    prompt: 'White to move and shatter the castled fortress in 1 move.',
    hint: 'Take the g7 pawn with your Queen—your Knight on f5 protects it.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'f5', piece: 'wN' },
      { square: 'd4', piece: 'wQ' },
      { square: 'h8', piece: 'bK' },
      { square: 'g7', piece: 'bP' },
      { square: 'h7', piece: 'bP' },
    ],
    steps: [{ from: 'd4', to: 'g7' }],
  },
  {
    id: 'promotion-finish',
    title: 'Coronation Checkmate',
    theme: 'Mate in 1 · Pawn Promotion',
    difficulty: 'Warmup',
    prompt: 'White to move and promote the pawn to win immediately.',
    hint: 'Push c7 to c8 and promote to a Queen.',
    turn: 'white',
    placements: [
      { square: 'b6', piece: 'wK' },
      { square: 'c7', piece: 'wP' },
      { square: 'a8', piece: 'bK' },
    ],
    steps: [{ from: 'c7', to: 'c8', promotion: 'Q' }],
  },
  {
    id: 'rook-bishop-corner',
    title: 'Corner Fortress Breach',
    theme: 'Mate in 1 · Back Rank Pinpoint',
    difficulty: 'Intermediate',
    prompt: 'White to move and checkmate the trapped King on h8.',
    hint: 'Your Bishop on b2 controls g7—drive your Rook up to d8.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'b2', piece: 'wB' },
      { square: 'd1', piece: 'wR' },
      { square: 'h8', piece: 'bK' },
      { square: 'h7', piece: 'bP' },
    ],
    steps: [{ from: 'd1', to: 'd8' }],
  },
  {
    id: 'epaulette-mate',
    title: 'The Epaulette Mate',
    theme: 'Mate in 1 · Queen Central Check',
    difficulty: 'Warmup',
    prompt: "The enemy King's own Rooks block both escape squares. Deliver mate!",
    hint: 'Bring your Queen straight to e6.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'c4', piece: 'wQ' },
      { square: 'e8', piece: 'bK' },
      { square: 'd8', piece: 'bR' },
      { square: 'f8', piece: 'bR' },
      { square: 'a7', piece: 'bP' },
    ],
    steps: [{ from: 'c4', to: 'e6' }],
  },
  {
    id: 'damiano-mate',
    title: "Damiano's Checkmate",
    theme: 'Mate in 2 · Rook & Queen',
    difficulty: 'Master',
    prompt: 'White to move and force mate in 2 against the cornered King.',
    hint: 'First check with your Rook on h8 to force the King to capture it!',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'h4', piece: 'wR' },
      { square: 'd7', piece: 'wQ' },
      { square: 'g6', piece: 'wP' },
      { square: 'g8', piece: 'bK' },
      { square: 'f8', piece: 'bR' },
      { square: 'a7', piece: 'bP' },
    ],
    steps: [
      {
        from: 'h4',
        to: 'h8',
        reply: { from: 'g8', to: 'h8' },
      },
      { from: 'd7', to: 'h7' },
    ],
  },
];

export function getDailyPuzzleIndex(date: Date = new Date()): number {
  const utcDay = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  return Math.abs(utcDay) % DAILY_PUZZLES.length;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
