/**
 * Tutorial System Types and Interfaces
 */

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetSelector: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  action?: 'click' | 'hover' | 'type';
  validation?: () => boolean;
  skipCondition?: () => boolean;
  highlightElement?: boolean;
  showArrow?: boolean;
}

export interface TutorialState {
  isActive: boolean;
  currentStep: number;
  completedSteps: string[];
  skipped: boolean;
  completed: boolean;
}

export type TutorialMode = 'first-time' | 'tutorial' | 'quick-start' | 'normal';

export interface GameMode {
  mode: TutorialMode;
  hasPlayedBefore: boolean;
  tutorialCompleted: boolean;
  tutorialSkipped: boolean;
}