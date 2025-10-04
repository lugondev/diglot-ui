# 🎮 Pixel Mining Game

A retro-style pixel art mining game built with React, TypeScript, and Vite. Dig deep to discover treasures, unlock new biomes, build structures, and become the ultimate pixel miner!

![Game Preview](https://img.shields.io/badge/Game-Pixel%20Mining-brightgreen)
![React](https://img.shields.io/badge/React-19.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-blue)
![Vite](https://img.shields.io/badge/Vite-7.1.9-purple)

## 🌟 Features

### 🎯 Core Gameplay
- **Grid-based Mining**: 100x100 pixel grid with strategic digging mechanics
- **Resource Discovery**: Find stones, gold, diamonds, coal, emeralds, and rubies
- **Limited Digs**: Strategic gameplay with 200 initial digs
- **Score System**: Progressive scoring based on resource rarity

### 🌍 Biome System
- **4 Unique Biomes**: Forest, Desert, Mountain, and Cave
- **Progressive Unlocking**: Unlock biomes by achieving score and item milestones
- **Biome-Specific Resources**: Each biome has unique resource probabilities
- **Visual Themes**: Distinct color schemes and visual styles for each biome

### 🏗️ Structure Building
- **Land Development**: Build structures on dug cells
- **Structure Types**: Storage warehouses, mining stations, and more
- **Territory Management**: Expand and manage your mining territories
- **Strategic Placement**: Structures provide various bonuses and effects

### 🎓 Tutorial & Help System
- **Interactive Tutorial**: Step-by-step guidance for new players
- **Contextual Tooltips**: Helpful information for all game elements
- **Help Panel**: Comprehensive controls and gameplay information
- **Welcome Screen**: Smooth onboarding experience

### 🛠️ Advanced Features
- **Auto-Dig Mode**: Automated mining for efficiency
- **Batch Operations**: Select and dig multiple cells at once
- **Canvas Rendering**: High-performance game grid with smooth animations
- **Minimap**: Navigate large game areas easily
- **Particle Effects**: Visual feedback for digging and discoveries

### 💾 Persistence & Stats
- **Auto-Save**: Automatic game state preservation
- **Statistics Tracking**: Comprehensive player progress tracking
- **High Scores**: Personal best score tracking
- **Continue Game**: Resume from where you left off

### 🎨 UI/UX Features
- **Pixel Art Styling**: Authentic retro gaming aesthetic
- **Responsive Design**: Works on various screen sizes
- **Keyboard Shortcuts**: Efficient controls for power users
- **Visual Feedback**: Animations and effects for all interactions
- **SEO Optimized**: Proper meta tags and social sharing

## 🛠️ Tech Stack

### Frontend
- **React 19.2.0** - Modern UI library with latest features
- **TypeScript 5.8.3** - Type-safe development
- **Vite 7.1.9** - Fast build tool and dev server
- **React Router DOM 7.9.3** - Client-side routing

### Styling & UI
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **Lucide React 0.511.0** - Beautiful icon library
- **Custom Pixel Art CSS** - Retro gaming aesthetics

### State Management
- **Zustand 5.0.3** - Lightweight state management
- **Custom Hooks** - Modular state logic
- **Local Storage** - Persistent game data

### Development Tools
- **ESLint** - Code linting and quality
- **TypeScript ESLint** - TypeScript-specific linting
- **PostCSS & Autoprefixer** - CSS processing
- **Terser** - Code minification

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd diglot-ui
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Start development server**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
pnpm build
# or
npm run build
```

### Preview Production Build

```bash
pnpm preview
# or
npm run preview
```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── CanvasGameGrid.tsx    # Main game grid with canvas rendering
│   ├── Minimap.tsx           # Navigation minimap
│   ├── TutorialOverlay.tsx   # Interactive tutorial system
│   ├── FloatingActionPanel.tsx # Game controls panel
│   ├── ProgressIndicators.tsx  # Score and progress display
│   └── ...
├── hooks/              # Custom React hooks
│   ├── useGameState.ts      # Core game state management
│   ├── useTutorial.ts       # Tutorial system logic
│   ├── usePlayerInventory.ts # Inventory management
│   └── ...
├── lib/                # Core game logic and utilities
│   ├── gameLogic.ts         # Main game mechanics
│   ├── biomeLogic.ts        # Biome system logic
│   ├── structureLogic.ts    # Building system logic
│   ├── constants.ts         # Game configuration
│   ├── types.ts             # TypeScript definitions
│   └── ...
├── pages/              # Main application pages
│   ├── Home.tsx             # Main menu
│   ├── Game.tsx             # Game interface
│   ├── Stats.tsx            # Statistics page
│   └── Shop.tsx             # Shop interface
└── assets/             # Static assets
```

## 🎮 How to Play

### Basic Controls
- **Click**: Dig a cell to discover what's inside
- **Mouse Wheel**: Zoom in/out on the game grid
- **Drag**: Pan around the large game area
- **Space**: Quick dig mode

### Keyboard Shortcuts
- `A` - Toggle auto-dig mode
- `P` - Pause/Resume game
- `R` - Reset game
- `B` - Toggle build menu
- `Esc` - Cancel current action
- `Ctrl + Click` - Select multiple cells for batch operations

### Resources & Scoring
- 🪨 **Stone**: +1 point (Common)
- 🟨 **Gold**: +5 points (Uncommon)
- 💎 **Diamond**: +20 points (Rare)
- ⚫ **Coal**: +2 points (Common)
- 💚 **Emerald**: +15 points (Rare)
- ❤️ **Ruby**: +25 points (Very Rare)

### Biome Progression
1. **🌲 Enchanted Forest** - Starting biome, rich in emeralds
2. **🏜️ Golden Desert** - Unlocked with 250+ score, abundant gold
3. **⛰️ Crystal Mountains** - Unlocked with 500+ score, rare diamonds
4. **🕳️ Deep Caverns** - Unlocked with 750+ score, coal and hidden treasures

## 🔧 Development

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm lint` - Run ESLint
- `pnpm check` - Type check without emitting files

### Code Style
- TypeScript for type safety
- ESLint for code quality
- Functional components with hooks
- Custom hooks for reusable logic
- Modular component architecture

### Adding New Features

1. **Game Mechanics**: Add logic to `src/lib/gameLogic.ts`
2. **UI Components**: Create in `src/components/`
3. **State Management**: Use custom hooks in `src/hooks/`
4. **Styling**: Use Tailwind classes with pixel art theme
5. **Types**: Define in `src/lib/types.ts`

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Follow code style**: Use TypeScript and ESLint rules
4. **Add tests**: Ensure new features are tested
5. **Commit changes**: `git commit -m 'Add amazing feature'`
6. **Push to branch**: `git push origin feature/amazing-feature`
7. **Open a Pull Request**

### Development Guidelines
- Write TypeScript for all new code
- Follow existing component patterns
- Add JSDoc comments for functions
- Use semantic commit messages
- Test on multiple screen sizes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Roadmap

- [ ] Multiplayer support
- [ ] More biome types
- [ ] Advanced structure system
- [ ] Achievement system
- [ ] Sound effects and music
- [ ] Mobile app version
- [ ] Leaderboards
- [ ] Custom game modes

## 🙏 Acknowledgments

- Pixel art inspiration from classic mining games
- React and TypeScript communities
- Tailwind CSS for styling utilities
- Vite for excellent development experience

---

**Made with ❤️ and lots of ⛏️**

*Happy Mining! 🎮💎*
