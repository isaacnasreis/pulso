"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { emotionEngine } from "@/lib/engines/EmotionEngine";
import { audioEngine } from "@/lib/engines/AudioEngine";
import VisualEngine from "@/components/VisualEngine";
import NarrativeEngine from "@/components/NarrativeEngine";

export default function PulsoExperience() {
  const [hasStarted, setHasStarted] = useState(false);

  const handleStart = async () => {
    // Start audio first (requires user gesture)
    await audioEngine.start();
    // Then start the emotion engine
    emotionEngine.start();
    setHasStarted(true);
  };

  // Cleanup on unmount (though it's a fixed page experience)
  useEffect(() => {
    return () => {
      emotionEngine.stop();
    };
  }, []);

  return (
    <main className="relative w-full h-screen bg-[var(--color-void-deepest)] overflow-hidden">
      <AnimatePresence>
        {!hasStarted && (
          <motion.div
            className="absolute inset-0 z-50 flex items-center justify-center bg-[var(--color-void-deepest)] cursor-pointer"
            exit={{ opacity: 0, transition: { duration: 3 } }}
            onClick={handleStart}
          >
            <motion.div
              className="text-white text-sm tracking-[0.3em] font-light uppercase opacity-50 hover:opacity-100 transition-opacity duration-1000"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 1, duration: 2 }}
            >
              toque para sentir
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {hasStarted && (
        <>
          <VisualEngine />
          <NarrativeEngine />
        </>
      )}
    </main>
  );
}
