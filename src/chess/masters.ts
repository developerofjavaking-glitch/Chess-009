import type { MasterId, MasterStyleCategory } from '../types.ts';

export interface MasterAIWeights {
  searchDepth: 1 | 2;
  aggression: number; // Bonus for checks & moves toward White's king
  centerControl: number; // Bonus for occupying/attacking central squares
  development: number; // Bonus for advancing Knights/Bishops off back rank
  knightOutpost: number; // Extra affinity for active Knights
  queenActivity: number; // Tendency to bring Queen into play early/actively
  simplification: number; // Extra value for avoiding messy imbalances or valuing solid structure
  pawnStorm: number; // Bonus for pushing pawns forward
  randomness: number; // Small variance among top candidate moves
  openingReplies: Record<string, string[]>; // Black move replies keyed by White's move 1 (e.g. 'e2e4': ['c7c5'])
}

export interface ChessMaster {
  id: MasterId;
  name: string;
  monogram: string;
  country: string;
  rating: number;
  era: string;
  nickname: string;
  category: MasterStyleCategory;
  styleLabel: string;
  signatureOpening: string;
  description: string;
  strengths: string[];
  accentColor: string;
  bgTint: string;
  pieceIcon: 'crown' | 'knight' | 'queen' | 'rook' | 'bishop';
  ai: MasterAIWeights;
}

