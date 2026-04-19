# NeonVaders 👾🎧

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer--Motion-black?style=for-the-badge&logo=framer&logoColor=blue)

An 80s Vaporwave/Outrun aesthetic Space Invaders arcade game built entirely in React. It features a custom HTML5 `<canvas>` rendering engine, smooth Framer Motion UI transitions, and an integrated Synthwave music player.

**[🎮 Play the Live Demo Here](https://ais-pre-bocijtyajvz2qlu5wycwo3-256150694023.europe-west3.run.app)**

## ✨ Features

* **Custom Game Engine:** Built natively using React refs and `requestAnimationFrame`. Includes AABB collision detection, animated particle explosions, and increasing difficulty levels.
* **Sophisticated Dark UI:** Designed with a strict Outrun aesthetic utilizing custom CSS properties mapped to Tailwind CSS. Features include pervasive CRT scanlines, 3D CSS floor grids, and neon glowing text/box shadows.
* **Music Player Integration:** A glassmorphic footer UI simulating a retro music player, utilizing `framer-motion` for track label marquees and pulsing states.
* **Persistent State:** High scores are automatically saved to the browser's `localStorage` so they survive page reloads.

## 🛠️ Tech Stack

* **Frontend Framework:** React 18 
* **Build Tool:** Vite
* **Styling:** Tailwind CSS + Native CSS Variables (Hybrid theming)
* **Animations:** Framer Motion (`motion/react`)
* **Icons:** Lucide React

## 🚀 Running Locally

If you'd like to clone and run this project on your local machine:

1. **Clone the repository** (or download the ZIP):
   ```bash
   git clone <your-repo-url>
   cd react-neonvaders-arcade
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000` (or the port specified by Vite in your terminal).

## 🎮 How to Play
* **Move:** `Arrow Left` / `Arrow Right` (or `A` / `D`)
* **Shoot:** `Spacebar`
* Defend the grid from descending aliens and try to beat your high score! System status is optimal.
