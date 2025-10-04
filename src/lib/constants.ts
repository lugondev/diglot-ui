/**
 * Game constants and configuration for Pixel Mining Game
 */

import { GameConfig, PixelArtConfig, PixelSprite, Biome, BiomeType } from './types';

// Core Game Configuration
export const GAME_CONFIG: GameConfig = {
  GRID_SIZE: 100, // 100x100 grid
  CELL_SIZE: 8, // 8px per cell for retro feel
  INITIAL_DIGS: 200, // Starting number of digs
  
  SCORES: {
    EMPTY: 0,
    STONE: 1,
    GOLD: 5,
    DIAMOND: 20,
    COAL: 2,
    EMERALD: 15,
    RUBY: 25,
  },
  
  PROBABILITIES: {
    empty: 0.30, // 30% chance of empty
    stone: 0.35, // 35% chance of stone
    gold: 0.15,  // 15% chance of gold
    diamond: 0.05, // 5% chance of diamond
    coal: 0.10,  // 10% chance of coal
    emerald: 0.03, // 3% chance of emerald
    ruby: 0.02,  // 2% chance of ruby
  },

  BIOMES: {
    forest: {
      type: 'forest',
      name: 'Enchanted Forest',
      description: 'Rich in emeralds and magical resources',
      color: '#228B22',
      backgroundColor: '#006400',
      emoji: '🌲',
      contentProbabilities: {
        empty: 0.25,
        stone: 0.30,
        gold: 0.20,
        diamond: 0.03,
        coal: 0.05,
        emerald: 0.15,
        ruby: 0.02,
      },
      unlockRequirement: {
        score: 100,
        itemsFound: { stones: 10, gold: 5 }
      }
    },
    desert: {
      type: 'desert',
      name: 'Golden Desert',
      description: 'Abundant in gold and precious gems',
      color: '#DAA520',
      backgroundColor: '#B8860B',
      emoji: '🏜️',
      contentProbabilities: {
        empty: 0.35,
        stone: 0.25,
        gold: 0.25,
        diamond: 0.08,
        coal: 0.02,
        emerald: 0.02,
        ruby: 0.03,
      },
      unlockRequirement: {
        score: 250,
        itemsFound: { gold: 15, emeralds: 3 }
      }
    },
    mountain: {
      type: 'mountain',
      name: 'Crystal Mountains',
      description: 'Home to the rarest diamonds and rubies',
      color: '#708090',
      backgroundColor: '#2F4F4F',
      emoji: '⛰️',
      contentProbabilities: {
        empty: 0.20,
        stone: 0.40,
        gold: 0.10,
        diamond: 0.15,
        coal: 0.05,
        emerald: 0.05,
        ruby: 0.05,
      },
      unlockRequirement: {
        score: 500,
        itemsFound: { diamonds: 5, rubies: 2 }
      }
    },
    cave: {
      type: 'cave',
      name: 'Deep Caverns',
      description: 'Dark depths filled with coal and hidden treasures',
      color: '#2F2F2F',
      backgroundColor: '#1C1C1C',
      emoji: '🕳️',
      contentProbabilities: {
        empty: 0.15,
        stone: 0.35,
        gold: 0.15,
        diamond: 0.10,
        coal: 0.20,
        emerald: 0.03,
        ruby: 0.02,
      },
      unlockRequirement: {
        score: 750,
        itemsFound: { coal: 20, diamonds: 8 }
      }
    }
  }
};

// Enhanced Pixel Art Sprites Configuration
export const PIXEL_SPRITES: Record<string, PixelSprite> = {
  empty: {
    type: 'empty',
    emoji: '⬛',
    color: '#654321',
    bgColor: '#8B4513',
  },
  stone: {
    type: 'stone',
    emoji: '🪨',
    color: '#696969',
    bgColor: '#2F4F4F',
  },
  gold: {
    type: 'gold',
    emoji: '🟨',
    color: '#FFD700',
    bgColor: '#DAA520',
  },
  diamond: {
    type: 'diamond',
    emoji: '💎',
    color: '#1E90FF',
    bgColor: '#0066CC',
  },
  coal: {
    type: 'coal',
    emoji: '⚫',
    color: '#2F2F2F',
    bgColor: '#1C1C1C',
  },
  emerald: {
    type: 'emerald',
    emoji: '💚',
    color: '#50C878',
    bgColor: '#228B22',
  },
  ruby: {
    type: 'ruby',
    emoji: '❤️',
    color: '#E0115F',
    bgColor: '#DC143C',
  },
};

