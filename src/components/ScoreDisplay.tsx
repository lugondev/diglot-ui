/**
 * ScoreDisplay Component - Pixel art score display with retro styling
 */

import React from 'react';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES } from '../lib/constants';
import { ItemsFound } from '../lib/types';

interface ScoreDisplayProps {
  score: number;
  itemsFound: ItemsFound;
  className?: string;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({
  score,
  itemsFound,
  className,
}) => {
  return (
    <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-2', className)}>
      {/* Main Score */}
      <div className={cn(PIXEL_CLASSES.SCORE, 'text-center')}>
        <div className={PIXEL_CLASSES.TEXT_SM}>SCORE</div>
        <div className={PIXEL_CLASSES.TEXT_LG}>{score.toLocaleString()}</div>
      </div>
      
      {/* Items Found */}
      <div className="space-y-1">
        <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white text-center')}>
          ITEMS FOUND
        </div>
        
        {/* Stones */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🪨</span>
            <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-stone')}>
              Stone
            </span>
          </div>
          <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white font-bold')}>
            {itemsFound.stones}
          </span>
        </div>
        
        {/* Gold */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">🟨</span>
            <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-gold')}>
              Gold
            </span>
          </div>
          <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white font-bold')}>
            {itemsFound.gold}
          </span>
        </div>
        
        {/* Diamonds */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">💎</span>
            <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-diamond-light')}>
              Diamond
            </span>
          </div>
          <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white font-bold')}>
            {itemsFound.diamonds}
          </span>
        </div>
      </div>
      
      {/* Total Items */}
      <div className="border-t-2 border-pixel-black pt-2">
        <div className="flex items-center justify-between">
          <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Total:
          </span>
          <span className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-gold font-bold')}>
            {itemsFound.stones + itemsFound.gold + itemsFound.diamonds}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ScoreDisplay;