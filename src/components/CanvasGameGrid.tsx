/**
 * Enhanced CanvasGameGrid Component - High-performance Canvas-based grid rendering
 * Optimized for 100x100 grid with biomes, particle effects, and smooth animations
 */

import React, { useRef, useEffect, useCallback, useState, useMemo } from 'react';
import { GridCell, BiomeZone, ParticleSystem, BiomeType } from '../lib/types';
import { GAME_CONFIG, BIOME_THEMES, PIXEL_SPRITES, STRUCTURE_TYPES } from '../lib/constants';
import { createParticleSystem, createDigEffect, createScreenShake } from '../lib/particleSystem';
import { getBiomeForCell } from '../lib/biomeLogic';
import MapControls from './MapControls';

interface CanvasGameGridProps {
  grid: GridCell[][];
  onCellClick: (x: number, y: number, isCtrlClick?: boolean) => void;
  disabled?: boolean;
  onViewportChange?: (viewport: ViewportState) => void;
  externalViewport?: { x: number; y: number };
  biomes?: BiomeZone[];
  showBiomes?: boolean;
  particleEffects?: boolean;
  selectedCells?: Set<string>;
  batchMode?: boolean;
}

interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

interface CellColors {
  [key: string]: string;
}

/**
 * Enhanced Canvas-based game grid with biomes and particle effects
 */
