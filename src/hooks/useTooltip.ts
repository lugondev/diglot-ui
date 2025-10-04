import { useCallback, useEffect, useRef, useState } from 'react';

export interface TooltipPosition {
  x: number;
  y: number;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

export interface TooltipState {
  isVisible: boolean;
  content: string;
  position: TooltipPosition | null;
  targetElement: HTMLElement | null;
}

/**
 * Hook for managing tooltip state and positioning
 * Provides functions to show/hide tooltips with automatic positioning
 */
export const useTooltip = () => {
  const [tooltip, setTooltip] = useState<TooltipState>({
    isVisible: false,
    content: '',
    position: null,
    targetElement: null,
  });

  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate optimal tooltip position based on target element
  const calculatePosition = useCallback((element: HTMLElement): TooltipPosition => {
    if (!element) {
      return { x: 0, y: 0, placement: 'bottom' };
    }
    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Tooltip dimensions (estimated)
    const tooltipWidth = 200;
    const tooltipHeight = 60;
    const offset = 8;

    // Try different placements and pick the best one
    const placements = [
      {
        placement: 'top' as const,
        x: rect.left + rect.width / 2 - tooltipWidth / 2,
        y: rect.top - tooltipHeight - offset,
        fits: rect.top - tooltipHeight - offset > 0
      },
      {
        placement: 'bottom' as const,
        x: rect.left + rect.width / 2 - tooltipWidth / 2,
        y: rect.bottom + offset,
        fits: rect.bottom + tooltipHeight + offset < viewportHeight
      },
      {
        placement: 'left' as const,
        x: rect.left - tooltipWidth - offset,
        y: rect.top + rect.height / 2 - tooltipHeight / 2,
        fits: rect.left - tooltipWidth - offset > 0
      },
      {
        placement: 'right' as const,
        x: rect.right + offset,
        y: rect.top + rect.height / 2 - tooltipHeight / 2,
        fits: rect.right + tooltipWidth + offset < viewportWidth
      }
    ];

    // Find the first placement that fits
    const bestPlacement = placements.find(p => p.fits) || placements[1]; // Default to bottom

    // Ensure tooltip stays within viewport bounds
    let { x, y } = bestPlacement;

    if (x < 0) x = 8;
    if (x + tooltipWidth > viewportWidth) x = viewportWidth - tooltipWidth - 8;
    if (y < 0) y = 8;
    if (y + tooltipHeight > viewportHeight) y = viewportHeight - tooltipHeight - 8;

    return {
      x,
      y,
      placement: bestPlacement.placement
    };
  }, []);

  // Show tooltip with content and target element
  const showTooltip = useCallback((content: string, targetElement: HTMLElement) => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    const position = calculatePosition(targetElement);

    setTooltip({
      isVisible: true,
      content,
      position,
      targetElement,
    });
  }, [calculatePosition]);

  // Hide tooltip with optional delay
  const hideTooltip = useCallback((delay: number = 0) => {
    if (delay > 0) {
      hideTimeoutRef.current = setTimeout(() => {
        setTooltip(prev => ({ ...prev, isVisible: false }));
      }, delay);
    } else {
      setTooltip(prev => ({ ...prev, isVisible: false }));
    }
  }, []);

  // Update tooltip position when window resizes
  useEffect(() => {
    const handleResize = () => {
      if (tooltip.isVisible && tooltip.targetElement) {
        const position = calculatePosition(tooltip.targetElement);
        setTooltip(prev => ({ ...prev, position }));
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [tooltip.isVisible, tooltip.targetElement, calculatePosition]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  return {
    tooltip,
    showTooltip,
    hideTooltip,
  };
};