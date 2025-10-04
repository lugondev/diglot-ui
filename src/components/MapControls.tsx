/**
 * MapControls Component - Enhanced navigation controls for the game map
 * Provides zoom controls, reset view, and visual indicators
 */

import React from 'react';

interface MapControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  minZoom?: number;
  maxZoom?: number;
  className?: string;
  isPanMode?: boolean;
}

/**
 * Map navigation controls with zoom buttons and indicators
 */
export const MapControls: React.FC<MapControlsProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onResetView,
  minZoom = 0.5,
  maxZoom = 3,
  className,
  isPanMode = false
}) => {
  const zoomPercentage = Math.round(zoom * 100);
  const canZoomIn = zoom < maxZoom;
  const canZoomOut = zoom > minZoom;

  return (
    <div className={`absolute top-4 right-4 z-10 flex flex-col gap-2 bg-black/80 backdrop-blur-sm rounded-lg p-3 border border-white/20 ${className || ''}`}>
      {/* Zoom In Button */}
      <button
        onClick={onZoomIn}
        disabled={!canZoomIn}
        className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg transition-all duration-200 border border-white/30 hover:border-white/50 ${
          canZoomIn 
            ? 'bg-blue-600 hover:bg-blue-700 active:scale-95' 
            : 'bg-gray-600 cursor-not-allowed opacity-50'
        }`}
        title="Zoom In (+)"
      >
        +
      </button>

      {/* Zoom Level Indicator */}
      <div className="text-center text-white text-sm font-mono bg-black/50 rounded px-2 py-1 border border-white/20">
        {zoomPercentage}%
      </div>

      {/* Zoom Out Button */}
      <button
        onClick={onZoomOut}
        disabled={!canZoomOut}
        className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-lg transition-all duration-200 border border-white/30 hover:border-white/50 ${
          canZoomOut 
            ? 'bg-blue-600 hover:bg-blue-700 active:scale-95' 
            : 'bg-gray-600 cursor-not-allowed opacity-50'
        }`}
        title="Zoom Out (-)"
      >
        −
      </button>

      {/* Reset View Button */}
      <button
        onClick={onResetView}
        className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm transition-all duration-200 border border-white/30 hover:border-white/50 bg-green-600 hover:bg-green-700 active:scale-95"
        title="Reset View (Double-click map)"
      >
        🎯
      </button>

      {/* Pan Mode Indicator */}
      {isPanMode && (
        <div className="text-xs text-yellow-400 text-center bg-yellow-900/50 rounded px-2 py-1 border border-yellow-500/50">
          🖐️ PAN MODE
        </div>
      )}

      {/* Navigation Hint */}
      <div className="text-xs text-white/70 text-center mt-1 max-w-20">
        <div>WASD: Move</div>
        <div>+/-: Zoom</div>
        <div>Space+Drag: Pan</div>
        <div>Click: Dig</div>
      </div>
    </div>
  );
};

export default MapControls;