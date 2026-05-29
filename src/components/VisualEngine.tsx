"use client";

import { useEffect, useRef } from "react";
import { emotionEngine } from "@/lib/engines/EmotionEngine";

export default function VisualEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener("resize", resize);
    resize();

    // To simulate chromatic heat and void breathing
    let phase = 0;

    const render = () => {
      const state = emotionEngine['state']; // Read state directly without React re-render
      
      if (state.isDead) {
        // Clear everything to dead black void
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return; // stop rendering loops
      }

      const { tension, intimacy, pointerX, pointerY, bpm } = state;

      // Base background color (breathes)
      // Base is deep void, breathing happens faster with high bpm
      const bps = bpm / 60;
      phase += 0.05 * bps;
      
      const breath = Math.sin(phase) * 0.5 + 0.5; // 0 to 1
      
      // Calculate color based on breath and tension
      const r = Math.floor(7 + tension * 40 * breath);
      const g = Math.floor(7 + tension * 10 * breath);
      const b = Math.floor(17 + tension * 30 * breath);
      
      // Fade out previous frame slowly for motion blur / organic trails
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.1 + intimacy * 0.4})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the "heat" tracker - Chromatic Distortion
      // It follows the pointer but with lag from the EmotionEngine
      const radius = 100 + tension * 200 + breath * 50;
      
      // Cyan layer
      ctx.globalCompositeOperation = "screen";
      const gradCyan = ctx.createRadialGradient(pointerX - 10 * tension, pointerY, 0, pointerX - 10 * tension, pointerY, radius);
      gradCyan.addColorStop(0, `rgba(34, 211, 238, ${0.1 + tension * 0.2})`);
      gradCyan.addColorStop(1, "transparent");
      ctx.fillStyle = gradCyan;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Red/Violet layer
      const gradRed = ctx.createRadialGradient(pointerX + 10 * tension, pointerY, 0, pointerX + 10 * tension, pointerY, radius);
      gradRed.addColorStop(0, `rgba(232, 115, 74, ${0.1 + tension * 0.3})`);
      gradRed.addColorStop(1, "transparent");
      ctx.fillStyle = gradRed;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalCompositeOperation = "source-over";

      // Pixel Decay (Static noise when tension is high)
      if (tension > 0.4) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const noiseLevel = (tension - 0.4) * 0.1; // Amount of pixels to degrade
        
        for (let i = 0; i < data.length; i += 4) {
          if (Math.random() < noiseLevel) {
            // Degrade pixel
            data[i] = data[i] > 128 ? 255 : 0; // harsh red
            data[i+1] = data[i+1] > 128 ? 255 : 0; // harsh green
            data[i+2] = data[i+2] > 128 ? 255 : 0; // harsh blue
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
}
