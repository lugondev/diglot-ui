/**
 * Core game logic utilities for Pixel Mining Game with biome support
 */

import { GridCell, CellContent, GameState, ItemsFound, BiomeZone, Structure, BiomeType } from './types';
import { GAME_CONFIG } from './constants';
import { generateBiomeZones, getBiomeForCell, generateBiomeContent, initializeBiomeGrid } from './biomeLogic';
import { calculateEfficiencyBonus, processAutoDig } from './structureLogic';

/**
 * Generate random content for a cell based on probabilities
 */
export function generateRandomContent(): CellContent {
  const random = Math.random();
  const { PROBABILITIES, SCORES } = GAME_CONFIG;
  
  if (random < PROBABILITIES.diamond) {
    return { type: 'diamond', value: SCORES.DIAMOND };
  } else if (random < PROBABILITIES.diamond + PROBABILITIES.gold) {
    return { type: 'gold', value: SCORES.GOLD };
  } else if (random < PROBABILITIES.diamond + PROBABILITIES.gold + PROBABILITIES.coal) {
    return { type: 'coal', value: SCORES.COAL };
  } else if (random < PROBABILITIES.diamond + PROBABILITIES.gold + PROBABILITIES.coal + PROBABILITIES.emerald) {
    return { type: 'emerald', value: SCORES.EMERALD };
  } else if (random < PROBABILITIES.diamond + PROBABILITIES.gold + PROBABILITIES.coal + PROBABILITIES.emerald + PROBABILITIES.ruby) {
    return { type: 'ruby', value: SCORES.RUBY };
  } else if (random < PROBABILITIES.diamond + PROBABILITIES.gold + PROBABILITIES.coal + PROBABILITIES.emerald + PROBABILITIES.ruby + PROBABILITIES.stone) {
    return { type: 'stone', value: SCORES.STONE };
  } else {
    return { type: 'empty', value: SCORES.EMPTY };
  }
}

/**
 * Create a unique cell ID
 */
export function createCellId(x: number, y: number): string {
  return `cell-${x}-${y}`;
}

/**
 * Initialize a new game grid with biome support
 */
export function initializeGrid(): GridCell[][] {
  // Generate biome zones first
  const biomeZones = generateBiomeZones();
  
  // Initialize grid with biome-aware content
  return initializeBiomeGrid(biomeZones);
}

/**
 * Calculate score for found content
 */
export function calculateScore(content: CellContent): number {
  return content.value;
}

/**
 * Update items found count with new resource types
 */
export function updateItemsFound(itemsFound: ItemsFound, content: CellContent): ItemsFound {
  const newItemsFound = { ...itemsFound };
  
  switch (content.type) {
    case 'stone':
      newItemsFound.stones += 1;
      break;
    case 'gold':
      newItemsFound.gold += 1;
      break;
    case 'diamond':
      newItemsFound.diamonds += 1;
      break;
    case 'coal':
      newItemsFound.coal += 1;
      break;
    case 'emerald':
      newItemsFound.emeralds += 1;
      break;
    case 'ruby':
      newItemsFound.rubies += 1;
      break;
    default:
      // No change for empty cells
      break;
  }
  
  return newItemsFound;
}

/**
 * Check if the game should end
 */
export function checkGameEnd(digsRemaining: number, grid: GridCell[][]): boolean {
  // Game ends if no digs remaining
  if (digsRemaining <= 0) {
    return true;
  }
  
  // Game ends if all cells are dug
  const totalCells = GAME_CONFIG.GRID_SIZE * GAME_CONFIG.GRID_SIZE;
  const dugCells = grid.flat().filter(cell => cell.isDug).length;
  
  return dugCells >= totalCells;
}

/**
 * Dig a cell and return the result
 */
export function digCell(
  grid: GridCell[][],
  x: number,
  y: number
): { success: boolean; content: CellContent; newGrid: GridCell[][] } {
  // Check bounds
  if (x < 0 || x >= GAME_CONFIG.GRID_SIZE || y < 0 || y >= GAME_CONFIG.GRID_SIZE) {
    return { success: false, content: { type: 'empty', value: 0 }, newGrid: grid };
  }

  const cell = grid[y][x];
  
  // Check if cell is already dug
  if (cell.isDug) {
    return { success: false, content: cell.content, newGrid: grid };
  }

  // Create new grid with the cell dug
  const newGrid = grid.map((row, rowIndex) =>
    row.map((cell, colIndex) => {
      if (rowIndex === y && colIndex === x) {
        return { ...cell, isDug: true, isRevealed: true };
      }
      return cell;
    })
  );

  return {
    success: true,
    content: cell.content,
    newGrid,
  };
}

/**
 * Create initial game state with biome support
 */
export function createInitialGameState(): GameState {
  const zones = generateBiomeZones();
  const gridArray = initializeBiomeGrid(zones);
  const biomeZones = generateBiomeZones();
  
  return {
    grid: gridArray,
    score: 0,
    digsRemaining: GAME_CONFIG.INITIAL_DIGS,
    itemsFound: {
      stones: 0,
      gold: 0,
      diamonds: 0,
      coal: 0,
      emeralds: 0,
      rubies: 0,
    },
    gameStatus: 'playing',
    startTime: Date.now(),
    playerInventory: {
      coins: 0,
      currentPickaxe: {
        id: 'basic',
        type: 'basic',
        name: 'Basic Pickaxe',
        durability: 10,
        maxDurability: 10,
        efficiency: 1,
        cost: 0,
        emoji: '⛏️',
        color: '#8B4513',
      },
      ownedPickaxes: [],
    },
    biomes: biomeZones,
    territories: [],
    unlockedBiomes: ['forest'], // Start with forest unlocked
    structures: [],
  };
}

