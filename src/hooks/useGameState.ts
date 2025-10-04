/**
 * Custom hook for managing game state in Pixel Mining Game
 */

import { useState, useCallback, useEffect } from 'react';
import { GameState, UseGameState } from '../lib/types';
import { 
  createInitialGameState, 
  digCell, 
  calculateScore, 
  updateItemsFound, 
  checkGameEnd,
  resetGame as resetGameLogic 
} from '../lib/gameLogic';
import { GAME_MESSAGES } from '../lib/constants';

export function useGameState(): UseGameState {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Dig a cell at the specified coordinates
   */
  const digCellAction = useCallback((x: number, y: number) => {
    let digResult: any = null;
    
    setGameState(prevState => {
      // Check if game is not in playing state
      if (prevState.gameStatus !== 'playing') {
        setError('Game is not in playing state');
        return prevState;
      }

      // Check if no digs remaining
      if (prevState.digsRemaining <= 0) {
        setError(GAME_MESSAGES.NO_DIGS_LEFT);
        return { ...prevState, gameStatus: 'finished' };
      }

      // Attempt to dig the cell
      const result = digCell(prevState.grid, x, y);
      
      if (!result.success) {
        setError('Cannot dig this cell');
        return prevState;
      }

      // Calculate new score and update items found
      const scoreGained = calculateScore(result.content);
      
      // Store result for return value
      digResult = {
        gold: result.content.type === 'gold' ? 1 : 0,
        diamonds: result.content.type === 'diamond' ? 1 : 0,
        stones: result.content.type === 'stone' ? 1 : 0,
        coal: result.content.type === 'coal' ? 1 : 0,
        emeralds: result.content.type === 'emerald' ? 1 : 0,
        rubies: result.content.type === 'ruby' ? 1 : 0,
        score: scoreGained,
      };
      const newScore = prevState.score + scoreGained;
      const newItemsFound = updateItemsFound(prevState.itemsFound, result.content);
      const newDigsRemaining = prevState.digsRemaining - 1;
      // Create new game state
      const newGameState: GameState = {
        ...prevState,
        grid: result.newGrid,
        score: newScore,
        digsRemaining: newDigsRemaining,
        itemsFound: newItemsFound,
      };

      // Check if game should end
      if (checkGameEnd(newDigsRemaining, result.newGrid)) {
        newGameState.gameStatus = 'finished';
      }

      // Clear any previous errors
      setError(null);

      // Show message for what was found
      if (result.content.type !== 'empty') {
        console.log(`Found ${result.content.type}! +${scoreGained} points`);
      }

      return newGameState;
    });
    
    return digResult;
  }, []);

  /**
   * Reset the game to initial state
   */
  const resetGame = useCallback(() => {
    setIsLoading(true);
    setError(null);
    
    // Simulate a brief loading state for better UX
    setTimeout(() => {
      setGameState(resetGameLogic());
      setIsLoading(false);
    }, 100);
  }, []);

  /**
   * Pause the game
   */
  const pauseGame = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      gameStatus: 'paused',
    }));
  }, []);

  /**
   * Resume the game
   */
  const resumeGame = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      gameStatus: 'playing',
    }));
  }, []);

  /**
   * Auto-save game state to localStorage when it changes
   */
  useEffect(() => {
    if (gameState.gameStatus === 'playing' || gameState.gameStatus === 'finished') {
      try {
        localStorage.setItem('pixel-mining-game-state', JSON.stringify(gameState));
      } catch (err) {
        console.warn('Failed to save game state to localStorage:', err);
      }
    }
  }, [gameState]);

  /**
   * Load saved game state on mount
   */
  useEffect(() => {
    try {
      const savedState = localStorage.getItem('pixel-mining-game-state');
      console.log('🔍 Loading saved state from localStorage:', savedState);
      if (savedState) {
        const parsedState = JSON.parse(savedState) as GameState;
        console.log('🔍 Parsed saved state:', { gameStatus: parsedState.gameStatus, score: parsedState.score });
        // Only load if the saved game is not finished
        if (parsedState.gameStatus === 'playing' || parsedState.gameStatus === 'paused') {
          console.log('🔍 Loading saved state into game');
          setGameState(parsedState);
        } else {
          console.log('🔍 Saved state has finished status, not loading');
        }
      } else {
        console.log('🔍 No saved state found, using initial state');
      }
    } catch (err) {
      console.warn('Failed to load game state from localStorage:', err);
    }
  }, []);

  /**
   * Clear error after a delay
   */
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  return {
    gameState,
    actions: {
      digCell: digCellAction,
      resetGame,
      pauseGame,
      resumeGame,
    },
    isLoading,
    error,
  };
}