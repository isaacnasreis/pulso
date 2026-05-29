import * as Tone from 'tone';
import { EmotionState, emotionEngine } from './EmotionEngine';

export class AudioEngine {
  private heartSynth!: Tone.MembraneSynth;
  private noiseSynth!: Tone.NoiseSynth;
  private droneSynth!: Tone.FMSynth;
  
  private heartFilter!: Tone.Filter;
  private reverb!: Tone.Reverb;
  private autoFilter!: Tone.AutoFilter;
  private distortion!: Tone.Distortion;

  private isStarted = false;
  private currentBpm = 60;
  private nextBeatTime = 0;
  private isDead = false;

  public async start() {
    if (this.isStarted) return;
    
    await Tone.start();
    
    this.setupSynths();
    this.isStarted = true;

    // Subscribe to emotion changes
    emotionEngine.subscribe(this.onEmotionChange);
    
    // Start the heartbeat loop
    this.nextBeatTime = Tone.now() + 1;
    this.scheduleBeat();
    
    // Start the drone
    this.droneSynth.triggerAttack("C2", Tone.now());
  }

  private setupSynths() {
    // Reverb for atmosphere
    this.reverb = new Tone.Reverb({
      decay: 8,
      wet: 0.5
    }).toDestination();

    // Distortion for intimacy/tension clipping
    this.distortion = new Tone.Distortion(0).connect(this.reverb);

    // Heart Synth
    this.heartFilter = new Tone.Filter(400, "lowpass").connect(this.distortion);
    this.heartSynth = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      oscillator: { type: "sine" },
      envelope: {
        attack: 0.001,
        decay: 0.4,
        sustain: 0.01,
        release: 1.4,
        attackCurve: "exponential"
      }
    }).connect(this.heartFilter);

    // Breath Noise
    this.autoFilter = new Tone.AutoFilter("4n").connect(this.reverb).start();
    this.noiseSynth = new Tone.NoiseSynth({
      noise: { type: "pink" },
      envelope: {
        attack: 2,
        decay: 2,
        sustain: 0.5,
        release: 3
      }
    }).connect(this.autoFilter);
    this.noiseSynth.volume.value = -Infinity; // Muted initially

    // Void Drone
    this.droneSynth = new Tone.FMSynth({
      harmonicity: 0.5,
      modulationIndex: 10,
      oscillator: { type: "sine" },
      envelope: {
        attack: 4,
        decay: 2,
        sustain: 1,
        release: 10
      },
      modulation: { type: "triangle" },
      modulationEnvelope: {
        attack: 0.5,
        decay: 0,
        sustain: 1,
        release: 0.5
      }
    }).connect(this.reverb);
    this.droneSynth.volume.value = -20;
  }

  private onEmotionChange = (state: EmotionState) => {
    if (this.isDead) return;

    if (state.isDead) {
      this.triggerDeath();
      return;
    }

    this.currentBpm = state.bpm;

    // Modulate audio based on tension
    // Higher tension -> higher filter frequency (heart feels closer/harsher)
    const targetCutoff = 200 + (state.tension * 800);
    this.heartFilter.frequency.rampTo(targetCutoff, 0.1);

    // Intimacy increases distortion slowly
    this.distortion.distortion = state.intimacy * 0.8;

    // Drone gets more aggressive/louder with tension
    this.droneSynth.modulationIndex.rampTo(10 + state.tension * 50, 0.5);
    this.droneSynth.volume.rampTo(-20 + (state.tension * 10), 0.5);

    // Breath noise comes in when tension is high
    if (state.tension > 0.5) {
      this.noiseSynth.volume.rampTo(-15 + (state.tension * 10), 1);
      if (Math.random() > 0.95) {
        this.noiseSynth.triggerAttackRelease("2n"); // random gasp
      }
    } else {
      this.noiseSynth.volume.rampTo(-Infinity, 2);
    }
  };

  private scheduleBeat = () => {
    if (this.isDead || !this.isStarted) return;

    const now = Tone.now();
    
    // Play the heartbeat (a double beat pattern is typical, lub-dub)
    // We'll just do a single heavy thump or a lub-dub depending on how we feel. Let's do lub-dub.
    this.heartSynth.triggerAttackRelease("C1", "8n", now);
    this.heartSynth.triggerAttackRelease("G0", "8n", now + 0.15); // dub

    // Sometimes randomly skip a beat (phantom pulse) if tension is high
    const skipNext = Math.random() < emotionEngine['state'].tension * 0.2;

    // Calculate time to next beat
    // 60 BPM = 1 beat per second
    const bps = this.currentBpm / 60;
    let interval = 1 / bps;

    if (skipNext) {
      interval *= 2; // skip one beat
    }

    this.nextBeatTime = now + interval;
    
    // Schedule next execution slightly before it needs to happen
    setTimeout(this.scheduleBeat, (interval * 1000) * 0.9);
  };

  private triggerDeath() {
    this.isDead = true;
    
    // Stop all sounds immediately
    this.heartSynth.triggerRelease();
    this.droneSynth.triggerRelease();
    this.noiseSynth.triggerRelease();
    
    // Maybe play a final harsh stop sound or just pure silence
    // A sudden low thump that drops to 0 Hz
    const deathSynth = new Tone.MembraneSynth().toDestination();
    deathSynth.triggerAttackRelease("C1", "1n");
    deathSynth.pitchDecay = 0.5;

    // Disconnect everything else
    setTimeout(() => {
      Tone.Transport.stop();
    }, 2000);
  }
}

export const audioEngine = new AudioEngine();
