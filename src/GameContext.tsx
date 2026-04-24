import React, { createContext, useContext } from 'react';
import { useGameState } from './hooks/useGameState';

const GameContext = createContext<ReturnType<typeof useGameState> | null>(null);

export const GameProvider: React.FC<{ 
  sessionId: string; 
  userId: string; 
  userName: string; 
  children: React.ReactNode 
}> = ({ sessionId, userId, userName, children }) => {
  const gameState = useGameState(sessionId, userId, userName);
  return (
    <GameContext.Provider value={gameState}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
};
