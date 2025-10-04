/**
 * Biome Logic - Handles biome generation, management, and progression
 */

import { 
  BiomeType, 
  BiomeZone, 
  GridCell, 
  CellContent, 
  GameState,
  ItemsFound 
} from './types';
import { 
  GAME_CONFIG, 
  BIOME_GENERATION, 
  PIXEL_SPRITES 
} from './constants';

/**
 * Generate biome zones for the game grid
 */
export function generateBiomeZones(): BiomeZone[] {
  const zones: BiomeZone[] = [];
  const gridSize = GAME_CONFIG.GRID_SIZE;
  const zoneSize = BIOME_GENERATION.ZONE_SIZE;
  
  // Calculate how many zones fit in each dimension
  const zonesPerRow = Math.floor(gridSize / zoneSize);
  const zonesPerCol = Math.floor(gridSize / zoneSize);
  
  let zoneId = 0;
  
  // Create zones in a pattern: forest (starting), desert, mountain, cave
  const biomePattern: BiomeType[] = ['forest', 'desert', 'mountain', 'cave'];
  
  for (let row = 0; row < zonesPerCol; row++) {
    for (let col = 0; col < zonesPerRow; col++) {
      const biomeIndex = (row + col) % biomePattern.length;
      const biome = biomePattern[biomeIndex];
      
      zones.push({
        id: `zone-${zoneId++}`,
        biome,
        x: col * zoneSize,
        y: row * zoneSize,
        width: zoneSize,
        height: zoneSize,
        isUnlocked: biome === 'forest', // Only forest is unlocked initially
      });
    }
  }
  
  return zones;
}

/**
 * Get the biome for a specific cell coordinate
 */
export function getBiomeForCell(x: number, y: number, zones: BiomeZone[]): BiomeType {
  const zone = zones.find(zone => 
    x >= zone.x && 
    x < zone.x + zone.width && 
    y >= zone.y && 
    y < zone.y + zone.height
  );
  
  return zone?.biome || 'forest'; // Default to forest if no zone found
}

/**
 * Generate cell content based on biome probabilities
 */
export function generateBiomeContent(biome: BiomeType): CellContent {
  const biomeConfig = GAME_CONFIG.BIOMES[biome];
  const probabilities = biomeConfig.contentProbabilities;
  
  const random = Math.random();
  let cumulative = 0;
  
  // Check each content type based on probability
  for (const [type, probability] of Object.entries(probabilities)) {
    cumulative += probability;
    if (random <= cumulative) {
      const contentType = type as CellContent['type'];
      return {
        type: contentType,
        value: GAME_CONFIG.SCORES[contentType.toUpperCase() as keyof typeof GAME_CONFIG.SCORES] || 0,
        sprite: PIXEL_SPRITES[contentType]?.emoji,
        rarity: getRarity(contentType),
      };
    }
  }
  
  // Fallback to empty
  return {
    type: 'empty',
    value: 0,
    sprite: PIXEL_SPRITES.empty.emoji,
    rarity: 'common',
  };
}

/**
 * Determine rarity based on content type
 */
function getRarity(type: CellContent['type']): CellContent['rarity'] {
  switch (type) {
    case 'ruby':
      return 'legendary';
    case 'diamond':
    case 'emerald':
      return 'rare';
    case 'gold':
      return 'uncommon';
    default:
      return 'common';
  }
}

/**
 * Check if a biome should be unlocked based on player progress
 */
export function checkBiomeUnlock(
  biome: BiomeType, 
  gameState: GameState
): boolean {
  const biomeConfig = GAME_CONFIG.BIOMES[biome];
  
  if (!biomeConfig.unlockRequirement) {
    return true; // No requirement means always unlocked
  }
  
  const { score, itemsFound } = biomeConfig.unlockRequirement;
  
  // Check score requirement
  if (gameState.score < score) {
    return false;
  }
  
  // Check items found requirements
  for (const [itemType, requiredCount] of Object.entries(itemsFound)) {
    const currentCount = gameState.itemsFound[itemType as keyof ItemsFound] || 0;
    if (currentCount < requiredCount) {
      return false;
    }
  }
  
  return true;
}

/**
 * Update unlocked biomes based on current game state
 */
export function updateUnlockedBiomes(gameState: GameState): BiomeType[] {
  const unlockedBiomes: BiomeType[] = ['forest']; // Forest is always unlocked
  
  const biomeTypes: BiomeType[] = ['desert', 'mountain', 'cave'];
  
  for (const biome of biomeTypes) {
    if (checkBiomeUnlock(biome, gameState)) {
      unlockedBiomes.push(biome);
    }
  }
  
  return unlockedBiomes;
}

/**
 * Get biome zones that should be unlocked
 */
export function getUnlockedZones(
  zones: BiomeZone[], 
  unlockedBiomes: BiomeType[]
): BiomeZone[] {
  return zones.map(zone => ({
    ...zone,
    isUnlocked: unlockedBiomes.includes(zone.biome),
  }));
}

/**
 * Initialize grid with biome-based content
 */
export function initializeBiomeGrid(zones: BiomeZone[]): GridCell[][] {
  const grid: GridCell[][] = [];
  const gridSize = GAME_CONFIG.GRID_SIZE;
  
  for (let y = 0; y < gridSize; y++) {
    const row: GridCell[] = [];
    for (let x = 0; x < gridSize; x++) {
      const biome = getBiomeForCell(x, y, zones);
      const content = generateBiomeContent(biome);
      
      row.push({
        id: `cell-${x}-${y}`,
        x,
        y,
        isDug: false,
        content,
        isRevealed: false,
        biome,
      });
    }
    grid.push(row);
  }
  
  return grid;
}

/**
 * Get biome statistics for display
 */
export function getBiomeStats(grid: GridCell[][], biome: BiomeType) {
  const biomeCells = grid.flat().filter(cell => cell.biome === biome);
  const dugCells = biomeCells.filter(cell => cell.isDug);
  
  const resourceCounts = dugCells.reduce((acc, cell) => {
    const type = cell.content.type;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    totalCells: biomeCells.length,
    dugCells: dugCells.length,
    completionPercentage: Math.round((dugCells.length / biomeCells.length) * 100),
    resourceCounts,
  };
}

/**
 * Get the dominant biome in a given area
 */
export function getDominantBiome(
  x: number, 
  y: number, 
  radius: number, 
  zones: BiomeZone[]
): BiomeType {
  const biomeCounts: Record<BiomeType, number> = {
    forest: 0,
    desert: 0,
    mountain: 0,
    cave: 0,
  };
  
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const cellX = x + dx;
      const cellY = y + dy;
      
      if (cellX >= 0 && cellX < GAME_CONFIG.GRID_SIZE && 
          cellY >= 0 && cellY < GAME_CONFIG.GRID_SIZE) {
        const biome = getBiomeForCell(cellX, cellY, zones);
        biomeCounts[biome]++;
      }
    }
  }
  
  // Return the biome with the highest count
  return Object.entries(biomeCounts).reduce((a, b) => 
    biomeCounts[a[0] as BiomeType] > biomeCounts[b[0] as BiomeType] ? a : b
  )[0] as BiomeType;
}