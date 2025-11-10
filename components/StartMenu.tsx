import React, { useEffect, useRef } from 'react';
import { GameMode } from '../types';
import { playSound } from '../utils/audio';

// --- FONDO DEFINITIVO ---
// Mapa mundial estilo silueta (gris sobre transparente/blanco) que se invertirá o ajustará con opacidad.
const PERMANENT_BACKGROUND_IMAGE = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/World_map_blank_without_borders.svg/2000px-World_map_blank_without_borders.svg.png"; 
// ------------------------

interface StartMenuProps {
  onStart: (mode: GameMode) => void;
  isDailyChallengeCompleted: boolean;
  onShowRanking: () => void;
}

const StartMenu: React.FC<StartMenuProps> = ({ onStart, isDailyChallengeCompleted, onShowRanking }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { clientX, clientY } = e;
      const { offsetWidth, offsetHeight } = document.body;
      const x = (clientX - offsetWidth / 2) / (offsetWidth / 2);
      const y = (clientY - offsetHeight / 2) / (offsetHeight / 2);

      const title = containerRef.current.querySelector('h1');
      const buttons = containerRef.current.querySelectorAll('button');

      if (title) {
        title.style.transform = `translate(${x * -10}px, ${y * -10}px)`;
      }
      buttons.forEach((button, index) => {
        const factor = 5 + index * 2;
        button.style.transform = `translate(${x * factor}px, ${y * factor}px) scale(1)`;
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const buttonClasses = "w-48 h-24 flex items-center justify-center p-4 text-center text-white font-bold text-xl uppercase rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4";

  return (
    <div ref={containerRef} className="flex flex-col items-center justify-center h-screen w-full overflow-hidden relative bg-black">
      
      {/* CAPA 1: IMAGEN DE FONDO ESTÁTICA PERMANENTE */}
      {/* Usamos bg-contain y bg-center para que el mapa se vea completo y centrado, como en la referencia */}
      <div 
        className="absolute top-0 left-0 w-full h-full bg-contain bg-center bg-no-repeat opacity-20 z-0" 
        style={{ backgroundImage: `url(${PERMANENT_BACKGROUND_IMAGE})` }} 
      />

      {/* CAPA 2: EFECTO DE ESTRELLAS (PARTÍCULAS) FLOTANDO SOBRE LA IMAGEN */}
      <div className="absolute top-0 left-0 w-full h-full stars-bg z-10 pointer-events-none" />
      
      {/* CAPA 3: DEGRADADO SUTIL (Vignette) PARA DAR PROFUNDIDAD */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-black/10 to-black/40 z-10 pointer-events-none" />

      {/* CAPA 4: CONTENIDO */}
      <div className="relative z-20 text-center px-4">
        <h1 className="text-6xl md:text-8xl font-black text-white uppercase tracking-wider" style={{ textShadow: '0 0 25px rgba(255,255,255,0.4)', transition: 'transform 0.1s linear' }}>
          Buscame!!
        </h1>
        <div className="mt-8 flex flex-col items-center justify-center gap-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <button
              onClick={() => { playSound('click'); onStart(GameMode.CLASSIC); }}
              disabled={isDailyChallengeCompleted}
              className={`${buttonClasses} anim-button-1 bg-emerald-500 hover:bg-emerald-400 focus:ring-emerald-300 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:bg-gray-600`}
              style={{ transition: 'transform 0.1s linear, background-color 0.3s, box-shadow 0.3s' }}
              title={isDailyChallengeCompleted ? "Ya completaste el desafío de hoy. ¡Vuelve mañana!" : ""}
            >
              Desafío Diario
            </button>
            <button
              onClick={() => { playSound('click'); onStart(GameMode.RANDOM); }}
              className={`${buttonClasses} anim-button-2 bg-indigo-500 hover:bg-indigo-400 focus:ring-indigo-300`}
               style={{ transition: 'transform 0.1s linear, background-color 0.3s, box-shadow 0.3s' }}
            >
              Mundo Aleatorio
            </button>
          </div>
          <button
            onClick={() => { playSound('click'); onShowRanking(); }}
            className={`${buttonClasses} anim-button-3 bg-amber-500 hover:bg-amber-400 focus:ring-amber-300`}
             style={{ transition: 'transform 0.1s linear, background-color 0.3s, box-shadow 0.3s' }}
          >
            Clasificación
          </button>
        </div>
      </div>

      {/* CRÉDITOS DEL CREADOR */}
      <div className="absolute bottom-6 w-full text-center z-20 pointer-events-none animate-fade-in">
        <p className="text-white/40 text-sm font-light tracking-[0.2em] uppercase">
          Creado por Camilo Peñaloza Muñoz
        </p>
      </div>

      <style>{`
        @keyframes move-stars {
          from { background-position: 0 0; }
          to { background-position: -10000px 5000px; }
        }
        .stars-bg {
          background-image: url('data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHZpZXdCb3g9IjAgMCAxMDAwIDEwMDAiPgo8Y2lyY2xlIGZpbGw9IiNmZmYiIGcxPSIxMDAiIGN5PSIxMDAiIHI9IjIiLz4KPGNpcmNsZSBmaWxsPSIjZmZmIiBjeD0iMjUwIiBjeT0iNjAwIiByPSIxIi8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjgwMCIgY3k9IjQwMCIgcj0iMS41Ii8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjUwMCIgY3k9IjIwMCIgcj0iMSIvPgo8Y2lyY2xlIGZpbGw9IiNmZmYiIGcxPSIxNTAiIGN5PSI4MDAiIHI9IjEiLz4KPGNpcmNsZSBmaWxsPSIjZmZmIiBjeD0iOTAwIiBjeT0iNzAwIiByPSIxLjUiLz4KPGNpcmNsZSBmaWxsPSIjZmZmIiBjeD0iMzAwIiBjeT0iOTAwIiByPSIyIi8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjY1MCIgY3k9IjEwMCIgcj0iMS4yIi8+CjxjaXJjbGUgZmlsbD0iI2ZmZiIgY3g9IjQwMCIgY3k9IjUwMCIgcj0iMi41Ii8+Cjwvc3ZnPg==');
          background-size: 1000px 1000px;
          animation: move-stars 200s linear infinite;
          opacity: 0.5;
        }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        h1 {
          animation: fade-in-up 1s ease-out forwards, title-glow 4s ease-in-out infinite;
        }
        
        button {
          opacity: 0;
          animation: fade-in-up 1s 0.3s ease-out forwards;
        }
        
        .anim-button-1:not(:disabled) {
            animation-name: fade-in-up, button-pulse-emerald;
            animation-duration: 1s, 2.5s;
            animation-delay: 0.3s, 1.5s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
            animation-fill-mode: forwards, none;
        }
        .anim-button-2 {
            animation-name: fade-in-up, button-pulse-indigo;
            animation-duration: 1s, 2.5s;
            animation-delay: 0.5s, 1.7s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
            animation-fill-mode: forwards, none;
        }
        .anim-button-3 {
            animation-name: fade-in-up, button-pulse-amber;
            animation-duration: 1s, 2.5s;
            animation-delay: 0.7s, 1.9s;
            animation-timing-function: ease-out, ease-in-out;
            animation-iteration-count: 1, infinite;
            animation-fill-mode: forwards, none;
        }
        
        @keyframes title-glow {
          0%, 100% { text-shadow: 0 0 20px rgba(255,255,255,0.3), 0 0 40px rgba(105, 255, 213, 0.2); }
          50% { text-shadow: 0 0 30px rgba(255,255,255,0.5), 0 0 60px rgba(16, 185, 129, 0.4); }
        }
        
        @keyframes button-pulse-emerald {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
          70% { box-shadow: 0 0 0 20px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }

        @keyframes button-pulse-indigo {
          0% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.7); }
          70% { box-shadow: 0 0 0 20px rgba(99, 102, 241, 0); }
          100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0); }
        }
        @keyframes button-pulse-amber {
          0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7); }
          70% { box-shadow: 0 0 0 20px rgba(245, 158, 11, 0); }
          100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
        }
      `}</style>
    </div>
  );
};

export default StartMenu;