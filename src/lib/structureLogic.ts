/**
 * Structure Logic - Handles building and managing structures on the game grid
 */

import { GridCell, GameState, Structure, StructureType } from './types';
import { STRUCTURE_TYPES } from './constants';

/**
 * Check if a cell can have a structure built on it
 */
export function canBuildStructure(cell: GridCell, structureType: StructureType): boolean {
  // Can only build on dug cells (empty content)
  if (!cell.isDug || cell.content.type !== 'empty') {
    return false;
  }
  
  // Can't build if there's already a structure
  if (cell.structure) {
    return false;
  }
  
  return true;
}

/**
 * Calculate the cost to build a structure
 */
export function getStructureCost(structureType: StructureType): number {
  return STRUCTURE_TYPES[structureType].cost;
}

/**
 * Build a structure on a cell
 */
export function buildStructure(
  gameState: GameState, 
  x: number, 
  y: number, 
  structureType: StructureType
): GameState {
  const cellId = `${x}-${y}`;
  const cell = gameState.grid[cellId];
  
  if (!cell || !canBuildStructure(cell, structureType)) {
    return gameState;
  }
  
  const cost = getStructureCost(structureType);
  if (gameState.score < cost) {
    return gameState;
  }
  
  const structure: Structure = {
    type: structureType,
    x,
    y,
    level: 1,
    builtAt: Date.now(),
    isActive: true,
  };
  
  const updatedCell: GridCell = {
    ...cell,
    structure,
  };
  
  return {
    ...gameState,
    grid: {
      ...gameState.grid,
      [cellId]: updatedCell,
    },
    score: gameState.score - cost,
    structures: [...gameState.structures, structure],
  };
}

/**
 * Get all structures of a specific type
 */
export function getStructuresByType(gameState: GameState, structureType: StructureType): Structure[] {
  return gameState.structures.filter(structure => structure.type === structureType);
}

/**
 * Get structures within a radius of a position
 */
export function getStructuresInRadius(
  gameState: GameState, 
  centerX: number, 
  centerY: number, 
  radius: number
): Structure[] {
  return gameState.structures.filter(structure => {
    const distance = Math.sqrt(
      Math.pow(structure.x - centerX, 2) + Math.pow(structure.y - centerY, 2)
    );
    return distance <= radius;
  });
}

/**
 * Calculate efficiency bonus from nearby workshops
 */
export function calculateEfficiencyBonus(
  gameState: GameState, 
  x: number, 
  y: number
): number {
  const workshops = getStructuresInRadius(gameState, x, y, 5).filter(
    structure => structure.type === 'workshop' && structure.isActive
  );
  
  let bonus = 1.0;
  workshops.forEach(workshop => {
    const structureConfig = STRUCTURE_TYPES.workshop;
    const effect = structureConfig.effects.find(e => e.type === 'efficiency_boost');
    if (effect) {
      bonus *= effect.value;
    }
  });
  
  return bonus;
}

/**
 * Get auto-dig structures that should be active
 */
export function getActiveAutoDigs(gameState: GameState): Structure[] {
  return gameState.structures.filter(
    structure => structure.type === 'mine_shaft' && structure.isActive
  );
}

/**
 * Process auto-dig for mine shafts
 */
export function processAutoDig(gameState: GameState): GameState {
  const autoDigs = getActiveAutoDigs(gameState);
  let updatedGameState = { ...gameState };
  
  autoDigs.forEach(structure => {
    // Find cells within radius that can be auto-dug
    const radius = 3;
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        const targetX = structure.x + dx;
        const targetY = structure.y + dy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance <= radius) {
          const cellId = `${targetX}-${targetY}`;
          const cell = updatedGameState.grid[cellId];
          
          if (cell && !cell.isDug && Math.random() < 0.1) { // 10% chance per tick
            // Auto-dig this cell
            const updatedCell: GridCell = {
              ...cell,
              isDug: true,
            };
            
            updatedGameState = {
              ...updatedGameState,
              grid: {
                ...updatedGameState.grid,
                [cellId]: updatedCell,
              },
            };
          }
        }
      }
    }
  });
  
  return updatedGameState;
}

/**
 * Calculate storage capacity bonus from storage structures
 */
export function calculateStorageBonus(gameState: GameState): number {
  const storages = getStructuresByType(gameState, 'storage');
  let bonus = 0;
  
  storages.forEach(storage => {
    const structureConfig = STRUCTURE_TYPES.storage;
    const effect = structureConfig.effects.find(e => e.type === 'storage_increase');
    if (effect) {
      bonus += effect.value;
    }
  });
  
  return bonus;
}

/**
 * Upgrade a structure to the next level
 */
export function upgradeStructure(
  gameState: GameState, 
  structureId: string
): GameState {
  const structure = gameState.structures.find(s => `${s.x}-${s.y}` === structureId);
  if (!structure) {
    return gameState;
  }
  
  const upgradeCost = getStructureCost(structure.type) * structure.level;
  if (gameState.score < upgradeCost) {
    return gameState;
  }
  
  const updatedStructures = gameState.structures.map(s => 
    s === structure ? { ...s, level: s.level + 1 } : s
  );
  
  return {
    ...gameState,
    structures: updatedStructures,
    score: gameState.score - upgradeCost,
  };
}

/**
 * Remove/demolish a structure
 */
export function demolishStructure(
  gameState: GameState, 
  x: number, 
  y: number
): GameState {
  const cellId = `${x}-${y}`;
  const cell = gameState.grid[cellId];
  
  if (!cell || !cell.structure) {
    return gameState;
  }
  
  const updatedCell: GridCell = {
    ...cell,
    structure: undefined,
  };
  
  const updatedStructures = gameState.structures.filter(
    s => !(s.x === x && s.y === y)
  );
  
  // Refund 50% of the structure cost
  const refund = Math.floor(getStructureCost(cell.structure.type) * 0.5);
  
  return {
    ...gameState,
    grid: {
      ...gameState.grid,
      [cellId]: updatedCell,
    },
    structures: updatedStructures,
    score: gameState.score + refund,
  };
}