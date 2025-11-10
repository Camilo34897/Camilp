import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GameState, Location, Guess, GameMode } from '../types';
import StreetView from './StreetView';
import GuessMap from './GuessMap';
import ScoreModal from './ScoreModal';
import { LoadingIcon, GlobeIcon, HeartIcon, RefreshIcon } from './icons';
import { playSound } from '../utils/audio';

interface GameUIProps {
  location: Location;
  round: number;
  score: number;
  lives: number;
  gameMode: GameMode | null;
  timeLeft: number;
  rerollsLeft: number;
  onBackToMenu: () => void;
  onNextRound: () => void;
  onGuess: (guessCoords: { lat: number; lng: number }) => void;
  onReroll: () => void;
  gameState: GameState;
  lastGuess: Guess | null;
  maxRounds: number;
}

const GameUI: React.FC<GameUIProps> = ({
  location,
  round,
  score,
  lives,
  gameMode,
  timeLeft,
  rerollsLeft,
  onBackToMenu,
  onNextRound,
  onGuess,
  onReroll,
  gameState,
  lastGuess,
  maxRounds,
}) => {
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);
  const [guessMarker, setGuessMarker] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    setGuessMarker(null);
    setIsMapVisible(false);
  }, [location]);

  // When result is shown, automatically open the map
  useEffect(() => {
    if (gameState === GameState.RESULT) {
      setIsMapVisible(true);
    }
  }, [gameState]);
  
  // Low time warning sound
  useEffect(() => {
    if (timeLeft === 10) {
      playSound('pin');
    }
  }, [timeLeft]);


  const handleMapClick = useCallback((coords: { lat: number; lng: number }) => {
    if (gameState === GameState.PLAYING) {
      setGuessMarker(coords);
    }
  }, [gameState]);

  const handleConfirmGuess = () => {
    if (guessMarker) {
      playSound('confirm');
      onGuess(guessMarker);
    }
  };

  const formattedScore = useMemo(() => new Intl.NumberFormat().format(score), [score]);
  
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const actualMarker = gameState === GameState.RESULT ? { lat: location.lat, lng: location.lng } : null;
  const guessForMap = gameState === GameState.RESULT && lastGuess ? { lat: lastGuess.lat, lng: lastGuess.lng } : guessMarker;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-white">
      <StreetView lat={location.lat} lng={location.lng} />

      {/* Header UI */}
      <header className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent grid grid-cols-3 items-start z-20">
        <div className="justify-self-start">
          <h2 className="text-xl font-bold">
            {gameMode === GameMode.RANDOM ? `Ronda ${round}` : `Ronda ${round} de ${maxRounds}`}
          </h2>
          <p className="text-lg font-semibold">Puntos: {formattedScore}</p>
          <div className="mt-2">
            <button
              onClick={() => { playSound('click'); onReroll(); }}
              disabled={rerollsLeft <= 0 || gameState !== GameState.PLAYING}
              className="flex items-center gap-2 px-3 py-1 bg-gray-600/50 text-sm hover:bg-gray-500/50 rounded-lg font-semibold transition-colors disabled:bg-gray-700/50 disabled:cursor-not-allowed disabled:text-gray-400"
              title={rerollsLeft <= 0 ? "No te quedan cambios" : "Cambiar de ubicación"}
            >
              <RefreshIcon className="w-4 h-4" />
              <span>Cambiar ({rerollsLeft})</span>
            </button>
          </div>
        </div>
        
        <div className={`justify-self-center text-3xl font-bold p-2 rounded-lg bg-black/30 backdrop-blur-sm transition-colors duration-300 ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
          {formatTime(timeLeft)}
        </div>

        <div className="justify-self-end flex items-center gap-4">
          {gameMode === GameMode.RANDOM && (
            <div className="flex items-center gap-2 bg-black/30 backdrop-blur-sm p-2 rounded-lg">
              {Array.from({ length: 3 }).map((_, i) => (
                <HeartIcon key={i} className={`w-6 h-6 transition-colors duration-300 ${i < lives ? 'text-red-500' : 'text-gray-600'}`} />
              ))}
            </div>
          )}
          <button
            onClick={() => { playSound('click'); onBackToMenu(); }}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-bold transition-colors"
          >
            Salir
          </button>
        </div>
      </header>

       {/* Minimap Guess Button */}
       {!isMapVisible && (
        <div className="absolute bottom-8 right-8 z-20">
          <button
            onClick={() => { playSound('swoosh'); setIsMapVisible(true); }}
            className="w-52 h-28 bg-black/50 backdrop-blur-sm border-2 border-white/20 rounded-lg flex flex-col items-center justify-center gap-2 text-white/80 hover:bg-black/70 hover:border-white/40 transition-all duration-300 transform hover:scale-105 shadow-lg overflow-hidden"
            aria-label="Abrir mapa para adivinar"
          >
            <GlobeIcon className="w-10 h-10" />
            <span className="font-bold">Adivinar</span>
          </button>
        </div>
      )}

      {/* Map Overlay */}
      {isMapVisible && (
        <div className="absolute inset-0 bg-gray-900 z-30 flex flex-col animate-fade-in">
          <div className="flex-grow relative">
            <GuessMap
              onClick={handleMapClick}
              guessMarker={guessForMap}
              actualMarker={actualMarker}
              isResultView={gameState === GameState.RESULT}
              onMapReady={() => setIsMapReady(true)}
            />
             {!isMapReady && (
                <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
                    <LoadingIcon />
                </div>
            )}
          </div>
          <div className="p-4 bg-gray-800 flex justify-between items-center">
            <button
              onClick={() => { playSound('swoosh'); setIsMapVisible(false); }}
              className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg font-bold transition-colors"
            >
              {gameState === GameState.RESULT ? 'Cerrar' : 'Volver a la vista'}
            </button>
            {gameState === GameState.PLAYING && (
              <button
                onClick={handleConfirmGuess}
                disabled={!guessMarker}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-500 disabled:cursor-not-allowed rounded-lg font-bold transition-colors"
              >
                Confirmar
              </button>
            )}
          </div>
        </div>
      )}

      {/* Result Modal */}
      {gameState === GameState.RESULT && lastGuess && !isMapVisible && (
        <ScoreModal
          guess={lastGuess}
          actual={location}
          onNextRound={onNextRound}
          round={round}
          maxRounds={maxRounds}
          gameMode={gameMode}
          isTimeUp={lastGuess.isTimeUp}
        />
      )}
      
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default GameUI;
