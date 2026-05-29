export type EmotionState = {
  tension: number; // 0.0 to 1.0 (how agitated the system is)
  intimacy: number; // 0.0 to 1.0 (grows slowly over time)
  bpm: number; // Current calculated BPM
  pointerX: number; // Current smoothed pointer X
  pointerY: number; // Current smoothed pointer Y
  isDead: boolean; // Whether the system has "stopped"
};

type Subscriber = (state: EmotionState) => void;

export class EmotionEngine {
  private state: EmotionState = {
    tension: 0,
    intimacy: 0,
    bpm: 60,
    pointerX: 0,
    pointerY: 0,
    isDead: false,
  };

  private targetPointerX: number = 0;
  private targetPointerY: number = 0;
  private targetTension: number = 0;
  private traumaBaseline: number = 0; // The lowest tension can drop based on past tension

  private lastTime: number = 0;
  private startTime: number = 0;
  private isStarted: boolean = false;
  private animationFrameId: number | null = null;
  private subscribers: Set<Subscriber> = new Set();

  // Constants
  private readonly MAX_INTIMACY_TIME_MS = 3 * 60 * 1000; // 3 minutes to max intimacy
  private readonly BASE_BPM = 55;
  private readonly MAX_BPM = 160;

  constructor() {
    if (typeof window !== "undefined") {
      this.targetPointerX = window.innerWidth / 2;
      this.targetPointerY = window.innerHeight / 2;
      this.state.pointerX = this.targetPointerX;
      this.state.pointerY = this.targetPointerY;
    }
  }

  public start() {
    if (this.isStarted) return;
    this.isStarted = true;
    this.startTime = performance.now();
    this.lastTime = this.startTime;
    this.loop(this.startTime);

    if (typeof window !== "undefined") {
      window.addEventListener("pointermove", this.handlePointerMove);
    }
  }

  public stop() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pointermove", this.handlePointerMove);
    }
  }

  public subscribe(callback: Subscriber) {
    this.subscribers.add(callback);
    callback(this.state);
    return () => { this.subscribers.delete(callback); };
  }

  private notify() {
    for (const sub of this.subscribers) {
      sub(this.state);
    }
  }

  private handlePointerMove = (e: PointerEvent) => {
    if (this.state.isDead) return;

    // Calculate mouse velocity/distance moved
    const dx = e.clientX - this.targetPointerX;
    const dy = e.clientY - this.targetPointerY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    this.targetPointerX = e.clientX;
    this.targetPointerY = e.clientY;

    // Add tension based on how fast they moved
    const tensionSpike = Math.min(dist / 500, 0.5);
    this.targetTension = Math.min(this.targetTension + tensionSpike, 1);

    // Increase trauma baseline slightly if tension is very high
    if (this.targetTension > 0.8) {
      this.traumaBaseline = Math.min(this.traumaBaseline + 0.05, 0.4);
    }
  };

  private loop = (time: number) => {
    if (this.state.isDead) return;

    const dt = Math.min(time - this.lastTime, 50) / 1000; // max 50ms step, in seconds
    this.lastTime = time;

    // Update Intimacy
    const elapsed = time - this.startTime;
    this.state.intimacy = Math.min(elapsed / this.MAX_INTIMACY_TIME_MS, 1.0);

    // Update Tension (Recovery Curve)
    // Tension slowly decays towards traumaBaseline
    if (this.targetTension > this.traumaBaseline) {
      // The higher the intimacy, the slower it recovers
      const recoveryRate = 0.2 * (1 - this.state.intimacy * 0.5);
      this.targetTension = Math.max(this.targetTension - recoveryRate * dt, this.traumaBaseline);
    }

    // Smooth tension
    this.state.tension += (this.targetTension - this.state.tension) * dt * 2.0;

    // Smooth pointer (with lag to feel heavy)
    // As intimacy increases, the system tries to pull the pointer towards the center or "resist"
    const pointerSpeed = 5.0 * (1 - this.state.intimacy * 0.8); // slower as it gets more intimate
    this.state.pointerX += (this.targetPointerX - this.state.pointerX) * dt * pointerSpeed;
    this.state.pointerY += (this.targetPointerY - this.state.pointerY) * dt * pointerSpeed;

    // Calculate BPM
    const targetBpm = this.BASE_BPM + (this.MAX_BPM - this.BASE_BPM) * this.state.tension;
    
    // Add micro biological flaws (arrhythmia)
    // High tension = more chaotic BPM
    const arrhythmia = (Math.random() - 0.5) * 15 * this.state.tension;
    this.state.bpm += (targetBpm + arrhythmia - this.state.bpm) * dt * 3.0;

    // Check Death Condition
    // If intimacy is maxed and tension hits a peak, it stops.
    if (this.state.intimacy >= 1.0 && this.state.tension > 0.9) {
      this.state.isDead = true;
      this.state.bpm = 0;
      this.state.tension = 0;
    }

    this.notify();

    if (!this.state.isDead) {
      this.animationFrameId = requestAnimationFrame(this.loop);
    }
  };
}

// Singleton instance
export const emotionEngine = new EmotionEngine();
