import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ScoreBoard } from "./components/ui/ScoreBoard";
import { Game } from "./components/Game";
import { MusicPlayer } from "./components/MusicPlayer";

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
  const [level, setLevel] = useState(1);

  // Load high score on mount
  useEffect(() => {
    const saved = localStorage.getItem("neonvaders_highscore");
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  const handleGameOver = (finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem("neonvaders_highscore", finalScore.toString());
    }
  };

  return (
    <>
      <div className="crt-overlay" />
      <div className="retro-grid" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="app-container"
      >
        {/* Header & Scoreboard */}
        <ScoreBoard score={score} highScore={highScore} lives={lives} />

        {/* Main Game Canvas */}
        <main className="main-area">
          <Game
            onScore={(s) => setScore(s)}
            onGameOver={handleGameOver}
            onLivesChange={(l) => setLives(l)}
            onGameStateChange={(state) => setGameState(state)}
            onLevelChange={(l) => setLevel(l)}
          />
        </main>
        
        {/* Footnote / Context moved slightly above the music player for cleaner design */}
        <p className="text-center text-[rgba(255,255,255,0.3)] text-[10px] tracking-widest uppercase mt-4 mb-1 absolute bottom-[35px] right-[40px] z-[50]">
          USE [ARROW KEYS] TO MOVE. [SPACE] TO FIRE / SYSTEM STATUS: OPTIMAL
        </p>

        {/* Music Player Footer */}
        <MusicPlayer gameState={gameState} level={level} />
      </motion.div>
    </>
  );
}
