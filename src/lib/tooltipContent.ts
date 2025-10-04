/**
 * Tooltip content definitions for game elements
 * Provides helpful descriptions and tips for UI elements
 */

export const TOOLTIP_CONTENT = {
  // Game Stats
  SCORE: "Your total score. Increases when you find rare items!",
  DIGS_REMAINING: "Number of digs remaining. Use them wisely!",
  STONES: "Common stones - basic building materials",
  GOLD: "Precious gold - significantly increases score",
  DIAMONDS: "Rare diamonds - highest value items",
  BIOMES_UNLOCKED: "Number of biomes unlocked. Explore to find more!",

  // Control Buttons
  AUTO_DIG: "Auto-dig mode. Automatically finds and digs the next cell with items.",
  BATCH_MODE: "Batch dig mode. Select multiple cells and dig them at once to save time.",
  BUILD_MODE: "Build mode. Select a structure and click on a dug cell to build.",
  BIOMES_TOGGLE: "Toggle biome display on the map",
  EFFECTS_TOGGLE: "Toggle particle effects to enhance visual experience",
  PAUSE_RESUME: "Pause or resume the game",
  RESET_GAME: "Restart the game from the beginning",

  // Game Grid
  GAME_GRID: "Main game grid. Click to dig cells, scroll to zoom, drag to move.",
  MINIMAP: "Minimap. Click to quickly move to different locations.",

  // Biomes
  GRASSLAND: "Grassland - Starting area with basic stones and gold",
  FOREST: "Forest - Lots of wood and stones, less gold",
  MOUNTAIN: "Mountain - Lots of stones and diamonds, harder to dig",
  DESERT: "Desert - Few resources but has hidden gold",
  OCEAN: "Ocean - Pearls and underwater treasures",
  VOLCANIC: "Volcanic - Dangerous but has diamonds and rubies",
  ICE: "Ice - Rare emeralds and crystals",
  CAVE: "Cave - Hidden treasures and diamonds",

  // Structures
  MINE: "Mine - Increases digging speed and resource collection efficiency",
  CAMP: "Camp - Provides additional digs and rest points",
  TOWER: "Tower - Expands vision and detects hidden resources",
  BRIDGE: "Bridge - Connects areas and allows fast movement",

  // Resources
  COAL: "Coal - Fuel for structures",
  EMERALD: "Emerald - Rare gem from ice areas",
  RUBY: "Ruby - Gem from volcanic areas",

  // Controls
  CONTROLS_PANEL: "Control panel - Keyboard shortcuts and gameplay guide",
  RESOURCES_PANEL: "Resources panel - Track collected items",

  // Keyboard Shortcuts
  SHORTCUT_SPACE: "Space key - Quick dig selected cell",
  SHORTCUT_A: "A key - Toggle auto-dig mode",
  SHORTCUT_P: "P key - Pause/resume game",
  SHORTCUT_R: "R key - Restart game",
  SHORTCUT_B: "B key - Toggle build menu",
  SHORTCUT_ESC: "Esc key - Cancel build mode",
  SHORTCUT_CTRL_CLICK: "Ctrl + Click - Select cell for batch dig mode",

  // Tips
  TIP_EFFICIENCY: "💡 Tip: Use batch mode to dig multiple cells at once and save time!",
  TIP_EXPLORATION: "💡 Tip: Explore different biomes to find rare resources!",
  TIP_STRUCTURES: "💡 Tip: Build structures to increase efficiency and unlock new abilities!",
  TIP_AUTO_DIG: "💡 Tip: Auto-dig mode will automatically find the nearest cell with items!",
} as const;

export type TooltipKey = keyof typeof TOOLTIP_CONTENT;