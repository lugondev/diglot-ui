/**
 * Toolbar Component - Pixel art game toolbar with controls and info
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES } from '../lib/constants';
import { ItemsFound } from '../lib/types';
import PixelButton from './PixelButton';

interface ToolbarProps {
  score: number;
  digsRemaining: number;
  itemsFound: ItemsFound;
  gameStatus: 'playing' | 'finished' | 'paused';
  onReset: () => void;
  onPause: () => void;
  onResume: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  score,
  digsRemaining,
  itemsFound,
  gameStatus,
  onReset,
  onPause,
  onResume,
}) => {
  return (
    <div className={cn(PIXEL_CLASSES.TOOLBAR)}>
      {/* Left Section - Game Info */}
      <div className="flex items-center space-x-4">
        {/* Pickaxe Icon */}
        <div className="flex items-center space-x-2">
          <span className="text-2xl">⛏️</span>
          <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white')}>
            PIXEL MINING
          </div>
        </div>
        
        {/* Digs Remaining */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'px-3 py-1')}>
          <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Digs Remaining
          </div>
          <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-gold font-bold')}>
            {digsRemaining}
          </div>
        </div>
      </div>
      
      {/* Center Section - Score */}
      <div className={cn(PIXEL_CLASSES.SCORE, 'flex items-center space-x-2')}>
        <span className={cn(PIXEL_CLASSES.TEXT_SM)}>SCORE:</span>
        <span className={cn(PIXEL_CLASSES.TEXT_LG)}>{score.toLocaleString()}</span>
      </div>
      
      {/* Right Section - Controls */}
      <div className="flex items-center space-x-2">
        {/* Quick Stats */}
        <div className="flex items-center space-x-3 mr-4">
          <div className="flex items-center space-x-1">
            <span>🪨</span>
            <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              {itemsFound.stones}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <span>🟨</span>
            <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              {itemsFound.gold}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <span>💎</span>
            <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              {itemsFound.diamonds}
            </span>
          </div>
        </div>
        
        {/* Navigation */}
        <Link to="/shop">
          <PixelButton
            variant="secondary"
            size="sm"
          >
            🏪 Shop
          </PixelButton>
        </Link>
        
        {/* Game Controls */}
        <div className="flex items-center space-x-2">
          {gameStatus === 'playing' && (
            <PixelButton
              variant="secondary"
              size="sm"
              onClick={onPause}
            >
              ⏸️ Pause
            </PixelButton>
          )}
          
          {gameStatus === 'paused' && (
            <PixelButton
              variant="success"
              size="sm"
              onClick={onResume}
            >
              ▶️ Resume
            </PixelButton>
          )}
          
          <PixelButton
            variant="danger"
            size="sm"
            onClick={onReset}
          >
            🔄 Reset
          </PixelButton>
        </div>
      </div>
      
      {/* Game Status Indicator */}
      {gameStatus !== 'playing' && (
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2">
          <div className={cn(
            PIXEL_CLASSES.PANEL,
            'px-4 py-2',
            gameStatus === 'finished' ? 'bg-red-600' : 'bg-yellow-600'
          )}>
            <span className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white font-bold')}>
              {gameStatus === 'finished' ? '🏁 GAME OVER' : '⏸️ PAUSED'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Toolbar;