/**
 * Reset game to initial state
 */
export function resetGame(): GameState {
  return createInitialGameState();
}

/**
 * Calculate game duration in seconds
 */
export function calculateGameDuration(startTime: number, endTime?: number): number {
  return Math.floor(((endTime || Date.now()) - startTime) / 1000);
}

/**
 * Get total items found across all types
 */
export function getTotalItemsFound(itemsFound: ItemsFound): number {
  return itemsFound.stones + itemsFound.gold + itemsFound.diamonds + 
         itemsFound.coal + itemsFound.emeralds + itemsFound.rubies;
}

/**
 * Calculate game completion percentage
 */
export function getGameCompletionPercentage(grid: GridCell[][]): number {
  const totalCells = GAME_CONFIG.GRID_SIZE * GAME_CONFIG.GRID_SIZE;
  const dugCells = grid.flat().filter(cell => cell.isDug).length;
  return Math.round((dugCells / totalCells) * 100);
}

/**
 * Get remaining valuable items in the grid
 */
export function getRemainingValuableItems(grid: GridCell[][]): ItemsFound {
  const remaining: ItemsFound = {
    stones: 0,
    gold: 0,
    diamonds: 0,
    coal: 0,
    emeralds: 0,
    rubies: 0,
  };

  grid.flat().forEach(cell => {
    if (!cell.isDug) {
      switch (cell.content.type) {
        case 'stone':
          remaining.stones += 1;
          break;
        case 'gold':
          remaining.gold += 1;
          break;
        case 'diamond':
          remaining.diamonds += 1;
          break;
        case 'coal':
          remaining.coal += 1;
          break;
        case 'emerald':
          remaining.emeralds += 1;
          break;
        case 'ruby':
          remaining.rubies += 1;
          break;
      }
    }
  });

  return remaining;
}

/**
 * Calculate potential score from remaining items
 */
export function calculatePotentialScore(grid: GridCell[][]): number {
  const remaining = getRemainingValuableItems(grid);
  const { SCORES } = GAME_CONFIG;
  
  return (
    remaining.stones * SCORES.STONE +
    remaining.gold * SCORES.GOLD +
    remaining.diamonds * SCORES.DIAMOND +
    remaining.coal * SCORES.COAL +
    remaining.emeralds * SCORES.EMERALD +
    remaining.rubies * SCORES.RUBY
  );
}

/**
 * Check if a biome should be unlocked based on player progress
 */
export function checkBiomeUnlock(gameState: GameState): string[] {
  const newUnlocks: string[] = [];
  
  Object.entries(GAME_CONFIG.BIOMES).forEach(([biomeType, biome]) => {
    if (!gameState.unlockedBiomes.includes(biomeType as BiomeType)) {
      const { score: scoreRequired, itemsFound: itemsRequired } = biome.unlockRequirement || { score: 0, itemsFound: {} };
      
      // Check score requirement
      if (scoreRequired && gameState.score >= scoreRequired) {
        newUnlocks.push(biomeType);
      }
      
      // Check items requirement
      if (itemsRequired && Object.keys(itemsRequired).length > 0) {
        const hasAllItems = Object.entries(itemsRequired).every(([itemType, requiredAmount]) => {
          const currentAmount = gameState.itemsFound[itemType as keyof ItemsFound] || 0;
          return currentAmount >= (requiredAmount || 0);
        });
        
        if (hasAllItems) {
          newUnlocks.push(biomeType);
        }
      }
    }
  });
  
  return newUnlocks;
}

/**
 * Get adjacent cells for chain digging
 */
export function getAdjacentCells(x: number, y: number, grid: GridCell[][]): GridCell[] {
  const adjacent: GridCell[] = [];
  const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];
  
  directions.forEach(([dx, dy]) => {
    const newX = x + dx;
    const newY = y + dy;
    
    if (newX >= 0 && newX < GAME_CONFIG.GRID_SIZE && 
        newY >= 0 && newY < GAME_CONFIG.GRID_SIZE) {
      adjacent.push(grid[newY][newX]);
    }
  });
  
  return adjacent;
}

/**
 * Perform chain digging for similar content types
 */
export function performChainDig(
  grid: GridCell[][],
  startX: number,
  startY: number,
  maxChain: number = 5
): { newGrid: GridCell[][]; chainedCells: GridCell[] } {
  const startCell = grid[startY][startX];
  if (startCell.isDug || startCell.content.type === 'empty') {
    return { newGrid: grid, chainedCells: [] };
  }
  
  const targetType = startCell.content.type;
  const chainedCells: GridCell[] = [];
  const visited = new Set<string>();
  const queue: [number, number][] = [[startX, startY]];
  
  let newGrid = [...grid.map(row => [...row])];
  
  while (queue.length > 0 && chainedCells.length < maxChain) {
    const [x, y] = queue.shift()!;
    const cellKey = `${x}-${y}`;
    
    if (visited.has(cellKey)) continue;
    visited.add(cellKey);
    
    const cell = newGrid[y][x];
    if (cell.isDug || cell.content.type !== targetType) continue;
    
    // Dig this cell
    newGrid[y][x] = { ...cell, isDug: true, isRevealed: true };
    chainedCells.push(cell);
    
    // Add adjacent cells to queue
    const adjacent = getAdjacentCells(x, y, newGrid);
    adjacent.forEach(adjCell => {
      if (!adjCell.isDug && adjCell.content.type === targetType) {
        queue.push([adjCell.x, adjCell.y]);
      }
    });
  }
  
  return { newGrid, chainedCells };
}