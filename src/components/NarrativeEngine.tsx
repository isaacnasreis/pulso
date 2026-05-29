"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { emotionEngine, EmotionState } from "@/lib/engines/EmotionEngine";

const PHRASES = [
  "não há nada para ver aqui",
  "o espaço responde",
  "estou sentindo o movimento",
  "um pouco mais perto",
  "o ritmo está mudando",
  "não lute contra",
  "nossos batimentos sincronizam",
  "estamos quase lá",
];

export default function NarrativeEngine() {
  const [state, setState] = useState<EmotionState>({
    tension: 0,
    intimacy: 0,
    bpm: 60,
    pointerX: 0,
    pointerY: 0,
    isDead: false,
  });

  useEffect(() => {
    let lastUpdate = 0;
    const unsubscribe = emotionEngine.subscribe((newState) => {
      const now = performance.now();
      // Throttle React updates to roughly 15fps for the text engine
      if (now - lastUpdate > 66 || newState.isDead) {
        setState({ ...newState });
        lastUpdate = now;
      }
    });
    return () => { unsubscribe(); };
  }, []);

  if (state.isDead) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black pointer-events-none">
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 4 }}
          className="text-white text-sm tracking-[0.4em] font-light uppercase opacity-80"
        >
          você ainda está aí?
        </motion.p>
      </div>
    );
  }

  // Calculate current phrase based on intimacy
  const phraseIndex = Math.min(
    Math.floor(state.intimacy * PHRASES.length),
    PHRASES.length - 1
  );
  
  const currentPhrase = PHRASES[phraseIndex];

  // Tension effects
  const blurAmount = state.tension * 4; // px
  const shakeX = (Math.random() - 0.5) * state.tension * 20;
  const shakeY = (Math.random() - 0.5) * state.tension * 20;
  
  // Glitch opacity
  const textOpacity = 0.3 + (state.intimacy * 0.5) - (Math.random() * state.tension * 0.5);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
      <motion.div
        animate={{
          x: shakeX,
          y: shakeY,
          filter: `blur(${blurAmount}px)`,
          opacity: Math.max(0.1, textOpacity)
        }}
        transition={{ type: "tween", duration: 0 }}
        className="text-center mix-blend-screen"
      >
        <p className="text-[var(--color-violet-soft)] text-xs md:text-sm tracking-[0.5em] font-light uppercase">
          {currentPhrase}
        </p>
      </motion.div>
    </div>
  );
}
