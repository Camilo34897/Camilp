import React, { useEffect } from 'react';
import { GameMode } from '../types';
import { playSound } from '../utils/audio';

interface EndGameScreenProps {
  score: number;
  gameMode: GameMode | null;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  isPlayAgainDisabled?: boolean;
  isNewHighScore: boolean;
}

const EndGameScreen: React.FC<EndGameScreenProps> = ({ score, gameMode, onPlayAgain, onBackToMenu, isPlayAgainDisabled, isNewHighScore }) => {
  const formattedScore = new Intl.NumberFormat().format(score);
  
  useEffect(() => {
    playSound('gameOver');
    if (isNewHighScore) {
      setTimeout(() => playSound('success'), 500);
    }
  }, [isNewHighScore]);

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full">
      <div className="bg-gray-800/50 backdrop-blur-md rounded-lg shadow-xl w-full max-w-md text-center p-8 border-2 border-emerald-500">
        <h2 className="text-4xl font-bold text-emerald-400 mb-4">Puntuación Final</h2>
        
        <div className="flex justify-center text-white text-lg mb-8">
          <div>
            <p className="text-gray-400">Puntuación Total</p>
            <p className="text-4xl font-bold">{formattedScore}</p>
          </div>
        </div>

        {isNewHighScore && (
          <div className="mb-6 p-3 bg-amber-600/20 border border-amber-500 rounded-lg animate-fade-in">
            <h3 className="text-lg font-bold text-amber-400">¡Nueva Puntuación Alta!</h3>
            <p className="text-amber-200">¡Tu puntuación ha sido guardada en la clasificación!</p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <button 
            onClick={() => { playSound('confirm'); onPlayAgain(); }} 
            disabled={isPlayAgainDisabled}
            className="w-full py-3 text-lg font-bold text-white uppercase rounded-md transition-all duration-300 bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-400 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-gray-600"
            title={isPlayAgainDisabled ? "Ya completaste el desafío de hoy" : "Jugar de nuevo"}
          >
            Jugar de Nuevo
          </button>
          <button onClick={() => { playSound('click'); onBackToMenu(); }} className="w-full py-3 text-lg font-bold text-white uppercase rounded-md transition-all duration-300 bg-gray-600 hover:bg-gray-500 focus:outline-none focus:ring-4 focus:ring-gray-400">
            Menú Principal
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default EndGameScreen;
