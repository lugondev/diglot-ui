/**
 * PixelSprite Component - Renders pixel art sprites with authentic blocky styling
 */

import React from 'react';
import { cn } from '../lib/utils';
import { PIXEL_SPRITES, PIXEL_ART_CONFIG } from '../lib/constants';
import { CellContent } from '../lib/types';

interface PixelSpriteProps {
  content: CellContent;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

export const PixelSprite: React.FC<PixelSpriteProps> = ({
  content,
  size = 'md',
  animated = false,
  className,
}) => {
  const sprite = PIXEL_SPRITES[content.type];
  
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4 text-sm';
      case 'md':
        return 'w-6 h-6 text-base';
      case 'lg':
        return 'w-8 h-8 text-lg';
      case 'xl':
        return 'w-12 h-12 text-2xl';
      default:
        return 'w-6 h-6 text-base';
    }
  };

  const getAnimationClasses = () => {
    if (!animated) return '';
    
    switch (content.type) {
      case 'gold':
        return 'animate-pixel-glow';
      case 'diamond':
        return 'animate-pixel-bounce';
      case 'stone':
        return 'animate-pixel-shake';
      default:
        return '';
    }
  };

  const spriteClasses = cn(
    // Base sprite styles
    'inline-flex items-center justify-center',
    'pixel-crisp',
    'font-mono',
    'select-none',
    
    // Size classes
    getSizeClasses(),
    
    // Animation classes
    getAnimationClasses(),
    
    // Custom classes
    className
  );

  return (
    <div
      className={spriteClasses}
      style={{
        backgroundColor: sprite.bgColor,
        color: sprite.color,
        imageRendering: 'pixelated',
      }}
      title={`${content.type.charAt(0).toUpperCase() + content.type.slice(1)}`}
    >
      {sprite.emoji}
    </div>
  );
};

/**
 * PixelTexture Component - Creates pixel art texture patterns
 */
interface PixelTextureProps {
  type: 'dirt' | 'grass' | 'stone' | 'bedrock';
  size?: number;
  className?: string;
}

export const PixelTexture: React.FC<PixelTextureProps> = ({
  type,
  size = 32,
  className,
}) => {
  const getTexturePattern = () => {
    switch (type) {
      case 'dirt':
        return {
          background: `
            radial-gradient(circle at 25% 25%, ${PIXEL_ART_CONFIG.colors.dirt} 2px, transparent 2px),
            radial-gradient(circle at 75% 75%, ${PIXEL_ART_CONFIG.colors.dirtDark} 1px, transparent 1px),
            linear-gradient(45deg, ${PIXEL_ART_CONFIG.colors.dirt} 50%, ${PIXEL_ART_CONFIG.colors.dirtLight} 50%)
          `,
          backgroundSize: '8px 8px, 4px 4px, 16px 16px',
        };
      case 'grass':
        return {
          background: `
            linear-gradient(0deg, ${PIXEL_ART_CONFIG.colors.dirt} 70%, ${PIXEL_ART_CONFIG.colors.grass} 70%),
            radial-gradient(circle at 30% 20%, ${PIXEL_ART_CONFIG.colors.grassLight} 1px, transparent 1px)
          `,
          backgroundSize: '16px 16px, 8px 8px',
        };
      case 'stone':
        return {
          background: `
            radial-gradient(circle at 20% 20%, ${PIXEL_ART_CONFIG.colors.stoneDark} 2px, transparent 2px),
            radial-gradient(circle at 80% 80%, ${PIXEL_ART_CONFIG.colors.stoneLight} 1px, transparent 1px),
            linear-gradient(90deg, ${PIXEL_ART_CONFIG.colors.stone} 50%, ${PIXEL_ART_CONFIG.colors.stoneDark} 50%)
          `,
          backgroundSize: '12px 12px, 6px 6px, 24px 24px',
        };
      case 'bedrock':
        return {
          background: `
            radial-gradient(circle at 25% 25%, #1a1a1a 2px, transparent 2px),
            radial-gradient(circle at 75% 75%, #333333 1px, transparent 1px),
            linear-gradient(45deg, #2a2a2a 25%, #1a1a1a 25%, #1a1a1a 50%, #2a2a2a 50%, #2a2a2a 75%, #1a1a1a 75%)
          `,
          backgroundSize: '8px 8px, 4px 4px, 16px 16px',
        };
      default:
        return { background: PIXEL_ART_CONFIG.colors.dirt };
    }
  };

  const textureStyle = getTexturePattern();

  return (
    <div
      className={cn(
        'pixel-crisp',
        'border-2 border-pixel-black',
        className
      )}
      style={{
        width: size,
        height: size,
        ...textureStyle,
        imageRendering: 'pixelated',
      }}
    />
  );
};

/**
 * PixelCursor Component - Custom pixel art cursor for mining
 */
interface PixelCursorProps {
  tool: 'pickaxe' | 'shovel' | 'hand';
  className?: string;
}

export const PixelCursor: React.FC<PixelCursorProps> = ({
  tool,
  className,
}) => {
  const getToolEmoji = () => {
    switch (tool) {
      case 'pickaxe':
        return '⛏️';
      case 'shovel':
        return '🪣';
      case 'hand':
        return '✋';
      default:
        return '⛏️';
    }
  };

  return (
    <div
      className={cn(
        'pointer-events-none',
        'absolute',
        'z-50',
        'text-2xl',
        'pixel-crisp',
        'transform -translate-x-1/2 -translate-y-1/2',
        className
      )}
      style={{
        imageRendering: 'pixelated',
        filter: 'drop-shadow(1px 1px 0px rgba(0,0,0,0.8))',
      }}
    >
      {getToolEmoji()}
    </div>
  );
};

export default PixelSprite;