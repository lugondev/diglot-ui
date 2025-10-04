/**
 * useLocalStorage Hook - Manages local storage for game data persistence
 */

import { useState, useEffect, useCallback } from 'react';
import { GameStorage, PlayerStats, GameState, SavedGameData } from '../lib/types';
import { STORAGE_KEYS, DEFAULT_PLAYER_STATS, GAME_CONFIG } from '../lib/constants';

/**
 * Generic local storage hook
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  // Get value from localStorage or use initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      if (typeof window === 'undefined') {
        return initialValue;
      }
      
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Set value to localStorage
  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
}

/**
 * Hook for managing player statistics
 */
export function usePlayerStats() {
  const [stats, setStats, clearStats] = useLocalStorage<PlayerStats>(
    STORAGE_KEYS.PLAYER_STATS,
    DEFAULT_PLAYER_STATS
  );

  const updateStats = useCallback((gameState: GameState) => {
    setStats(prevStats => {
      const newGamesPlayed = prevStats.gamesPlayed + 1;
      const newTotalScore = prevStats.totalScore + gameState.score;
      const newBestScore = Math.max(prevStats.bestScore, gameState.score);
      const newTotalDigs = prevStats.totalDigs + (GAME_CONFIG.INITIAL_DIGS - gameState.digsRemaining);
      const newTotalPlayTime = prevStats.totalPlayTime + (gameState.gameStatus === 'finished' ? 
        (Date.now() - gameState.startTime) / 1000 : 0);
      
      const newStats: PlayerStats = {
        highScore: newBestScore,
        totalGamesPlayed: newGamesPlayed,
        totalItemsFound: {
          stones: prevStats.totalItemsFound.stones + gameState.itemsFound.stones,
          gold: prevStats.totalItemsFound.gold + gameState.itemsFound.gold,
          diamonds: prevStats.totalItemsFound.diamonds + gameState.itemsFound.diamonds,
          coal: prevStats.totalItemsFound.coal + gameState.itemsFound.coal,
          emeralds: prevStats.totalItemsFound.emeralds + gameState.itemsFound.emeralds,
          rubies: prevStats.totalItemsFound.rubies + gameState.itemsFound.rubies,
        },
        averageScore: newTotalScore / newGamesPlayed,
        bestTime: prevStats.bestTime, // Keep existing best time for now
        gamesPlayed: newGamesPlayed,
        bestScore: newBestScore,
        totalDigs: newTotalDigs,
        totalPlayTime: newTotalPlayTime,
        totalScore: newTotalScore,
      };
      return newStats;
    });
  }, [setStats]);

  const resetStats = useCallback(() => {
    clearStats();
  }, [clearStats]);

  return {
    stats,
    updateStats,
    resetStats,
  };
}

/**
 * Hook for managing game storage
 */
export function useGameStorage() {
  const [gameStorage, setGameStorage, clearGameStorage] = useLocalStorage<SavedGameData | null>(
    STORAGE_KEYS.GAME_STATE,
    null
  );

  const saveGame = useCallback((gameState: GameState) => {
    const storage: SavedGameData = {
      gameState,
      savedAt: Date.now(),
    };
    setGameStorage(storage);
  }, [setGameStorage]);

  const loadGame = useCallback((): GameState | null => {
    if (!gameStorage) return null;
    
    // Check if saved game is not too old (24 hours)
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
    const age = Date.now() - gameStorage.savedAt;
    
    if (age > maxAge) {
      clearGameStorage();
      return null;
    }
    
    return gameStorage.gameState;
  }, [gameStorage, clearGameStorage]);

  const clearSavedGame = useCallback(() => {
    clearGameStorage();
  }, [clearGameStorage]);

  const hasSavedGame = useCallback((): boolean => {
    return gameStorage !== null;
  }, [gameStorage]);

  return {
    saveGame,
    loadGame,
    clearSavedGame,
    hasSavedGame,
  };
}

/**
 * Hook for managing game settings
 */
export function useGameSettings() {
  const [settings, setSettings] = useLocalStorage(STORAGE_KEYS.SETTINGS, {
    soundEnabled: true,
    animationsEnabled: true,
    autoSave: true,
    theme: 'classic' as 'classic' | 'dark' | 'retro',
  });

  const updateSetting = useCallback(<K extends keyof typeof settings>(
    key: K,
    value: typeof settings[K]
  ) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  }, [setSettings]);

  const toggleSound = useCallback(() => {
    updateSetting('soundEnabled', !settings.soundEnabled);
  }, [settings.soundEnabled, updateSetting]);

  const toggleAnimations = useCallback(() => {
    updateSetting('animationsEnabled', !settings.animationsEnabled);
  }, [settings.animationsEnabled, updateSetting]);

  const toggleAutoSave = useCallback(() => {
    updateSetting('autoSave', !settings.autoSave);
  }, [settings.autoSave, updateSetting]);

  return {
    settings,
    updateSetting,
    toggleSound,
    toggleAnimations,
    toggleAutoSave,
  };
}

/**
 * Hook for managing high scores
 */
export function useHighScores() {
  const [highScores, setHighScores] = useLocalStorage<number[]>(
    STORAGE_KEYS.HIGH_SCORES,
    []
  );

  const addScore = useCallback((score: number) => {
    setHighScores(prevScores => {
      const newScores = [...prevScores, score]
        .sort((a, b) => b - a) // Sort descending
        .slice(0, 10); // Keep only top 10
      return newScores;
    });
  }, [setHighScores]);

  const clearHighScores = useCallback(() => {
    setHighScores([]);
  }, [setHighScores]);

  const isHighScore = useCallback((score: number): boolean => {
    return highScores.length < 10 || score > Math.min(...highScores);
  }, [highScores]);

  return {
    highScores,
    addScore,
    clearHighScores,
    isHighScore,
  };
}