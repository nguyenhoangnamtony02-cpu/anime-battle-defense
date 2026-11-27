/* File: style.css
   Neon Battle Defense Theme (Main Menu, Equipped Team, Unit & Index Cards) */

* {
  box-sizing: border-box;
  user-select: none;
}

body {
  font-family: 'Nunito', sans-serif;
}

.font-game {
  font-family: 'Fredoka', sans-serif;
}

/* Custom Dark Scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.5);
  border-radius: 999px;
}
::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
  background: #475569;
}

/* Glowing Midnight Cat Castle Background */
.game-bg {
  background:
    radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.35) 0%, transparent 55%),
    radial-gradient(circle at 15% 85%, rgba(99, 102, 241, 0.25) 0%, transparent 45%),
    radial-gradient(circle at 85% 85%, rgba(14, 165, 233, 0.25) 0%, transparent 45%),
    linear-gradient(180deg, #060b1d 0%, #0a1433 55%, #050918 100%);
}

/* Glowing Glass Top Header */
.top-header-glass {
  background: linear-gradient(90deg, rgba(10, 20, 52, 0.92) 0%, rgba(15, 28, 68, 0.88) 100%);
  box-shadow: 0 4px 25px rgba(14, 165, 233, 0.18);
  border-bottom: 1.5px solid rgba(56, 189, 248, 0.35);
}

/* Equipped Team Glowing Panel */
.team-panel-glow {
  background: linear-gradient(180deg, rgba(15, 34, 82, 0.78) 0%, rgba(8, 18, 48, 0.9) 100%);
  border: 2px solid rgba(56, 189, 248, 0.55);
  box-shadow: 0 0 28px rgba(37, 99, 235, 0.32), inset 0 0 18px rgba(56, 189, 248, 0.12);
}

/* Skewed Neon Menu Tiles */
.menu-tile {
  position: relative;
  border-radius: 20px;
  border-width: 2.5px;
  border-style: solid;
  transition: transform 0.16s ease, filter 0.16s ease, box-shadow 0.16s ease;
  cursor: pointer;
  overflow: hidden;
  transform: skewX(-4deg);
}

.menu-tile > .tile-inner {
  transform: skewX(4deg);
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  position: relative;
  z-index: 10;
}

.menu-tile:hover {
  transform: skewX(-4deg) translateY(-4px) scale(1.01);
  filter: brightness(1.12);
}

.menu-tile:active {
  transform: skewX(-4deg) translateY(2px) scale(0.99);
}

/* Tile Gradients & Glows */
.tile-unit {
  background: linear-gradient(125deg, #4338ca 0%, #3730a3 45%, #5b21b6 100%);
  border-color: #818cf8;
  box-shadow: 0 8px 26px rgba(99, 102, 241, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.tile-shop {
  background: linear-gradient(125deg, #059669 0%, #0d9488 55%, #0f766e 100%);
  border-color: #5eead4;
  box-shadow: 0 8px 26px rgba(20, 184, 166, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.tile-play {
  background: linear-gradient(125deg, #facc15 0%, #f97316 52%, #ea580c 100%);
  border-color: #fef08a;
  box-shadow: 0 10px 32px rgba(249, 115, 22, 0.55), inset 0 2px 0 rgba(255, 255, 255, 0.55);
}

.tile-upgrade {
  background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 55%, #4c1d95 100%);
  border-color: #c084fc;
  box-shadow: 0 8px 26px rgba(168, 85, 247, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.tile-summon {
  background: linear-gradient(135deg, #0284c7 0%, #0ea5e9 55%, #0369a1 100%);
  border-color: #7dd3fc;
  box-shadow: 0 8px 26px rgba(14, 165, 233, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.45);
}

/* Equipped Team Slots */
.team-slot {
  border-radius: 14px;
  background-color: rgba(10, 19, 44, 0.72);
  border: 2px dashed rgba(96, 165, 250, 0.35);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.team-slot.filled {
  border-style: solid;
  background: linear-gradient(180deg, rgba(24, 42, 92, 0.92) 0%, rgba(10, 19, 44, 0.95) 100%);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
}

/* Unit & Index Grid Cards */
.unit-card {
  border-radius: 14px;
  background: linear-gradient(180deg, #162038 0%, #0b1120 100%);
  border: 2px solid #334155;
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease;
}

.unit-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}

.unit-card.selected {
  box-shadow: 0 0 0 2px #ffffff, 0 8px 22px rgba(56, 189, 248, 0.35);
  transform: translateY(-2px);
}