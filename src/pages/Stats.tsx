/**
 * Stats Page - Player statistics and achievements with pixel art styling
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES } from '../lib/constants';
import { usePlayerStats, useHighScores } from '../hooks/useLocalStorage';
import GameStats from '../components/GameStats';
import PixelButton from '../components/PixelButton';
import { PixelTexture } from '../components/PixelSprite';
import { SEOMetaManager } from '../components/SEOMetaManager';

export const Stats: React.FC = () => {
  const { stats, resetStats } = usePlayerStats();
  const { highScores, clearHighScores } = useHighScores();

  const handleResetStats = () => {
    if (window.confirm('Are you sure you want to delete all statistics? This action cannot be undone.')) {
      resetStats();
      clearHighScores();
    }
  };

  return (
    <>
      <SEOMetaManager pageType="stats" />
      <div className="min-h-screen bg-pixel-sky">
      {/* Background Texture */}
      <div className="absolute inset-0 opacity-10">
        <div className="grid grid-cols-10 gap-0 h-full">
          {Array.from({ length: 100 }).map((_, i) => (
            <PixelTexture
              key={i}
              type={i % 3 === 0 ? 'stone' : 'dirt'}
              size={64}
              className="opacity-20"
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 p-4">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-4xl">📊</span>
              <h1 className={cn(PIXEL_CLASSES.TEXT_XL, 'text-pixel-gold')}>
                GAME STATISTICS
              </h1>
            </div>
            
            <Link to="/">
              <PixelButton variant="secondary">
                🏠 Home
              </PixelButton>
            </Link>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto space-y-6">
          {stats.gamesPlayed === 0 ? (
            /* No Stats Yet */
            <div className={cn(PIXEL_CLASSES.PANEL, 'text-center space-y-4')}>
              <div className="text-6xl">🎮</div>
              <h2 className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-white')}>
                No Statistics Yet
              </h2>
              <p className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white')}>
                Play some games to see your statistics!
              </p>
              <Link to="/game">
                <PixelButton variant="primary" size="lg">
                  🎮 Start Playing
                </PixelButton>
              </Link>
            </div>
          ) : (
            /* Stats Display */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Stats */}
              <div className="lg:col-span-2">
                <GameStats stats={stats} />
              </div>

              {/* High Scores */}
              <div className="space-y-4">
                <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-4')}>
                  <div className="text-center border-b-2 border-pixel-black pb-2">
                    <h3 className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
                      🏆 TOP SCORES
                    </h3>
                  </div>
                  
                  {highScores.length === 0 ? (
                    <div className="text-center">
                      <p className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        No high scores yet
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {highScores.slice(0, 10).map((score, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2">
                            <span className={cn(
                              PIXEL_CLASSES.TEXT_SM,
                              index === 0 ? 'text-pixel-gold' :
                              index === 1 ? 'text-pixel-stone-light' :
                              index === 2 ? 'text-yellow-600' :
                              'text-pixel-white'
                            )}>
                              #{index + 1}
                            </span>
                            {index < 3 && (
                              <span>
                                {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                              </span>
                            )}
                          </div>
                          <span className={cn(
                            PIXEL_CLASSES.TEXT_SM,
                            'text-pixel-white font-bold'
                          )}>
                            {score.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Achievements */}
                <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-4')}>
                  <div className="text-center border-b-2 border-pixel-black pb-2">
                    <h3 className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
                      🎖️ ACHIEVEMENTS
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    {/* First Game */}
                    <div className={cn(
                      'flex items-center space-x-2 p-2 rounded',
                      stats.gamesPlayed >= 1 ? 'bg-green-600' : 'bg-gray-600'
                    )}>
                      <span>🎮</span>
                      <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        First Game
                      </span>
                    </div>

                    {/* 10 Games */}
                    <div className={cn(
                      'flex items-center space-x-2 p-2 rounded',
                      stats.gamesPlayed >= 10 ? 'bg-green-600' : 'bg-gray-600'
                    )}>
                      <span>🔟</span>
                      <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        10 games
                      </span>
                    </div>

                    {/* High Score */}
                    <div className={cn(
                      'flex items-center space-x-2 p-2 rounded',
                      stats.bestScore >= 1000 ? 'bg-green-600' : 'bg-gray-600'
                    )}>
                      <span>💯</span>
                      <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        1000+ points
                      </span>
                    </div>

                    {/* Diamond Hunter */}
                    <div className={cn(
                      'flex items-center space-x-2 p-2 rounded',
                      stats.totalItemsFound.diamonds >= 10 ? 'bg-green-600' : 'bg-gray-600'
                    )}>
                      <span>💎</span>
                      <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        10 diamonds
                      </span>
                    </div>

                    {/* Gold Rush */}
                    <div className={cn(
                      'flex items-center space-x-2 p-2 rounded',
                      stats.totalItemsFound.gold >= 50 ? 'bg-green-600' : 'bg-gray-600'
                    )}>
                      <span>🟨</span>
                      <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        50 gold
                      </span>
                    </div>

                    {/* Dedicated Miner */}
                    <div className={cn(
                      'flex items-center space-x-2 p-2 rounded',
                      stats.totalPlayTime >= 3600 ? 'bg-green-600' : 'bg-gray-600'
                    )}>
                      <span>⏰</span>
                      <span className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                        1 hour played
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          {stats.gamesPlayed > 0 && (
            <div className="flex justify-center space-x-4">
              <Link to="/game">
                <PixelButton variant="primary" size="lg">
                  🎮 Play Game
                </PixelButton>
              </Link>
              
              <PixelButton
                variant="danger"
                size="lg"
                onClick={handleResetStats}
              >
                🗑️ Reset Stats
              </PixelButton>
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
};

export default Stats;