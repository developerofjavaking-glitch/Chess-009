import React from 'react';
import { playSound } from '../chess/sounds.ts';

interface NavbarProps {
  isLoggedIn: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isLoggedIn,
  soundMuted,
  onToggleSound,
  onNavigate,
  onLogout,
}) => {
  return (
    <nav className="bg-gray-900 p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/');
          }}
          className="text-2xl font-bold text-white tracking-wider cursor-pointer"
        >
          <i className="fa-solid fa-chess mr-2" />
          CheckMate Web
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleSound();
            }}
            aria-label={soundMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={soundMuted ? 'Unmute sounds' : 'Mute sounds'}
            className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium cursor-pointer"
          >
            <i
              className={`fa-solid ${
                soundMuted ? 'fa-volume-xmark text-red-400' : 'fa-volume-high text-green-400'
              }`}
            />
          </button>
          {isLoggedIn && (
            <>
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate('/profile');
                }}
                className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium cursor-pointer"
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onLogout();
                }}
                className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium cursor-pointer"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};
