/**
 * Enhanced Game Page - Main gameplay interface with biomes and advanced features
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES, ENHANCED_GAME_MESSAGES, GAME_CONFIG, STRUCTURE_TYPES, AUTO_DIG_CONFIG, CONVENIENCE_CONFIG } from '../lib/constants';
import { useGameState } from '../hooks/useGameState';
import { useTutorial } from '../hooks/useTutorial';
import { checkBiomeUnlock } from '../lib/gameLogic';
import { buildStructure, canBuildStructure, getStructureCost } from '../lib/structureLogic';
import CanvasGameGrid from '../components/CanvasGameGrid';
import Minimap from '../components/Minimap';
import { WelcomeScreen } from '../components/WelcomeScreen';
import { TutorialOverlay } from '../components/TutorialOverlay';
import { useTooltip } from '../hooks/useTooltip';
import { Tooltip } from '../components/Tooltip';
import { TooltipWrapper } from '../components/TooltipWrapper';
import { TOOLTIP_CONTENT } from '../lib/tooltipContent';
import { FloatingActionPanel } from '../components/FloatingActionPanel';
import { ProgressIndicators } from '../components/ProgressIndicators';
import { HelpPanel } from '../components/HelpPanel';
import { DigPopup } from '../components/DigPopup';
import { DigAnimation } from '../components/DigAnimation';
import { BiomeType, StructureType, GridCell } from '../lib/types';
import { SEOMetaManager } from '../components/SEOMetaManager';

// Helper function to convert Record<string, GridCell> to GridCell[][]
const convertGridToArray = (gridRecord: Record<string, GridCell>): GridCell[][] => {
  const grid: GridCell[][] = [];
  const size = GAME_CONFIG.GRID_SIZE;
  
  // Initialize empty grid
  for (let y = 0; y < size; y++) {
    grid[y] = [];
    for (let x = 0; x < size; x++) {
      const cellId = `${x}-${y}`;
      grid[y][x] = gridRecord[cellId] || {
        id: cellId,
        x,
        y,
        isDug: false,
        content: { type: 'empty', value: 0 },
        isRevealed: false,
        biome: 'forest' as BiomeType,
      };
    }
  }
  
  return grid;
};

export const Game: React.FC = () => {
  const [searchParams] = useSearchParams();
  const shouldContinue = searchParams.get('continue') === 'true';

  const [showGameOver, setShowGameOver] = useState(false);
  const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: 1 });
  const [externalViewport, setExternalViewport] = useState<{ x: number; y: number } | undefined>();
  const [showBiomes, setShowBiomes] = useState(true);
  const [particleEffects, setParticleEffects] = useState(true);
  const [recentMessages, setRecentMessages] = useState<string[]>([]);
  const [buildMode, setBuildMode] = useState<StructureType | null>(null);
  const [showStructureMenu, setShowStructureMenu] = useState(false);
  const [autoDigMode, setAutoDigMode] = useState(false);
  const [autoDigInterval, setAutoDigInterval] = useState<NodeJS.Timeout | null>(null);
  const [batchMode, setBatchMode] = useState(false);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [showHelpPanel, setShowHelpPanel] = useState(false);

  // Space key tracking for pan mode
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  // Dig popup and animation states
  const [showDigPopup, setShowDigPopup] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ cell: GridCell; position: { x: number; y: number } } | null>(null);
  const [isDigging, setIsDigging] = useState(false);
  const [showDigAnimation, setShowDigAnimation] = useState(false);
  const [digAnimationPosition, setDigAnimationPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const {
    gameState,
    actions: { digCell, resetGame, pauseGame, resumeGame },
    isLoading,
    error,
  } = useGameState();

  // Tutorial system
  const {
    tutorialState,
    currentStep,
    startTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    validateCurrentStep,
    forceNextStep,
    shouldShowWelcome,
  } = useTutorial();

  // Tooltip system
  const { tooltip, showTooltip, hideTooltip } = useTooltip();

  // Auto-save game state to localStorage
  useEffect(() => {
    if (gameState.gameStatus === 'playing' || gameState.gameStatus === 'finished') {
      try {
        localStorage.setItem('pixel-mining-game-state', JSON.stringify(gameState));
      } catch (err) {
        console.warn('Failed to save game state:', err);
      }
    }
  }, [gameState]);

  // Load saved game on mount if continuing
  useEffect(() => {
    if (shouldContinue) {
      try {
        const savedState = localStorage.getItem('pixel-mining-game-state');
        if (savedState) {
          const parsedState = JSON.parse(savedState);
          if (parsedState.status === 'playing' || parsedState.status === 'paused') {
            // Game state will be loaded by the hook
          }
        }
      } catch (err) {
        console.warn('Failed to load saved game:', err);
      }
    }
  }, [shouldContinue]);

  // Handle game over
  useEffect(() => {
    if (gameState.gameStatus === 'finished' && !showGameOver) {
      setShowGameOver(true);
      addMessage(ENHANCED_GAME_MESSAGES.GAME_OVER);
    }
  }, [gameState.gameStatus, showGameOver]);

  // Check for biome unlocks
  useEffect(() => {
    const newUnlocks = checkBiomeUnlock(gameState);
    newUnlocks.forEach(biomeType => {
      const biomeName = GAME_CONFIG.BIOMES[biomeType as BiomeType]?.name || biomeType;
      addMessage(ENHANCED_GAME_MESSAGES.BIOME_UNLOCKED.replace('{biome}', biomeName));
    });
  }, [gameState.score, gameState.itemsFound]);

  /**
   * Add a message to the recent messages list
   */
  const addMessage = useCallback((message: string) => {
    setRecentMessages(prev => {
      const newMessages = [message, ...prev.slice(0, 4)]; // Keep last 5 messages
      return newMessages;
    });
    
    // Auto-remove message after 5 seconds
    setTimeout(() => {
      setRecentMessages(prev => prev.filter(msg => msg !== message));
    }, 5000);
  }, []);

  /**
   * Handle Space key tracking for pan mode
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        console.log('🔍 Space key pressed in Game component');
        setIsSpacePressed(true);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        console.log('🔍 Space key released in Game component');
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  /**
   * Handle cell click
   */
  const handleCellClick = useCallback((x: number, y: number, isCtrlClick = false) => {
    console.log('🔍 handleCellClick called with:', { x, y, isCtrlClick });
    console.log('🔍 Game status:', gameState.gameStatus);
    
    if (gameState.gameStatus !== 'playing') {
      console.log('🔍 Game not playing, returning');
      return;
    }

    const cell = gameState.grid[y]?.[x];
    console.log('🔍 Cell accessed:', { cell, gridRow: gameState.grid[y], gridLength: gameState.grid.length });
    
    const cellId = `${x}-${y}`;
    
    // If in batch mode, handle cell selection
    if (batchMode) {
      console.log('🔍 In batch mode, handling selection');
      const newSelectedCells = new Set(selectedCells);
      if (newSelectedCells.has(cellId)) {
        newSelectedCells.delete(cellId);
      } else {
        if (newSelectedCells.size < CONVENIENCE_CONFIG.BATCH_OPERATION_SIZE) {
          newSelectedCells.add(cellId);
        } else {
          addMessage(`Maximum ${CONVENIENCE_CONFIG.BATCH_OPERATION_SIZE} cells can be selected`);
        }
      }
      setSelectedCells(newSelectedCells);
      return;
    }
    
    // If in build mode, try to build structure
    if (buildMode && cell) {
      console.log('🔍 In build mode, trying to build structure');
      if (canBuildStructure(cell, buildMode)) {
        const cost = getStructureCost(buildMode);
        if (gameState.score >= cost) {
          // Build structure (this would need to be implemented in useGameState)
          addMessage(`${STRUCTURE_TYPES[buildMode].name} built for ${cost} points!`);
          setBuildMode(null); // Exit build mode after building
        } else {
          addMessage(`Not enough points! Need ${cost} points.`);
        }
      } else {
        addMessage('Cannot build structure here!');
      }
      return;
    }

    // If auto-dig mode is active, dig directly without popup
    if (autoDigMode && cell && !cell.isDug) {
      console.log('🔍 In auto-dig mode, digging directly');
      const result = digCell(x, y);
      
      if (result) {
        // Show message for valuable finds
        if (result.gold > 0) {
          addMessage(ENHANCED_GAME_MESSAGES.FOUND_GOLD);
        } else if (result.diamonds > 0) {
          addMessage(ENHANCED_GAME_MESSAGES.FOUND_DIAMOND);
        } else if (result.stones > 0) {
          addMessage(ENHANCED_GAME_MESSAGES.FOUND_STONE);
        }
      }
      return;
    }

    // Normal click - show popup for cell information
    if (!cell) {
      console.log('🔍 Cell is null, returning');
      return;
    }

    // Block popup if Space is pressed (pan mode)
    if (isSpacePressed) {
      console.log('🔍 Space is pressed, blocking popup');
      return;
    }

    console.log('🔍 Setting up popup for cell:', { cell, x, y, isSpacePressed });

    // Calculate screen position for popup (approximate)
    const cellSize = 20; // Approximate cell size in pixels
    const screenX = (x * cellSize) + 400; // Approximate center of game area
    const screenY = (y * cellSize) + 300;

    const cellData = {
      cell,
      position: { x: screenX, y: screenY }
    };

    console.log('🔍 Setting selectedCell:', cellData);
    setSelectedCell(cellData);
    
    console.log('🔍 Setting showDigPopup to true');
    setShowDigPopup(true);
  }, [gameState.gameStatus, gameState.grid, gameState.score, buildMode, batchMode, selectedCells, autoDigMode, digCell, addMessage, isSpacePressed]);

  /**
   * Handle starting dig from popup
   */
  const handleStartDig = useCallback(() => {
    if (!selectedCell) return;

    const { cell, position } = selectedCell;
    
    // Start digging animation
    setIsDigging(true);
    setShowDigAnimation(true);
    setDigAnimationPosition(position);

    // Perform the actual dig after a short delay
    setTimeout(() => {
      const result = digCell(cell.x, cell.y);
      
      if (result) {
        // Show message for valuable finds
        if (result.gold > 0) {
          addMessage(ENHANCED_GAME_MESSAGES.FOUND_GOLD);
        } else if (result.diamonds > 0) {
          addMessage(ENHANCED_GAME_MESSAGES.FOUND_DIAMOND);
        } else if (result.stones > 0) {
          addMessage(ENHANCED_GAME_MESSAGES.FOUND_STONE);
        }

        // Tutorial progression check
        if (tutorialState.isActive && currentStep?.validation) {
          setTimeout(() => {
            if (validateCurrentStep()) {
              forceNextStep();
            }
          }, 500);
        }
      }
    }, 800); // Start digging after swing animation

    // Close popup and reset states after animation completes
    setTimeout(() => {
      setShowDigPopup(false);
      setSelectedCell(null);
      setIsDigging(false);
      setShowDigAnimation(false);
    }, 3000);
  }, [selectedCell, digCell, addMessage, tutorialState.isActive, currentStep]);

  /**
   * Handle closing dig popup
   */
  const handleCloseDigPopup = useCallback(() => {
    if (!isDigging) {
      setShowDigPopup(false);
      setSelectedCell(null);
    }
  }, [isDigging]);

  /**
   * Handle game reset
   */
  const handleReset = useCallback(() => {
    resetGame();
    setShowGameOver(false);
    setRecentMessages([]);
    addMessage(ENHANCED_GAME_MESSAGES.GAME_STARTED);
  }, [resetGame, addMessage]);

  /**
   * Handle pause/resume
   */
  const handlePause = useCallback(() => {
    if (gameState.gameStatus === 'playing') {
      pauseGame();
      addMessage('Game Paused');
    } else if (gameState.gameStatus === 'paused') {
      resumeGame();
      addMessage('Game Resumed');
    }
  }, [gameState.gameStatus, pauseGame, resumeGame, addMessage]);

  /**
   * Handle viewport changes from minimap
   */
  const handleViewportChange = useCallback((newViewport: { x: number; y: number; zoom: number }) => {
    setViewport(newViewport);
  }, []);

  /**
   * Handle minimap navigation
   */
  const handleMinimapNavigation = useCallback((x: number, y: number) => {
    setExternalViewport({ x, y });
  }, []);

  /**
   * Toggle biome display
   */
  const toggleBiomes = useCallback(() => {
    setShowBiomes(prev => !prev);
    addMessage(showBiomes ? 'Biomes Hidden' : 'Biomes Shown');
  }, [showBiomes, addMessage]);

  /**
   * Toggle particle effects
   */
  const toggleParticleEffects = useCallback(() => {
    setParticleEffects(prev => !prev);
    addMessage(particleEffects ? 'Particle Effects Disabled' : 'Particle Effects Enabled');
  }, [particleEffects, addMessage]);

  /**
   * Find next undug cell for auto-dig
   */
  const findNextUndugCell = useCallback(() => {
    const undugCells: { x: number; y: number; cell: GridCell }[] = [];
    
    // Iterate through the grid properly
    for (let y = 0; y < GAME_CONFIG.GRID_SIZE; y++) {
      for (let x = 0; x < GAME_CONFIG.GRID_SIZE; x++) {
        const cell = gameState.grid[y]?.[x];
        if (cell && !cell.isDug) {
          undugCells.push({ x, y, cell });
        }
      }
    }
    
    if (undugCells.length === 0) return null;
    
    // Find cell closest to center
    const centerX = GAME_CONFIG.GRID_SIZE / 2;
    const centerY = GAME_CONFIG.GRID_SIZE / 2;
    
    let closestCell = null;
    let minDistance = Infinity;
    
    for (const { x, y } of undugCells) {
      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
      
      if (distance < minDistance) {
        minDistance = distance;
        closestCell = { x, y };
      }
    }
    
    return closestCell;
  }, [gameState.grid]);

  /**
   * Toggle auto-dig mode
   */
  const toggleAutoDig = useCallback(() => {
    if (autoDigMode) {
      // Stop auto-dig
      if (autoDigInterval) {
        clearInterval(autoDigInterval);
        setAutoDigInterval(null);
      }
      setAutoDigMode(false);
      addMessage('Auto-dig disabled');
    } else {
      // Disable batch mode if it's active to avoid conflicts
      if (batchMode) {
        setBatchMode(false);
        setSelectedCells(new Set());
        addMessage('Batch mode disabled - Auto-dig enabled');
      }
      
      // Start auto-dig
      setAutoDigMode(true);
      addMessage(ENHANCED_GAME_MESSAGES.AUTO_DIG_ENABLED);
      
      const interval = setInterval(() => {
        const nextCell = findNextUndugCell();
        if (nextCell && gameState.gameStatus === 'playing') {
          handleCellClick(nextCell.x, nextCell.y);
        }
      }, AUTO_DIG_CONFIG.BASE_SPEED);
      
      setAutoDigInterval(interval);
    }
  }, [autoDigMode, autoDigInterval, batchMode, findNextUndugCell, gameState.gameStatus, handleCellClick, addMessage]);

  /**
   * Toggle batch mode
   */
  const toggleBatchMode = useCallback(() => {
    if (batchMode) {
      // Disable batch mode
      setBatchMode(false);
      setSelectedCells(new Set());
      addMessage('Batch mode disabled');
    } else {
      // Disable auto-dig if it's active to avoid conflicts
      if (autoDigMode) {
        if (autoDigInterval) {
          clearInterval(autoDigInterval);
          setAutoDigInterval(null);
        }
        setAutoDigMode(false);
        addMessage('Auto-dig disabled - Batch mode enabled');
      }
      
      // Enable batch mode
      setBatchMode(true);
      setSelectedCells(new Set());
      addMessage('Batch mode enabled - Ctrl+Click to select cells');
    }
  }, [batchMode, autoDigMode, autoDigInterval, addMessage]);

  /**
   * Execute batch dig operation
   */
  const executeBatchDig = useCallback(() => {
    if (selectedCells.size === 0) {
      addMessage('No cells selected for batch operation');
      return;
    }

    let totalScore = 0;
    let itemsFound = { stones: 0, gold: 0, diamonds: 0, coal: 0, emeralds: 0, rubies: 0 };

    selectedCells.forEach(cellId => {
      const [x, y] = cellId.split('-').map(Number);
      const result = digCell(x, y);
      if (result) {
        totalScore += result.score;
        itemsFound.stones += result.stones;
        itemsFound.gold += result.gold;
        itemsFound.diamonds += result.diamonds;
        itemsFound.coal += result.coal || 0;
        itemsFound.emeralds += result.emeralds || 0;
        itemsFound.rubies += result.rubies || 0;
      }
    });

    // Show batch results
    addMessage(`Batch dig complete! +${totalScore} points from ${selectedCells.size} cells`);
    if (itemsFound.gold > 0) addMessage(`Found ${itemsFound.gold} gold!`);
    if (itemsFound.diamonds > 0) addMessage(`Found ${itemsFound.diamonds} diamonds!`);
    if (itemsFound.emeralds > 0) addMessage(`Found ${itemsFound.emeralds} emeralds!`);
    if (itemsFound.rubies > 0) addMessage(`Found ${itemsFound.rubies} rubies!`);

    setSelectedCells(new Set());
  }, [selectedCells, digCell, addMessage]);

  /**
   * Clear selected cells
   */
  const clearSelection = useCallback(() => {
    setSelectedCells(new Set());
    addMessage('Selection cleared');
  }, [addMessage]);

  /**
   * Cleanup auto-dig on unmount or game end
   */
  useEffect(() => {
    if (gameState.gameStatus !== 'playing' && autoDigInterval) {
      clearInterval(autoDigInterval);
      setAutoDigInterval(null);
      setAutoDigMode(false);
    }
    
    return () => {
      if (autoDigInterval) {
        clearInterval(autoDigInterval);
      }
    };
  }, [gameState.gameStatus, autoDigInterval]);

  /**
   * Keyboard shortcuts
   */
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Ignore if typing in input fields
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case CONVENIENCE_CONFIG.KEYBOARD_SHORTCUTS.AUTO_DIG.toLowerCase():
          event.preventDefault();
          toggleAutoDig();
          break;
        case CONVENIENCE_CONFIG.KEYBOARD_SHORTCUTS.PAUSE.toLowerCase():
          event.preventDefault();
          handlePause();
          break;
        case CONVENIENCE_CONFIG.KEYBOARD_SHORTCUTS.RESET.toLowerCase():
          event.preventDefault();
          if (confirm('Are you sure you want to reset the game?')) {
            handleReset();
          }
          break;
        case ' ': // Space for dig (when auto-dig is off)
          event.preventDefault();
          if (!autoDigMode) {
            const nextCell = findNextUndugCell();
            if (nextCell) {
              handleCellClick(nextCell.x, nextCell.y);
            }
          }
          break;
        case 'b': // Toggle build menu
          event.preventDefault();
          setShowStructureMenu(prev => !prev);
          break;
        case 'escape': // Cancel build mode
          event.preventDefault();
          setBuildMode(null);
          break;
        case 'h': // Toggle help panel
          event.preventDefault();
          setShowHelpPanel(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleAutoDig, handlePause, handleReset, autoDigMode, findNextUndugCell, handleCellClick]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pixel-dirt flex items-center justify-center">
        <div className="pixel-panel p-8 text-center">
          <div className="text-2xl font-bold mb-4">Loading Game...</div>
          <div className="animate-pulse">⛏️</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEOMetaManager pageType="game" />
      <div className="min-h-screen bg-pixel-dirt game-container">
      {/* Header */}
      <header className="bg-pixel-brown border-b-4 border-pixel-dark p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">
              ⛏️ Mining Grid - Status: {gameState.gameStatus} - Disabled: {gameState.gameStatus !== 'playing' ? 'YES' : 'NO'}
            </h2>
            <div className="text-sm text-gray-300">
              LocalStorage: {localStorage.getItem('pixel-mining-game-state') ? 'HAS DATA' : 'EMPTY'}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="pixel-btn px-4 py-2 text-sm hover:bg-pixel-light transition-colors"
            >
              ← Home
            </Link>
            <h1 className="text-2xl font-bold text-pixel-text">
              🏔️ Pixel Mining Adventure
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={toggleBiomes}
              className={cn(
                "pixel-btn px-3 py-2 text-sm transition-colors",
                showBiomes ? "bg-green-600 hover:bg-green-700" : "bg-gray-600 hover:bg-gray-700"
              )}
            >
              🗺️ Biomes
            </button>
            <button
              onClick={toggleParticleEffects}
              className={cn(
                "pixel-btn px-3 py-2 text-sm transition-colors",
                particleEffects ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-600 hover:bg-gray-700"
              )}
            >
              ✨ Effects
            </button>
            <button
              onClick={() => setShowStructureMenu(!showStructureMenu)}
              className={cn(
                "pixel-btn px-3 py-2 text-sm transition-colors",
                showStructureMenu ? "bg-purple-600 hover:bg-purple-700" : "bg-purple-500 hover:bg-purple-600"
              )}
            >
              🏗️ Build
            </button>
            <TooltipWrapper content={TOOLTIP_CONTENT.AUTO_DIG} showTooltip={showTooltip} hideTooltip={hideTooltip}>
              <button
                onClick={toggleAutoDig}
                className={cn(
                  "pixel-btn px-3 py-2 text-sm transition-colors tutorial-auto-dig",
                  autoDigMode ? "bg-orange-600 hover:bg-orange-700" : "bg-orange-500 hover:bg-orange-600"
                )}
                disabled={gameState.gameStatus !== 'playing'}
              >
                ⚡ {autoDigMode ? 'Stop Auto' : 'Auto Dig'}
              </button>
            </TooltipWrapper>
            <TooltipWrapper content={TOOLTIP_CONTENT.BATCH_MODE} showTooltip={showTooltip} hideTooltip={hideTooltip}>
              <button
                onClick={toggleBatchMode}
                className={cn(
                  "pixel-btn px-3 py-2 text-sm transition-colors tutorial-batch-mode",
                  batchMode ? "bg-cyan-600 hover:bg-cyan-700" : "bg-cyan-500 hover:bg-cyan-600"
                )}
                disabled={gameState.gameStatus !== 'playing'}
              >
                📦 {batchMode ? 'Exit Batch' : 'Batch Mode'}
              </button>
            </TooltipWrapper>
            <button
              onClick={handlePause}
              className="pixel-btn px-3 py-2 text-sm bg-yellow-600 hover:bg-yellow-700 transition-colors"
            >
              {gameState.gameStatus === 'paused' ? '▶️ Resume' : '⏸️ Pause'}
            </button>
            <button
              onClick={handleReset}
              className="pixel-btn px-3 py-2 text-sm bg-red-600 hover:bg-red-700 transition-colors"
            >
              🔄 Reset
            </button>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="pixel-btn px-3 py-2 text-sm bg-purple-600 hover:bg-purple-700 transition-colors"
            >
              🗑️ Clear All
            </button>
          </div>
        </div>
      </header>

      {/* Game Stats */}
      <div className="bg-pixel-brown border-b-2 border-pixel-dark p-4 tutorial-stats">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <TooltipWrapper content={TOOLTIP_CONTENT.SCORE} showTooltip={showTooltip} hideTooltip={hideTooltip}>
            <div className="pixel-panel p-3 text-center tutorial-score">
              <div className="text-lg font-bold text-yellow-400">{gameState.score}</div>
              <div className="text-xs text-pixel-text">Score</div>
            </div>
          </TooltipWrapper>
          <TooltipWrapper content={TOOLTIP_CONTENT.DIGS_REMAINING} showTooltip={showTooltip} hideTooltip={hideTooltip}>
            <div className="pixel-panel p-3 text-center">
              <div className="text-lg font-bold text-blue-400">{gameState.digsRemaining}</div>
              <div className="text-xs text-pixel-text">Digs Left</div>
            </div>
          </TooltipWrapper>
          <TooltipWrapper content={TOOLTIP_CONTENT.STONES} showTooltip={showTooltip} hideTooltip={hideTooltip}>
            <div className="pixel-panel p-3 text-center">
              <div className="text-lg font-bold text-gray-400">{gameState.itemsFound.stones}</div>
              <div className="text-xs text-pixel-text">🪨 Stones</div>
            </div>
          </TooltipWrapper>
          <TooltipWrapper content={TOOLTIP_CONTENT.GOLD} showTooltip={showTooltip} hideTooltip={hideTooltip}>
            <div className="pixel-panel p-3 text-center">
              <div className="text-lg font-bold text-yellow-400">{gameState.itemsFound.gold}</div>
              <div className="text-xs text-pixel-text">🥇 Gold</div>
            </div>
          </TooltipWrapper>
          <TooltipWrapper content={TOOLTIP_CONTENT.DIAMONDS} showTooltip={showTooltip} hideTooltip={hideTooltip}>
            <div className="pixel-panel p-3 text-center">
              <div className="text-lg font-bold text-cyan-400">{gameState.itemsFound.diamonds}</div>
              <div className="text-xs text-pixel-text">💎 Diamonds</div>
            </div>
          </TooltipWrapper>
          <TooltipWrapper content={TOOLTIP_CONTENT.BIOMES_UNLOCKED} showTooltip={showTooltip} hideTooltip={hideTooltip}>
            <div className="pixel-panel p-3 text-center">
              <div className="text-lg font-bold text-green-400">{gameState.unlockedBiomes.length}</div>
              <div className="text-xs text-pixel-text">🗺️ Biomes</div>
            </div>
          </TooltipWrapper>
        </div>
      </div>

      {/* Messages */}
      {recentMessages.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2">
          {recentMessages.map((message, index) => (
            <div
              key={`${message}-${index}`}
              className="pixel-panel p-3 bg-blue-900 border-blue-700 text-blue-100 animate-fade-in"
              style={{
                animationDelay: `${index * 100}ms`,
                opacity: 1 - (index * 0.2)
              }}
            >
              {message}
            </div>
          ))}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="fixed top-20 left-4 z-50">
          <div className="pixel-panel p-3 bg-red-900 border-red-700 text-red-100">
            ⚠️ {error}
          </div>
        </div>
      )}

      {/* Main Game Area */}
      <main className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Game Grid */}
          <div className="lg:col-span-3">
            <div className="pixel-panel p-4">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-pixel-text">Mining Grid</h2>
                <div className="text-sm text-pixel-text">
                  Zoom: {Math.round(viewport.zoom * 100)}% | 
                  Position: ({Math.round(viewport.x)}, {Math.round(viewport.y)}) |
                  Status: {gameState.gameStatus} |
                  Disabled: {gameState.gameStatus !== 'playing' ? 'YES' : 'NO'}
                </div>
              </div>
              
              <TooltipWrapper content={TOOLTIP_CONTENT.GAME_GRID} showTooltip={showTooltip} hideTooltip={hideTooltip}>
                <div className="relative bg-pixel-dark rounded-lg overflow-hidden tutorial-game-grid">
                  <CanvasGameGrid
                    grid={gameState.grid}
                    onCellClick={handleCellClick}
                    disabled={gameState.gameStatus !== 'playing'}
                    onViewportChange={handleViewportChange}
                    externalViewport={externalViewport}
                    biomes={gameState.biomes}
                    showBiomes={showBiomes}
                    particleEffects={particleEffects}
                    selectedCells={selectedCells}
                    batchMode={batchMode}
                  />
                </div>
              </TooltipWrapper>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Minimap */}
            <TooltipWrapper content={TOOLTIP_CONTENT.MINIMAP} showTooltip={showTooltip} hideTooltip={hideTooltip}>
              <div className="tutorial-minimap">
                <Minimap
                    grid={gameState.grid}
                  viewport={viewport}
                  canvasSize={canvasSize}
                  onViewportChange={handleMinimapNavigation}
                  biomes={gameState.biomes}
                  showBiomes={showBiomes}
                />
              </div>
            </TooltipWrapper>

            {/* Biomes Panel */}
            <div className="pixel-panel p-4">
              <h3 className="text-lg font-bold text-pixel-text mb-3">🗺️ Biomes</h3>
              <div className="space-y-2">
                {Object.entries(GAME_CONFIG.BIOMES).map(([biomeType, biome]) => {
                  const isUnlocked = gameState.unlockedBiomes.includes(biomeType as BiomeType);
                  return (
                    <div
                      key={biomeType}
                      className={cn(
                        "p-2 rounded border-2 text-sm",
                        isUnlocked 
                          ? "border-green-500 bg-green-900/20 text-green-100"
                          : "border-gray-500 bg-gray-900/20 text-gray-400"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span>{biome.emoji} {biome.name}</span>
                        {isUnlocked ? (
                          <span className="text-green-400">✓</span>
                        ) : (
                          <span className="text-gray-500">🔒</span>
                        )}
                      </div>
                      {!isUnlocked && (
                        <div className="text-xs mt-1 text-gray-500">
                          {biome.unlockRequirement?.score && 
                            `Score: ${biome.unlockRequirement.score}`}
                          {biome.unlockRequirement?.itemsFound && 
                            ` Items needed`}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Structures Panel */}
            {showStructureMenu && (
              <div className="pixel-panel p-4">
                <h3 className="text-lg font-bold text-pixel-text mb-3">🏗️ Structures</h3>
                <div className="space-y-2">
                  {Object.entries(STRUCTURE_TYPES).map(([structureType, structure]) => {
                    const cost = getStructureCost(structureType as StructureType);
                    // For now, assume we can build (will check specific cell when placing)
                    const canBuild = true;
                    const canAfford = gameState.score >= cost;
                    
                    return (
                      <button
                        key={structureType}
                        onClick={() => {
                          setBuildMode(buildMode === structureType ? null : structureType as StructureType);
                        }}
                        className={cn(
                          "w-full p-2 rounded border-2 text-sm text-left transition-colors",
                          buildMode === structureType
                            ? "border-purple-400 bg-purple-900/40 text-purple-100"
                            : canAfford
                            ? "border-gray-500 bg-gray-900/20 text-gray-100 hover:border-purple-400"
                            : "border-red-500 bg-red-900/20 text-red-400 cursor-not-allowed"
                        )}
                        disabled={!canAfford}
                      >
                        <div className="flex items-center justify-between">
                          <span>{structure.emoji} {structure.name}</span>
                          <span className={cn(
                            "text-xs",
                            canAfford ? "text-yellow-400" : "text-red-400"
                          )}>
                            💰{cost}
                          </span>
                        </div>
                        <div className="text-xs mt-1 text-gray-400">
                          {structure.description}
                        </div>
                        {buildMode === structureType && (
                          <div className="text-xs mt-1 text-purple-300">
                            Click on a dug cell to build
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                {buildMode && (
                  <button
                    onClick={() => setBuildMode(null)}
                    className="w-full mt-2 px-3 py-2 text-sm bg-gray-600 hover:bg-gray-700 rounded transition-colors"
                  >
                    Cancel Building
                  </button>
                )}
              </div>
            )}

            {/* Batch Operations Panel */}
            {batchMode && (
              <div className="pixel-panel p-4">
                <h3 className="text-lg font-bold text-pixel-text mb-3">📦 Batch Operations</h3>
                <div className="space-y-3">
                  <div className="text-sm text-pixel-text">
                    Selected: {selectedCells.size}/{CONVENIENCE_CONFIG.BATCH_OPERATION_SIZE} cells
                  </div>
                  
                  {selectedCells.size > 0 && (
                    <div className="space-y-2">
                      <button
                        onClick={executeBatchDig}
                        className="w-full pixel-btn px-3 py-2 text-sm bg-green-600 hover:bg-green-700 transition-colors"
                      >
                        ⛏️ Dig Selected ({selectedCells.size})
                      </button>
                      <button
                        onClick={clearSelection}
                        className="w-full pixel-btn px-3 py-2 text-sm bg-gray-600 hover:bg-gray-700 transition-colors"
                      >
                        🗑️ Clear Selection
                      </button>
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-400">
                    {batchMode ? 'Click cells to select them' : 'Hold Ctrl and click to select multiple cells'}
                  </div>
                </div>
              </div>
            )}

            {/* Resources Panel */}
            <div className="pixel-panel p-4">
              <h3 className="text-lg font-bold text-pixel-text mb-3">📦 Resources</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>🪨 Stones:</span>
                  <span className="font-bold">{gameState.itemsFound.stones}</span>
                </div>
                <div className="flex justify-between">
                  <span>🥇 Gold:</span>
                  <span className="font-bold text-yellow-400">{gameState.itemsFound.gold}</span>
                </div>
                <div className="flex justify-between">
                  <span>💎 Diamonds:</span>
                  <span className="font-bold text-cyan-400">{gameState.itemsFound.diamonds}</span>
                </div>
                {gameState.itemsFound.coal > 0 && (
                  <div className="flex justify-between">
                    <span>⚫ Coal:</span>
                    <span className="font-bold text-gray-400">{gameState.itemsFound.coal}</span>
                  </div>
                )}
                {gameState.itemsFound.emeralds > 0 && (
                  <div className="flex justify-between">
                    <span>💚 Emerald:</span>
                    <span className="font-bold text-green-400">{gameState.itemsFound.emeralds}</span>
                  </div>
                )}
                {gameState.itemsFound.rubies > 0 && (
                  <div className="flex justify-between">
                    <span>❤️ Ruby:</span>
                    <span className="font-bold text-red-400">{gameState.itemsFound.rubies}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Controls Panel */}
            <div className="pixel-panel p-4">
              <h3 className="text-lg font-bold text-pixel-text mb-3">🎮 Controls</h3>
              <div className="space-y-2 text-sm text-pixel-text">
                <div>🖱️ Click: Dig cell</div>
                <div>🏗️ Build: Select structure & click dug cell</div>
                <div>🔍 Wheel: Zoom in/out</div>
                <div>👆 Drag: Pan around</div>
                <div>🗺️ Toggle biomes</div>
                <div>✨ Toggle effects</div>
                <div className="mt-3 pt-2 border-t border-gray-600">
                  <div className="font-bold mb-1">⌨️ Shortcuts:</div>
                  <div>Space: Quick dig</div>
                  <div>A: Toggle auto-dig</div>
                  <div>P: Pause/Resume</div>
                  <div>R: Reset game</div>
                  <div>B: Toggle build menu</div>
                  <div>Esc: Cancel build</div>
                  <div>Ctrl+Click: Select for batch</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Game Over Modal */}
      {showGameOver && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="pixel-panel p-8 max-w-md mx-4 text-center">
            <h2 className="text-3xl font-bold text-pixel-text mb-4">🎉 Game Complete!</h2>
            <div className="space-y-2 mb-6">
              <div className="text-xl">Final Score: <span className="text-yellow-400 font-bold">{gameState.score}</span></div>
              <div>Digs Used: {GAME_CONFIG.INITIAL_DIGS - gameState.digsRemaining}</div>
              <div>Items Found: {gameState.itemsFound.stones + gameState.itemsFound.gold + gameState.itemsFound.diamonds}</div>
              <div>Biomes Unlocked: {gameState.unlockedBiomes.length}</div>
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleReset}
                className="pixel-btn px-6 py-3 bg-green-600 hover:bg-green-700 transition-colors"
              >
                🔄 Play Again
              </button>
              <Link
                to="/"
                className="pixel-btn px-6 py-3 bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                🏠 Home
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Welcome Screen */}
      <WelcomeScreen
        isVisible={shouldShowWelcome()}
        onStartTutorial={() => {
          startTutorial();
          addMessage('Tutorial started! Follow the guide to learn how to play.');
        }}
        onQuickStart={() => {
          skipTutorial();
          addMessage('Welcome to Pixel Mining! Press H to view help.');
        }}
        onViewGuide={() => {
          skipTutorial();
          setShowHelpPanel(true);
          addMessage('Help panel opened! Learn how to play and discover useful tips.');
        }}
      />

      {/* Tutorial Overlay */}
      {tutorialState.isActive && currentStep && (
        <TutorialOverlay
          step={currentStep}
          currentStepIndex={tutorialState.currentStep}
          totalSteps={9} // Total tutorial steps
          onNext={nextStep}
          onPrev={prevStep}
          onSkip={() => {
            skipTutorial();
            addMessage('Tutorial skipped. Press H to view help.');
          }}
          onComplete={() => {
            completeTutorial();
            addMessage('🎉 Congratulations! You completed the tutorial. Now go explore and find treasures!');
          }}
          isVisible={tutorialState.isActive}
        />
      )}

      {/* Progress Indicators */}
      <ProgressIndicators
        score={gameState.score}
        digsUsed={GAME_CONFIG.INITIAL_DIGS - gameState.digsRemaining}
        totalDigs={GAME_CONFIG.INITIAL_DIGS}
        unlockedBiomes={gameState.unlockedBiomes}
        itemsFound={gameState.itemsFound}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />

      {/* Floating Action Panel */}
      <FloatingActionPanel
        autoDigMode={autoDigMode}
        onToggleAutoDig={toggleAutoDig}
        batchMode={batchMode}
        onToggleBatchMode={toggleBatchMode}
        buildMode={!!buildMode}
        onToggleBuildMode={() => setShowStructureMenu(!showStructureMenu)}
        gameStatus={gameState.gameStatus}
        onPause={handlePause}
        onReset={handleReset}
        onShowHelp={() => setShowHelpPanel(true)}
        showTooltip={showTooltip}
        hideTooltip={hideTooltip}
      />

      {/* Help Panel */}
      <HelpPanel
        isVisible={showHelpPanel}
        onClose={() => setShowHelpPanel(false)}
      />

      {/* Dig Popup */}
      {selectedCell && (
        <DigPopup
          cell={selectedCell.cell}
          position={selectedCell.position}
          isVisible={showDigPopup}
          onStartDig={handleStartDig}
          onClose={handleCloseDigPopup}
          isDigging={isDigging}
        />
      )}

      {/* Dig Animation */}
      <DigAnimation
        isActive={showDigAnimation}
        position={digAnimationPosition}
        onComplete={() => {
          setShowDigAnimation(false);
        }}
      />

      {/* Tooltip */}
      <Tooltip tooltip={tooltip} />
      </div>
    </>
  );
};

export default Game;