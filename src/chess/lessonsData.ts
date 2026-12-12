import type { BoardPlacement, MoveRecord, PieceColor, PromotionPiece } from './gameLogic.ts';

export type LessonTrack = 'fundamentals' | 'tactics' | 'checkmates';

export interface ChessLesson {
  id: string;
  track: LessonTrack;
  order: number;
  title: string;
  summary: string;
  objective: string;
  hint: string;
  successNote: string;
  turn: PieceColor;
  placements: BoardPlacement[];
  preHistory?: MoveRecord[];
  solution: {
    from: string;
    to: string;
    promotion?: PromotionPiece;
  };
}

export const LESSON_TRACK_LABELS: Record<LessonTrack, string> = {
  fundamentals: 'Piece Mastery',
  tactics: 'Tactical Weapons',
  checkmates: 'Checkmate Patterns',
};

export const CHESS_LESSONS: ChessLesson[] = [
  {
    id: 'rook-sweep',
    track: 'fundamentals',
    order: 1,
    title: "The Rook's Rank & File",
    summary:
      'Rooks control open files and ranks, sweeping across the entire board in straight horizontal or vertical lines.',
    objective: 'Capture the undefended Black Rook along the a-file.',
    hint: 'Select your Rook on a1 and slide straight up the a-file to a7.',
    successNote: 'Clean sweep! Always look for open files to activate your Rooks.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'a1', piece: 'wR' },
      { square: 'h8', piece: 'bK' },
      { square: 'a7', piece: 'bR' },
    ],
    solution: { from: 'a1', to: 'a7' },
  },
  {
    id: 'bishop-diagonal',
    track: 'fundamentals',
    order: 2,
    title: "The Bishop's Long Diagonal",
    summary:
      'A Bishop glides across same-colored squares diagonally and shines brightest when central diagonals are wide open.',
    objective: 'Capture the Black Pawn hiding at the far end of the diagonal.',
    hint: 'Move your Bishop from c1 all the way to h6.',
    successNote: 'Bullseye! Long-range Bishops can strike targets from across the board.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'c1', piece: 'wB' },
      { square: 'a8', piece: 'bK' },
      { square: 'h6', piece: 'bP' },
    ],
    solution: { from: 'c1', to: 'h6' },
  },
  {
    id: 'castling-safety',
    track: 'fundamentals',
    order: 3,
    title: 'Castling & King Safety',
    summary:
      'Castling moves your King two squares toward a Rook while bringing the Rook toward the center in a single turn.',
    objective: 'Castle kingside (O-O) to tuck your King safely behind its pawns.',
    hint: 'Select your King on e1 and tap g1 to castle kingside.',
    successNote: 'King secured and Rook activated in one smart move!',
    turn: 'white',
    placements: [
      { square: 'e1', piece: 'wK' },
      { square: 'h1', piece: 'wR' },
      { square: 'f2', piece: 'wP' },
      { square: 'g2', piece: 'wP' },
      { square: 'h2', piece: 'wP' },
      { square: 'e8', piece: 'bK' },
      { square: 'a8', piece: 'bR' },
    ],
    solution: { from: 'e1', to: 'g1' },
  },
  {
    id: 'en-passant',
    track: 'fundamentals',
    order: 4,
    title: 'En Passant Capture',
    summary:
      'When an enemy pawn advances two squares right beside yours, you may capture it "in passing" on your very next move.',
    objective: 'Black just played d7-d5. Capture the Black Pawn en passant.',
    hint: 'Move your Pawn from e5 diagonally to d6.',
    successNote: 'Spot on! En passant is only legal immediately after the two-square pawn advance.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'e5', piece: 'wP' },
      { square: 'g8', piece: 'bK' },
      { square: 'd5', piece: 'bP' },
      { square: 'a7', piece: 'bP' },
    ],
    preHistory: [
      {
        piece: 'bP',
        from: { fromRow: 1, fromCol: 3 },
        to: { toRow: 3, toCol: 3 },
        captured: null,
      },
    ],
    solution: { from: 'e5', to: 'd6' },
  },
  {
    id: 'knight-fork',
    track: 'tactics',
    order: 5,
    title: 'The Royal Knight Fork',
    summary:
      'Knights leap in an L-shape and can attack two high-value pieces simultaneously while checking the King.',
    objective: 'Fork both the Black King and Black Queen with a single Knight jump.',
    hint: 'Jump your Knight from e4 to d6 to check e8 and attack c8.',
    successNote: 'Royal Fork! Black must move the King, losing the Queen on c8.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'e4', piece: 'wN' },
      { square: 'e8', piece: 'bK' },
      { square: 'c8', piece: 'bQ' },
    ],
    solution: { from: 'e4', to: 'd6' },
  },
  {
    id: 'absolute-pin',
    track: 'tactics',
    order: 6,
    title: 'The Absolute Pin',
    summary:
      'A pinned piece cannot legally move because doing so would expose its own King to check.',
    objective: 'Pin the Black Rook directly against the Black King.',
    hint: 'Slide your Bishop from f1 to b5, backed up by your pawn on a4.',
    successNote: 'Frozen! The Rook on d7 cannot move away without leaving the King in check.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'f1', piece: 'wB' },
      { square: 'a4', piece: 'wP' },
      { square: 'e8', piece: 'bK' },
      { square: 'd7', piece: 'bR' },
    ],
    solution: { from: 'f1', to: 'b5' },
  },
  {
    id: 'skewer-file',
    track: 'tactics',
    order: 7,
    title: 'The File Skewer',
    summary:
      'A skewer is a reverse pin: you attack the King first so it must step aside, exposing a valuable piece behind it.',
    objective: 'Skewer the Black King and the Black Queen on the e-file.',
    hint: 'Swing your Rook from a1 to e1 to check the King on e5.',
    successNote: 'Deadly skewer! Once the King moves off the e-file, the Queen falls.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'a1', piece: 'wR' },
      { square: 'e5', piece: 'bK' },
      { square: 'e8', piece: 'bQ' },
    ],
    solution: { from: 'a1', to: 'e1' },
  },
  {
    id: 'discovered-check',
    track: 'tactics',
    order: 8,
    title: 'Discovered Check Attack',
    summary:
      'Moving one piece out of the line of another uncovers a surprise check while the moving piece strikes another target.',
    objective: 'Deliver a discovered check with your Rook while attacking the Black Queen.',
    hint: 'Jump your Knight from e4 to c5 to attack b7 and uncover your Rook on e1.',
    successNote: 'Double trouble! Black must answer the Rook check while losing the Queen.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'e1', piece: 'wR' },
      { square: 'e4', piece: 'wN' },
      { square: 'e8', piece: 'bK' },
      { square: 'd7', piece: 'bP' },
      { square: 'b7', piece: 'bQ' },
    ],
    solution: { from: 'e4', to: 'c5' },
  },
  {
    id: 'back-rank-mate',
    track: 'checkmates',
    order: 9,
    title: 'Back Rank Checkmate',
    summary:
      'When a castled King is boxed in by its own unmoved pawns, a Rook or Queen on the back rank delivers instant checkmate.',
    objective: 'Deliver checkmate in one move on the 8th rank.',
    hint: 'Launch your Rook from d1 straight to d8.',
    successNote: 'Checkmate! Always create "luft" (breathing room) for your own King.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'd1', piece: 'wR' },
      { square: 'g8', piece: 'bK' },
      { square: 'f7', piece: 'bP' },
      { square: 'g7', piece: 'bP' },
      { square: 'h7', piece: 'bP' },
    ],
    solution: { from: 'd1', to: 'd8' },
  },
  {
    id: 'pawn-promotion',
    track: 'checkmates',
    order: 10,
    title: 'Promotion Checkmate',
    summary:
      'When a pawn reaches the 8th rank, it transforms into a Queen, Rook, Bishop, or Knight — often winning on the spot.',
    objective: 'Advance your f7 pawn and promote to a Queen for checkmate.',
    hint: 'Push your pawn from f7 to f8 and choose the Queen.',
    successNote: 'Long live the Queen! Passed pawns become lethal weapons in endgames.',
    turn: 'white',
    placements: [
      { square: 'g6', piece: 'wK' },
      { square: 'f7', piece: 'wP' },
      { square: 'h8', piece: 'bK' },
      { square: 'a7', piece: 'bP' },
    ],
    solution: { from: 'f7', to: 'f8', promotion: 'Q' },
  },
  {
    id: 'queen-kiss-mate',
    track: 'checkmates',
    order: 11,
    title: 'Supported Queen Mate',
    summary:
      'With your King guarding the escape squares and supporting the Queen up close, the enemy King has nowhere left to run.',
    objective: 'Place your Queen directly beside the Black King for checkmate.',
    hint: 'Move your Queen from c7 to g7, protected by your King on g6.',
    successNote: 'Clean finish! The King and Queen work as an unstoppable endgame duo.',
    turn: 'white',
    placements: [
      { square: 'g6', piece: 'wK' },
      { square: 'c7', piece: 'wQ' },
      { square: 'h8', piece: 'bK' },
      { square: 'a7', piece: 'bP' },
    ],
    solution: { from: 'c7', to: 'g7' },
  },
  {
    id: 'smothered-mate',
    track: 'checkmates',
    order: 12,
    title: 'Smothered Knight Mate',
    summary:
      'A Knight can deliver checkmate all by itself when the enemy King is completely surrounded by its own army.',
    objective: 'Jump your Knight to deliver checkmate on the cornered King.',
    hint: 'Hop your Knight from e5 to f7.',
    successNote: 'Masterful! Only the Knight can jump over blockers to deliver a smothered mate.',
    turn: 'white',
    placements: [
      { square: 'g1', piece: 'wK' },
      { square: 'e5', piece: 'wN' },
      { square: 'h8', piece: 'bK' },
      { square: 'g8', piece: 'bR' },
      { square: 'g7', piece: 'bP' },
      { square: 'h7', piece: 'bP' },
    ],
    solution: { from: 'e5', to: 'f7' },
  },
];
