/**
 * PixelButton Component - Authentic pixel art button with chunky borders
 */

import React from 'react';
import { cn } from '../lib/utils';
import { PIXEL_CLASSES } from '../lib/constants';

interface PixelButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PixelButton: React.FC<PixelButtonProps> = ({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  className,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-pixel-dirt hover:bg-pixel-dirt-light active:bg-pixel-dirt-dark text-pixel-white';
      case 'secondary':
        return 'bg-pixel-stone hover:bg-pixel-stone-light active:bg-pixel-stone-dark text-pixel-white';
      case 'danger':
        return 'bg-red-600 hover:bg-red-500 active:bg-red-700 text-pixel-white';
      case 'success':
        return 'bg-pixel-grass hover:bg-pixel-grass-light active:bg-pixel-grass-dark text-pixel-white';
      default:
        return 'bg-pixel-dirt hover:bg-pixel-dirt-light active:bg-pixel-dirt-dark text-pixel-white';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-pixel-8 py-pixel-4 text-sm';
      case 'md':
        return 'px-pixel-16 py-pixel-8 text-base';
      case 'lg':
        return 'px-pixel-32 py-pixel-16 text-lg';
      default:
        return 'px-pixel-16 py-pixel-8 text-base';
    }
  };

  const buttonClasses = cn(
    // Base pixel button styles
    PIXEL_CLASSES.BUTTON,
    
    // Variant styles
    getVariantClasses(),
    
    // Size styles
    getSizeClasses(),
    
    // Disabled styles
    disabled && 'opacity-50 cursor-not-allowed hover:bg-current active:bg-current',
    
    // Custom classes
    className
  );

  return (
    <button
      className={buttonClasses}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      type="button"
    >
      <span className="pixel-text-sm font-bold">
        {children}
      </span>
    </button>
  );
};

export default PixelButton;