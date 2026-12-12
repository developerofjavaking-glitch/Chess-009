import React, { useState } from 'react';

interface ChessKidLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const ChessKidLogo: React.FC<ChessKidLogoProps> = ({
  size = 'md',
  showWordmark = true,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const dimensionClass =
    size === 'lg'
      ? 'w-16 h-16 rounded-2xl'
      : size === 'sm'
        ? 'w-8 h-8 rounded-lg'
        : 'w-10 h-10 rounded-xl';

  const textClass =
    size === 'lg'
      ? 'text-3xl font-bold tracking-tight'
      : size === 'sm'
        ? 'text-lg font-bold tracking-tight'
        : 'text-xl font-bold tracking-tight';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <span
        className={`${dimensionClass} overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 shadow-sm`}
      >
        {!imgFailed ? (
          <img
            src="/chesskid-logo.jpg"
            alt="ChessKid emblem"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 64 64"
            className="w-3/4 h-3/4"
            aria-hidden="true"
          >
            <path
              d="M22 18l5 4 5-6 5 6 5-4-2 8H24l-2-8z"
              fill="#fbbf24"
            />
            <path
              d="M24 29h15c2 0 4 1.8 4 4v2l-5 1.5c1.5 2.5 2 6 1.5 10.5H23c0-4.5 1.5-8 4-10.5l-5-1.5v-2.5c0-2 1-3.5 2-3.5z"
              fill="#10b981"
            />
            <rect x="21" y="48" width="22" height="4" rx="1.5" fill="#fbbf24" />
          </svg>
        )}
      </span>
      {showWordmark && (
        <span className={`${textClass} font-display text-white`}>
          Chess<span className="text-emerald-400">Kid</span>
        </span>
      )}
    </span>
  );
};
