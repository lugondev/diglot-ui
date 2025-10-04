import React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/utils';
import { TooltipState } from '../hooks/useTooltip';

interface TooltipProps {
  tooltip: TooltipState;
}

/**
 * Tooltip component that renders floating tooltips
 * Uses portal to render outside component hierarchy for proper z-index
 */
export const Tooltip: React.FC<TooltipProps> = ({ tooltip }) => {
  if (!tooltip.isVisible || !tooltip.position) {
    return null;
  }

  const { content, position } = tooltip;

  const tooltipElement = (
    <div
      className={cn(
        "fixed z-[9999] px-3 py-2 text-sm text-white bg-gray-900 border border-gray-700 rounded-lg shadow-lg",
        "max-w-xs break-words pointer-events-none",
        "animate-in fade-in-0 zoom-in-95 duration-200",
        // Arrow styles based on placement
        position.placement === 'top' && "mb-1",
        position.placement === 'bottom' && "mt-1", 
        position.placement === 'left' && "mr-1",
        position.placement === 'right' && "ml-1"
      )}
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      {/* Arrow */}
      <div
        className={cn(
          "absolute w-2 h-2 bg-gray-900 border border-gray-700 rotate-45",
          position.placement === 'top' && "bottom-[-5px] left-1/2 transform -translate-x-1/2 border-t-0 border-l-0",
          position.placement === 'bottom' && "top-[-5px] left-1/2 transform -translate-x-1/2 border-b-0 border-r-0",
          position.placement === 'left' && "right-[-5px] top-1/2 transform -translate-y-1/2 border-l-0 border-b-0",
          position.placement === 'right' && "left-[-5px] top-1/2 transform -translate-y-1/2 border-r-0 border-t-0"
        )}
      />
      
      {/* Content */}
      <div className="relative z-10">
        {content}
      </div>
    </div>
  );

  // Render tooltip in portal to ensure proper z-index
  return createPortal(tooltipElement, document.body);
};

export default Tooltip;