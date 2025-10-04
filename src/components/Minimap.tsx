/**
 * Minimap Component - Small overview map for navigation
 * Shows the entire grid with current viewport indicator
 */

import React, { useRef, useEffect, useCallback } from 'react';
import { GridCell, BiomeZone } from '../lib/types';
import { GAME_CONFIG, BIOME_THEMES } from '../lib/constants';
import { getBiomeForCell } from '../lib/biomeLogic';

interface MinimapProps {
  grid: GridCell[][];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  canvasSize: {
    width: number;
    height: number;
  };
  onViewportChange: (x: number, y: number) => void;
  biomes?: BiomeZone[];
  showBiomes?: boolean;
}

/**
 * Minimap component for easy navigation of large grid
 */
export const Minimap: React.FC<MinimapProps> = ({
  grid,
  viewport,
  canvasSize,
  onViewportChange,
  biomes = [],
  showBiomes = true
}) => {
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const minimapSize = 150; // Fixed minimap size
  const cellSize = minimapSize / GAME_CONFIG.GRID_SIZE; // Each cell size in minimap

  /**
   * Render the minimap
   */
  const renderMinimap = useCallback(() => {
    const canvas = minimapRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, minimapSize, minimapSize);

    // Draw grid overview
    for (let y = 0; y < GAME_CONFIG.GRID_SIZE; y++) {
      for (let x = 0; x < GAME_CONFIG.GRID_SIZE; x++) {
        const cell = grid[y]?.[x];
        if (!cell) continue;

        const cellX = x * cellSize;
        const cellY = y * cellSize;

        // Color based on cell state, content, and biome
        if (cell.isDug) {
          if (cell.content.type === 'gold') {
            ctx.fillStyle = '#FFD700';
          } else if (cell.content.type === 'diamond') {
            ctx.fillStyle = '#87CEEB';
          } else if (cell.content.type === 'emerald') {
            ctx.fillStyle = '#50C878';
          } else if (cell.content.type === 'ruby') {
            ctx.fillStyle = '#E0115F';
          } else if (cell.content.type === 'stone') {
            ctx.fillStyle = '#696969';
          } else if (cell.content.type === 'coal') {
            ctx.fillStyle = '#2F2F2F';
          } else {
            ctx.fillStyle = '#1a1a1a'; // Empty dug cell
          }
        } else {
          // Show biome colors for undug cells if biomes are enabled
          if (showBiomes && cell.biome) {
            const biomeTheme = BIOME_THEMES[cell.biome];
            ctx.fillStyle = biomeTheme?.backgroundColor || '#8B4513';
          } else {
            ctx.fillStyle = '#8B4513'; // Default undug cell
          }
        }

        ctx.fillRect(cellX, cellY, cellSize, cellSize);
      }
    }

    // Draw viewport indicator
    const viewportWidth = canvasSize.width / viewport.zoom / GAME_CONFIG.CELL_SIZE * cellSize;
    const viewportHeight = canvasSize.height / viewport.zoom / GAME_CONFIG.CELL_SIZE * cellSize;
    const viewportX = -viewport.x / GAME_CONFIG.CELL_SIZE * cellSize;
    const viewportY = -viewport.y / GAME_CONFIG.CELL_SIZE * cellSize;

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(viewportX, viewportY, viewportWidth, viewportHeight);

    // Add semi-transparent overlay outside viewport
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    
    // Top
    if (viewportY > 0) {
      ctx.fillRect(0, 0, minimapSize, viewportY);
    }
    
    // Bottom
    if (viewportY + viewportHeight < minimapSize) {
      ctx.fillRect(0, viewportY + viewportHeight, minimapSize, minimapSize - (viewportY + viewportHeight));
    }
    
    // Left
    if (viewportX > 0) {
      ctx.fillRect(0, Math.max(0, viewportY), viewportX, Math.min(minimapSize, viewportHeight));
    }
    
    // Right
    if (viewportX + viewportWidth < minimapSize) {
      ctx.fillRect(
        viewportX + viewportWidth, 
        Math.max(0, viewportY), 
        minimapSize - (viewportX + viewportWidth), 
        Math.min(minimapSize, viewportHeight)
      );
    }
  }, [grid, viewport, canvasSize, cellSize, showBiomes]);

  /**
   * Handle minimap click to change viewport
   */
  const handleMinimapClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = minimapRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    // Convert minimap coordinates to grid coordinates
    const gridX = (clickX / cellSize) * GAME_CONFIG.CELL_SIZE;
    const gridY = (clickY / cellSize) * GAME_CONFIG.CELL_SIZE;

    // Center the viewport on the clicked position
    const newX = -(gridX - canvasSize.width / viewport.zoom / 2);
    const newY = -(gridY - canvasSize.height / viewport.zoom / 2);

    onViewportChange(newX, newY);
  }, [cellSize, canvasSize, viewport.zoom, onViewportChange]);

  /**
   * Re-render when dependencies change
   */
  useEffect(() => {
    renderMinimap();
  }, [renderMinimap]);

  return (
    <div className="pixel-panel p-2">
      <div className="text-xs text-pixel-white mb-2 text-center">Minimap</div>
      <canvas
        ref={minimapRef}
        width={minimapSize}
        height={minimapSize}
        className="border border-pixel-brown cursor-pointer"
        onClick={handleMinimapClick}
        style={{ 
          imageRendering: 'pixelated',
          width: `${minimapSize}px`,
          height: `${minimapSize}px`
        }}
      />
      <div className="text-xs text-pixel-white mt-1 text-center">
        Click to navigate
      </div>
    </div>
  );
};

export default Minimap;