import { motion } from "motion/react";

interface ScoreBoardProps {
  score: number;
  highScore: number;
  lives: number;
}

export function ScoreBoard({ score, highScore, lives }: ScoreBoardProps) {
  // Pad the score to exactly 6 digits, then format as "000,000"
  const formatScore = (val: number) => {
    const str = val.toString().padStart(6, "0");
    return `${str.slice(0, 3)},${str.slice(3)}`;
  };

  return (
    <header className="flex justify-between items-center mb-5 shrink-0">
      <div className="flex flex-col items-start gap-1">
        <div className="game-title">NeonVaders</div>
        <div className="flex gap-1">
          {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-4 h-4 bg-[var(--primary)] box-glow-primary"
              style={{ clipPath: "polygon(50% 0%, 100% 100%, 80% 100%, 80% 70%, 20% 70%, 20% 100%, 0% 100%)" }} // sophisticated ship shape
            />
          ))}
        </div>
      </div>

      <div className="flex gap-5">
        <div className="score-panel">
          <div className="score-label">High Score</div>
          <motion.div 
            className="score-value"
            animate={{ 
              textShadow: [
                "0 0 5px var(--secondary)", 
                "0 0 15px var(--secondary)", 
                "0 0 5px var(--secondary)"
              ] 
            }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            {formatScore(highScore)}
          </motion.div>
        </div>
        <div className="score-panel">
          <div className="score-label">Current Score</div>
          <motion.div 
            key={score}
            initial={{ scale: 1.3, textShadow: "0 0 20px var(--primary)", color: "var(--primary)" }}
            animate={{ scale: 1, textShadow: "0 0 8px var(--text-main)", color: "var(--text-main)" }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="score-value"
          >
            {formatScore(score)}
          </motion.div>
        </div>
      </div>
    </header>
  );
}
