/**
 * TypeScript types for Pixel Mining Game
 * Based on technical architecture document
 */

// Biome System Types
export type BiomeType = 'forest' | 'desert' | 'mountain' | 'cave';

export interface Biome {
  type: BiomeType;
  name: string;
  description: string;
  color: string;
  backgroundColor: string;
  emoji: string;
  contentProbabilities: ContentProbability;
  unlockRequirement?: {
    score: number;
    itemsFound: Partial<ItemsFound>;
  };
}

export interface BiomeZone {
  id: string;
  biome: BiomeType;
  x: number;
  y: number;
  width: number;
  height: number;
  isUnlocked: boolean;
}

// Game Grid Types
export interface GridCell {
  id: string;
  x: number;
  y: number;
  isDug: boolean;
  content: CellContent;
  isRevealed: boolean;
  biome: BiomeType;
  zone?: string; // Zone ID for land development
  structure?: Structure; // Structure built on this cell
}

export interface CellContent {
  type: 'empty' | 'stone' | 'gold' | 'diamond' | 'coal' | 'emerald' | 'ruby';
  value: number;
  sprite?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'legendary';
}

// Land Development Types
export type StructureType = 'storage' | 'workshop' | 'mine_shaft' | 'camp' | 'tower';

export interface Structure {
  type: StructureType;
  x: number;
  y: number;
  level: number;
  builtAt: number;
  isActive: boolean;
}

export interface LandStructure {
  id: string;
  type: StructureType;
  name: string;
  description: string;
  cost: number;
  x: number;
  y: number;
  width: number;
  height: number;
  biome: BiomeType;
  effects: StructureEffect[];
  emoji: string;
}

export interface StructureEffect {
  type: 'efficiency_boost' | 'resource_generation' | 'storage_increase' | 'auto_dig';
  value: number;
  radius?: number;
}

export interface Territory {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  ownedBy: 'player';
  structures: LandStructure[];
  biome: BiomeType;
}

// Game State Types
export interface GameState {
  grid: GridCell[][];
  score: number;
  digsRemaining: number;
  itemsFound: ItemsFound;
  gameStatus: 'playing' | 'finished' | 'paused';
  startTime: number;
  playerInventory: PlayerInventory;
  biomes: BiomeZone[];
  territories: Territory[];
  unlockedBiomes: BiomeType[];
  structures: Structure[];
}

export interface ItemsFound {
  stones: number;
  gold: number;
  diamonds: number;
  coal: number;
  emeralds: number;
  rubies: number;
}

// Pickaxe System Types
export interface Pickaxe {
  id: string;
  type: 'basic' | 'iron' | 'diamond';
  name: string;
  durability: number;
  maxDurability: number;
  efficiency: number;
  cost: number;
  emoji: string;
  color: string;
}

export interface PlayerInventory {
  coins: number;
  currentPickaxe: Pickaxe;
  ownedPickaxes: Pickaxe[];
}

// Shop System Types
export interface ShopItem {
  id: string;
  type: 'pickaxe' | 'repair';
  name: string;
  description: string;
  cost: number;
  emoji: string;
  pickaxeType?: 'basic' | 'iron' | 'diamond';
}

export interface ShopState {
  items: ShopItem[];
  playerInventory: PlayerInventory;
}

// Player Stats Types
export interface PlayerStats {
  highScore: number;
  totalGamesPlayed: number;
  totalItemsFound: ItemsFound;
  averageScore: number;
  bestTime: number;
  gamesPlayed: number;
  bestScore: number;
  totalDigs: number;
  totalPlayTime: number;
  totalScore: number;
}

// Local Storage API
export interface GameStorage {
  saveGame: (gameState: GameState) => void;
  loadGame: () => GameState | null;
  saveStats: (stats: PlayerStats) => void;
  loadStats: () => PlayerStats;
  clearData: () => void;
}

// Saved Game Data
export interface SavedGameData {
  gameState: GameState;
  savedAt: number;
}

// Game Actions
export interface GameActions {
  initializeGrid: () => GridCell[][];
  digCell: (x: number, y: number) => DigResult;
  calculateScore: (content: CellContent) => number;
  checkGameEnd: (digsRemaining: number, grid: GridCell[][]) => boolean;
  resetGame: () => GameState;
}

export interface DigResult {
  success: boolean;
  content: CellContent;
  newScore: number;
}

// Grid Generation
export interface GridGenerator {
  generateRandomContent: () => CellContent;
  populateGrid: (width: number, height: number) => GridCell[][];
  getContentProbability: () => ContentProbability;
}

export interface ContentProbability {
  empty: number;
  stone: number;
  gold: number;
  diamond: number;
  coal: number;
  emerald: number;
  ruby: number;
}

