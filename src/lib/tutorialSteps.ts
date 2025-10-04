/**
 * Tutorial Steps Configuration
 */

import { TutorialStep } from './tutorialTypes';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Pixel Mining!',
    description: 'This is an exciting pixel mining game. Let\'s learn how to play! 🎮',
    targetSelector: '.game-container',
    position: 'top',
    highlightElement: false,
    showArrow: false
  },
  {
    id: 'first-dig',
    title: 'Dig your first cell',
    description: 'Click on a cell in the grid to start digging. Try clicking on this cell! ⛏️',
    targetSelector: '.game-grid',
    position: 'top',
    action: 'click',
    highlightElement: true,
    showArrow: true,
    validation: () => {
      // Check if any cell has been dug
      const gameState = JSON.parse(localStorage.getItem('pixel-mining-game-state') || '{}');
      return gameState.digsRemaining < 100; // Started digging
    }
  },
  {
    id: 'understand-items',
    title: 'Understanding items',
    description: 'Great! You just found an item. Different colors have different values:\n🟫 Stone (1 point)\n🟡 Gold (5 points)\n💎 Diamond (10 points)',
    targetSelector: '.score-display',
    position: 'bottom',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'explore-biomes',
    title: 'Explore biomes',
    description: 'Each biome has different item discovery rates. You\'re in the Forest 🌲. Check the minimap to see other biomes!',
    targetSelector: '.minimap',
    position: 'left',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'score-system',
    title: 'Score system',
    description: 'Score helps you unlock new biomes:\n• 100 points: Desert 🏜️\n• 500 points: Mountain ⛰️\n• 1000 points: Cave 🕳️',
    targetSelector: '.score-display',
    position: 'bottom',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'toolbar-features',
    title: 'Toolbar features',
    description: 'The toolbar has many useful features:\n🔄 Reset game\n⏸️ Pause/Resume\n🤖 Auto-dig\n📊 Statistics',
    targetSelector: '.toolbar',
    position: 'bottom',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'auto-dig',
    title: 'Auto-dig mode',
    description: 'Press "A" key or the Auto-dig button to automatically dig. Convenient when you want to relax! ⚡',
    targetSelector: '.auto-dig-button',
    position: 'bottom',
    action: 'click',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'build-structures',
    title: 'Build structures',
    description: 'Press "B" key to open the build menu. Build camps to increase your dig count! 🏕️',
    targetSelector: '.build-button',
    position: 'bottom',
    action: 'click',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'batch-mode',
    title: 'Batch mode (Advanced)',
    description: 'Hold Ctrl and click to select multiple cells at once (max 25 cells). Then press Enter to dig them all! 🚀',
    targetSelector: '.game-grid',
    position: 'top',
    highlightElement: true,
    showArrow: true
  },
  {
    id: 'keyboard-shortcuts',
    title: 'Useful keyboard shortcuts',
    description: 'Remember these shortcuts:\n• Space: Quick dig\n• A: Auto-dig\n• P: Pause\n• R: Reset\n• H: Help\n• Esc: Cancel build',
    targetSelector: '.game-container',
    position: 'top',
    highlightElement: false,
    showArrow: false
  },
  {
    id: 'completion',
    title: 'Tutorial Complete!',
    description: 'Excellent! You\'ve learned how to play. Now go explore and find treasures! 🎉\n\nTip: Press "H" anytime to see help.',
    targetSelector: '.game-container',
    position: 'top',
    highlightElement: false,
    showArrow: false
  }
];

export const TUTORIAL_MESSAGES = {
  TUTORIAL_STARTED: 'Tutorial started! Follow the guide to learn how to play.',
  TUTORIAL_COMPLETED: 'Congratulations! You have completed the tutorial.',
  TUTORIAL_SKIPPED: 'Tutorial has been skipped. Press H to view help.',
  STEP_COMPLETED: 'Step completed! Continue...',
  VALIDATION_FAILED: 'Please perform the required action to continue.',
  TUTORIAL_PROGRESS: (current: number, total: number) => `Step ${current}/${total}`
};