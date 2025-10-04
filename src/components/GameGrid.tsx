/**
 * GameGrid Component - Pixel-perfect game grid for mining game
 * Renders 100x100 grid with authentic pixel art style and zoom/pan support
 */

import React from 'react';
import { GridCell } from '../lib/types';
import { GAME_CONFIG, PIXEL_SPRITES, PIXEL_CLASSES } from '../lib/constants';
import { cn } from '../lib/utils';

interface GameGridProps {
  grid: GridCell[][];
  onCellClick: (x: number, y: number) => void;
  disabled?: boolean;
}

interface GridCellComponentProps {
  cell: GridCell;
  onClick: () => void;
  disabled?: boolean;
}

/**
 * Individual grid cell component with pixel art styling
 */
const GridCellComponent: React.FC<GridCellComponentProps> = ({ 
  cell, 
  onClick, 
  disabled = false 
}) => {
  const sprite = PIXEL_SPRITES[cell.content.type];
  
  const getCellClasses = () => {
    return cn(
      PIXEL_CLASSES.CELL,
      cell.isDug ? 'dug' : 'undug',
      disabled && 'cursor-not-allowed opacity-50'
    );
  };
  
  const getCellStyle = () => {
    if (cell.isDug && cell.content.type !== 'empty') {
      return {
        backgroundColor: sprite.bgColor,
        color: sprite.color,
      };
    }
    
    if (cell.isDug) {
      return {
        backgroundColor: '#654321', // dirt-dark color
      };
    }
    
    return {
      backgroundColor: '#8B4513', // dirt color
    };
  };
  
  return (
    <div
      className={getCellClasses()}
      style={getCellStyle()}
      onClick={disabled ? undefined : onClick}
      data-cell-id={cell.id}
      data-x={cell.x}
      data-y={cell.y}
      title={cell.isDug ? `${cell.content.type} (${cell.content.value} points)` : 'Click to dig'}
    >
      {/* Render content if cell is dug and revealed */}
      {cell.isDug && cell.isRevealed && cell.content.type !== 'empty' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span 
            className="text-4xl pixel-crisp animate-pixel-bounce"
            style={{ 
              filter: 'drop-shadow(1px 1px 0px rgba(0,0,0,0.8))',
              textShadow: '1px 1px 0px rgba(0,0,0,0.8)'
            }}
          >
            {sprite.emoji}
          </span>
        </div>
      )}
      
      {/* Hover effect overlay */}
      {!cell.isDug && !disabled && (
        <div className="absolute inset-0 bg-white opacity-0 hover:opacity-20 transition-opacity duration-100" />
      )}
      
      {/* Pixel border effect for undug cells */}
      {!cell.isDug && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="w-full h-full border-2 border-transparent hover:border-white transition-colors duration-100" />
        </div>
      )}
    </div>
  );
};

/**
 * Main GameGrid component
 */
export const GameGrid: React.FC<GameGridProps> = ({ 
  grid, 
  onCellClick, 
  disabled = false 
}) => {
  const handleCellClick = (x: number, y: number) => {
    if (disabled) return;
    onCellClick(x, y);
  };
  
  return (
    <div className="retro-grid">
      {/* Grid container with pixel-perfect styling for 100x100 */}
      <div 
        className="grid gap-0 pixel-perfect"
        style={{
          gridTemplateColumns: `repeat(${GAME_CONFIG.GRID_SIZE}, ${GAME_CONFIG.CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${GAME_CONFIG.GRID_SIZE}, ${GAME_CONFIG.CELL_SIZE}px)`,
          width: `${GAME_CONFIG.GRID_SIZE * GAME_CONFIG.CELL_SIZE}px`,
          height: `${GAME_CONFIG.GRID_SIZE * GAME_CONFIG.CELL_SIZE}px`,
          imageRendering: 'pixelated',
          background: 'linear-gradient(45deg, #654321 25%, transparent 25%), linear-gradient(-45deg, #654321 25%, transparent 25%)',
          backgroundSize: '16px 16px',
          backgroundPosition: '0 0, 8px 8px',
        }}
      >
        {grid.map((row, y) =>
          row.map((cell, x) => (
            <GridCellComponent
              key={cell.id}
              cell={cell}
              onClick={() => handleCellClick(x, y)}
              disabled={disabled || cell.isDug}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default GameGrid;