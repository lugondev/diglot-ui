/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      // Pixel art color palette
      colors: {
        pixel: {
          // Earth tones for dirt and background
          dirt: '#8B4513',
          'dirt-dark': '#654321',
          'dirt-light': '#A0522D',
          
          // Grass and nature
          grass: '#228B22',
          'grass-dark': '#006400',
          'grass-light': '#32CD32',
          
          // Precious materials
          gold: '#FFD700',
          'gold-dark': '#DAA520',
          'gold-light': '#FFFF00',
          
          diamond: '#1E90FF',
          'diamond-dark': '#0066CC',
          'diamond-light': '#87CEEB',
          
          // Stone and rock
          stone: '#696969',
          'stone-dark': '#2F4F4F',
          'stone-light': '#A9A9A9',
          
          // UI colors
          black: '#000000',
          white: '#FFFFFF',
          'ui-bg': '#2C1810',
          'ui-border': '#000000',
        }
      },
      
      // Pixel fonts
      fontFamily: {
        pixel: ['Courier New', 'monospace'],
        'pixel-bold': ['Courier New', 'monospace'],
      },
      
      // Pixel-perfect spacing
      spacing: {
        'pixel': '1px',
        'pixel-2': '2px',
        'pixel-4': '4px',
        'pixel-8': '8px',
        'pixel-16': '16px',
        'pixel-32': '32px',
        'cell': '100px', // Size of each grid cell
      },
      
      // Chunky borders
      borderWidth: {
        'pixel': '1px',
        'pixel-2': '2px',
        'pixel-4': '4px',
        'pixel-8': '8px',
      },
      
      // Pixel art animations
      animation: {
        'pixel-bounce': 'pixelBounce 0.3s ease-in-out',
        'pixel-shake': 'pixelShake 0.2s ease-in-out',
        'pixel-glow': 'pixelGlow 1s ease-in-out infinite alternate',
      },
      
      keyframes: {
        pixelBounce: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        pixelShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-2px)' },
          '75%': { transform: 'translateX(2px)' },
        },
        pixelGlow: {
          '0%': { boxShadow: '0 0 2px currentColor' },
          '100%': { boxShadow: '0 0 8px currentColor, 0 0 12px currentColor' },
        },
      },
    },
  },
  plugins: [],
};
