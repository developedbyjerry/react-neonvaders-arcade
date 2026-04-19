import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

const LORE_ENTRIES = [
  { title: "The Midnight Cabinet", text: "There is a myth about an arcade machine that only powers on at 3:00 AM. The high score belongs to the initials '???', and beating it makes the screen bleed neon pink." },
  { title: "The Missing Level", text: "Legend says if you refuse to shoot for exactly 80 seconds on stage 4, the digital grid dissolves into a wireframe sunset, unlocking an endless Pacific Coast highway." },
  { title: "Ghost in the ROM", text: "Sometimes, the synthwave track suddenly slows to a heavy, distorted crawl. Old-school players say it is the ghost of a developer trapped in the code, trying to tap an SOS in the bassline." },
  { title: "The Ozone Code", text: "Entering Left, Right, Fire, Fire at the title screen shifts the color palette to a deep, inverted purple. Players who know this secret report faintly smelling ozone while they play." },
  { title: "Scanline Mirage", text: "If you stare too closely at the CRT scanlines without blinking, the alien invaders stop looking like pixelated ships and start resembling GPS coordinates to an abandoned 1980s mall." },
  { title: "Player Two", text: "The cabinet was strictly designed for a single player. However, if you play alone on a Tuesday night, a translucent cyan ship occasionally appears, perfectly mirroring your movements." },
  { title: "The Kill Screen", text: "Reaching level 256 does not crash this game like it did in the classics. Instead, the music fades into a slow, looping chime, and the screen endlessly prints the words W A K E U P." },
  { title: "The Neon Token", text: "Dropping a specific, misprinted 1984 arcade token into the coin slot bypasses the game entirely, replacing the screen with a fully functional, hidden digital synthesizer dashboard." },
  { title: "The Developer Score", text: "The default top score is hardcoded to 999,990. Hitting exactly 999,999 causes the machine to freeze for three seconds before dispensing a single, completely blank black coin." },
  { title: "The Cassette Drive", text: "Rumor has it that behind the coin box lies a dusty cassette deck. If you play a specific, rare darksynth track into the microphone, the aliens stop attacking and pulse to the beat." }
];

export function ArcadeLore() {
  const [index, setIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");

  // Pick a random lore immediately on mount so it's fresh every time
  useEffect(() => {
    setIndex(Math.floor(Math.random() * LORE_ENTRIES.length));
  }, []);

  // Cycle lore every 12 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % LORE_ENTRIES.length);
    }, 12000); // Wait 12 seconds per lore to give time to stream and read
    return () => clearInterval(interval);
  }, []);

  const current = LORE_ENTRIES[index];

  // Typewriter streaming effect
  useEffect(() => {
    setDisplayedText(""); // Clear previous text
    let i = 0;
    
    // Add a slight delay before typing starts to let the modal fade in
    const startDelay = setTimeout(() => {
      const typingInterval = setInterval(() => {
        if (i < current.text.length) {
          setDisplayedText(current.text.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, 30); // 30ms per character for that retro terminal feel

      return () => clearInterval(typingInterval);
    }, 800); // 800ms delay

    return () => clearTimeout(startDelay);
  }, [current.text]);

  return (
    <div className="absolute bottom-12 left-0 right-0 max-w-[600px] mx-auto text-center px-6 z-30 pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -15, filter: "blur(8px)" }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="px-6 py-4 rounded-xl bg-[var(--surface-glass)]/60 border border-[var(--border-subtle)] backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.5)] min-h-[100px] flex flex-col justify-center"
        >
          <div className="text-[var(--secondary)] text-[10px] font-bold tracking-[4px] uppercase mb-2 drop-shadow-[0_0_5px_var(--secondary)]">
            Log: {current.title}
          </div>
          <div className="text-[var(--text-muted)] text-[12px] leading-relaxed font-mono text-left">
            {displayedText}
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
              className="inline-block w-2 h-[1em] ml-[2px] bg-[var(--secondary)] align-middle"
            />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
