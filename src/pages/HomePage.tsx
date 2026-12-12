import React from 'react';
import { playSound } from '../chess/sounds.ts';

interface HomePageProps {
  username: string;
  soundMuted: boolean;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  username,
  soundMuted,
  onNavigate,
}) => {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold mb-4">Welcome, {username}!</h1>
      <p className="text-lg text-gray-400 mb-8">
        Choose a game mode to start playing.
      </p>

      <div className="flex flex-col md:flex-row justify-center items-center gap-6">
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className="w-full md:w-1/3 bg-[#2d3748] border border-[#4a5568] p-8 rounded-lg shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer text-center"
        >
          <div className="text-6xl text-green-400 mb-4">
            <i className="fa-solid fa-robot" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Play vs. Robot</h2>
          <p className="text-gray-400">
            Challenge our AI opponent. Good luck!
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=hotseat');
          }}
          className="w-full md:w-1/3 bg-[#2d3748] border border-[#4a5568] p-8 rounded-lg shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer text-center"
        >
          <div className="text-6xl text-blue-400 mb-4">
            <i className="fa-solid fa-user-friends" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Play vs. Human</h2>
          <p className="text-gray-400">
            Play against a friend on the same device.
          </p>
        </button>
      </div>

      <div className="mt-12">
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/profile');
          }}
          className="text-green-400 hover:text-green-300 font-semibold transition-colors cursor-pointer"
        >
          View My Profile &amp; Game History{' '}
          <i className="fa-solid fa-arrow-right ml-1" />
        </button>
      </div>
    </div>
  );
};
