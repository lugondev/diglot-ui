/**
 * Home Page - Main menu with pixel art styling
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES } from '../lib/constants';
import PixelButton from '../components/PixelButton';
import { PixelTexture } from '../components/PixelSprite';
import { useGameStorage, usePlayerStats } from '../hooks/useLocalStorage';
import { SEOMetaManager } from '../components/SEOMetaManager';

const Home: React.FC = () => {
  const { hasSavedGame, clearSavedGame } = useGameStorage();
  const { stats } = usePlayerStats();

  return (
    <>
      <SEOMetaManager pageType="home" />
      <div className="min-h-screen bg-pixel-sky flex flex-col items-center justify-center p-4">
      {/* Background Texture */}
      <div className="absolute inset-0 opacity-20">
        <div className="grid grid-cols-8 gap-0 h-full">
          {Array.from({ length: 64 }).map((_, i) => (
            <PixelTexture
              key={i}
              type={i % 4 === 0 ? 'grass' : 'dirt'}
              size={64}
              className="opacity-30"
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-md w-full space-y-8">
        {/* Game Title */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <span className="text-6xl">⛏️</span>
            <div>
              <h1 className={cn(PIXEL_CLASSES.TEXT_XL, 'text-pixel-gold')}>
                PIXEL
              </h1>
              <h1 className={cn(PIXEL_CLASSES.TEXT_XL, 'text-pixel-diamond-light')}>
                MINING
              </h1>
            </div>
            <span className="text-6xl">💎</span>
          </div>
          
          <p className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white text-center')}>
            Dig deep to find treasures!
          </p>
        </div>

        {/* Menu Options */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-4')}>
          {/* New Game */}
          <Link to="/game" className="block">
            <PixelButton
              variant="primary"
              size="lg"
              className="w-full"
            >
              🎮 New Game
            </PixelButton>
          </Link>

          {/* Continue Game */}
          {hasSavedGame() && (
            <Link to="/game?continue=true" className="block">
              <PixelButton
                variant="success"
                size="lg"
                className="w-full"
              >
                ▶️ Continue
              </PixelButton>
            </Link>
          )}

          {/* Statistics */}
          <Link to="/stats" className="block">
            <PixelButton
              variant="secondary"
              size="lg"
              className="w-full"
            >
              📊 Statistics
            </PixelButton>
          </Link>

          {/* Shop */}
          <Link to="/shop" className="block">
            <PixelButton
              variant="secondary"
              size="lg"
              className="w-full"
            >
              🏪 Shop
            </PixelButton>
          </Link>

          {/* Clear Saved Game */}
          {hasSavedGame() && (
            <PixelButton
              variant="danger"
              size="md"
              className="w-full"
              onClick={clearSavedGame}
            >
              🗑️ Clear Saved Game
            </PixelButton>
          )}
        </div>

        {/* Quick Stats */}
        {stats.gamesPlayed > 0 && (
          <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-2')}>
            <h3 className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-gold text-center')}>
              Achievements
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                  Games Played
                </div>
                <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-gold')}>
                  {stats.gamesPlayed}
                </div>
              </div>
              
              <div>
                <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
                  Best Score
                </div>
                <div className={cn(PIXEL_CLASSES.TEXT_LG, 'text-pixel-diamond-light')}>
                  {stats.bestScore.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Instructions */}
        <div className={cn(PIXEL_CLASSES.PANEL, 'space-y-2')}>
          <h3 className={cn(PIXEL_CLASSES.TEXT_MD, 'text-pixel-white text-center')}>
            How to Play
          </h3>
          
          <div className="space-y-1 text-center">
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              🪨 Stone: +1 point
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              🟨 Gold: +5 points
            </div>
            <div className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white')}>
              💎 Diamond: +20 points
            </div>
          </div>
          
          <p className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white text-center mt-2')}>
            Click on cells to dig. You have 50 digs!
          </p>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className={cn(PIXEL_CLASSES.TEXT_SM, 'text-pixel-white opacity-75')}>
            Made with ❤️ in pixel style
          </p>
        </div>
      </div>
      </div>
    </>
  );
};

export default Home;