import React, { useEffect, useMemo } from 'react';
import { Guess, Location, GameMode } from '../types';
import { playSound } from '../utils/audio';

interface ScoreModalProps {
  guess: Guess;
  actual: Location;
  onNextRound: () => void;
  round: number;
  maxRounds: number;
  gameMode: GameMode | null;
  isTimeUp?: boolean;
}

const ScoreModal: React.FC<ScoreModalProps> = ({ guess, onNextRound, round, maxRounds, gameMode, isTimeUp }) => {
  useEffect(() => {
    if (isTimeUp) {
      playSound('failure');
      return;
    }
    if (guess.points > 4000) {
      playSound('success');
    } else if (guess.points < 1000 || (guess.livesLost && guess.livesLost > 0)) {
      playSound('failure');
    }
  }, [guess.points, guess.livesLost, isTimeUp]);
  
  const formattedDistance = useMemo(() => {
    if (guess.distance < 1) {
      return `${(guess.distance * 1000).toFixed(0)} m`;
    }
    return `${guess.distance.toFixed(2)} km`;
  }, [guess.distance]);

  const formattedPoints = useMemo(() => {
    return new Intl.NumberFormat().format(guess.points);
  }, [guess.points]);

  const getButtonText = () => {
    if (gameMode === GameMode.RANDOM) {
      return "Siguiente Ronda";
    }
    const isLastRound = round >= maxRounds;
    return isLastRound ? "Ver Puntuación Final" : "Siguiente Ronda";
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className={`bg-gray-800 rounded-lg shadow-xl w-full max-w-md text-center p-8 border-2 ${isTimeUp ? 'border-red-500' : 'border-emerald-500'} animate-fade-in`}>
        <h2 className={`text-3xl font-bold ${isTimeUp ? 'text-red-400' : 'text-emerald-400'}`}>
           {isTimeUp ? '¡Se acabó el tiempo!' : '¡Ronda Completada!'}
        </h2>
        
        {isTimeUp ? (
           <p className="text-xl text-gray-300 my-6">No has conseguido puntos en esta ronda.</p>
        ) : (
          <>
            {guess.livesLost && guess.livesLost > 0 && (
              <p className="text-red-500 text-xl font-bold mt-4 animate-pulse">
                ¡Perdiste {guess.livesLost} vida!
              </p>
            )}
            <div className="my-6 space-y-4">
              <div>
                <p className="text-gray-400 text-sm uppercase">Distancia al objetivo</p>
                <p className="text-4xl font-bold text-white">{formattedDistance}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm uppercase">Puntos obtenidos</p>
                <p className="text-4xl font-bold text-white">
                  +{formattedPoints}
                </p>
              </div>
            </div>
          </>
        )}
        
        <button
          onClick={() => { playSound('swoosh'); onNextRound(); }}
          className="w-full py-3 mt-4 text-lg font-bold text-white uppercase rounded-md transition-all duration-300 bg-emerald-600 hover:bg-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-400"
        >
          {getButtonText()}
        </button>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default ScoreModal;