// Game Configuration Constants
export interface GameConfig {
  GRID_SIZE: number;
  CELL_SIZE: number;
  INITIAL_DIGS: number;
  SCORES: {
    EMPTY: number;
    STONE: number;
    GOLD: number;
    DIAMOND: number;
    COAL: number;
    EMERALD: number;
    RUBY: number;
  };
  PROBABILITIES: ContentProbability;
  BIOMES: {
    [key in BiomeType]: Biome;
  };
}

// Enhanced UI Component Props
export interface GameGridProps {
  grid: GridCell[][];
  onCellClick: (x: number, y: number) => void;
  disabled?: boolean;
  showBiomes?: boolean;
  selectedBiome?: BiomeType;
}

export interface ToolbarProps {
  score: number;
  digsRemaining: number;
  itemsFound: ItemsFound;
  onReset: () => void;
  onPause: () => void;
  currentBiome?: BiomeType;
  unlockedBiomes?: BiomeType[];
}

// Minimap Component Props
export interface MinimapProps {
  grid: GridCell[][];
  viewport: { x: number; y: number; zoom: number };
  onViewportChange: (viewport: { x: number; y: number }) => void;
  biomes: BiomeZone[];
  territories: Territory[];
  className?: string;
}

// Particle System Types
export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'dig' | 'sparkle' | 'dust' | 'gem';
}

export interface ParticleSystem {
  particles: Particle[];
  emit: (x: number, y: number, type: Particle['type'], count?: number) => void;
  update: (deltaTime: number) => void;
  render: (ctx: CanvasRenderingContext2D) => void;
}

// Animation System Types
export interface DigAnimation {
  cellId: string;
  type: 'dig' | 'found' | 'empty' | 'chain_dig';
  duration: number;
  startTime: number;
  particles?: Particle[];
}

export interface AnimationState {
  activeAnimations: DigAnimation[];
  particleSystem: ParticleSystem;
  screenShake: { intensity: number; duration: number };
}

// Convenience Features Types
export interface AutoDigSettings {
  enabled: boolean;
  targetBiome?: BiomeType;
  targetResources: CellContent['type'][];
  maxDepth: number;
  efficiency: number;
}

export interface BatchOperation {
  id: string;
  type: 'dig_area' | 'build_structure' | 'clear_area';
  cells: { x: number; y: number }[];
  progress: number;
  totalSteps: number;
}

// Enhanced Game Events
export type GameEvent = 
  | { type: 'CELL_DUG'; payload: { x: number; y: number; content: CellContent; biome: BiomeType } }
  | { type: 'BIOME_UNLOCKED'; payload: { biome: BiomeType; timestamp: number } }
  | { type: 'STRUCTURE_BUILT'; payload: { structure: LandStructure; timestamp: number } }
  | { type: 'TERRITORY_EXPANDED'; payload: { territory: Territory; timestamp: number } }
  | { type: 'CHAIN_DIG_STARTED'; payload: { startX: number; startY: number; count: number } }
  | { type: 'AUTO_DIG_TOGGLED'; payload: { enabled: boolean; settings: AutoDigSettings } }
  | { type: 'GAME_STARTED'; payload: { timestamp: number } }
  | { type: 'GAME_ENDED'; payload: { score: number; duration: number } }
  | { type: 'GAME_PAUSED'; payload: { timestamp: number } }
  | { type: 'GAME_RESUMED'; payload: { timestamp: number } }
  | { type: 'SCORE_UPDATED'; payload: { newScore: number; itemFound: CellContent } };



export interface ScoreDisplayProps {
  score: number;
  itemsFound: ItemsFound;
  className?: string;
}

export interface PixelButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
}

export interface PixelSprite {
  type: CellContent['type'];
  emoji: string;
  color: string;
  bgColor: string;
}

// Hook Return Types
export interface UseGameState {
  gameState: GameState;
  actions: {
    digCell: (x: number, y: number) => {
      gold: number;
      diamonds: number;
      stones: number;
      coal: number;
      emeralds: number;
      rubies: number;
      score: number;
    } | null;
    resetGame: () => void;
    pauseGame: () => void;
    resumeGame: () => void;
  };
  isLoading: boolean;
  error: string | null;
}

export interface UseLocalStorage {
  saveGame: (gameState: GameState) => void;
  loadGame: () => GameState | null;
  saveStats: (stats: PlayerStats) => void;
  loadStats: () => PlayerStats;
  clearData: () => void;
}

// Pixel Art Specific Types
export interface PixelArtConfig {
  colors: {
    dirt: string;
    dirtLight: string;
    dirtDark: string;
    stone: string;
    stoneLight: string;
    stoneDark: string;
    grass: string;
    grassLight: string;
    gold: string;
    diamond: string;
    empty: string;
  };
  sprites: {
    [key in CellContent['type']]: PixelSprite;
  };
  animations: {
    dig: string;
    found: string;
    hover: string;
  };
}