export const CanvasGameGrid: React.FC<CanvasGameGridProps> = ({
  grid,
  onCellClick,
  disabled = false,
  onViewportChange,
  externalViewport,
  biomes = [],
  showBiomes = true,
  particleEffects = true,
  selectedCells = new Set(),
  batchMode = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const particleSystemsRef = useRef<ParticleSystem[]>([]);
  
  // Enhanced viewport state with better defaults
  const [viewport, setViewport] = useState<ViewportState>({ 
    x: 0, 
    y: 0, 
    zoom: 1 
  });
  
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [animate, setAnimate] = useState(true);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanMode, setIsPanMode] = useState(false);
  
  // Enhanced zoom limits
  const MIN_ZOOM = 0.3;
  const MAX_ZOOM = 4;
  const ZOOM_STEP = 0.2;
  const PAN_SPEED = 20;

  const lastFrameTimeRef = useRef<number>(0);
  const [screenShake, setScreenShake] = useState<any>(null);

  // Create particle system
  const particleSystem = useMemo(() => createParticleSystem(), []);

  // Enhanced cell colors for different content types and biomes
  const cellColors: CellColors = {
    empty: '#8B4513',
    gold: '#FFD700',
    diamond: '#87CEEB',
    stone: '#696969',
    coal: '#2F2F2F',
    emerald: '#50C878',
    ruby: '#E0115F'
  };

  /**
   * Get biome background color for a cell
   */
  const getBiomeBackgroundColor = useCallback((biome: BiomeType): string => {
    return BIOME_THEMES[biome]?.backgroundColor || '#8B4513';
  }, []);

  /**
   * Convert screen coordinates to grid coordinates
   */
  const screenToGrid = useCallback((screenX: number, screenY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const canvasX = screenX - rect.left;
    const canvasY = screenY - rect.top;

    const gridX = Math.floor((canvasX / viewport.zoom - viewport.x) / GAME_CONFIG.CELL_SIZE);
    const gridY = Math.floor((canvasY / viewport.zoom - viewport.y) / GAME_CONFIG.CELL_SIZE);

    return { x: gridX, y: gridY };
  }, [viewport]);

  /**
   * Enhanced zoom function with smooth transitions
   */
  const zoomToLevel = useCallback((newZoom: number, centerX?: number, centerY?: number) => {
    const clampedZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
    
    if (centerX !== undefined && centerY !== undefined) {
      // Zoom towards specific point
      const zoomRatio = clampedZoom / viewport.zoom;
      const newX = viewport.x + (centerX / viewport.zoom - centerX / clampedZoom);
      const newY = viewport.y + (centerY / viewport.zoom - centerY / clampedZoom);
      
      const newViewport = { x: newX, y: newY, zoom: clampedZoom };
      setViewport(newViewport);
      onViewportChange?.(newViewport);
    } else {
      // Zoom towards center
      const newViewport = { ...viewport, zoom: clampedZoom };
      setViewport(newViewport);
      onViewportChange?.(newViewport);
    }
  }, [viewport, onViewportChange]);

  /**
   * Reset view to center with smooth animation
   */
  const resetView = useCallback(() => {
    const centerX = (grid[0]?.length || 0) * GAME_CONFIG.CELL_SIZE / 2;
    const centerY = (grid.length || 0) * GAME_CONFIG.CELL_SIZE / 2;
    
    const newViewport = {
      x: centerX - 400, // Half canvas width
      y: centerY - 300, // Half canvas height
      zoom: 1
    };
    
    setViewport(newViewport);
    onViewportChange?.(newViewport);
  }, [grid, onViewportChange]);

  /**
   * Handle double-click to reset view and canvas click events with particle effects
   */
  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    // Block all synthetic clicks from keyboard events
    if (event.detail === 0) {
      console.log('🔍 Synthetic click blocked (keyboard triggered)');
      return;
    }
    
    // Block clicks that don't have proper mouse coordinates
    if (event.clientX === 0 && event.clientY === 0) {
      console.log('🔍 Invalid click coordinates blocked');
      return;
    }
    
    const currentTime = Date.now();
    const timeDiff = currentTime - lastClickTime;
    
    if (timeDiff < 300) { // Double-click detected
      resetView();
      return;
    }
    
    setLastClickTime(currentTime);
    
    console.log('🔍 CanvasGameGrid handleCanvasClick called:', { disabled, isDragging, isPanMode, isSpacePressed });
    
    // Block clicks if disabled, dragging, or in pan mode (Space pressed)
    if (disabled || isDragging || isPanMode || isSpacePressed) {
      console.log('🔍 Click blocked - disabled:', disabled, 'isDragging:', isDragging, 'isPanMode:', isPanMode, 'isSpacePressed:', isSpacePressed);
      return;
    }

    const { x, y } = screenToGrid(event.clientX, event.clientY);
    console.log('🔍 Screen to grid conversion:', { screenX: event.clientX, screenY: event.clientY, gridX: x, gridY: y });
    
    if (x >= 0 && x < GAME_CONFIG.GRID_SIZE && y >= 0 && y < GAME_CONFIG.GRID_SIZE) {
      const cell = grid[y]?.[x];
      const isCtrlClick = event.ctrlKey || event.metaKey; // Support both Ctrl and Cmd
      
      console.log('🔍 Valid grid position, calling onCellClick:', { x, y, isCtrlClick, cell });
      
      if (cell && !cell.isDug && particleEffects && !batchMode && !isCtrlClick) {
        // Create dig effect only for normal clicks
        const screenX = x * GAME_CONFIG.CELL_SIZE + GAME_CONFIG.CELL_SIZE / 2;
        const screenY = y * GAME_CONFIG.CELL_SIZE + GAME_CONFIG.CELL_SIZE / 2;
        createDigEffect(screenX, screenY, cell.content.type, particleSystem);
        
        // Screen shake effect disabled per user request
        // if (['gold', 'diamond', 'emerald', 'ruby'].includes(cell.content.type)) {
        //   setScreenShake(createScreenShake(3, 200));
        // }
      }
      
      onCellClick(x, y, isCtrlClick);
    } else {
      console.log('🔍 Click outside valid grid area:', { x, y, gridSize: GAME_CONFIG.GRID_SIZE });
    }
  }, [disabled, isDragging, screenToGrid, onCellClick, grid, particleEffects, particleSystem, batchMode, lastClickTime, resetView]);

  /**
   * Handle mouse wheel - disabled zoom, only prevent default scroll
   */
  const handleWheel = useCallback((event: React.WheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    // Zoom via scroll wheel is disabled - use zoom controls instead
  }, []);

  /**
   * Handle mouse down for panning (only when Space is pressed)
   */
  const handleMouseDown = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPanMode && isSpacePressed) {
      setIsDragging(true);
      setLastMousePos({ x: event.clientX, y: event.clientY });
    }
  }, [isPanMode, isSpacePressed]);

  /**
   * Enhanced mouse move with smooth panning
   * Fixed direction consistency with keyboard navigation
   */
  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const deltaX = event.clientX - lastMousePos.x;
    const deltaY = event.clientY - lastMousePos.y;

    // Smooth panning with momentum
    // Fixed: Use positive delta to match keyboard navigation direction
    const panSensitivity = 1.2;
    const newViewport = {
      ...viewport,
      x: viewport.x + (deltaX * panSensitivity) / viewport.zoom,
      y: viewport.y + (deltaY * panSensitivity) / viewport.zoom
    };

    setViewport(newViewport);
    setLastMousePos({ x: event.clientX, y: event.clientY });
    onViewportChange?.(newViewport);
  }, [isDragging, lastMousePos, viewport, onViewportChange]);

  /**
   * Handle mouse up to stop panning
   */
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  /**
   * Keyboard shortcuts for navigation and Space key handling
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (disabled) return;
      
      // Handle Space key for pan mode - prevent ALL default behaviors
      if (event.code === 'Space') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (!isSpacePressed) {
          setIsSpacePressed(true);
          setIsPanMode(true);
        }
        return;
      }
      
      // Handle Enter key - prevent default behavior that might trigger clicks
      if (event.code === 'Enter' || event.code === 'NumpadEnter') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        return;
      }
      
      // Prevent default for navigation keys
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract'].includes(event.code)) {
        event.preventDefault();
      }

      const panAmount = PAN_SPEED / viewport.zoom;
      
      switch (event.code) {
        case 'KeyW': // Move up
          setViewport(prev => ({ ...prev, y: prev.y - panAmount }));
          break;
        case 'KeyS': // Move down
          setViewport(prev => ({ ...prev, y: prev.y + panAmount }));
          break;
        case 'KeyA': // Move left
          setViewport(prev => ({ ...prev, x: prev.x - panAmount }));
          break;
        case 'KeyD': // Move right
          setViewport(prev => ({ ...prev, x: prev.x + panAmount }));
          break;
        case 'Equal': // Zoom in (+)
        case 'NumpadAdd':
          zoomToLevel(viewport.zoom + ZOOM_STEP);
          break;
        case 'Minus': // Zoom out (-)
        case 'NumpadSubtract':
          zoomToLevel(viewport.zoom - ZOOM_STEP);
          break;
        case 'KeyR': // Reset view
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            resetView();
          }
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        setIsSpacePressed(false);
        setIsPanMode(false);
        setIsDragging(false); // Stop any ongoing drag when releasing space
      }
      
      // Also prevent Enter key on keyup
      if (event.code === 'Enter' || event.code === 'NumpadEnter') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [disabled, viewport, zoomToLevel, resetView, isSpacePressed]);

  /**
   * Render the game grid with biomes and effects
   */
  const renderGrid = useCallback((ctx: CanvasRenderingContext2D, currentTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply screen shake if active
    let shakeOffset = { x: 0, y: 0 };
    if (screenShake) {
      const deltaTime = currentTime - lastFrameTimeRef.current;
      if (screenShake.update(deltaTime)) {
        shakeOffset = screenShake.getOffset();
      } else {
        setScreenShake(null);
      }
    }

    ctx.save();
    
    // Apply viewport transformation with shake
    ctx.scale(viewport.zoom, viewport.zoom);
    ctx.translate(viewport.x + shakeOffset.x, viewport.y + shakeOffset.y);

    // Calculate visible area for culling
    const visibleLeft = Math.max(0, Math.floor(-viewport.x / GAME_CONFIG.CELL_SIZE));
    const visibleRight = Math.min(GAME_CONFIG.GRID_SIZE, 
      Math.ceil((canvas.width / viewport.zoom - viewport.x) / GAME_CONFIG.CELL_SIZE));
    const visibleTop = Math.max(0, Math.floor(-viewport.y / GAME_CONFIG.CELL_SIZE));
    const visibleBottom = Math.min(GAME_CONFIG.GRID_SIZE, 
      Math.ceil((canvas.height / viewport.zoom - viewport.y) / GAME_CONFIG.CELL_SIZE));

    // Render biome backgrounds first if enabled
    if (showBiomes && biomes.length > 0) {
      biomes.forEach(zone => {
        if (zone.isUnlocked) {
          ctx.fillStyle = getBiomeBackgroundColor(zone.biome);
          ctx.globalAlpha = 0.3;
          ctx.fillRect(
            zone.x * GAME_CONFIG.CELL_SIZE,
            zone.y * GAME_CONFIG.CELL_SIZE,
            zone.width * GAME_CONFIG.CELL_SIZE,
            zone.height * GAME_CONFIG.CELL_SIZE
          );
          ctx.globalAlpha = 1;
        }
      });
    }

    // Render only visible cells
    for (let y = visibleTop; y < visibleBottom; y++) {
      for (let x = visibleLeft; x < visibleRight; x++) {
        const cell = grid[y]?.[x];
        if (!cell) continue;

        const cellX = x * GAME_CONFIG.CELL_SIZE;
        const cellY = y * GAME_CONFIG.CELL_SIZE;

        // Get biome-specific background if biomes are enabled
        let backgroundColor = '#8B4513'; // Default dirt color
        if (showBiomes && cell.biome) {
          backgroundColor = getBiomeBackgroundColor(cell.biome);
        }

        // Draw cell background
        if (cell.isDug) {
          ctx.fillStyle = '#2F2F2F'; // Dark background for dug cells
        } else {
          ctx.fillStyle = backgroundColor;
        }
        ctx.fillRect(cellX, cellY, GAME_CONFIG.CELL_SIZE, GAME_CONFIG.CELL_SIZE);

        // Draw cell content if dug and has content
        if (cell.isDug && cell.content.type !== 'empty') {
          ctx.fillStyle = cellColors[cell.content.type] || '#FFFFFF';
          const padding = 1;
          ctx.fillRect(
            cellX + padding, 
            cellY + padding, 
            GAME_CONFIG.CELL_SIZE - padding * 2, 
            GAME_CONFIG.CELL_SIZE - padding * 2
          );

          // Draw emoji sprite if available
          const sprite = PIXEL_SPRITES[cell.content.type];
          if (sprite?.emoji) {
            ctx.font = `${GAME_CONFIG.CELL_SIZE - 2}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              sprite.emoji,
              cellX + GAME_CONFIG.CELL_SIZE / 2,
              cellY + GAME_CONFIG.CELL_SIZE / 2
            );
          }
        }

        // Draw structure if present
        if (cell.structure) {
          const structureConfig = STRUCTURE_TYPES[cell.structure.type];
          if (structureConfig) {
            // Draw structure background
            ctx.fillStyle = '#8B4513'; // Brown background for structures
            ctx.fillRect(cellX, cellY, GAME_CONFIG.CELL_SIZE, GAME_CONFIG.CELL_SIZE);
            
            // Draw structure emoji
            ctx.font = `${GAME_CONFIG.CELL_SIZE - 1}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
              structureConfig.emoji,
              cellX + GAME_CONFIG.CELL_SIZE / 2,
              cellY + GAME_CONFIG.CELL_SIZE / 2
            );
            
            // Draw level indicator for upgraded structures
            if (cell.structure.level > 1) {
              ctx.font = `${Math.max(6, GAME_CONFIG.CELL_SIZE / 3)}px monospace`;
              ctx.fillStyle = '#FFD700';
              ctx.fillText(
                cell.structure.level.toString(),
                cellX + GAME_CONFIG.CELL_SIZE - 2,
                cellY + 3
              );
            }
          }
        }

        // Draw cell border with biome-specific color
        let borderColor = cell.isDug ? '#444444' : '#654321';
        if (showBiomes && cell.biome) {
          borderColor = BIOME_THEMES[cell.biome]?.borderColor || borderColor;
        }
        
        // Highlight structure cells with special border
        if (cell.structure) {
          borderColor = '#FFD700'; // Gold border for structures
          ctx.lineWidth = 1;
        } else {
          ctx.lineWidth = 0.5;
        }
        
        ctx.strokeStyle = borderColor;
        ctx.strokeRect(cellX, cellY, GAME_CONFIG.CELL_SIZE, GAME_CONFIG.CELL_SIZE);

        // Draw selection overlay for batch mode
        const cellKey = `${x}-${y}`;
        if (selectedCells.has(cellKey)) {
          ctx.fillStyle = 'rgba(0, 150, 255, 0.3)'; // Blue overlay for selected cells
          ctx.fillRect(cellX, cellY, GAME_CONFIG.CELL_SIZE, GAME_CONFIG.CELL_SIZE);
          
          // Draw selection border
          ctx.strokeStyle = '#0096FF';
          ctx.lineWidth = 2;
          ctx.strokeRect(cellX, cellY, GAME_CONFIG.CELL_SIZE, GAME_CONFIG.CELL_SIZE);
        }
      }
    }

    // Render particles if enabled
    if (particleEffects) {
      particleSystem.render(ctx);
    }

    ctx.restore();
  }, [grid, viewport, screenShake, showBiomes, biomes, getBiomeBackgroundColor, cellColors, particleEffects, particleSystem, selectedCells]);

  /**
   * Animation loop for smooth rendering
   */
  const animateFrame = useCallback((currentTime: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    if (!ctx) return;

    const deltaTime = currentTime - lastFrameTimeRef.current;
    lastFrameTimeRef.current = currentTime;

    // Update particle system
    if (particleEffects) {
      particleSystem.update(deltaTime);
    }

    // Render the grid
    renderGrid(ctx, currentTime);

    // Continue animation loop
    animationFrameRef.current = requestAnimationFrame(animateFrame);
  }, [renderGrid, particleEffects, particleSystem]);

  // Start animation loop
  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(animateFrame);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animateFrame]);

  // Update viewport from external source
  useEffect(() => {
    if (externalViewport) {
      setViewport(prev => ({ ...prev, ...externalViewport }));
    }
  }, [externalViewport]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className={`border-2 border-pixel-brown bg-pixel-dirt transition-all duration-100 ${
          isSpacePressed 
            ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') 
            : 'cursor-crosshair'
        }`}
        onClick={handleCanvasClick}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onKeyDown={(e) => {
          // Prevent ALL keyboard events that might trigger clicks
          if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onKeyUp={(e) => {
          // Also prevent on keyup
          if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onFocus={(e) => {
          if (isSpacePressed) {
            e.target.blur();
          }
        }}
        tabIndex={0}
        style={{
          imageRendering: 'pixelated',
          width: '800px',
          height: '600px',
          cursor: isSpacePressed 
            ? (isDragging ? 'grabbing' : 'grab') 
            : 'crosshair',
        }}
      />
      
      {/* Enhanced Map Controls */}
      <MapControls
        zoom={viewport.zoom}
        onZoomIn={() => zoomToLevel(viewport.zoom + ZOOM_STEP)}
        onZoomOut={() => zoomToLevel(viewport.zoom - ZOOM_STEP)}
        onResetView={resetView}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        isPanMode={isPanMode}
      />
    </div>
  );
};

export default CanvasGameGrid;