// Biome Visual Themes
export const BIOME_THEMES = {
  forest: {
    backgroundColor: '#006400',
    borderColor: '#228B22',
    textColor: '#90EE90',
    accentColor: '#50C878',
  },
  desert: {
    backgroundColor: '#B8860B',
    borderColor: '#DAA520',
    textColor: '#FFFF99',
    accentColor: '#FFD700',
  },
  mountain: {
    backgroundColor: '#2F4F4F',
    borderColor: '#708090',
    textColor: '#E6E6FA',
    accentColor: '#1E90FF',
  },
  cave: {
    backgroundColor: '#1C1C1C',
    borderColor: '#2F2F2F',
    textColor: '#C0C0C0',
    accentColor: '#696969',
  },
} as const;

// Land Development Structures
export const STRUCTURE_TYPES = {
  storage: {
    name: 'Storage Warehouse',
    description: 'Increases inventory capacity',
    cost: 100,
    emoji: '📦',
    effects: [{ type: 'storage_increase', value: 50 }],
  },
  workshop: {
    name: 'Mining Workshop',
    description: 'Boosts mining efficiency in nearby area',
    cost: 200,
    emoji: '🔧',
    effects: [{ type: 'efficiency_boost', value: 1.3, radius: 5 }],
  },
  mine_shaft: {
    name: 'Deep Mine Shaft',
    description: 'Automatically digs resources over time',
    cost: 500,
    emoji: '🕳️',
    effects: [{ type: 'auto_dig', value: 1, radius: 3 }],
  },
  camp: {
    name: 'Base Camp',
    description: 'Provides rest and resource regeneration',
    cost: 150,
    emoji: '🏕️',
    effects: [{ type: 'resource_generation', value: 2 }],
  },
  tower: {
    name: 'Observation Tower',
    description: 'Reveals hidden resources in large area',
    cost: 300,
    emoji: '🗼',
    effects: [{ type: 'efficiency_boost', value: 1.2, radius: 10 }],
  },
} as const;

// Pixel Art Color Configuration
export const PIXEL_ART_CONFIG: PixelArtConfig = {
  colors: {
    dirt: '#8B4513',
    dirtLight: '#CD853F',
    dirtDark: '#654321',
    stone: '#696969',
    stoneLight: '#A9A9A9',
    stoneDark: '#2F4F4F',
    grass: '#228B22',
    grassLight: '#90EE90',
    gold: '#FFD700',
    diamond: '#1E90FF',
    empty: '#654321',
  },
  
  sprites: {
    empty: PIXEL_SPRITES.empty,
    stone: PIXEL_SPRITES.stone,
    gold: PIXEL_SPRITES.gold,
    diamond: PIXEL_SPRITES.diamond,
    coal: PIXEL_SPRITES.coal,
    emerald: PIXEL_SPRITES.emerald,
    ruby: PIXEL_SPRITES.ruby,
  },
  
  animations: {
    dig: 'pixel-shake',
    found: 'pixel-bounce',
    hover: 'pixel-glow',
  },
};

// Biome Generation Configuration
export const BIOME_GENERATION = {
  ZONE_SIZE: 25, // Each biome zone is 25x25 cells
  ZONES_PER_BIOME: 4, // 4 zones per biome type
  TRANSITION_BORDER: 2, // 2-cell border for smooth transitions
  STARTING_BIOME: 'forest' as BiomeType,
} as const;

// Particle System Configuration
export const PARTICLE_CONFIG = {
  MAX_PARTICLES: 100,
  EMISSION_RATES: {
    dig: 5,
    sparkle: 3,
    dust: 8,
    gem: 10,
  },
  LIFETIMES: {
    dig: 1000, // 1 second
    sparkle: 2000, // 2 seconds
    dust: 500, // 0.5 seconds
    gem: 3000, // 3 seconds
  },
  COLORS: {
    dig: ['#8B4513', '#654321', '#A0522D'],
    sparkle: ['#FFD700', '#FFA500', '#FFFF00'],
    dust: ['#D2B48C', '#DEB887', '#F5DEB3'],
    gem: ['#FF69B4', '#00CED1', '#32CD32', '#FF6347'],
  },
} as const;

// Auto-dig Configuration
export const AUTO_DIG_CONFIG = {
  BASE_SPEED: 1000, // 1 dig per second
  MAX_DEPTH: 10, // Maximum auto-dig depth
  EFFICIENCY_BONUS: 0.1, // 10% efficiency bonus per level
  ENERGY_COST: 1, // Energy cost per auto-dig
} as const;

// Game Messages
export const GAME_MESSAGES = {
  WELCOME: 'Welcome to Pixel Mining Game!',
  GAME_OVER: 'Game Over! Your score:',
  NEW_HIGH_SCORE: 'New High Score! Congratulations!',
  NO_DIGS_LEFT: 'No digs left! Game over.',
  FOUND_STONE: 'Found stone! +1 point',
  FOUND_GOLD: 'Found gold! +5 points',
  FOUND_DIAMOND: 'Found diamond! +20 points',
  FOUND_EMPTY: 'Empty cell...',
} as const;

