/**
 * Particle System - Handles visual effects and animations
 */

import { Particle, ParticleSystem } from './types';
import { PARTICLE_CONFIG } from './constants';

/**
 * Create a new particle
 */
function createParticle(
  x: number,
  y: number,
  type: Particle['type'],
  customColor?: string
): Particle {
  const config = PARTICLE_CONFIG;
  const colors = customColor ? [customColor] : config.COLORS[type];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  // Random velocity based on particle type
  const speed = type === 'gem' ? 2 : 1;
  const angle = Math.random() * Math.PI * 2;
  const velocity = Math.random() * speed + 0.5;
  
  return {
    id: `particle-${Date.now()}-${Math.random()}`,
    x,
    y,
    vx: Math.cos(angle) * velocity,
    vy: Math.sin(angle) * velocity - 1, // Slight upward bias
    life: config.LIFETIMES[type],
    maxLife: config.LIFETIMES[type],
    color,
    size: Math.random() * 3 + 2, // 2-5px size
    type,
  };
}

/**
 * Create particle system instance
 */
export function createParticleSystem(): ParticleSystem {
  let particles: Particle[] = [];
  
  return {
    particles,
    
    emit(x: number, y: number, type: Particle['type'], count = PARTICLE_CONFIG.EMISSION_RATES[type]) {
      // Don't exceed max particles
      if (particles.length >= PARTICLE_CONFIG.MAX_PARTICLES) {
        return;
      }
      
      for (let i = 0; i < count; i++) {
        if (particles.length < PARTICLE_CONFIG.MAX_PARTICLES) {
          const particle = createParticle(x, y, type);
          particles.push(particle);
        }
      }
    },
    
    update(deltaTime: number) {
      particles = particles.filter(particle => {
        // Update position
        particle.x += particle.vx * deltaTime * 0.001;
        particle.y += particle.vy * deltaTime * 0.001;
        
        // Apply gravity for certain particle types
        if (particle.type === 'dust' || particle.type === 'dig') {
          particle.vy += 0.5 * deltaTime * 0.001; // Gravity
        }
        
        // Update life
        particle.life -= deltaTime;
        
        // Remove dead particles
        return particle.life > 0;
      });
    },
    
    render(ctx: CanvasRenderingContext2D) {
      particles.forEach(particle => {
        const alpha = particle.life / particle.maxLife;
        
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = particle.color;
        
        // Different rendering based on particle type
        switch (particle.type) {
          case 'sparkle':
            // Draw sparkle as a star
            drawStar(ctx, particle.x, particle.y, particle.size);
            break;
          case 'gem':
            // Draw gem as a diamond shape
            drawDiamond(ctx, particle.x, particle.y, particle.size);
            break;
          default:
            // Draw as circle
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
      });
    }
  };
}

/**
 * Draw a star shape for sparkle particles
 */
function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const spikes = 4;
  const outerRadius = size;
  const innerRadius = size * 0.5;
  
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / spikes;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw a diamond shape for gem particles
 */
function drawDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * Create screen shake effect
 */
export function createScreenShake(intensity: number, duration: number) {
  return {
    intensity,
    duration,
    elapsed: 0,
    
    update(deltaTime: number) {
      this.elapsed += deltaTime;
      return this.elapsed < this.duration;
    },
    
    getOffset() {
      if (this.elapsed >= this.duration) {
        return { x: 0, y: 0 };
      }
      
      const progress = this.elapsed / this.duration;
      const currentIntensity = this.intensity * (1 - progress);
      
      return {
        x: (Math.random() - 0.5) * currentIntensity,
        y: (Math.random() - 0.5) * currentIntensity,
      };
    }
  };
}

/**
 * Create dig animation with particles
 */
export function createDigEffect(
  x: number,
  y: number,
  contentType: string,
  particleSystem: ParticleSystem
) {
  // Emit different particles based on content type
  switch (contentType) {
    case 'gold':
      particleSystem.emit(x, y, 'sparkle', 8);
      particleSystem.emit(x, y, 'dust', 3);
      break;
    case 'diamond':
    case 'emerald':
    case 'ruby':
      particleSystem.emit(x, y, 'gem', 12);
      particleSystem.emit(x, y, 'sparkle', 6);
      break;
    case 'stone':
    case 'coal':
      particleSystem.emit(x, y, 'dust', 6);
      particleSystem.emit(x, y, 'dig', 4);
      break;
    default:
      particleSystem.emit(x, y, 'dig', 5);
      particleSystem.emit(x, y, 'dust', 3);
  }
}

/**
 * Create chain dig effect
 */
export function createChainDigEffect(
  cells: { x: number; y: number }[],
  particleSystem: ParticleSystem
) {
  cells.forEach((cell, index) => {
    setTimeout(() => {
      particleSystem.emit(cell.x, cell.y, 'sparkle', 5);
      particleSystem.emit(cell.x, cell.y, 'dust', 3);
    }, index * 100); // Stagger the effects
  });
}

/**
 * Create biome transition effect
 */
export function createBiomeTransitionEffect(
  x: number,
  y: number,
  fromBiome: string,
  toBiome: string,
  particleSystem: ParticleSystem
) {
  // Create a burst of particles representing the biome change
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      particleSystem.emit(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 50, 'sparkle', 2);
    }, i * 50);
  }
}