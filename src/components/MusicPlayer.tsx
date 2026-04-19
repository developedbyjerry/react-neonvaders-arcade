import { Play, Pause, SkipForward, SkipBack, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useRef } from "react";

// Working placeholder tracks so the music player functions in the preview environment.
// Replace these URLs with your actual file paths later!
const TRACKS = [
  { id: 1, title: "Final Sector Ascent", url: "/Track_One_Final_Sector_Ascent.mp3" },
  { id: 2, title: "Cyber Sunset", url: "/Track_Two_Cyber_Sunset.mp3" },
  { id: 3, title: "Midnight Pursuit", url: "/Track_Three_Midnight_Pursuit.mp3" },
];

export function MusicPlayer({ gameState, level }: { gameState?: string, level?: number }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(1); // Default to chill (index 1)
  const [manualOverride, setManualOverride] = useState(false);
  const [userDidPause, setUserDidPause] = useState(false); // Track if user explicitly paused
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);
  
  // Persist volume via localStorage
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem("neonvaders_volume");
    return saved !== null ? parseFloat(saved) : 0.5;
  });
  
  const audioRefs = useRef<(HTMLAudioElement | null)[]>([]);

  const currentTrack = TRACKS[currentTrackIndex];

  // 1. Auto-play upon first user interaction (click/keydown anywhere)
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (!isPlaying && !userDidPause && !hasError) {
        setIsPlaying(true);
      }
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("click", handleFirstInteraction);
    window.addEventListener("keydown", handleFirstInteraction);

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [isPlaying, userDidPause, hasError]);

  // 2. Auto-switch track based on Game state (unless manually overridden)
  useEffect(() => {
    if (manualOverride) return;

    let targetIndex = 1; // Menu/Game Over uses Chill track (Index 1)
    if (gameState === "playing") {
      targetIndex = (level && level >= 4) ? 2 : 0; // Boss (Index 2) or Action (Index 0)
    }

    if (targetIndex !== currentTrackIndex) {
      setCurrentTrackIndex(targetIndex);
      setHasError(false); // Reset error state on track change
    }
  }, [gameState, level, manualOverride, currentTrackIndex]);

  // 3. Ensure music starts when game starts if it was somehow blocked
  useEffect(() => {
    if (gameState === "playing" && !isPlaying && !userDidPause && !hasError) {
      setIsPlaying(true);
    }
  }, [gameState, isPlaying, userDidPause, hasError]);

  // Apply volume globally and persist
  useEffect(() => {
    audioRefs.current.forEach(audio => {
      if (audio) audio.volume = volume;
    });
    localStorage.setItem("neonvaders_volume", volume.toString());
  }, [volume]);

  // Play/Pause and track switching logic
  useEffect(() => {
    // Pause all non-current tracks and reset them so they're fresh for next time
    audioRefs.current.forEach((audio, idx) => {
      if (!audio) return;
      if (idx !== currentTrackIndex) {
        audio.pause();
        audio.currentTime = 0; 
      }
    });

    const activeAudio = audioRefs.current[currentTrackIndex];
    if (activeAudio && isPlaying && !hasError) {
      activeAudio.play().catch(e => {
        console.warn("Audio playback blocked:", e);
        setIsPlaying(false);
      });
    }
  }, [currentTrackIndex, isPlaying, hasError]);

  // Handle active track progress & duration sync when switching
  useEffect(() => {
    const activeAudio = audioRefs.current[currentTrackIndex];
    if (activeAudio) {
      setProgress(activeAudio.currentTime || 0);
      setDuration(activeAudio.duration || 0);
    }
  }, [currentTrackIndex]);

  // Handle Play/Pause commands reliably via the current Audio Element
  const togglePlay = () => {
    const activeAudio = audioRefs.current[currentTrackIndex];
    if (!activeAudio || hasError) return;

    if (isPlaying) {
      activeAudio.pause();
      setIsPlaying(false);
      setUserDidPause(true); // User explicitly turned it off, respect their choice
    } else {
      activeAudio.play().catch(e => {
        console.warn("Audio playback blocked:", e);
        setIsPlaying(false);
      });
      setIsPlaying(true);
      setUserDidPause(false); // User turned it back on
    }
  };

  const handleNext = () => {
    setManualOverride(true);
    setHasError(false);
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    if (!isPlaying) {
       setIsPlaying(true); // Automatically play if they start skipping tracks
       setUserDidPause(false);
    }
  };

  const handlePrev = () => {
    setManualOverride(true);
    setHasError(false);
    setCurrentTrackIndex((prev) => (prev === 0 ? TRACKS.length - 1 : prev - 1));
    if (!isPlaying) {
       setIsPlaying(true); // Automatically play if they start skipping tracks
       setUserDidPause(false);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  return (
    <footer className="music-player-layout z-20 overflow-hidden relative">
      <div className="hidden">
        {TRACKS.map((track, idx) => (
          <audio
            key={track.id}
            ref={(el) => (audioRefs.current[idx] = el)}
            src={track.url}
            preload="auto"
            loop
            onTimeUpdate={(e) => {
              if (idx === currentTrackIndex) setProgress(e.currentTarget.currentTime);
            }}
            onLoadedMetadata={(e) => {
              e.currentTarget.volume = volume;
              if (idx === currentTrackIndex) {
                setDuration(e.currentTarget.duration);
                setHasError(false);
              }
            }}
            onPlay={() => {
              if (idx === currentTrackIndex) setIsPlaying(true);
            }}
            onPause={() => {
              if (idx === currentTrackIndex && audioRefs.current[idx]?.paused) {
                setIsPlaying(false);
              }
            }}
            onError={() => {
              if (idx === currentTrackIndex) {
                console.error("Failed to load audio source:", track.url);
                setIsPlaying(false);
                setHasError(true);
              }
            }}
          />
        ))}
      </div>

      {/* Track Info */}
      <div className="flex-1 min-w-0 pr-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="text-[10px] uppercase text-[var(--primary)] tracking-[2px]">
            {hasError ? "TRACK ERROR" : "Now Playing"}
          </div>
          <div className="flex items-center gap-2 text-[var(--secondary)]">
            <Volume2 size={12} />
            <input 
              type="range" 
              min="0" max="1" step="0.01" 
              value={volume}
              onChange={handleVolumeChange}
              className="volume-slider" 
              disabled={hasError}
            />
          </div>
        </div>
        
        <div className={`text-[18px] ${hasError ? 'text-red-400' : 'text-white'} whitespace-nowrap overflow-hidden relative font-mono h-6`}>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={currentTrack.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="absolute"
            >
              {isPlaying && !hasError && "▶ "}
              {hasError ? "AUDIO FILE MISSING" : currentTrack.title}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-[20px] items-center mx-[40px] shrink-0">
        <button
          onClick={handlePrev}
          className="bg-transparent border border-[var(--secondary)] text-[var(--secondary)] rounded-full w-[40px] h-[40px] flex items-center justify-center transition-all hover:bg-[var(--secondary)] hover:text-[#09041a]"
        >
          <SkipBack size={16} />
        </button>
        <button
          onClick={togglePlay}
          className="bg-[var(--primary)] border border-[var(--primary)] text-white shadow-[0_0_15px_var(--primary)] rounded-full w-[50px] h-[50px] flex items-center justify-center transition-transform hover:scale-105"
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          onClick={handleNext}
          className="bg-transparent border border-[var(--secondary)] text-[var(--secondary)] rounded-full w-[40px] h-[40px] flex items-center justify-center transition-all hover:bg-[var(--secondary)] hover:text-[#09041a]"
        >
          <SkipForward size={16} />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-[200px] h-[4px] bg-white/10 rounded-[2px] relative shrink-0">
        <motion.div
          className="absolute left-0 top-0 h-full bg-[var(--secondary)] shadow-[0_0_8px_var(--secondary)]"
          style={{ width: `${(duration ? (progress / duration) * 100 : 0)}%` }}
          layout
        />
      </div>
    </footer>
  );
}
