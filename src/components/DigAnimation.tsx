import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface DigAnimationProps {
  /** Whether the animation is active */
  isActive: boolean;
  /** Position where the animation should appear */
  position: { x: number; y: number };
  /** Callback when animation completes */
  onComplete?: () => void;
  /** Duration of the animation in milliseconds */
  duration?: number;
}

/**
 * Animation component for digging action
 * Shows shovel/pickaxe animation with dirt particles
 */
export function DigAnimation({
  isActive,
  position,
  onComplete,
  duration = 3000
}: DigAnimationProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [animationPhase, setAnimationPhase] = useState<'swing' | 'dig' | 'complete'>('swing');
  const [screenShake, setScreenShake] = useState(false);

  useEffect(() => {
    if (!isActive) {
      setParticles([]);
      setAnimationPhase('swing');
      setScreenShake(false);
      return;
    }

    // Start animation sequence
    const timeline = [
      // Phase 1: Swing animation (0-800ms)
      { time: 0, action: () => setAnimationPhase('swing') },
      
      // Phase 2: Dig and particles (800-2500ms)
      { 
        time: 800, 
        action: () => {
          setAnimationPhase('dig');
          setScreenShake(true);
          generateParticles();
        }
      },
      
      // Phase 3: Complete (2500-3000ms)
      { 
        time: 2500, 
        action: () => {
          setAnimationPhase('complete');
          setScreenShake(false);
        }
      },
      
      // End animation
      { 
        time: duration, 
        action: () => {
          onComplete?.();
        }
      }
    ];

    const timeouts = timeline.map(({ time, action }) =>
      setTimeout(action, time)
    );

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [isActive, duration, onComplete]);

  /**
   * Generate dirt particles for the digging effect
   */
  const generateParticles = () => {
    const newParticles: Particle[] = [];
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        x: position.x,
        y: position.y,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 6 - 2,
        size: Math.random() * 6 + 2,
        color: ['#8B4513', '#A0522D', '#CD853F', '#DEB887'][Math.floor(Math.random() * 4)],
        life: 0,
        maxLife: 1500 + Math.random() * 1000
      });
    }
    
    setParticles(newParticles);
    
    // Animate particles
    const animateParticles = () => {
      setParticles(prev => 
        prev.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          vy: particle.vy + 0.3, // gravity
          life: particle.life + 16,
          vx: particle.vx * 0.98 // air resistance
        })).filter(particle => particle.life < particle.maxLife)
      );
    };
    
    const particleInterval = setInterval(animateParticles, 16);
    setTimeout(() => clearInterval(particleInterval), 2000);
  };

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* Screen shake effect */}
      <div 
        className={cn(
          "absolute inset-0 transition-transform duration-100",
          screenShake && "animate-pulse"
        )}
        style={{
          transform: screenShake ? `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)` : 'none'
        }}
      >
        {/* Shovel/Pickaxe Animation */}
        <div
          className="absolute z-50"
          style={{
            left: position.x - 20,
            top: position.y - 40,
            transform: 'translate(-50%, -50%)'
          }}
        >
          {/* Shovel SVG with animation */}
          <div
            className={cn(
              "transition-all duration-300 transform-gpu",
              animationPhase === 'swing' && "animate-bounce",
              animationPhase === 'dig' && "animate-pulse scale-110",
              animationPhase === 'complete' && "scale-100 opacity-80"
            )}
            style={{
              animation: animationPhase === 'swing' 
                ? 'shovelSwing 0.8s ease-in-out' 
                : animationPhase === 'dig'
                ? 'shovelDig 1.7s ease-in-out'
                : undefined
            }}
          >
            <ShovelIcon />
          </div>
        </div>

        {/* Dirt Particles */}
        {particles.map(particle => (
          <div
            key={particle.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: particle.x,
              top: particle.y,
              width: particle.size,
              height: particle.size,
              backgroundColor: particle.color,
              opacity: Math.max(0, 1 - particle.life / particle.maxLife),
              transform: `translate(-50%, -50%) rotate(${particle.life * 0.1}deg)`,
              boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
            }}
          />
        ))}

        {/* Impact Effect */}
        {animationPhase === 'dig' && (
          <div
            className="absolute rounded-full bg-yellow-400 opacity-60 animate-ping"
            style={{
              left: position.x,
              top: position.y,
              width: 30,
              height: 30,
              transform: 'translate(-50%, -50%)'
            }}
          />
        )}

        {/* Dust Cloud Effect */}
        {animationPhase === 'dig' && (
          <div
            className="absolute rounded-full bg-amber-200 opacity-40 animate-pulse"
            style={{
              left: position.x,
              top: position.y,
              width: 60,
              height: 60,
              transform: 'translate(-50%, -50%)',
              animation: 'dustCloud 1.7s ease-out'
            }}
          />
        )}
      </div>

      {/* Custom animations */}
      <style>{`
        @keyframes shovelSwing {
          0% { transform: rotate(-30deg) translateY(0px); }
          50% { transform: rotate(15deg) translateY(-10px); }
          100% { transform: rotate(0deg) translateY(0px); }
        }

        @keyframes shovelDig {
          0% { transform: rotate(0deg) translateY(0px) scale(1); }
          20% { transform: rotate(-15deg) translateY(5px) scale(1.1); }
          40% { transform: rotate(10deg) translateY(-5px) scale(1.05); }
          60% { transform: rotate(-10deg) translateY(8px) scale(1.1); }
          80% { transform: rotate(5deg) translateY(-3px) scale(1.05); }
          100% { transform: rotate(0deg) translateY(0px) scale(1); }
        }

        @keyframes dustCloud {
          0% { 
            transform: translate(-50%, -50%) scale(0.5);
            opacity: 0.6;
          }
          50% { 
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 0.4;
          }
          100% { 
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * SVG Shovel/Pickaxe Icon Component
 */
function ShovelIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-lg"
    >
      {/* Handle */}
      <rect
        x="18"
        y="2"
        width="4"
        height="25"
        rx="2"
        fill="#8B4513"
        stroke="#654321"
        strokeWidth="1"
      />
      
      {/* Metal blade */}
      <path
        d="M12 25 L28 25 L26 35 L14 35 Z"
        fill="#C0C0C0"
        stroke="#808080"
        strokeWidth="1"
      />
      
      {/* Blade edge */}
      <path
        d="M14 35 L26 35 L24 37 L16 37 Z"
        fill="#A0A0A0"
        stroke="#707070"
        strokeWidth="1"
      />
      
      {/* Handle grip */}
      <circle
        cx="20"
        cy="8"
        r="3"
        fill="#654321"
        stroke="#4A2C17"
        strokeWidth="1"
      />
      
      {/* Shine effect on blade */}
      <path
        d="M15 27 L17 27 L16 33 L14 33 Z"
        fill="#E0E0E0"
        opacity="0.7"
      />
    </svg>
  );
}