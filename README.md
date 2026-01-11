# NeonPulse

This project is a technical assessment submission for the **Senior HTML5 Game Developer** position at **SOFTGAMES**.

## About This Project

NeonPulse is a browser-based action game developed with modern web technologies to demonstrate proficiency in HTML5 game development, performance optimization, and software architecture best practices.

## Technical Stack

- **Language**: TypeScript
- **Build System**: Vite
- **Game Framework**: PixiJS (for rendering)
- **Architecture**: Component-based game engine with object pooling and spatial hashing

## Key Features Demonstrating Required Skills

- **Performance Optimization**: Implements object pooling, spatial hashing for collision detection, and distributed update system for efficient frame updates
- **Code Architecture**: Well-abstracted, reusable components with clear separation of concerns (managers, systems, entities, UI)
- **TypeScript Proficiency**: Strongly typed codebase with interfaces and abstraction layers
- **Game Development**: Complete game loop with enemy spawning, collision detection, scoring system, and UI management

## Project Structure

```
src/
├── core/          # Game engine systems (Game loop, collision, object pooling)
├── entities/      # Game objects (Player, Enemy, Bullet, etc.)
├── managers/      # Game state and feature managers
├── ui/            # UI panels and HUD components
└── utils/         # Utilities and helpers
```

## Getting Started

```bash
npm install
npm run dev
```