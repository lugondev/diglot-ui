/**
 * GameStats Component - Detailed game statistics with pixel art styling
 */

import React from 'react';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES } from '../lib/constants';
import { PlayerStats } from '../lib/types';

interface GameStatsProps {
  stats: PlayerStats;
  className?: string;
}

export const GameStats: React.FC<GameStatsProps> = ({
  stats,
  className,
}) => {
  const totalItems = Object.values(stats.totalItemsFound).reduce((sum, count) => sum + count, 0);
  const completionRate = stats.totalDigs > 0 ? (totalItems / stats.totalDigs * 100) : 0;
  const averageScore = stats.gamesPlayed > 0 ? (stats.totalScore / stats.gamesPlayed) : 0;

  return (
    <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-4', className)}>
      {/* Header */}
      <div className="text-center border-b-2 border-pixel-black pb-2">
        <h2 className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
          📊 GAME STATISTICS
        </h2>
      </div>
      
      {/* Game Statistics */}
      <div className="grid grid-cols-2 gap-4">
        {/* Games Played */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
          <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Games Played
          </div>
          <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
            {stats.gamesPlayed}
          </div>
        </div>
        
        {/* Best Score */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
          <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Best Score
          </div>
          <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-diamond-light')}>
            {stats.bestScore.toLocaleString()}
          </div>
        </div>
        
        {/* Total Score */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
          <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Total Score
          </div>
          <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
            {stats.totalScore.toLocaleString()}
          </div>
        </div>
        
        {/* Average Score */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
          <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
            Average Score
          </div>
          <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-stone-light')}>
            {Math.round(averageScore).toLocaleString()}
          </div>
        </div>
      </div>
      
      {/* Items Found Statistics */}
      <div className="space-y-2">
        <h3 className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white text-center')}>
          Items Found
        </h3>
        
        <div className="grid grid-cols-3 gap-2">
          {/* Total Stones */}
          <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
            <div className="text-2xl mb-1">🪨</div>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              Stone
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-stone-light')}>
              {stats.totalItemsFound.stones}
            </div>
          </div>
          
          {/* Total Gold */}
          <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
            <div className="text-2xl mb-1">🟨</div>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              Gold
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-gold')}>
              {stats.totalItemsFound.gold}
            </div>
          </div>
          
          {/* Total Diamonds */}
          <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
            <div className="text-2xl mb-1">💎</div>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              Diamond
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-diamond-light')}>
              {stats.totalItemsFound.diamonds}
            </div>
          </div>
        </div>
      </div>
      
      {/* Performance Metrics */}
      <div className="space-y-2">
        <h3 className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white text-center')}>
          Performance
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          {/* Total Digs */}
          <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              Total Digs
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-dirt-light')}>
              {stats.totalDigs}
            </div>
          </div>
          
          {/* Success Rate */}
          <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              Success Rate
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-grass-light')}>
              {completionRate.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
      
      {/* Total Play Time */}
      <div className={cn(PIXEL_CLASSES.PANEL, 'text-center')}>
        <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
          Total Play Time
        </div>
        <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
          {Math.round(stats.totalPlayTime / 60)} minutes
        </div>
      </div>
    </div>
  );
};

export default GameStats;