export const CHESS_MASTERS: ChessMaster[] = [
  {
    id: 'carlsen',
    name: 'Magnus Carlsen',
    monogram: 'MC',
    country: 'Norway',
    rating: 2882,
    era: 'Modern Era',
    nickname: 'The Endgame Virtuoso',
    category: 'positional',
    styleLabel: 'Positional Squeeze',
    signatureOpening: 'Ruy Lopez & Queen’s Gambit',
    description:
      'Applies steady positional pressure from move one, avoids unnecessary weaknesses, and squeezes advantages out of quiet endgames.',
    strengths: ['Endgame Technique', 'Center Control', 'Zero Blunders'],
    accentColor: '#10b981',
    bgTint: 'from-emerald-500/20 to-slate-900',
    pieceIcon: 'crown',
    ai: {
      searchDepth: 2,
      aggression: 0.6,
      centerControl: 2.0,
      development: 1.6,
      knightOutpost: 0.7,
      queenActivity: 0.3,
      simplification: 1.4,
      pawnStorm: 0.4,
      randomness: 0.15,
      openingReplies: {
        e2e4: ['e7e5', 'c7c5'],
        d2d4: ['g8f6', 'd7d5'],
        c2c4: ['e7e5', 'g8f6'],
      },
    },
  },
  {
    id: 'tal',
    name: 'Mikhail Tal',
    monogram: 'MT',
    country: 'Latvia',
    rating: 2705,
    era: '1960 World Champion',
    nickname: 'The Magician from Riga',
    category: 'aggressive',
    styleLabel: 'Sacrificial Attack',
    signatureOpening: 'Sicilian Najdorf & King’s Indian',
    description:
      'Hunts the enemy king relentlessly with bold tactical fireworks, checks, and aggressive piece launches into open lines.',
    strengths: ['King Hunts', 'Sharp Tactics', 'Fearless Initiative'],
    accentColor: '#f59e0b',
    bgTint: 'from-amber-500/20 to-slate-900',
    pieceIcon: 'queen',
    ai: {
      searchDepth: 2,
      aggression: 3.4,
      centerControl: 1.5,
      development: 2.1,
      knightOutpost: 1.4,
      queenActivity: 1.6,
      simplification: 0.1,
      pawnStorm: 1.5,
      randomness: 0.55,
      openingReplies: {
        e2e4: ['c7c5'],
        d2d4: ['g8f6'],
        c2c4: ['g8f6'],
      },
    },
  },
  {
    id: 'kasparov',
    name: 'Garry Kasparov',
    monogram: 'GK',
    country: 'Russia',
    rating: 2851,
    era: '1985–2000 Champion',
    nickname: 'Dynamic Domination',
    category: 'aggressive',
    styleLabel: 'Relentless Pressure',
    signatureOpening: 'Sicilian Scheveningen & Grünfeld',
    description:
      'Combines explosive central domination with rapid piece mobilization, demanding maximum energy on every square.',
    strengths: ['Dynamic Openings', 'Central Energy', 'Kingside Storm'],
    accentColor: '#ef4444',
    bgTint: 'from-red-500/20 to-slate-900',
    pieceIcon: 'rook',
    ai: {
      searchDepth: 2,
      aggression: 2.5,
      centerControl: 2.4,
      development: 2.2,
      knightOutpost: 1.0,
      queenActivity: 1.0,
      simplification: 0.4,
      pawnStorm: 1.2,
      randomness: 0.25,
      openingReplies: {
        e2e4: ['c7c5', 'e7e5'],
        d2d4: ['g8f6'],
        c2c4: ['c7c5'],
      },
    },
  },
  {
    id: 'fischer',
    name: 'Bobby Fischer',
    monogram: 'BF',
    country: 'United States',
    rating: 2785,
    era: '1972 World Champion',
    nickname: 'Crystal Precision',
    category: 'tactical',
    styleLabel: 'Classical Clarity',
    signatureOpening: 'Ruy Lopez & Sicilian Poisoned Pawn',
    description:
      'Plays clean, uncompromising classical chess where every bishop diagonal and central outpost works at peak efficiency.',
    strengths: ['Bishop Activity', 'Tactical Calculation', 'Pure Logic'],
    accentColor: '#38bdf8',
    bgTint: 'from-sky-500/20 to-slate-900',
    pieceIcon: 'bishop',
    ai: {
      searchDepth: 2,
      aggression: 1.4,
      centerControl: 2.3,
      development: 2.0,
      knightOutpost: 0.8,
      queenActivity: 0.6,
      simplification: 1.0,
      pawnStorm: 0.7,
      randomness: 0.1,
      openingReplies: {
        e2e4: ['c7c5'],
        d2d4: ['g8f6'],
        c2c4: ['g8f6'],
      },
    },
  },
  {
    id: 'polgar',
    name: 'Judit Polgar',
    monogram: 'JP',
    country: 'Hungary',
    rating: 2735,
    era: 'All-Time #1 Woman GM',
    nickname: 'Fearless Tactician',
    category: 'aggressive',
    styleLabel: 'Direct Counterattack',
    signatureOpening: 'Sicilian Defense & King’s Indian',
    description:
      'Never settles for passive defense—launches sharp tactical counterstrikes and targets the opposing king as soon as lines open.',
    strengths: ['Counterattacking', 'Open Files', 'Tactical Vision'],
    accentColor: '#fb7185',
    bgTint: 'from-rose-500/20 to-slate-900',
    pieceIcon: 'queen',
    ai: {
      searchDepth: 2,
      aggression: 2.8,
      centerControl: 1.7,
      development: 1.9,
      knightOutpost: 1.1,
      queenActivity: 1.3,
      simplification: 0.3,
      pawnStorm: 1.1,
      randomness: 0.35,
      openingReplies: {
        e2e4: ['c7c5'],
        d2d4: ['g8f6'],
        c2c4: ['e7e5'],
      },
    },
  },
  {
    id: 'capablanca',
    name: 'Jose Raul Capablanca',
    monogram: 'JC',
    country: 'Cuba',
    rating: 2725,
    era: '1921 World Champion',
    nickname: 'The Chess Machine',
    category: 'positional',
    styleLabel: 'Effortless Harmony',
    signatureOpening: 'Queen’s Gambit Declined',
    description:
      'Turns complex middlegames into crystal-clear positions through clean exchanges, healthy pawn structure, and rapid development.',
    strengths: ['Piece Harmony', 'Clean Exchanges', 'Endgame Mastery'],
    accentColor: '#2dd4bf',
    bgTint: 'from-teal-500/20 to-slate-900',
    pieceIcon: 'crown',
    ai: {
      searchDepth: 2,
      aggression: 0.5,
      centerControl: 1.8,
      development: 1.8,
      knightOutpost: 0.6,
      queenActivity: 0.2,
      simplification: 1.8,
      pawnStorm: 0.3,
      randomness: 0.2,
      openingReplies: {
        e2e4: ['e7e5'],
        d2d4: ['d7d5'],
        c2c4: ['e7e5'],
      },
    },
  },
  {
    id: 'anand',
    name: 'Viswanathan Anand',
    monogram: 'VA',
    country: 'India',
    rating: 2817,
    era: '5-Time World Champion',
    nickname: 'The Lightning Kid',
    category: 'tactical',
    styleLabel: 'Speed & Precision',
    signatureOpening: 'Semi-Slav & Berlin Defense',
    description:
      'Spots hidden tactical combinations in a flash while maintaining smooth classical coordination across all pieces.',
    strengths: ['Fast Counterplay', 'Piece Coordination', 'Universal Style'],
    accentColor: '#fb923c',
    bgTint: 'from-orange-500/20 to-slate-900',
    pieceIcon: 'bishop',
    ai: {
      searchDepth: 2,
      aggression: 1.7,
      centerControl: 2.1,
      development: 2.0,
      knightOutpost: 1.0,
      queenActivity: 0.8,
      simplification: 0.9,
      pawnStorm: 0.8,
      randomness: 0.25,
      openingReplies: {
        e2e4: ['e7e5', 'c7c5'],
        d2d4: ['d7d5', 'g8f6'],
        c2c4: ['e7e5'],
      },
    },
  },
  {
    id: 'nakamura',
    name: 'Hikaru Nakamura',
    monogram: 'HN',
    country: 'United States',
    rating: 2816,
    era: 'Modern Blitz Legend',
    nickname: 'Blitz Trickster',
    category: 'tactical',
    styleLabel: 'Resourceful Tricks',
    signatureOpening: 'King’s Indian & Modern Counterplay',
    description:
      'Sets sneaky tactical traps with nimble knights, thrives in complicated skirmishes, and never stops creating counterplay.',
    strengths: ['Knight Tricks', 'Complicated Positions', 'Relentless Defense'],
    accentColor: '#a78bfa',
    bgTint: 'from-violet-500/20 to-slate-900',
    pieceIcon: 'knight',
    ai: {
      searchDepth: 2,
      aggression: 2.0,
      centerControl: 1.6,
      development: 1.7,
      knightOutpost: 1.9,
      queenActivity: 1.1,
      simplification: 0.5,
      pawnStorm: 1.0,
      randomness: 0.45,
      openingReplies: {
        e2e4: ['c7c5', 'e7e5'],
        d2d4: ['g8f6'],
        c2c4: ['g7g6'],
      },
    },
  },
];

export function getMasterById(id?: string | null): ChessMaster | null {
  if (!id) return null;
  return CHESS_MASTERS.find((m) => m.id === id) || null;
}
