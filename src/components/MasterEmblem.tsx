import React from 'react';
import type { ChessMaster } from '../chess/masters.ts';

interface MasterEmblemProps {
  master: ChessMaster;
  size?: 'sm' | 'md' | 'lg';
}

export const MasterEmblem: React.FC<MasterEmblemProps> = ({
  master,
  size = 'md',
}) => {
  const dims =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg text-xs'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl text-base'
        : 'w-11 h-11 rounded-xl text-sm';

  return (
    <div
      className={`${dims} relative shrink-0 flex items-center justify-center font-display font-bold text-white border border-slate-700/80 bg-gradient-to-br ${master.bgTint} overflow-hidden shadow-inner`}
      style={{
        boxShadow: `inset 0 0 0 1px ${master.accentColor}40`,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 40 40"
        className="absolute inset-0 w-full h-full opacity-20"
        fill="none"
      >
        <path
          d="M20 4L34 12V28L20 36L6 28V12L20 4Z"
          stroke={master.accentColor}
          strokeWidth="1.5"
        />
      </svg>
      <span className="relative z-10 tracking-tight">{master.monogram}</span>
      <span
        className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3.5 h-0.5 rounded-sm"
        style={{ backgroundColor: master.accentColor }}
      />
    </div>
  );
};
