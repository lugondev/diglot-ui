/**
 * Tutorial Hook - Manages tutorial state and progression
 */

import { useCallback, useEffect, useState } from 'react';
import { TUTORIAL_MESSAGES, TUTORIAL_STEPS } from '../lib/tutorialSteps';
import { TutorialMode, TutorialState } from '../lib/tutorialTypes';

const TUTORIAL_STORAGE_KEY = 'pixel-mining-tutorial-state';
const GAME_MODE_STORAGE_KEY = 'pixel-mining-game-mode';

export const useTutorial = () => {
  const [tutorialState, setTutorialState] = useState<TutorialState>({
    isActive: false,
    currentStep: 0,
    completedSteps: [],
    skipped: false,
    completed: false
  });

  const [gameMode, setGameMode] = useState<TutorialMode>('normal');

  // Load tutorial state from localStorage on mount
  useEffect(() => {
    try {
      const savedTutorialState = localStorage.getItem(TUTORIAL_STORAGE_KEY);
      const savedGameMode = localStorage.getItem(GAME_MODE_STORAGE_KEY);

      if (savedTutorialState) {
        setTutorialState(JSON.parse(savedTutorialState));
      }

      if (savedGameMode) {
        setGameMode(savedGameMode as TutorialMode);
      } else {
        // First time user detection
        const hasPlayedBefore = localStorage.getItem('pixel-mining-game-state');
        if (!hasPlayedBefore) {
          setGameMode('first-time');
        }
      }
    } catch (error) {
      console.warn('Failed to load tutorial state:', error);
    }
  }, []);

  // Save tutorial state to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, JSON.stringify(tutorialState));
      localStorage.setItem(GAME_MODE_STORAGE_KEY, gameMode);
    } catch (error) {
      console.warn('Failed to save tutorial state:', error);
    }
  }, [tutorialState, gameMode]);

  /**
   * Start the tutorial
   */
  const startTutorial = useCallback(() => {
    setTutorialState({
      isActive: true,
      currentStep: 0,
      completedSteps: [],
      skipped: false,
      completed: false
    });
    setGameMode('tutorial');
  }, []);

  /**
   * Go to next tutorial step
   */
  const nextStep = useCallback(() => {
    setTutorialState(prev => {
      const currentStepId = TUTORIAL_STEPS[prev.currentStep]?.id;
      const newCompletedSteps = currentStepId ? [...prev.completedSteps, currentStepId] : prev.completedSteps;

      if (prev.currentStep < TUTORIAL_STEPS.length - 1) {
        return {
          ...prev,
          currentStep: prev.currentStep + 1,
          completedSteps: newCompletedSteps
        };
      } else {
        // Tutorial completed
        return {
          ...prev,
          isActive: false,
          completed: true,
          completedSteps: newCompletedSteps
        };
      }
    });
  }, []);

  /**
   * Go to previous tutorial step
   */
  const prevStep = useCallback(() => {
    setTutorialState(prev => {
      if (prev.currentStep > 0) {
        return {
          ...prev,
          currentStep: prev.currentStep - 1
        };
      }
      return prev;
    });
  }, []);

  /**
   * Skip the tutorial
   */
  const skipTutorial = useCallback(() => {
    setTutorialState(prev => ({
      ...prev,
      isActive: false,
      skipped: true
    }));
    setGameMode('normal');
  }, []);

  /**
   * Complete the tutorial
   */
  const completeTutorial = useCallback(() => {
    setTutorialState(prev => ({
      ...prev,
      isActive: false,
      completed: true
    }));
    setGameMode('normal');
  }, []);

  /**
   * Reset tutorial state
   */
  const resetTutorial = useCallback(() => {
    setTutorialState({
      isActive: false,
      currentStep: 0,
      completedSteps: [],
      skipped: false,
      completed: false
    });
    setGameMode('first-time');
    localStorage.removeItem(TUTORIAL_STORAGE_KEY);
    localStorage.removeItem(GAME_MODE_STORAGE_KEY);
  }, []);

  /**
   * Check if current step validation passes
   */
  const validateCurrentStep = useCallback(() => {
    const currentStep = TUTORIAL_STEPS[tutorialState.currentStep];
    if (!currentStep || !currentStep.validation) {
      return true;
    }

    try {
      return currentStep.validation();
    } catch (error) {
      console.warn('Tutorial validation error:', error);
      return true; // Allow progression if validation fails
    }
  }, [tutorialState.currentStep]);

  /**
   * Force progress to next step (for manual progression)
   */
  const forceNextStep = useCallback(() => {
    nextStep();
  }, [nextStep]);

  /**
   * Jump to specific step
   */
  const jumpToStep = useCallback((stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < TUTORIAL_STEPS.length) {
      setTutorialState(prev => ({
        ...prev,
        currentStep: stepIndex
      }));
    }
  }, []);

  /**
   * Get current tutorial step
   */
  const getCurrentStep = useCallback(() => {
    return TUTORIAL_STEPS[tutorialState.currentStep] || null;
  }, [tutorialState.currentStep]);

  /**
   * Get tutorial progress percentage
   */
  const getProgress = useCallback(() => {
    if (tutorialState.completed) return 100;
    if (tutorialState.skipped) return 0;
    return Math.round((tutorialState.currentStep / TUTORIAL_STEPS.length) * 100);
  }, [tutorialState]);

  /**
   * Check if tutorial should be shown for first-time users
   */
  const shouldShowWelcome = useCallback(() => {
    return gameMode === 'first-time' && !tutorialState.completed && !tutorialState.skipped;
  }, [gameMode, tutorialState.completed, tutorialState.skipped]);

  return {
    // State
    tutorialState,
    gameMode,
    currentStep: getCurrentStep(),
    progress: getProgress(),

    // Actions
    startTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    resetTutorial,
    forceNextStep,
    jumpToStep,

    // Utilities
    validateCurrentStep,
    shouldShowWelcome,

    // Constants
    totalSteps: TUTORIAL_STEPS.length,
    messages: TUTORIAL_MESSAGES
  };
};