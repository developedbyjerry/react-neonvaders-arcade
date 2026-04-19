import { useEffect, useRef, useState, useCallback } from "react";
import { NeonButton } from "./ui/NeonButton";
import { ArcadeLore } from "./ui/ArcadeLore";

interface GameProps {
  onScore: (score: number) => void;
  onGameOver: (finalScore: number) => void;
  onLivesChange: (lives: number) => void;
  onGameStateChange?: (state: "start" | "playing" | "gameover") => void;
  onLevelChange?: (level: number) => void;
}

// Game Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_SPEED = 5;
const BULLET_SPEED = 7;
const ALIEN_SPEED_BASE = 1.2;

export function Game({ onScore, onGameOver, onLivesChange, onGameStateChange, onLevelChange }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // React UI State layered over the canvas
  const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
  const [level, setLevel] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  // Sync state changes upward for the music player to read
  useEffect(() => {
    onGameStateChange?.(gameState);
  }, [gameState, onGameStateChange]);

  useEffect(() => {
    onLevelChange?.(level);
  }, [level, onLevelChange]);

  // Mutable Game Engine State
  const engine = useRef({
    player: { x: CANVAS_WIDTH / 2 - 25, y: CANVAS_HEIGHT - 50, w: 40, h: 20 },
    keys: { left: false, right: false, space: false },
    bullets: [] as { x: number; y: number; w: number; h: number; dy: number; dx?: number; isEnemy: boolean }[],
    aliens: [] as { x: number; y: number; w: number; h: number; active: boolean; type: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
    alienDirection: 1 as 1 | -1,
    alienDrop: 0,
    alienSpeed: ALIEN_SPEED_BASE,
    lastShot: 0,
    score: 0,
    lives: 3,
    reqId: 0,
    isPaused: false,
  });

  const initAliens = useCallback(() => {
    const aliens = [];
    const rows = 4 + Math.min(level, 3);
    const cols = 9;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Evaluate type top to bottom: 0 (snipers), 1 (standard), 2 (burst sprayers)
        const type = r < 2 ? 0 : r < (rows - 2) ? 1 : 2;
        aliens.push({
          x: 100 + c * 60,
          y: 50 + r * 50,
          w: 30,
          h: 30,
          active: true,
          type: type,
        });
      }
    }
    engine.current.aliens = aliens;
    engine.current.alienDirection = 1;
    engine.current.alienDrop = 0;
    engine.current.alienSpeed = ALIEN_SPEED_BASE + level * 0.2;
    engine.current.bullets = [];
  }, [level]);

  const startGame = useCallback(() => {
    setIsPaused(false);
    engine.current.score = 0;
    engine.current.lives = 3;
    engine.current.player.x = CANVAS_WIDTH / 2 - 20;
    setLevel(1);
    onScore(0);
    onLivesChange(3);
    initAliens();
    setGameState("playing");
  }, [initAliens, onLivesChange, onScore]);

  // Main Game Loop Engine
  useEffect(() => {
    if (gameState !== "playing") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // AABB Collision
    const rectIntersect = (r1: any, r2: any) => {
      return !(
        r2.x > r1.x + r1.w ||
        r2.x + r2.w < r1.x ||
        r2.y > r1.y + r1.h ||
        r2.y + r2.h < r1.y
      );
    };

    const createExplosion = (x: number, y: number, color: string) => {
      for (let i = 0; i < 15; i++) {
        engine.current.particles.push({
          x: x + 15,
          y: y + 15,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          life: 1.0,
          color,
        });
      }
    };

    const update = () => {
      const state = engine.current;

      // Player Movement
      if (state.keys.left && state.player.x > 0) state.player.x -= PLAYER_SPEED;
      if (state.keys.right && state.player.x + state.player.w < CANVAS_WIDTH)
        state.player.x += PLAYER_SPEED;

      // Player Shooting
      const now = Date.now();
      if (state.keys.space && now - state.lastShot > 250) {
        state.bullets.push({
          x: state.player.x + state.player.w / 2 - 2,
          y: state.player.y,
          w: 4,
          h: 15,
          dy: -BULLET_SPEED,
          isEnemy: false,
        });
        state.lastShot = now;
      }

      // Alien Movement
      let hitEdge = false;
      let activeAliens = false;
      
      state.aliens.forEach((a) => {
        if (!a.active) return;
        activeAliens = true;
        a.x += state.alienSpeed * state.alienDirection;
        if (a.x <= 0 || a.x + a.w >= CANVAS_WIDTH) {
          hitEdge = true;
        }

        // --- Varied Alien Shooting Patterns ---
        let fireChance = 0;
        let isBurst = false;
        let bulletSpeedMultiplier = 1;

        // Type 0: Sniper (Top rows) - Fires rarely, but extremely fast
        if (a.type === 0) {
          fireChance = 0.0003 + (level * 0.0002);
          bulletSpeedMultiplier = 1.3;
        } 
        // Type 1: Standard (Middle rows) - Average rate and speed
        else if (a.type === 1) {
          fireChance = 0.0008 + (level * 0.0005);
          bulletSpeedMultiplier = 0.8;
        } 
        // Type 2: Sprayer (Bottom rows) - Fires frequently, sometimes in 3-way bursts, slower bullets
        else {
          fireChance = 0.0015 + (level * 0.0008);
          bulletSpeedMultiplier = 0.5;
          if (Math.random() < 0.25) isBurst = true; // 25% chance this shot is a wide burst
        }

        if (Math.random() < fireChance) {
          const dy = BULLET_SPEED * bulletSpeedMultiplier;
          
          // Main center bullet
          state.bullets.push({
             x: a.x + a.w / 2 - 2,
             y: a.y + a.h,
             w: 4, h: 15,
             dy, dx: 0,
             isEnemy: true,
          });

          // Extra corner bullets if it's a burst attack
          if (isBurst && level >= 2) {
             state.bullets.push({
               x: a.x - 5,
               y: a.y + a.h,
               w: 4, h: 15,
               dy: dy * 0.9, dx: -1.5, // Diagonal Left
               isEnemy: true,
             });
             state.bullets.push({
               x: a.x + a.w + 1,
               y: a.y + a.h,
               w: 4, h: 15,
               dy: dy * 0.9, dx: 1.5, // Diagonal Right
               isEnemy: true,
             });
          }
        }
      });

      if (hitEdge) {
        state.alienDirection *= -1;
        state.aliens.forEach((a) => {
          if (a.active) a.y += 20;
        });
      }

      // Level Complete
      if (!activeAliens) {
        setLevel((prev) => prev + 1); // Triggers re-init in another effect
        return;
      }

      // Bullets Update & Collisions
      for (let i = state.bullets.length - 1; i >= 0; i--) {
        const b = state.bullets[i];
        b.y += b.dy;
        if (b.dx) b.x += b.dx;

        // Off screen
        if (b.y < 0 || b.y > CANVAS_HEIGHT || b.x < 0 || b.x > CANVAS_WIDTH) {
          state.bullets.splice(i, 1);
          continue;
        }

        // Alien Hit
        if (!b.isEnemy) {
          let hit = false;
          for (let j = 0; j < state.aliens.length; j++) {
            const a = state.aliens[j];
            if (a.active && rectIntersect(b, a)) {
              a.active = false;
              createExplosion(a.x, a.y, "#7000ff"); // --accent
              state.score += 10 * level;
              onScore(state.score);
              hit = true;
              break;
            }
          }
          if (hit) {
            state.bullets.splice(i, 1);
            continue;
          }
        } else {
          // Player Hit
          if (rectIntersect(b, state.player)) {
             state.bullets.splice(i, 1);
             createExplosion(state.player.x, state.player.y, "#ff00aa");
             state.lives -= 1;
             onLivesChange(state.lives);
             if(state.lives <= 0) {
                setGameState("gameover");
                onGameOver(state.score);
                return;
             }
             continue;
          }
        }
      }

      // Danger Check (Aliens reached bottom or hit player)
      for (let i = 0; i < state.aliens.length; i++) {
        const a = state.aliens[i];
        if (a.active && (a.y + a.h >= state.player.y || rectIntersect(a, state.player))) {
           createExplosion(state.player.x, state.player.y, "#ff00aa");
           state.lives = 0;
           onLivesChange(0);
           setGameState("gameover");
           onGameOver(state.score);
           return;
        }
      }

      // Particles
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        if (p.life <= 0) state.particles.splice(i, 1);
      }
    };

    const draw = () => {
      const state = engine.current;
      
      // Clear Canvas with transparency
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw Player
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#ff00aa";
      ctx.fillStyle = "#ff00aa"; // --primary
      ctx.beginPath();
      ctx.moveTo(state.player.x + state.player.w / 2, state.player.y);
      ctx.lineTo(state.player.x + state.player.w, state.player.y + state.player.h);
      ctx.lineTo(state.player.x, state.player.y + state.player.h);
      ctx.fill();

      // Draw Aliens
      ctx.shadowColor = "#7000ff"; // --accent
      ctx.fillStyle = "#7000ff";
      state.aliens.forEach((a) => {
        if (!a.active) return;
        ctx.fillRect(a.x, a.y, a.w, a.h);
        // Add subtle eye cutouts representing arcade look
        ctx.fillStyle = "#09041a"; // bg base
        ctx.fillRect(a.x + 5, a.y + 5, 5, 5);
        ctx.fillRect(a.x + a.w - 10, a.y + 5, 5, 5);
        ctx.fillStyle = "#7000ff";
      });

      // Draw Bullets
      state.bullets.forEach((b) => {
        if(b.isEnemy) {
          ctx.shadowColor = "#7000ff";
          ctx.fillStyle = "#7000ff";
        } else {
          ctx.shadowColor = "#00ffff"; // --secondary
          ctx.fillStyle = "#00ffff";
        }
        ctx.fillRect(b.x, b.y, b.w, b.h);
      });

      // Draw Particles
      state.particles.forEach((p) => {
        ctx.globalAlpha = p.life;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;
      ctx.shadowBlur = 0; // Reset
    };

    const loop = () => {
      if (!engine.current.isPaused) {
        update();
        if (gameState === 'playing') draw();
      }
      if(gameState === 'playing') {
        engine.current.reqId = requestAnimationFrame(loop);
      }
    };

    engine.current.reqId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(engine.current.reqId);
  }, [gameState, level, onGameOver, onLivesChange, onScore]);

  // Level progression monitor outside loop
  useEffect(() => {
     if(gameState === "playing") {
        initAliens();
     }
  }, [level, gameState, initAliens]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") engine.current.keys.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") engine.current.keys.right = true;
      if (e.code === "Space") {
        e.preventDefault(); // Prevent page scroll
        engine.current.keys.space = true;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") engine.current.keys.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") engine.current.keys.right = false;
      if (e.code === "Space") engine.current.keys.space = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Handle Pause Key
  useEffect(() => {
    const handlePauseKey = (e: KeyboardEvent) => {
      if ((e.code === "Escape" || e.code === "KeyP" || e.code === "Enter") && gameState === "playing") {
         setIsPaused((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handlePauseKey);
    return () => window.removeEventListener("keydown", handlePauseKey);
  }, [gameState]);

  // Sync Pause State with Engine
  useEffect(() => {
    engine.current.isPaused = isPaused;
  }, [isPaused]);

  const quitGame = () => {
    setIsPaused(false);
    setGameState("start");
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="block z-10 w-full h-full object-contain"
      />
      
      {gameState === "start" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pb-24 bg-black/60 backdrop-blur-sm">
          <h2 className="text-4xl text-glow-secondary text-[var(--secondary)] font-bold mb-8 tracking-widest font-mono">
            READY TO DEFEND?
          </h2>
          <NeonButton onClick={startGame} className="text-xl px-8 py-4 z-10">
            START GAME
          </NeonButton>
          <ArcadeLore />
        </div>
      )}

      {gameState === "playing" && isPaused && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50 backdrop-blur-md">
          <h2 className="text-4xl text-glow-primary text-[var(--primary)] font-bold mb-8 tracking-widest font-mono">
            SYSTEM PAUSED
          </h2>
          <div className="flex flex-col gap-6">
            <NeonButton onClick={() => setIsPaused(false)} className="text-xl px-12 py-4">
              RESUME
            </NeonButton>
            <button 
              onClick={quitGame}
              className="text-lg font-mono tracking-widest text-[var(--secondary)] border border-[var(--secondary)] px-8 py-3 rounded-md hover:bg-[var(--secondary)] hover:text-[#09041a] transition-all"
            >
              ABORT MISSION
            </button>
          </div>
        </div>
      )}

      {gameState === "gameover" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pb-24 bg-black/80 backdrop-blur-md">
          <h2 className="text-6xl text-[var(--primary)] text-glow-primary font-black mb-4 tracking-[0.2em] transform -skew-x-6">
            GAME OVER
          </h2>
          <p className="text-2xl text-[var(--secondary)] mb-8 font-mono box-glow-secondary px-6 py-2 rounded-lg">
            FINAL SCORE: {engine.current.score.toString().padStart(5, "0")}
          </p>
          <NeonButton onClick={startGame} className="text-xl px-8 py-4">
            PLAY AGAIN
          </NeonButton>
          <ArcadeLore />
        </div>
      )}
    </>
  );
}