// Enhanced Game Messages
export const ENHANCED_GAME_MESSAGES = {
  ...GAME_MESSAGES,
  GAME_STARTED: 'Game started! Happy mining!',
  FOUND_COAL: 'Found coal! +2 points',
  FOUND_EMERALD: 'Found emerald! +15 points',
  FOUND_RUBY: 'Found ruby! +25 points',
  BIOME_UNLOCKED: 'New biome unlocked!',
  STRUCTURE_BUILT: 'Structure built successfully!',
  AUTO_DIG_ENABLED: 'Auto-dig mode activated!',
  CHAIN_DIG_STARTED: 'Chain digging activated!',
  TERRITORY_EXPANDED: 'Territory expanded!',
} as const;

// Convenience Features Configuration
export const CONVENIENCE_CONFIG = {
  BATCH_OPERATION_SIZE: 25, // Maximum cells per batch operation
  KEYBOARD_SHORTCUTS: {
    DIG: 'Space',
    AUTO_DIG: 'A',
    PAUSE: 'P',
    RESET: 'R',
    SHOP: 'S',
    MINIMAP: 'M',
  },
  DRAG_SELECT_MIN_SIZE: 2, // Minimum 2x2 selection
  UNDO_STACK_SIZE: 10, // Maximum undo operations
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  GAME_STATE: 'pixel-mining-game-state',
  PLAYER_STATS: 'pixel-mining-player-stats',
  HIGH_SCORES: 'pixel-mining-high-scores',
  BIOME_PROGRESS: 'pixel-mining-biome-progress',
  STRUCTURES: 'pixel-mining-structures',
  SETTINGS: 'pixel-mining-settings',
} as const;

// Animation Durations (in milliseconds)
export const ANIMATION_DURATIONS = {
  DIG: 300,
  FOUND: 500,
  HOVER: 200,
  SCORE_UPDATE: 400,
} as const;

// Pixel Art CSS Classes
export const PIXEL_CLASSES = {
  BUTTON: 'pixel-btn',
  PANEL: 'pixel-panel',
  CELL: 'pixel-cell',
  TEXT_XL: 'pixel-text-xl',
  TEXT_LG: 'pixel-text-lg',
  TEXT_MD: 'pixel-text-md',
  TEXT_SM: 'pixel-text-sm',
  SCORE: 'pixel-score',
  TOOLBAR: 'pixel-toolbar',
  SHADOW_SM: 'pixel-shadow-sm',
  SHADOW_MD: 'pixel-shadow-md',
  SHADOW_LG: 'pixel-shadow-lg',
} as const;

// Game Grid Layout
export const GRID_LAYOUT = {
  TOTAL_WIDTH: GAME_CONFIG.GRID_SIZE * GAME_CONFIG.CELL_SIZE, // 800px
  TOTAL_HEIGHT: GAME_CONFIG.GRID_SIZE * GAME_CONFIG.CELL_SIZE, // 800px
  BORDER_WIDTH: 2, // 2px border
} as const;

// Pickaxe System Configuration
export const PICKAXE_TYPES = {
  BASIC: {
    id: 'basic',
    name: 'Basic Pickaxe',
    durability: 10,
    efficiency: 1,
    cost: 0, // Free starter pickaxe
    emoji: '⛏️',
    color: '#8B4513',
  },
  IRON: {
    id: 'iron',
    name: 'Iron Pickaxe',
    durability: 25,
    efficiency: 1.2,
    cost: 50, // 50 gold
    emoji: '🔨',
    color: '#708090',
  },
  DIAMOND: {
    id: 'diamond',
    name: 'Diamond Pickaxe',
    durability: 50,
    efficiency: 1.5,
    cost: 200, // 200 gold
    emoji: '💎',
    color: '#1E90FF',
  },
} as const;

// Shop Configuration
export const SHOP_CONFIG = {
  REPAIR_COST_MULTIPLIER: 0.3, // 30% of original cost to repair
  CURRENCY_CONVERSION: {
    GOLD_TO_COINS: 1, // 1 gold = 1 coin
    DIAMOND_TO_COINS: 10, // 1 diamond = 10 coins
  },
} as const;

// Default Player Stats
export const DEFAULT_PLAYER_STATS = {
  highScore: 0,
  totalGamesPlayed: 0,
  totalItemsFound: {
    stones: 0,
    gold: 0,
    diamonds: 0,
    coal: 0,
    emeralds: 0,
    rubies: 0,
  },
  averageScore: 0,
  bestTime: 0,
  gamesPlayed: 0,
  bestScore: 0,
  totalDigs: 0,
  totalPlayTime: 0,
  totalScore: 0,
} as const;

// Sound Effect Placeholders (for future implementation)
export const SOUND_EFFECTS = {
  DIG: 'dig.wav',
  FOUND_STONE: 'stone.wav',
  FOUND_GOLD: 'gold.wav',
  FOUND_DIAMOND: 'diamond.wav',
  GAME_OVER: 'gameover.wav',
  BUTTON_CLICK: 'click.wav',
} as const;