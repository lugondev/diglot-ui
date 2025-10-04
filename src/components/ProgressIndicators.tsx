import React from 'react';
import { cn } from '@/lib/utils';
import { TooltipWrapper } from './TooltipWrapper';
import { BiomeType } from '@/lib/types';
import { GAME_CONFIG } from '@/lib/constants';

interface ProgressIndicatorsProps {
  // Game state
  score: number;
  digsUsed: number;
  totalDigs: number;
  unlockedBiomes: BiomeType[];
  
  // Items found
  itemsFound: {
    stones: number;
    gold: number;
    diamonds: number;
    coal: number;
    emeralds: number;
    rubies: number;
  };
  
  // Tooltip functions
  showTooltip: (content: string, element: HTMLElement) => void;
  hideTooltip: (delay?: number) => void;
}

/**
 * Progress indicators component showing game progression
 * Displays progress bars and achievement indicators
 */
export const ProgressIndicators: React.FC<ProgressIndicatorsProps> = ({
  score,
  digsUsed,
  totalDigs,
  unlockedBiomes,
  itemsFound,
  showTooltip,
  hideTooltip,
}) => {
  // Calculate progress percentages
  const digProgress = (digsUsed / totalDigs) * 100;
  const biomeProgress = (unlockedBiomes.length / Object.keys(GAME_CONFIG.BIOMES).length) * 100;
  
  // Calculate total items found
  const totalItems = Object.values(itemsFound).reduce((sum, count) => sum + count, 0);
  
  // Score milestones
  const scoreMilestones = [100, 500, 1000, 2500, 5000, 10000];
  const currentMilestone = scoreMilestones.find(milestone => score < milestone) || scoreMilestones[scoreMilestones.length - 1];
  const previousMilestone = scoreMilestones[scoreMilestones.indexOf(currentMilestone) - 1] || 0;
  const scoreProgress = ((score - previousMilestone) / (currentMilestone - previousMilestone)) * 100;

  return (
    <div className="fixed top-20 left-4 z-30 space-y-2 max-w-xs">
      {/* Score Progress */}
      <TooltipWrapper 
        content={`Current score: ${score}. Next goal: ${currentMilestone} points`}
        showTooltip={showTooltip} 
        hideTooltip={hideTooltip}
      >
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-yellow-400">🏆 Score</span>
            <span className="text-xs text-gray-300">{score}/{currentMilestone}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(scoreProgress, 100)}%` }}
            />
          </div>
        </div>
      </TooltipWrapper>

      {/* Dig Progress */}
      <TooltipWrapper 
        content={`Used ${digsUsed}/${totalDigs} digs. ${totalDigs - digsUsed} remaining.`}
        showTooltip={showTooltip} 
        hideTooltip={hideTooltip}
      >
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-400">⛏️ Dig Progress</span>
            <span className="text-xs text-gray-300">{digsUsed}/{totalDigs}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className={cn(
                "h-2 rounded-full transition-all duration-500",
                digProgress < 50 ? "bg-gradient-to-r from-green-500 to-green-400" :
                digProgress < 80 ? "bg-gradient-to-r from-yellow-500 to-yellow-400" :
                "bg-gradient-to-r from-red-500 to-red-400"
              )}
              style={{ width: `${digProgress}%` }}
            />
          </div>
        </div>
      </TooltipWrapper>

      {/* Biome Discovery Progress */}
      <TooltipWrapper 
        content={`Explored ${unlockedBiomes.length}/${Object.keys(GAME_CONFIG.BIOMES).length} biomes`}
        showTooltip={showTooltip} 
        hideTooltip={hideTooltip}
      >
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-green-400">🗺️ Exploration</span>
            <span className="text-xs text-gray-300">{unlockedBiomes.length}/{Object.keys(GAME_CONFIG.BIOMES).length}</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${biomeProgress}%` }}
            />
          </div>
        </div>
      </TooltipWrapper>

      {/* Items Collection Summary */}
      <TooltipWrapper 
        content={`Total items collected: ${totalItems}. Includes stone, gold, diamonds and other rare items.`}
        showTooltip={showTooltip} 
        hideTooltip={hideTooltip}
      >
        <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-purple-400">💎 Treasures</span>
            <span className="text-xs text-gray-300">{totalItems}</span>
          </div>
          <div className="grid grid-cols-3 gap-1 text-xs">
            {itemsFound.stones > 0 && (
              <div className="text-gray-400">🪨 {itemsFound.stones}</div>
            )}
            {itemsFound.gold > 0 && (
              <div className="text-yellow-400">🥇 {itemsFound.gold}</div>
            )}
            {itemsFound.diamonds > 0 && (
              <div className="text-cyan-400">💎 {itemsFound.diamonds}</div>
            )}
            {itemsFound.coal > 0 && (
              <div className="text-gray-500">⚫ {itemsFound.coal}</div>
            )}
            {itemsFound.emeralds > 0 && (
              <div className="text-green-400">💚 {itemsFound.emeralds}</div>
            )}
            {itemsFound.rubies > 0 && (
              <div className="text-red-400">❤️ {itemsFound.rubies}</div>
            )}
          </div>
        </div>
      </TooltipWrapper>

      {/* Achievement Indicators */}
      {(score >= 1000 || unlockedBiomes.length >= 3 || totalItems >= 50) && (
        <TooltipWrapper 
          content="Achievements unlocked! You're playing very well!"
          showTooltip={showTooltip} 
          hideTooltip={hideTooltip}
        >
          <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-yellow-500">
            <div className="flex items-center space-x-2">
              <span className="text-yellow-400">🏅</span>
              <span className="text-sm font-medium text-yellow-400">Achievements</span>
            </div>
            <div className="mt-1 space-y-1 text-xs">
              {score >= 1000 && (
                <div className="text-yellow-300">⭐ Skilled Miner (1000+ points)</div>
              )}
              {unlockedBiomes.length >= 3 && (
                <div className="text-green-300">🗺️ Explorer (3+ biomes)</div>
              )}
              {totalItems >= 50 && (
                <div className="text-purple-300">💎 Treasure Hunter (50+ items)</div>
              )}
            </div>
          </div>
        </TooltipWrapper>
      )}
    </div>
  );
};

export default ProgressIndicators;