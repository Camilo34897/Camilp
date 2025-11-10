export enum GameState {
  MENU,
  LOADING,
  PLAYING,
  RESULT,
  GAME_OVER,
  RANKING,
}

export enum GameMode {
  CLASSIC,
  RANDOM,
}

export interface Location {
  id: number;
  lat: number;
  lng: number;
}

export interface Guess {
  lat: number;
  lng: number;
  distance: number; // in kilometers
  points: number;
  livesLost?: number;
  isTimeUp?: boolean;
}

export interface ScoreEntry {
  name: string;
  score: number;
  mode: GameMode;
  date: string;
}