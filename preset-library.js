// Enhanced preset library with more diverse waveform types
export const enhancedPresets = [
  {
    name: "Default",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 4,
      oscillators: [{
        type: 'pulse',
        bitDepth: 32,
        pulseWidth: 0.5,
        noiseType: 'white',
        level: 1.0,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.1,
        lpfCutoff: 1,
        hpfCutoff: 0
      }],
      effects: {}
    }
  },
  {
    name: "Analog Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.5,
        lpfCutoff: 0.8,
        hpfCutoff: 0.05
      }],
      effects: {
        delay: { time: 0.2, feedback: 0.2, mix: 0.2, enabled: true },
        reverb: { mix: 0.3, decay: 2.5, enabled: true }
      }
    }
  },
  {
    name: "Warm Pad",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 3,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        attack: 0.5,
        decay: 0.3,
        sustain: 0.8,
        release: 1.2,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1
      }],
      effects: {
        chorus: { rate1: 0.6, rate2: 0.8, depth: 0.007, mix: 0.6, waveform: 'sine', enabled: true },
        reverb: { mix: 0.4, decay: 4, enabled: true }
      }
    }
  },
  {
    name: "8-bit Game",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'pulse',
        bitDepth: 8,
        pulseWidth: 0.25,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.6,
        release: 0.05,
        lpfCutoff: 0.9,
        hpfCutoff: 0.1
      }],
      effects: {}
    }
  },
  {
    name: "Ambient Drone",
    settings: {
      masterVolume: 0.5,
      defaultOctave: 3,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        attack: 1.5,
        decay: 0.5,
        sustain: 0.9,
        release: 3.0,
        lpfCutoff: 0.4,
        hpfCutoff: 0.05
      }],
      effects: {
        reverb: { mix: 0.7, decay: 5, enabled: true },
        chorus: { rate1: 0.3, rate2: 0.4, depth: 0.008, mix: 0.5, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Acid Bass",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 2,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.3,
        release: 0.1,
        lpfCutoff: 0.3,
        hpfCutoff: 0.1
      }],
      effects: {
        sweep: { startFreq: 300, endFreq: 3000, duration: 0.5, resonance: 10, enabled: true }
      }
    }
  },
  {
    name: "Dubstep Wobble",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 2,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.2,
        lpfCutoff: 0.5,
        hpfCutoff: 0.05
      }],
      effects: {
        tremolo: { rate: 4, depth: 0.7, waveform: 'square', enabled: true }
      }
    }
  },
  {
    name: "Sci-Fi FX",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 5,
      oscillators: [{
        type: 'noise',
        noiseType: 'white',
        bitDepth: 16,
        attack: 0.01,
        decay: 0.3,
        sustain: 0.4,
        release: 0.5,
        lpfCutoff: 0.4,
        hpfCutoff: 0.2
      }],
      effects: {
        flange: { delay: 0.005, feedback: 0.8, rate: 0.3, depth: 0.004, waveform: 'sine', enabled: true },
        sweep: { startFreq: 8000, endFreq: 200, duration: 1.0, resonance: 15, enabled: true }
      }
    }
  },
  {
    name: "Classic Organ",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'sine',
          bitDepth: 32,
          attack: 0.01,
          decay: 0.05,
          sustain: 1.0,
          release: 0.1,
          lpfCutoff: 1.0,
          hpfCutoff: 0.0
        },
        {
          type: 'sine',
          bitDepth: 32,
          attack: 0.01,
          decay: 0.05,
          sustain: 0.7,
          release: 0.1,
          lpfCutoff: 1.0,
          hpfCutoff: 0.0
        }
      ],
      effects: {
        chorus: { rate1: 0.4, rate2: 0.5, depth: 0.003, mix: 0.2, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Icy Bells",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 5,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.4,
        sustain: 0.1,
        release: 1.5,
        lpfCutoff: 0.9,
        hpfCutoff: 0.2
      }],
      effects: {
        reverb: { mix: 0.5, decay: 4, enabled: true },
        airPresence: { airAmount: 8, presenceAmount: 2, airFrequency: 12000, presenceFrequency: 4000, airQ: 1.5, enabled: true }
      }
    }
  },
  {
    name: "Glitch Hop",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 16,
        attack: 0.01,
        decay: 0.06,
        sustain: 0.4,
        release: 0.1,
        lpfCutoff: 0.5,
        hpfCutoff: 0.1
      }],
      effects: {
        delay: { time: 0.12, feedback: 0.5, mix: 0.3, enabled: true }
      }
    }
  },
  {
    name: "Ethereal Voices",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 4,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        attack: 0.3,
        decay: 0.2,
        sustain: 0.8,
        release: 1.0,
        lpfCutoff: 0.7,
        hpfCutoff: 0.05
      }],
      effects: {
        chorus: { rate1: 0.2, rate2: 0.25, depth: 0.005, mix: 0.5, waveform: 'sine', enabled: true },
        reverb: { mix: 0.6, decay: 4, enabled: true }
      }
    }
  },
  {
    name: "Plucky Bass",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 2,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.2,
        release: 0.3,
        lpfCutoff: 0.4,
        hpfCutoff: 0.05
      }],
      effects: {}
    }
  },
  {
    name: "Cosmic Sweep",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 4,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        attack: 0.1,
        decay: 0.2,
        sustain: 0.7,
        release: 1.0,
        lpfCutoff: 0.9,
        hpfCutoff: 0.0
      }],
      effects: {
        sweep: { startFreq: 100, endFreq: 8000, duration: 3.0, resonance: 8, enabled: true },
        reverb: { mix: 0.3, decay: 3, enabled: true }
      }
    }
  },
  {
    name: "Industrial Noise",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 3,
      oscillators: [{
        type: 'noise',
        noiseType: 'brown',
        bitDepth: 16,
        attack: 0.05,
        decay: 0.1,
        sustain: 0.7,
        release: 0.5,
        lpfCutoff: 0.6,
        hpfCutoff: 0.2
      }],
      effects: {
        delay: { time: 0.25, feedback: 0.6, mix: 0.3, enabled: true }
      }
    }
  },
  {
    name: "Synthwave Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.6,
        release: 0.3,
        lpfCutoff: 0.7,
        hpfCutoff: 0.0
      }],
      effects: {
        chorus: { rate1: 0.6, rate2: 0.8, depth: 0.004, mix: 0.3, waveform: 'sine', enabled: true },
        delay: { time: 0.3, feedback: 0.3, mix: 0.25, enabled: true }
      }
    }
  },
  {
    name: "Lo-Fi Piano",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'triangle',
        bitDepth: 16,
        attack: 0.01,
        decay: 0.4,
        sustain: 0.3,
        release: 0.8,
        lpfCutoff: 0.6,
        hpfCutoff: 0.05
      }],
      effects: {
        reverb: { mix: 0.3, decay: 1.5, enabled: true }
      }
    }
  },
  {
    name: "Brass Section",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.1,
        decay: 0.1,
        sustain: 0.8,
        release: 0.3,
        lpfCutoff: 0.5,
        hpfCutoff: 0.05
      }],
      effects: {
        chorus: { rate1: 0.3, rate2: 0.4, depth: 0.003, mix: 0.2, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Space Theremin",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 5,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        attack: 0.2,
        decay: 0.1,
        sustain: 0.9,
        release: 0.8,
        lpfCutoff: 0.9,
        hpfCutoff: 0.05
      }],
      effects: {
        reverb: { mix: 0.5, decay: 5, enabled: true },
        flange: { delay: 0.005, feedback: 0.4, rate: 0.15, depth: 0.002, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Distorted Guitar",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 24,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.2,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1
      }],
      effects: {
        airPresence: { airAmount: 6, presenceAmount: 8, airFrequency: 8000, presenceFrequency: 2500, airQ: 1, enabled: true }
      }
    }
  },
  {
    name: "Synth Bass Compressed",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 2,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.4,
        release: 0.1,
        lpfCutoff: 0.4,
        hpfCutoff: 0.05
      }],
      effects: {
        compressor: { 
          threshold: -24, 
          knee: 10, 
          ratio: 12, 
          attack: 0.005, 
          release: 0.2,
          enabled: true
        }
      }
    }
  },
  {
    name: "Punchy Lead",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.15,
        sustain: 0.6,
        release: 0.3,
        lpfCutoff: 0.7,
        hpfCutoff: 0.1
      }],
      effects: {
        compressor: { 
          threshold: -20, 
          knee: 5, 
          ratio: 8, 
          attack: 0.002, 
          release: 0.1,
          enabled: true
        },
        delay: { time: 0.25, feedback: 0.3, mix: 0.2, enabled: true }
      }
    }
  },
  {
    name: "Compressed Piano",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        attack: 0.005,
        decay: 0.5,
        sustain: 0.4,
        release: 0.7,
        lpfCutoff: 0.8,
        hpfCutoff: 0.05
      }],
      effects: {
        compressor: { 
          threshold: -30, 
          knee: 15, 
          ratio: 4, 
          attack: 0.01, 
          release: 0.3,
          enabled: true
        },
        reverb: { mix: 0.3, decay: 2, enabled: true }
      }
    }
  },
  {
    name: "Dynamic Strings",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 3,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.08,
        decay: 0.2,
        sustain: 0.7,
        release: 0.8,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1
      }],
      effects: {
        compressor: { 
          threshold: -25, 
          knee: 20, 
          ratio: 6, 
          attack: 0.03, 
          release: 0.4,
          enabled: true
        },
        chorus: { rate1: 0.5, rate2: 0.7, depth: 0.004, mix: 0.4, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Wide Spacious Pads",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        attack: 0.5,
        decay: 0.3,
        sustain: 0.8,
        release: 1.5,
        lpfCutoff: 0.7,
        hpfCutoff: 0.05
      }],
      effects: {
        doubler: { 
          mix: 0.6, 
          detune: 12, 
          delay: 0.025, 
          width: 0.9,
          positionX: 0,
          positionY: -0.3,
          enabled: true
        },
        reverb: { mix: 0.4, decay: 3.5, enabled: true }
      }
    }
  },
  {
    name: "Doubled Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.02,
        decay: 0.1,
        sustain: 0.7,
        release: 0.3,
        lpfCutoff: 0.8,
        hpfCutoff: 0.05
      }],
      effects: {
        doubler: { 
          mix: 0.5, 
          detune: 8, 
          delay: 0.015, 
          width: 0.7,
          positionX: 0.2,
          positionY: 0,
          enabled: true
        },
        delay: { time: 0.25, feedback: 0.3, mix: 0.2, enabled: true }
      }
    }
  },
  {
    name: "Thick Bass",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 2,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.4,
        release: 0.1,
        lpfCutoff: 0.4,
        hpfCutoff: 0.05
      }],
      effects: {
        doubler: { 
          mix: 0.4, 
          detune: 5, 
          delay: 0.01, 
          width: 0.6,
          positionX: 0,
          positionY: 0.4,
          enabled: true
        },
        compressor: { 
          threshold: -24, 
          knee: 10, 
          ratio: 12, 
          attack: 0.005, 
          release: 0.2,
          enabled: true
        }
      }
    }
  },
  {
    name: "Cosmic ByteBeat",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 16,
        byteBeatExpression: "(t>>t*5)*-15&t^t&63",
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.3,
        lpfCutoff: 0.8,
        hpfCutoff: 0.05,
        level: 1.5
      }],
      effects: {
        reverb: { mix: 0.4, decay: 3, enabled: true },
        delay: { time: 0.25, feedback: 0.4, mix: 0.3, enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Drone",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 8,
        byteBeatExpression: "-120*t^1",
        attack: 0.05,
        decay: 0.1,
        sustain: 0.9,
        release: 0.2,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1,
        level: 1.5
      }],
      effects: {
        airPresence: { airAmount: 6, presenceAmount: 4, airFrequency: 8000, presenceFrequency: 2500, airQ: 1, enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Cosmic Explorer",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 16,
        byteBeatExpression: "(t*5&t>>7)|(t*3&t>>10)",
        level: 0.85,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.7,
        release: 0.4,
        lpfCutoff: 0.7,
        hpfCutoff: 0.1
      }],
      effects: {
        reverb: { mix: 0.4, decay: 3.5, enabled: true },
        delay: { time: 0.3, feedback: 0.35, mix: 0.25, enabled: true }
      }
    }
  },
  {
    name: "Octave Doubled Lead",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        level: 0.9,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.7,
        release: 0.3,
        lpfCutoff: 0.8,
        hpfCutoff: 0.1
      }],
      effects: {
        doubler: { 
          mix: 0.6, 
          detune: 15, 
          delay: 0.02, 
          width: 0.8,
          positionX: 0,
          positionY: 0,
          motionPath: 'circle',
          motionSpeed: 0.8,
          voiceCount: 3,
          enabled: true
        },
        compressor: { 
          threshold: -20, 
          knee: 10, 
          ratio: 4, 
          attack: 0.01, 
          release: 0.2,
          enabled: true
        }
      },
      octaveDoubler: {
        enabled: true,
        octavesUp: 1,
        octavesDown: 1,
        upVolume: 0.7,
        downVolume: 0.5
      }
    }
  },
  {
    name: "ByteBeat Ambient",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 3,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 12,
        byteBeatExpression: "((t*5&t/3)|(t/5+t&127))%15",
        level: 0.7,
        attack: 0.3,
        decay: 0.4,
        sustain: 0.6,
        release: 1.2,
        lpfCutoff: 0.5,
        hpfCutoff: 0.05
      }],
      effects: {
        airPresence: { airAmount: 6, presenceAmount: 4, airFrequency: 7500, presenceFrequency: 2000, airQ: 1, enabled: true },
        reverb: { mix: 0.7, decay: 5, enabled: true }
      }
    }
  },
  {
    name: "Wide Analog Pad",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'sawtooth',
          bitDepth: 32,
          level: 0.8,
          attack: 0.4,
          decay: 0.3,
          sustain: 0.7,
          release: 1.0,
          lpfCutoff: 0.6,
          hpfCutoff: 0.05
        },
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.5,
          attack: 0.5,
          decay: 0.3,
          sustain: 0.7,
          release: 1.2,
          lpfCutoff: 0.7,
          hpfCutoff: 0.1
        }
      ],
      effects: {
        doubler: { 
          mix: 0.7, 
          detune: 8, 
          delay: 0.03, 
          width: 1.0,
          positionX: 0,
          positionY: 0.2,
          motionPath: 'infinity',
          motionSpeed: 0.4,
          voiceCount: 4,
          enabled: true
        },
        chorus: { rate1: 0.4, rate2: 0.6, depth: 0.006, mix: 0.4, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Percussion",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 2,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 8,
        byteBeatExpression: "t/100*t%127",
        level: 1.0,
        attack: 0.001,
        decay: 0.2,
        sustain: 0.1,
        release: 0.3,
        lpfCutoff: 0.9,
        hpfCutoff: 0.2
      }],
      effects: {
        compressor: { 
          threshold: -24, 
          knee: 5, 
          ratio: 12, 
          attack: 0.002, 
          release: 0.1,
          enabled: true
        }
      }
    }
  },
  // --- New Presets Below (Showcasing combinations, variety) ---
  {
    name: "FM Dream Keys",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 5,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 2.8,
        fmDepth: 62,
        fmWaveform: 'triangle',
        fmFeedback: 8,
        level: 0.85,
        attack: 0.01,
        decay: 0.5,
        sustain: 0.35,
        release: 1.1,
        lpfCutoff: 0.85,
        hpfCutoff: 0.08,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.2,
        fatDetune: 5
      }],
      effects: {
        chorus: { rate1: 0.6, rate2: 0.7, depth: 0.006, mix: 0.5, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.35, decay: 2.8, enabled: true },
        airPresence: { airAmount: 5, presenceAmount: 3, airFrequency: 12000, presenceFrequency: 3200, airQ: 1, enabled: true }
      }
    }
  },
  {
    name: "Dream PWM Strings",
    settings: {
      masterVolume: 0.68,
      defaultOctave: 5,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.58,
        pwmRate: 0.25,
        pwmDepth: 0.45,
        level: 0.9,
        attack: 0.7,
        decay: 0.25,
        sustain: 0.7,
        release: 2.2,
        lpfCutoff: 0.65,
        hpfCutoff: 0.07,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.5,
        fatDetune: 11
      }],
      effects: {
        chorus: { rate1: 0.33, rate2: 0.6, depth: 0.008, mix: 0.4, waveform: 'sine', enabled: true },
        reverb: { mix: 0.54, decay: 4, enabled: true }
      }
    }
  },
  {
    name: "Hyper Fat Ultra",
    settings: {
      masterVolume: 0.61,
      defaultOctave: 4,
      oscillators: [
        {
          type: "sawtooth",
          bitDepth: 32,
          attack: 0.05,
          decay: 0.22,
          sustain: 0.7,
          release: 0.9,
          lpfCutoff: 0.77,
          hpfCutoff: 0,
          fat: true,
          fatVoiceCount: 8,
          fatBreadth: 0.65,
          fatDetune: 19
        }
      ],
      effects: {
        chorus: { rate1: 0.6, rate2: 0.75, depth: 0.006, mix: 0.45, waveform: 'square', enabled: true },
        delay: { time: 0.20, feedback: 0.21, mix: 0.2, enabled: true },
        airPresence: { airAmount: 7, presenceAmount: 3, airFrequency: 15000, presenceFrequency: 4600, airQ: 1.4, enabled: true }
      }
    }
  },
  {
    name: "Fat PWM PowerPad",
    settings: {
      masterVolume: 0.58,
      defaultOctave: 3,
      oscillators: [{
        type: 'pwm',
        bitDepth: 24,
        pulseWidth: 0.53,
        pwmRate: 1.8,
        pwmDepth: 0.52,
        level: 0.85,
        attack: 0.25,
        decay: 0.41,
        sustain: 0.75,
        release: 1.5,
        lpfCutoff: 0.69,
        hpfCutoff: 0.10,
        fat: true,
        fatVoiceCount: 7,
        fatBreadth: 0.6,
        fatDetune: 12
      }],
      effects: {
        reverb: { mix: 0.6, decay: 4.4, enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Distant Nebula",
    settings: {
      masterVolume: 0.52,
      defaultOctave: 4,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 16,
        byteBeatExpression: "((t*3&t/13)|(t/9+t&123))%31",
        attack: 0.15,
        decay: 0.33,
        sustain: 0.5,
        release: 2.0,
        lpfCutoff: 0.62,
        hpfCutoff: 0.03,
        level: 0.95
      }],
      effects: {
        reverb: { mix: 0.75, decay: 6, enabled: true },
        airPresence: { airAmount: 8, presenceAmount: 2, airFrequency: 15500, presenceFrequency: 6000, airQ: 1.1, enabled: true }
      }
    }
  },
  {
    name: "Phased Unison Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        attack: 0.035,
        decay: 0.18,
        sustain: 0.6,
        release: 0.42,
        lpfCutoff: 0.77,
        hpfCutoff: 0.11,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.42,
        fatDetune: 15
      }],
      effects: {
        flange: { delay: 0.008, feedback: 0.7, rate: 0.18, depth: 0.004, waveform: 'triangle', enabled: true },
        airPresence: { airAmount: 8, presenceAmount: 3, airFrequency: 12200, presenceFrequency: 3800, airQ: 1.2, enabled: true }
      }
    }
  },
  {
    name: "Super Pluck Fat Pad",
    settings: {
      masterVolume: 0.72,
      defaultOctave: 5,
      oscillators: [{
        type: 'triangle',
        bitDepth: 24,
        attack: 0.008,
        decay: 0.19,
        sustain: 0.18,
        release: 0.45,
        lpfCutoff: 0.81,
        hpfCutoff: 0,
        fat: true,
        fatVoiceCount: 6,
        fatBreadth: 0.55,
        fatDetune: 17
      }],
      effects: {
        chorus: { rate1: 0.41, rate2: 0.6, depth: 0.008, mix: 0.39, waveform: 'triangle', enabled: true },
        delay: { time: 0.15, feedback: 0.24, mix: 0.2, enabled: true }
      }
    }
  },
  {
    name: "Mystic PWM Sweep",
    settings: {
      masterVolume: 0.68,
      defaultOctave: 4,
      oscillators: [{
        type: 'pwm',
        bitDepth: 16,
        pulseWidth: 0.49,
        pwmRate: 6.4,
        pwmDepth: 0.22,
        level: 0.9,
        attack: 0.2,
        decay: 0.15,
        sustain: 0.6,
        release: 0.5,
        lpfCutoff: 0.83,
        hpfCutoff: 0.13,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.24,
        fatDetune: 10
      }],
      effects: {
        sweep: { 
          startFreq: 600, 
          endFreq: 7000, 
          duration: 1.5, 
          resonance: 11, 
          enabled: true
        },
        reverb: { mix: 0.39, decay: 2.7, enabled: true }
      }
    }
  },
  {
    name: "Doubled Velvet Chorus",
    settings: {
      masterVolume: 0.73,
      defaultOctave: 4,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        attack: 0.32,
        decay: 0.31,
        sustain: 0.87,
        release: 1.15,
        lpfCutoff: 0.79,
        hpfCutoff: 0.07,
        fat: true,
        fatVoiceCount: 6,
        fatBreadth: 0.4,
        fatDetune: 9
      }],
      effects: {
        doubler: { 
          mix: 0.60, 
          detune: 18, 
          delay: 0.017, 
          width: 1.2,
          positionX: 0.1,
          positionY: -0.22,
          enabled: true,
          motionPath: 'infinity',
          motionSpeed: 0.6,
          voiceCount: 4
        },
        chorus: { rate1: 0.45, rate2: 0.48, depth: 0.008, mix: 0.50, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.41, decay: 3.7, enabled: true }
      }
    }
  },
  {
    name: "Wide PWM Organ",
    settings: {
      masterVolume: 0.81,
      defaultOctave: 4,
      oscillators: [{
        type: 'pwm',
        bitDepth: 24,
        pulseWidth: 0.3,
        pwmRate: 0.9,
        pwmDepth: 0.19,
        level: 0.89,
        attack: 0.03,
        decay: 0.06,
        sustain: 0.82,
        release: 0.28,
        lpfCutoff: 1.0,
        hpfCutoff: 0.07,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.22,
        fatDetune: 8
      }],
      effects: {
        doubler: { 
          mix: 0.52, 
          detune: 11, 
          delay: 0.011, 
          width: 0.85,
          positionX: 0,
          positionY: 0,
          enabled: true,
          motionPath: 'square',
          motionSpeed: 0.35,
          voiceCount: 4
        },
        chorus: { rate1: 0.42, rate2: 0.5, depth: 0.008, mix: 0.38, waveform: 'triangle', enabled: true }
      }
    }
  },
  {
    name: "FAT Vintage Detune",
    settings: {
      masterVolume: 0.55,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 24,
        attack: 0.04,
        decay: 0.13,
        sustain: 0.92,
        release: 0.39,
        lpfCutoff: 0.99,
        hpfCutoff: 0.03,
        fat: true,
        fatVoiceCount: 6,
        fatBreadth: 0.53,
        fatDetune: 22
      }],
      effects: {
        chorus: { rate1: 0.3, rate2: 0.31, depth: 0.007, mix: 0.39, waveform: 'triangle', enabled: true },
        delay: { time: 0.22, feedback: 0.42, mix: 0.22, enabled: true },
        airPresence: { airAmount: 7, presenceAmount: 3, airFrequency: 13800, presenceFrequency: 3400, airQ: 1.22, enabled: true }
      }
    }
  },
  {
    name: "Hi-Fi Harsh ByteBeat",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 16,
        byteBeatExpression: "-10*t^t%1",
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.3,
        lpfCutoff: 0.9,
        hpfCutoff: 0.2,
        level: 1.2
      }],
      effects: {
        compressor: { 
          threshold: -22, 
          knee: 8, 
          ratio: 11, 
          attack: 0.003, 
          release: 0.09,
          enabled: true
        },
        airPresence: { airAmount: 9, presenceAmount: 7, airFrequency: 10800, presenceFrequency: 5600, airQ: 1.34, enabled: true }
      }
    }
  },
  {
    name: "Cosmo Unison Bells",
    settings: {
      masterVolume: 0.59,
      defaultOctave: 5,
      oscillators: [{
        type: 'fm',
        bitDepth: 24,
        fmRatio: 5.3,
        fmDepth: 81,
        fmWaveform: 'sine',
        fmFeedback: 17,
        level: 0.91,
        attack: 0.005,
        decay: 0.68,
        sustain: 0.25,
        release: 1.3,
        lpfCutoff: 0.81,
        hpfCutoff: 0.07,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.24,
        fatDetune: 8
      }],
      effects: {
        doubler: { 
          mix: 0.6, 
          detune: 8, 
          delay: 0.014, 
          width: 0.95,
          positionX: 0,
          positionY: 0.08,
          enabled: true,
          motionPath: 'circle',
          motionSpeed: 0.32,
          voiceCount: 4
        },
        chorus: { rate1: 0.52, rate2: 0.62, depth: 0.007, mix: 0.41, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Fat Pulse Rocker",
    settings: {
      masterVolume: 0.77,
      defaultOctave: 5,
      oscillators: [{
        type: 'pulse',
        bitDepth: 24,
        pulseWidth: 0.2,
        attack: 0.003,
        decay: 0.14,
        sustain: 0.48,
        release: 0.25,
        lpfCutoff: 0.84,
        hpfCutoff: 0.09,
        fat: true,
        fatVoiceCount: 7,
        fatBreadth: 0.51,
        fatDetune: 13
      }],
      effects: {
        compressor: { threshold: -19, knee: 8, ratio: 9, attack: 0.006, release: 0.15, enabled: true },
        delay: { time: 0.31, feedback: 0.33, mix: 0.19, enabled: true }
      }
    }
  },
  {
    name: "Super Bright PWM",
    settings: {
      masterVolume: 0.69,
      defaultOctave: 6,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.31,
        pwmRate: 7.8,
        pwmDepth: 0.17,
        level: 0.93,
        attack: 0.02,
        decay: 0.07,
        sustain: 0.41,
        release: 0.15,
        lpfCutoff: 1.0,
        hpfCutoff: 0.22,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.14,
        fatDetune: 7
      }],
      effects: {
        chorus: { rate1: 0.7, rate2: 1.3, depth: 0.010, mix: 0.5, waveform: 'sawtooth', enabled: true },
        airPresence: { airAmount: 9, presenceAmount: 7, airFrequency: 14000, presenceFrequency: 4400, airQ: 1.20, enabled: true }
      }
    }
  },
  {
    name: "Digital Detune FM",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 16,
        fmRatio: 1.3,
        fmDepth: 33,
        fmWaveform: 'square',
        fmFeedback: 16,
        level: 0.97,
        attack: 0.09,
        decay: 0.17,
        sustain: 0.32,
        release: 0.15,
        lpfCutoff: 0.74,
        hpfCutoff: 0.17,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.13,
        fatDetune: 7
      }],
      effects: {
        reverb: { mix: 0.12, decay: 0.82, enabled: true }
      }
    }
  },
  // --- New AM Presets ---
  {
    name: "AM Classic Tremolo",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'am',
        carrierType: 'sine',
        bitDepth: 32,
        level: 0.9,
        attack: 0.02,
        decay: 0.2,
        sustain: 0.7,
        release: 0.3,
        lpfCutoff: 0.85,
        hpfCutoff: 0.05,
        amModulatorWaveform: 'sine',
        amModulatorFrequency: 6,
        amModulationDepth: 0.7
      }],
      effects: {
        reverb: { mix: 0.2, decay: 1.5, enabled: true }
      }
    }
  },
  {
    name: "AM Growl Bass",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 2,
      oscillators: [{
        type: 'am',
        carrierType: 'sawtooth',
        bitDepth: 24,
        level: 1.0,
        attack: 0.01,
        decay: 0.15,
        sustain: 0.6,
        release: 0.2,
        lpfCutoff: 0.5,
        hpfCutoff: 0.1,
        amModulatorWaveform: 'sawtooth',
        amModulatorFrequency: 30,
        amModulationDepth: 0.8,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.2,
        fatDetune: 7
      }],
      effects: {
        compressor: { 
          threshold: -18, 
          knee: 10, 
          ratio: 8, 
          attack: 0.005, 
          release: 0.1,
          enabled: true 
        }
      }
    }
  },
  {
    name: "AM Rhythmic Pulse",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'am',
        carrierType: 'pulse',
        pulseWidth: 0.25,
        bitDepth: 16,
        level: 0.9,
        attack: 0.005,
        decay: 0.1,
        sustain: 0.5,
        release: 0.1,
        lpfCutoff: 0.7,
        hpfCutoff: 0.05,
        amModulatorWaveform: 'square',
        amModulatorFrequency: 8,
        amModulationDepth: 1.0
      }],
      effects: {
        delay: { time: 0.375, feedback: 0.3, mix: 0.25, enabled: true } 
      }
    }
  }
];

// FM synthesis presets to add to the library
const fmPresets = [
  {
    name: "FM Bell",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 5,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 3.2,
        fmDepth: 80,
        fmWaveform: 'sine',
        fmFeedback: 15,
        level: 0.9,
        attack: 0.01,
        decay: 0.8,
        sustain: 0.2,
        release: 1.2,
        lpfCutoff: 0.85,
        hpfCutoff: 0.05
      }],
      effects: {
        reverb: { mix: 0.4, decay: 3.5, enabled: true }
      },
      eq: [
        { frequency: 60, gain: -3 },
        { frequency: 170, gain: -1 },
        { frequency: 350, gain: 0 },
        { frequency: 1000, gain: 2 },
        { frequency: 3500, gain: 4 },
        { frequency: 10000, gain: 2 }
      ]
    }
  },
  {
    name: "FM Bass",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 2,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 1.5,
        fmDepth: 40,
        fmWaveform: 'triangle',
        fmFeedback: 30,
        level: 1.0,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.8,
        release: 0.1,
        lpfCutoff: 0.6,
        hpfCutoff: 0.15
      }],
      effects: {
        compressor: { 
          threshold: -20, 
          knee: 10, 
          ratio: 6, 
          attack: 0.003, 
          release: 0.1,
          enabled: true
        }
      },
      eq: [
        { frequency: 60, gain: 4 },
        { frequency: 170, gain: 2 },
        { frequency: 350, gain: 0 },
        { frequency: 1000, gain: -3 },
        { frequency: 3500, gain: -6 },
        { frequency: 10000, gain: -9 }
      ]
    }
  },
  {
    name: "FM Electric Piano",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 2.0,
        fmDepth: 35,
        fmWaveform: 'sine',
        fmFeedback: 10,
        level: 0.9,
        attack: 0.01,
        decay: 0.3,
        sustain: 0.6,
        release: 0.5,
        lpfCutoff: 0.75,
        hpfCutoff: 0.05
      }],
      effects: {
        chorus: { rate1: 0.7, rate2: 0.9, depth: 0.005, mix: 0.3, waveform: 'sine', enabled: true },
        reverb: { mix: 0.25, decay: 1.5, enabled: true }
      },
      eq: [
        { frequency: 60, gain: -2 },
        { frequency: 170, gain: 0 },
        { frequency: 350, gain: 2 },
        { frequency: 1000, gain: 3 },
        { frequency: 3500, gain: 1 },
        { frequency: 10000, gain: -3 }
      ]
    }
  },
  {
    name: "FM Brass",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 1.0,
        fmDepth: 45,
        fmWaveform: 'sawtooth',
        fmFeedback: 25,
        level: 0.9,
        attack: 0.05,
        decay: 0.1,
        sustain: 0.9,
        release: 0.1,
        lpfCutoff: 0.7,
        hpfCutoff: 0.1
      }],
      effects: {
        reverb: { mix: 0.2, decay: 1.0, enabled: true }
      },
      eq: [
        { frequency: 60, gain: -4 },
        { frequency: 170, gain: -2 },
        { frequency: 350, gain: 3 },
        { frequency: 1000, gain: 5 },
        { frequency: 3500, gain: 0 },
        { frequency: 10000, gain: -6 }
      ]
    }
  },
  {
    name: "FM Plucked String",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 5.0,
        fmDepth: 90,
        fmWaveform: 'triangle',
        fmFeedback: 40,
        level: 0.85,
        attack: 0.001,
        decay: 1.0,
        sustain: 0.0,
        release: 0.1,
        lpfCutoff: 0.7,
        hpfCutoff: 0.05
      }],
      effects: {
        reverb: { mix: 0.3, decay: 2.0, enabled: true }
      }
    }
  },
  {
    name: "FM Metallic Pad",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 4.7,
        fmDepth: 60,
        fmWaveform: 'sine',
        fmFeedback: 25,
        level: 0.8,
        attack: 0.3,
        decay: 0.2,
        sustain: 0.7,
        release: 1.5,
        lpfCutoff: 0.7,
        hpfCutoff: 0.1
      }],
      effects: {
        reverb: { mix: 0.5, decay: 4.0, enabled: true },
        chorus: { rate1: 0.5, rate2: 0.7, depth: 0.006, mix: 0.4, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "FM Crystal",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 5,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 6.0,
        fmDepth: 70,
        fmWaveform: 'sine',
        fmFeedback: 5,
        level: 0.8,
        attack: 0.01,
        decay: 0.5,
        sustain: 0.1,
        release: 1.0,
        lpfCutoff: 0.8,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.2,
        fatDetune: 5
      }],
      effects: {
        reverb: { mix: 0.6, decay: 4.0, enabled: true },
        airPresence: { airAmount: 8, presenceAmount: 2, airFrequency: 12000, presenceFrequency: 5000, airQ: 1.2, enabled: true }
      }
    }
  },
  {
    name: "FM Retro Game Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 16, 
        fmRatio: 2.5,
        fmDepth: 50,
        fmWaveform: 'square',
        fmFeedback: 15,
        level: 0.85,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.6,
        release: 0.2,
        lpfCutoff: 0.65,
        hpfCutoff: 0.1
      }],
      effects: {}
    }
  },
  {
    name: "FM Glass Pad",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 5,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 7.2,
        fmDepth: 20,
        fmWaveform: 'sine',
        fmFeedback: 10,
        level: 0.7,
        attack: 0.5,
        decay: 0.3,
        sustain: 0.7,
        release: 1.8,
        lpfCutoff: 0.9,
        hpfCutoff: 0.15,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.4,
        fatDetune: 8
      }],
      effects: {
        reverb: { mix: 0.7, decay: 5.0, enabled: true },
        chorus: { rate1: 0.3, rate2: 0.4, depth: 0.004, mix: 0.3, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "FM Percussive",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 24,
        fmRatio: 9.0,
        fmDepth: 95,
        fmWaveform: 'triangle',
        fmFeedback: 60,
        level: 0.8,
        attack: 0.001,
        decay: 0.3,
        sustain: 0.0,
        release: 0.1,
        lpfCutoff: 0.7,
        hpfCutoff: 0.2
      }],
      effects: {
        compressor: { 
          threshold: -26, 
          knee: 6, 
          ratio: 10, 
          attack: 0.002, 
          release: 0.15,
          enabled: true
        }
      }
    }
  }
];

// Add a new PWM preset to the library
const pwmPresets = [
  {
    name: "PWM Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.4,
        pwmRate: 3.5,
        pwmDepth: 0.35,
        level: 0.9,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.7,
        release: 0.2,
        lpfCutoff: 0.8,
        hpfCutoff: 0.05
      }],
      effects: {
        reverb: { mix: 0.3, decay: 2, enabled: true },
        chorus: { rate1: 0.6, rate2: 0.8, depth: 0.004, mix: 0.3, waveform: 'sine', enabled: true }
      },
      eq: [
        { frequency: 60, gain: -2 },
        { frequency: 170, gain: 0 },
        { frequency: 350, gain: 2 },
        { frequency: 1000, gain: 3 },
        { frequency: 3500, gain: 2 },
        { frequency: 10000, gain: 0 }
      ]
    }
  },
  {
    name: "PWM Pad",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.6,
        pwmRate: 0.7,
        pwmDepth: 0.4,
        level: 0.85,
        attack: 0.3,
        decay: 0.2,
        sustain: 0.8,
        release: 1.0,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1
      }],
      effects: {
        chorus: { rate1: 0.4, rate2: 0.5, depth: 0.006, mix: 0.4, waveform: 'sine', enabled: true },
        reverb: { mix: 0.5, decay: 3, enabled: true }
      },
      eq: [
        { frequency: 60, gain: 1 },
        { frequency: 170, gain: 0 },
        { frequency: 350, gain: -1 },
        { frequency: 1000, gain: 2 },
        { frequency: 3500, gain: 1 },
        { frequency: 10000, gain: -2 }
      ]
    }
  },
  {
    name: "PWM Bass",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 2,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.3,
        pwmRate: 1.5,
        pwmDepth: 0.25,
        level: 1.0,
        attack: 0.01,
        decay: 0.15,
        sustain: 0.5,
        release: 0.1,
        lpfCutoff: 0.5,
        hpfCutoff: 0.1
      }],
      effects: {
        compressor: { 
          threshold: -20, 
          knee: 10, 
          ratio: 6, 
          attack: 0.003, 
          release: 0.1,
          enabled: true
        }
      },
      eq: [
        { frequency: 60, gain: 4 },
        { frequency: 170, gain: 2 },
        { frequency: 350, gain: 0 },
        { frequency: 1000, gain: -2 },
        { frequency: 3500, gain: -4 },
        { frequency: 10000, gain: -6 }
      ]
    }
  },
  {
    name: "PWM Orchestral",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.5,
        pwmRate: 0.4,
        pwmDepth: 0.2,
        level: 0.85,
        attack: 0.1,
        decay: 0.2,
        sustain: 0.7,
        release: 0.6,
        lpfCutoff: 0.75,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.4,
        fatDetune: 6
      }],
      effects: {
        reverb: { mix: 0.4, decay: 3.0, enabled: true },
        chorus: { rate1: 0.3, rate2: 0.4, depth: 0.005, mix: 0.3, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "PWM Wobble Bass",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 2,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.35,
        pwmRate: 5.0, 
        pwmDepth: 0.6, 
        level: 0.9,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.6,
        release: 0.2,
        lpfCutoff: 0.5,
        hpfCutoff: 0.15
      }],
      effects: {
        compressor: { 
          threshold: -22, 
          knee: 8, 
          ratio: 10, 
          attack: 0.004, 
          release: 0.15,
          enabled: true
        }
      }
    }
  },
  {
    name: "PWM Retro Synth",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'pwm',
        bitDepth: 16, 
        pulseWidth: 0.45,
        pwmRate: 2.0,
        pwmDepth: 0.3,
        level: 0.85,
        attack: 0.01,
        decay: 0.15,
        sustain: 0.5,
        release: 0.2,
        lpfCutoff: 0.65,
        hpfCutoff: 0.1
      }],
      effects: {
        delay: { time: 0.25, feedback: 0.25, mix: 0.3, enabled: true }
      }
    }
  },
  {
    name: "PWM Ambient Sweep",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 3,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.55,
        pwmRate: 0.3, 
        pwmDepth: 0.4,
        level: 0.8,
        attack: 0.4,
        decay: 0.3,
        sustain: 0.7,
        release: 1.5,
        lpfCutoff: 0.6,
        hpfCutoff: 0.08,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.5,
        fatDetune: 7
      }],
      effects: {
        sweep: { startFreq: 600, endFreq: 4000, duration: 4.0, resonance: 4, enabled: true },
        reverb: { mix: 0.6, decay: 5, enabled: true }
      }
    }
  }
];

// Fat presets to showcase the unison feature
const fatPresets = [
  {
    name: "Fat Sawtooth Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        level: 0.85,
        attack: 0.01,
        decay: 0.1,
        sustain: 0.7,
        release: 0.3,
        lpfCutoff: 0.8,
        hpfCutoff: 0.1,
        fat: true, 
        fatVoiceCount: 5, 
        fatBreadth: 0.4, 
        fatDetune: 12 
      }],
      effects: {
        chorus: { rate1: 0.5, rate2: 0.7, depth: 0.005, mix: 0.3, waveform: 'sine', enabled: true },
        reverb: { mix: 0.25, decay: 1.5, enabled: true }
      }
    }
  },
  {
    name: "Fat Pulse Pad",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 3,
      oscillators: [{
        type: 'pulse',
        bitDepth: 32,
        pulseWidth: 0.4,
        level: 0.8,
        attack: 0.3,
        decay: 0.2,
        sustain: 0.7,
        release: 1.0,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 6,
        fatBreadth: 0.5,
        fatDetune: 15
      }],
      effects: {
        reverb: { mix: 0.5, decay: 3.5, enabled: true }
      }
    }
  },
  {
    name: "Mega Unison Strings",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.6,
          attack: 0.15,
          decay: 0.2,
          sustain: 0.8,
          release: 0.8,
          lpfCutoff: 0.7,
          hpfCutoff: 0.05,
          fat: true,
          fatVoiceCount: 8, 
          fatBreadth: 0.6,
          fatDetune: 20
        },
        {
          type: 'sawtooth',
          bitDepth: 32,
          level: 0.4,
          attack: 0.2,
          decay: 0.15,
          sustain: 0.7,
          release: 1.0,
          lpfCutoff: 0.6,
          hpfCutoff: 0.1,
          fat: true,
          fatVoiceCount: 4,
          fatBreadth: 0.3,
          fatDetune: 10
        }
      ],
      effects: {
        reverb: { mix: 0.45, decay: 3.0, enabled: true },
        chorus: { rate1: 0.4, rate2: 0.5, depth: 0.006, mix: 0.35, waveform: 'sine', enabled: true }
      },
      eq: [
        { frequency: 60, gain: -2 },
        { frequency: 170, gain: -1 },
        { frequency: 350, gain: 1 },
        { frequency: 1000, gain: 3 },
        { frequency: 3500, gain: 1 },
        { frequency: 10000, gain: -3 }
      ]
    }
  },
  {
    name: "Fat Bass Destroyer",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 2,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        level: 0.9,
        attack: 0.01,
        decay: 0.15,
        sustain: 0.6,
        release: 0.2,
        lpfCutoff: 0.45,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.25,
        fatDetune: 8
      }],
      effects: {
        compressor: { 
          threshold: -20, 
          knee: 10, 
          ratio: 10, 
          attack: 0.003, 
          release: 0.15,
          enabled: true
        }
      },
      eq: [
        { frequency: 60, gain: 6 },
        { frequency: 170, gain: 4 },
        { frequency: 350, gain: 1 },
        { frequency: 1000, gain: -3 },
        { frequency: 3500, gain: -5 },
        { frequency: 10000, gain: -8 }
      ]
    }
  },
  {
    name: "Unison Sine Ensemble",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        level: 0.8,
        attack: 0.2,
        decay: 0.2,
        sustain: 0.7,
        release: 0.8,
        lpfCutoff: 1.0, 
        hpfCutoff: 0.0,
        fat: true,
        fatVoiceCount: 6,
        fatBreadth: 0.4,
        fatDetune: 10
      }],
      effects: {
        reverb: { mix: 0.4, decay: 3.0, enabled: true }
      }
    }
  }
];

// Additional new presets to further showcase more combinations of FAT, PWM, FM, ByteBeat, effects, and multi-oscillator sounds
const extraPresets = [
  {
    name: "NeoFat PWM Dream",
    settings: {
      masterVolume: 0.72,
      defaultOctave: 5,
      oscillators: [{
        type: 'pwm',
        bitDepth: 24,
        pulseWidth: 0.59,
        pwmRate: 0.33,
        pwmDepth: 0.5,
        level: 0.9,
        attack: 0.8,
        decay: 0.25,
        sustain: 0.75,
        release: 2.3,
        lpfCutoff: 0.7,
        hpfCutoff: 0.05,
        fat: true,
        fatVoiceCount: 7,
        fatBreadth: 0.5,
        fatDetune: 13
      }],
      effects: {
        chorus: { rate1: 0.21, rate2: 0.51, depth: 0.009, mix: 0.4, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.63, decay: 5.5, enabled: true }
      }
    }
  },
  {
    name: "Fatty DMZ Monster",
    settings: {
      masterVolume: 0.68,
      defaultOctave: 2,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 24,
        attack: 0.022,
        decay: 0.16,
        sustain: 0.38,
        release: 0.18,
        lpfCutoff: 0.33,
        hpfCutoff: 0.07,
        fat: true,
        fatVoiceCount: 8,
        fatBreadth: 0.82,
        fatDetune: 25
      }],
      effects: {
        compressor: { threshold: -16, knee: 8, ratio: 13, attack: 0.007, release: 0.11, enabled: true },
        chorus: { rate1: 0.44, rate2: 0.47, depth: 0.011, mix: 0.47, waveform: 'sawtooth', enabled: true }
      }
    }
  },
  {
    name: "Crystalline Keys",
    settings: {
      masterVolume: 0.64,
      defaultOctave: 6,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 5.4,
        fmDepth: 53,
        fmWaveform: 'triangle',
        fmFeedback: 6,
        level: 0.83,
        attack: 0.008,
        decay: 0.4,
        sustain: 0.21,
        release: 1.23,
        lpfCutoff: 0.92,
        hpfCutoff: 0.14,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.32,
        fatDetune: 6
      }],
      effects: {
        chorus: { rate1: 0.34, rate2: 0.40, depth: 0.007, mix: 0.45, waveform: 'sine', enabled: true },
        reverb: { mix: 0.37, decay: 2.8, enabled: true },
        airPresence: { airAmount: 7, presenceAmount: 2, airFrequency: 14000, presenceFrequency: 5500, airQ: 1.19, enabled: true }
      }
    }
  },
  {
    name: "Hugely Unison Organs",
    settings: {
      masterVolume: 0.67,
      defaultOctave: 3,
      oscillators: [
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.57,
          attack: 0.11,
          decay: 0.29,
          sustain: 0.77,
          release: 0.85,
          lpfCutoff: 0.84,
          hpfCutoff: 0.09,
          fat: true,
          fatVoiceCount: 8,
          fatBreadth: 0.67,
          fatDetune: 20
        },
        {
          type: 'sine',
          bitDepth: 32,
          level: 0.28,
          attack: 0.1,
          decay: 0.24,
          sustain: 0.7,
          release: 0.55,
          lpfCutoff: 0.8,
          hpfCutoff: 0.05,
          fat: true,
          fatVoiceCount: 4,
          fatBreadth: 0.29,
          fatDetune: 8
        }
      ],
      effects: {
        chorus: { rate1: 0.41, rate2: 0.66, depth: 0.007, mix: 0.33, waveform: 'triangle', enabled: true }
      }
    }
  },
  {
    name: "Wide PWM Fat Lead",
    settings: {
      masterVolume: 0.74,
      defaultOctave: 5,
      oscillators: [
        {
          type: 'pwm',
          bitDepth: 32,
          pulseWidth: 0.41,
          pwmRate: 4.2,
          pwmDepth: 0.38,
          level: 0.91,
          attack: 0.011,
          decay: 0.12,
          sustain: 0.76,
          release: 0.19,
          lpfCutoff: 0.86,
          hpfCutoff: 0.12,
          fat: true,
          fatVoiceCount: 6,
          fatBreadth: 0.41,
          fatDetune: 11
        }
      ],
      effects: {
        chorus: { rate1: 0.71, rate2: 1.15, depth: 0.011, mix: 0.51, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.22, decay: 1.6, enabled: true }
      }
    }
  },
  {
    name: "Future Pluck Unison",
    settings: {
      masterVolume: 0.59,
      defaultOctave: 6,
      oscillators: [
        {
          type: 'triangle',
          bitDepth: 16,
          level: 0.72,
          attack: 0.006,
          decay: 0.20,
          sustain: 0.11,
          release: 0.43,
          lpfCutoff: 0.85,
          hpfCutoff: 0.01,
          fat: true,
          fatVoiceCount: 8,
          fatBreadth: 0.34,
          fatDetune: 12
        }
      ],
      effects: {
        delay: { time: 0.12, feedback: 0.27, mix: 0.19, enabled: true },
        chorus: { rate1: 0.52, rate2: 0.82, depth: 0.008, mix: 0.29, waveform: 'triangle', enabled: true }
      }
    }
  },
  {
    name: "Pulse Unison Chorus Dream",
    settings: {
      masterVolume: 0.67,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'pulse',
          bitDepth: 16,
          pulseWidth: 0.43,
          level: 0.77,
          attack: 0.012,
          decay: 0.14,
          sustain: 0.6,
          release: 0.37,
          lpfCutoff: 0.73,
          hpfCutoff: 0.09,
          fat: true,
          fatVoiceCount: 8,
          fatBreadth: 0.6,
          fatDetune: 17
        }
      ],
      effects: {
        chorus: { rate1: 0.35, rate2: 0.44, depth: 0.009, mix: 0.37, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.11, decay: 1.2, enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Ultra Crunchy",
    settings: {
      masterVolume: 0.73,
      defaultOctave: 4,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 8,
        byteBeatExpression: "(t*8&t>>10)|(t*5&t>>3)",
        attack: 0.003,
        decay: 0.13,
        sustain: 0.5,
        release: 0.14,
        lpfCutoff: 0.8,
        hpfCutoff: 0.19
      }],
      effects: {
        compressor: { threshold: -22, knee: 7, ratio: 8, attack: 0.006, release: 0.09, enabled: true }
      }
    }
  },
  {
    name: "White Noise HiQ",
    settings: {
      masterVolume: 0.57,
      defaultOctave: 5,
      oscillators: [
        {
          type: 'noise',
          noiseType: 'white',
          bitDepth: 32,
          level: 0.85,
          attack: 0.01,
          decay: 0.06,
          sustain: 0.42,
          release: 0.31,
          lpfCutoff: 0.95,
          hpfCutoff: 0.13
        }
      ],
      effects: {
        reverb: { mix: 0.2, decay: 4.1, enabled: true }
      }
    }
  },
  {
    name: "AmbiModulated Bell",
    settings: {
      masterVolume: 0.56,
      defaultOctave: 7,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 6.9,
        fmDepth: 91,
        fmWaveform: 'triangle',
        fmFeedback: 12,
        level: 1.1,
        attack: 0.01,
        decay: 0.4,
        sustain: 0.12,
        release: 2.23,
        lpfCutoff: 0.98,
        hpfCutoff: 0.21
      }],
      effects: {
        chorus: { rate1: 0.42, rate2: 0.55, depth: 0.012, mix: 0.34, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.33, decay: 6.5, enabled: true }
      }
    }
  },
  {
    name: "Fat FM Retro Harmony",
    settings: {
      masterVolume: 0.69,
      defaultOctave: 5,
      oscillators: [{
        type: 'fm',
        bitDepth: 24,
        fmRatio: 2.6,
        fmDepth: 56,
        fmWaveform: 'square',
        fmFeedback: 13,
        level: 0.95,
        attack: 0.01,
        decay: 0.13,
        sustain: 0.31,
        release: 0.61,
        lpfCutoff: 0.83,
        hpfCutoff: 0.11,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.35,
        fatDetune: 10
      }],
      effects: {
        chorus: { rate1: 0.28, rate2: 0.50, depth: 0.015, mix: 0.37, waveform: 'square', enabled: true },
        reverb: { mix: 0.17, decay: 2.8, enabled: true }
      }
    }
  },
  {
    name: "Octave Double Wave Pad",
    settings: {
      masterVolume: 0.64,
      defaultOctave: 4,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        level: 0.88,
        attack: 0.46,
        decay: 0.24,
        sustain: 0.82,
        release: 1.46,
        lpfCutoff: 0.78,
        hpfCutoff: 0.13
      }],
      effects: {
        chorus: { rate1: 0.52, rate2: 0.9, depth: 0.006, mix: 0.60, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.42, decay: 2.1, enabled: true }
      },
      octaveDoubler: {
        enabled: true,
        octavesUp: 2,
        octavesDown: 1,
        upVolume: 0.66,
        downVolume: 0.43
      }
    }
  },
  {
    name: "PWM Orchestral Ensemble",
    settings: {
      masterVolume: 0.72,
      defaultOctave: 3,
      oscillators: [
        {
          type: 'pwm',
          bitDepth: 24,
          pulseWidth: 0.51,
          pwmRate: 1.1,
          pwmDepth: 0.27,
          level: 0.87,
          attack: 0.27,
          decay: 0.13,
          sustain: 0.61,
          release: 1.25,
          lpfCutoff: 0.65,
          hpfCutoff: 0.1,
          fat: true,
          fatVoiceCount: 7,
          fatBreadth: 0.61,
          fatDetune: 8
        },
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.48,
          attack: 0.11,
          decay: 0.28,
          sustain: 0.81,
          release: 1.05,
          lpfCutoff: 0.62,
          hpfCutoff: 0.14,
          fat: true,
          fatVoiceCount: 4,
          fatBreadth: 0.27,
          fatDetune: 6
        }
      ],
      effects: {
        chorus: { rate1: 0.50, rate2: 0.57, depth: 0.008, mix: 0.38, waveform: 'sine', enabled: true },
        reverb: { mix: 0.48, decay: 4, enabled: true }
      }
    }
  },
  {
    name: "Bitwave Fat Warble",
    settings: {
      masterVolume: 0.58,
      defaultOctave: 3,
      oscillators: [
        {
          type: 'bytebeat',
          bitDepth: 12,
          byteBeatExpression: "((t*2&t/2)|(t/7+t&63))%7",
          attack: 0.04,
          decay: 0.18,
          sustain: 0.54,
          release: 1.33,
          lpfCutoff: 0.7,
          hpfCutoff: 0.18
        },
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.31,
          attack: 0.02,
          decay: 0.1,
          sustain: 0.35,
          release: 1.0,
          lpfCutoff: 0.77,
          hpfCutoff: 0.05
        }
      ],
      effects: {
        reverb: { mix: 0.37, decay: 2.8, enabled: true }
      }
    }
  },
  {
    name: "PWM Glimmer Pluck",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 6,
      oscillators: [
        {
          type: 'pwm',
          bitDepth: 8,
          pulseWidth: 0.30,
          pwmRate: 3,
          pwmDepth: 0.54,
          level: 1.0,
          attack: 0.005,
          decay: 0.14,
          sustain: 0.12,
          release: 0.18,
          lpfCutoff: 0.95,
          hpfCutoff: 0.11
        }
      ],
      effects: {
        delay: { time: 0.19, feedback: 0.22, mix: 0.17, enabled: true }
      }
    }
  },
  {
    name: "Thick ByteBeat FX",
    settings: {
      masterVolume: 0.61,
      defaultOctave: 4,
      oscillators: [
        {
          type: "bytebeat",
          bitDepth: 16,
          byteBeatExpression: "((t/9&t/7)|(t/11+t&88))%13",
          attack: 0.07,
          decay: 0.13,
          sustain: 0.67,
          release: 0.98,
          lpfCutoff: 0.80,
          hpfCutoff: 0.24
        }
      ],
      effects: {
        delay: { time: 0.24, feedback: 0.43, mix: 0.33, enabled: true },
        reverb: { mix: 0.46, decay: 4.8, enabled: true }
      }
    }
  },
  {
    name: "Rich Detune Pluck",
    settings: {
      masterVolume: 0.67,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.62,
          attack: 0.008,
          decay: 0.21,
          sustain: 0.18,
          release: 0.47,
          lpfCutoff: 0.91,
          hpfCutoff: 0.09,
          fat: true,
          fatVoiceCount: 6,
          fatBreadth: 0.44,
          fatDetune: 14
        }
      ],
      effects: {
        chorus: { rate1: 0.43, rate2: 0.55, depth: 0.008, mix: 0.26, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.19, decay: 1.6, enabled: true }
      }
    }
  },
  {
    name: "WideSpace PWM ARP",
    settings: {
      masterVolume: 0.73,
      defaultOctave: 6,
      oscillators: [
        {
          type: 'pwm',
          bitDepth: 16,
          pulseWidth: 0.35,
          pwmRate: 2.9,
          pwmDepth: 0.36,
          level: 0.94,
          attack: 0.011,
          decay: 0.14,
          sustain: 0.54,
          release: 0.21,
          lpfCutoff: 0.92,
          hpfCutoff: 0.14,
          fat: true,
          fatVoiceCount: 5,
          fatBreadth: 0.44,
          fatDetune: 9
        }
      ],
      effects: {
        chorus: { rate1: 0.51, rate2: 0.8, depth: 0.010, mix: 0.49, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.19, decay: 2.0, enabled: true }
      }
    }
  },
  {
    name: "Massive Fat Stack",
    settings: {
      masterVolume: 0.62,
      defaultOctave: 2,
      oscillators: [
        {
          type: 'sawtooth',
          bitDepth: 24,
          attack: 0.022,
          decay: 0.21,
          sustain: 0.41,
          release: 0.38,
          lpfCutoff: 0.77,
          hpfCutoff: 0.17,
          fat: true,
          fatVoiceCount: 8,
          fatBreadth: 0.81,
          fatDetune: 25
        },
        {
          type: 'triangle',
          bitDepth: 32,
          level: 0.27,
          attack: 0.03,
          decay: 0.19,
          sustain: 0.38,
          release: 0.30,
          lpfCutoff: 0.62,
          hpfCutoff: 0.17,
          fat: true,
          fatVoiceCount: 3,
          fatBreadth: 0.61,
          fatDetune: 8
        }
      ],
      effects: {
        chorus: { rate1: 0.59, rate2: 0.71, depth: 0.009, mix: 0.52, waveform: 'triangle', enabled: true },
        compressor: { threshold: -18, knee: 6, ratio: 13, attack: 0.009, release: 0.11, enabled: true }
      }
    }
  }
];

export const enhancedPresetsGimini = [
  {
    name: "Retro Pulse Arp",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'pulse',
        bitDepth: 16,
        pulseWidth: 0.3,
        level: 0.9,
        attack: 0.001,
        decay: 0.1,
        sustain: 0.2,
        release: 0.15,
        lpfCutoff: 0.7,
        hpfCutoff: 0.1
      }],
      effects: {
        delay: { time: 0.15, feedback: 0.4, mix: 0.35, enabled: true }
      }
    }
  },
  {
    name: "Soft Triangle Chime",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 5,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        level: 0.8,
        attack: 0.01,
        decay: 0.3,
        sustain: 0.4,
        release: 0.8,
        lpfCutoff: 0.9,
        hpfCutoff: 0.15
      }],
      effects: {
        reverb: { mix: 0.45, decay: 3.0, enabled: true },
        chorus: { rate1: 0.5, rate2: 0.7, depth: 0.004, mix: 0.3, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "Layered Unison Saw",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'sawtooth',
          bitDepth: 32,
          level: 0.7,
          attack: 0.05,
          decay: 0.15,
          sustain: 0.8,
          release: 0.5,
          lpfCutoff: 0.8,
          hpfCutoff: 0.1,
          fat: true,
          fatVoiceCount: 5,
          fatBreadth: 0.3,
          fatDetune: 10
        },
        {
          type: 'sawtooth',
          bitDepth: 32,
          level: 0.5,
          attack: 0.05,
          decay: 0.15,
          sustain: 0.8,
          release: 0.5,
          lpfCutoff: 0.7,
          hpfCutoff: 0.1,
          fat: true,
          fatVoiceCount: 3,
          fatBreadth: 0.2,
          fatDetune: 15
        }
      ],
      effects: {
        delay: { time: 0.2, feedback: 0.2, mix: 0.25, enabled: true }
      }
    }
  },
  {
    name: "FM Metallic Hit",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 24,
        fmRatio: 8.1,
        fmDepth: 75,
        fmWaveform: 'square',
        fmFeedback: 55,
        level: 0.9,
        attack: 0.001,
        decay: 0.2,
        sustain: 0.0,
        release: 0.3,
        lpfCutoff: 0.9,
        hpfCutoff: 0.2
      }],
      effects: {
        reverb: { mix: 0.3, decay: 1.5, enabled: true }
      }
    }
  },
  {
    name: "PWM String Machine",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'pwm',
        bitDepth: 32,
        pulseWidth: 0.5,
        pwmRate: 0.5,
        pwmDepth: 0.3,
        level: 0.8,
        attack: 0.2,
        decay: 0.1,
        sustain: 0.9,
        release: 0.8,
        lpfCutoff: 0.7,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.4,
        fatDetune: 8
      }],
      effects: {
        chorus: { rate1: 0.3, rate2: 0.5, depth: 0.007, mix: 0.5, waveform: 'sine', enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Glitch Arp",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 8,
        byteBeatExpression: "(((t/t&63)+t&63/13&t)*t>>4)",
        level: 1.0,
        attack: 0.001,
        decay: 0.1,
        sustain: 0.3,
        release: 0.1,
        lpfCutoff: 0.8,
        hpfCutoff: 0.1
      }],
      effects: {
        delay: { time: 0.12, feedback: 0.5, mix: 0.4, enabled: true },
        reverb: { mix: 0.2, decay: 1.0, enabled: true }
      }
    }
  },
  {
    name: "Fat Square Bass",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 2,
      oscillators: [{
        type: 'pulse',
        bitDepth: 32,
        pulseWidth: 0.5,
        level: 0.9,
        attack: 0.01,
        decay: 0.2,
        sustain: 0.5,
        release: 0.1,
        lpfCutoff: 0.5,
        hpfCutoff: 0.05,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.3,
        fatDetune: 5
      }],
      effects: {
        compressor: {
          threshold: -22,
          knee: 8,
          ratio: 8,
          attack: 0.005,
          release: 0.15,
          enabled: true
        }
      }
    }
  },
  {
    name: "Dark PWM Bass",
    settings: {
      masterVolume: 0.78,
      defaultOctave: 2,
      oscillators: [{
        type: 'pwm',
        bitDepth: 24,
        pulseWidth: 0.65,
        pwmRate: 0.2,
        pwmDepth: 0.15,
        level: 1.0,
        attack: 0.015,
        decay: 0.3,
        sustain: 0.6,
        release: 0.2,
        lpfCutoff: 0.35,
        hpfCutoff: 0.05,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.1,
        fatDetune: 5
      }],
      effects: {
        compressor: {
          threshold: -24,
          knee: 8,
          ratio: 8,
          attack: 0.005,
          release: 0.15,
          enabled: true
        }
      },
      eq: [ // EQ for Dark Bass
        { frequency: 60, gain: 5 },
        { frequency: 170, gain: 3 },
        { frequency: 350, gain: -1 },
        { frequency: 1000, gain: -4 },
        { frequency: 3500, gain: -6 },
        { frequency: 10000, gain: -9 }
      ]
    }
  },
  {
    name: "Psytrance Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 5,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 32,
        level: 0.85,
        attack: 0.001,
        decay: 0.4,
        sustain: 0.1,
        release: 0.15,
        lpfCutoff: 0.65,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.3,
        fatDetune: 14
      }],
      effects: {
        delay: { time: 0.1875, feedback: 0.5, mix: 0.35, enabled: true }, // Dotted 8th note at 160 BPM
        reverb: { mix: 0.2, decay: 1.8, enabled: true }
      },
      eq: [ // EQ for Psy Lead
        { frequency: 60, gain: -5 }, 
        { frequency: 170, gain: -2 }, 
        { frequency: 350, gain: 0 },
        { frequency: 1000, gain: 3 }, 
        { frequency: 3500, gain: 5 }, 
        { frequency: 10000, gain: 4 }
      ]
    }
  },
  {
    name: "FM Pluck Echoes",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 3.0,
        fmDepth: 85,
        fmWaveform: 'sine',
        fmFeedback: 10,
        level: 0.9,
        attack: 0.001,
        decay: 0.2,
        sustain: 0.0,
        release: 0.05,
        lpfCutoff: 0.8,
        hpfCutoff: 0.1
      }],
      effects: {
        delay: { time: 0.375, feedback: 0.45, mix: 0.4, enabled: true }, // Dotted quarter note at 160 BPM
        reverb: { mix: 0.35, decay: 2.5, enabled: true }
      }
    }
  },
  {
    name: "Fat Triangle Flute",
    settings: {
      masterVolume: 0.75,
      defaultOctave: 5,
      oscillators: [{
        type: 'triangle',
        bitDepth: 32,
        level: 0.8,
        attack: 0.05,
        decay: 0.2,
        sustain: 0.6,
        release: 0.4,
        lpfCutoff: 0.7,
        hpfCutoff: 0.05,
        fat: true,
        fatVoiceCount: 3,
        fatBreadth: 0.15,
        fatDetune: 8
      }],
      effects: {
        reverb: { mix: 0.3, decay: 2.0, enabled: true },
        airPresence: { airAmount: 6, presenceAmount: 2, airFrequency: 11000, presenceFrequency: 3500, airQ: 1.0, enabled: true }
      }
    }
  },
  {
    name: "ByteBeat Arcade",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 8,
        byteBeatExpression: "t*(((t>>9|t>>13)&25&t>>6))", // Example Arcade sound
        level: 1.0,
        attack: 0.001,
        decay: 0.1,
        sustain: 0.0,
        release: 0.05,
        lpfCutoff: 1.0,
        hpfCutoff: 0.1
      }],
      effects: {
        delay: { time: 0.1, feedback: 0.2, mix: 0.15, enabled: true }
      }
    }
  },
  {
    name: "Octave Doubled Power",
    settings: {
        masterVolume: 0.7,
        defaultOctave: 4,
        oscillators: [{
            type: 'sawtooth',
            bitDepth: 32,
            level: 0.8,
            attack: 0.02,
            decay: 0.15,
            sustain: 0.7,
            release: 0.3,
            lpfCutoff: 0.75,
            hpfCutoff: 0.05,
            fat: true,
            fatVoiceCount: 3,
            fatBreadth: 0.3,
            fatDetune: 10
        }],
        effects: {
            compressor: {
                threshold: -18,
                knee: 12,
                ratio: 5,
                attack: 0.01,
                release: 0.18,
                enabled: true
            },
             airPresence: { airAmount: 4, presenceAmount: 6, airFrequency: 10000, presenceFrequency: 3000, airQ: 1, enabled: true }
        },
        octaveDoubler: {
            enabled: true,
            octavesUp: 1,
            octavesDown: 1,
            upVolume: 0.6,
            downVolume: 0.7
        },
        eq: [ // EQ for Power Lead
            { frequency: 60, gain: -3 },
            { frequency: 170, gain: 0 },
            { frequency: 350, gain: 2 },
            { frequency: 1000, gain: 4 },
            { frequency: 3500, gain: 3 },
            { frequency: 10000, gain: 1 }
        ]
    }
  },
  {
    name: "Moving Stereo Pad",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 4,
      oscillators: [{
        type: 'sine',
        bitDepth: 32,
        level: 0.75,
        attack: 0.6,
        decay: 0.4,
        sustain: 0.8,
        release: 1.8,
        lpfCutoff: 0.6,
        hpfCutoff: 0.1,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.4,
        fatDetune: 7
      }],
      effects: {
        doubler: {
          mix: 0.7,
          detune: 10,
          delay: 0.025,
          width: 1.1,
          positionX: 0, // Center X
          positionY: 0, // Center Y
          motionPath: 'infinity', // Use the infinity path
          motionSpeed: 0.5, // Adjust speed as desired
          voiceCount: 4,
          enabled: true
        },
        reverb: { mix: 0.5, decay: 4.5, enabled: true }
      }
    }
  },
  {
      name: "FM Glitch Machine",
      settings: {
          masterVolume: 0.7,
          defaultOctave: 4,
          oscillators: [{
              type: 'fm',
              bitDepth: 16,
              fmRatio: 0.7,
              fmDepth: 95,
              fmWaveform: 'square',
              fmFeedback: 65,
              level: 0.9,
              attack: 0.001,
              decay: 0.05,
              sustain: 0.0,
              release: 0.01,
              lpfCutoff: 0.9,
              hpfCutoff: 0.25
          }],
          effects: {
              delay: { time: 0.08, feedback: 0.6, mix: 0.4, enabled: true }
          },
          eq: [ // EQ for Glitch
              { frequency: 60, gain: -6 }, 
              { frequency: 170, gain: -3 }, 
              { frequency: 350, gain: 1 },
              { frequency: 1000, gain: 4 }, 
              { frequency: 3500, gain: 6 }, 
              { frequency: 10000, gain: 7 }
          ]
      }
  },
  
  {
    name: "Bright Stack Pad",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [
        {
          type: 'sine',
          bitDepth: 32,
          attack: 0.28,
          decay: 0.33,
          sustain: 0.7,
          release: 1.6,
          lpfCutoff: 0.7,
          hpfCutoff: 0.1,
          fat: true,
          fatVoiceCount: 4,
          fatBreadth: 0.27,
          fatDetune: 12
        },
        {
          type: 'triangle',
          bitDepth: 16,
          attack: 0.12,
          decay: 0.25,
          sustain: 0.45,
          release: 0.6,
          lpfCutoff: 0.83,
          hpfCutoff: 0.0
        }
      ],
      effects: {
        chorus: { rate1: 0.35, rate2: 0.7, depth: 0.007, mix: 0.5, waveform: 'sine', enabled: true },
        reverb: { mix: 0.7, decay: 4, enabled: true }
      }
    }
  },
  {
    name: "Reso Sweep Arp",
    settings: {
      masterVolume: 0.62,
      defaultOctave: 4,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 24,
        attack: 0.01,
        decay: 0.09,
        sustain: 0.4,
        release: 0.22,
        lpfCutoff: 0.55,
        hpfCutoff: 0.19
      }],
      effects: {
        sweep: { startFreq: 800, endFreq: 7500, duration: 2.5, resonance: 12, enabled: true },
        chorus: { rate1: 0.22, rate2: 0.45, depth: 0.009, mix: 0.32, waveform: 'sawtooth', enabled: true }
      }
    }
  },
  {
    name: "Wide FM EP",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 32,
        fmRatio: 2.0,
        fmDepth: 29,
        fmWaveform: 'triangle',
        fmFeedback: 8,
        level: 1.0,
        attack: 0.02,
        decay: 0.23,
        sustain: 0.3,
        release: 0.3,
        lpfCutoff: 0.85,
        hpfCutoff: 0.09,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.31,
        fatDetune: 9
      }],
      effects: {
        chorus: { rate1: 0.6, rate2: 0.5, depth: 0.012, mix: 0.33, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.2, decay: 2.4, enabled: true }
      }
    }
  },
  {
    name: "Wind FX",
    settings: {
      masterVolume: 0.55,
      defaultOctave: 1,
      oscillators: [{
        type: 'noise',
        noiseType: 'pink',
        bitDepth: 16,
        attack: 0.9,
        decay: 1.2,
        sustain: 0.5,
        release: 2.0,
        lpfCutoff: 0.33,
        hpfCutoff: 0.17
      }],
      effects: {
        reverb: { mix: 0.6, decay: 6, enabled: true }
      }
    }
  },
  {
    name: "Chippy Melody",
    settings: {
      masterVolume: 0.80,
      defaultOctave: 5,
      oscillators: [{
        type: 'pulse',
        bitDepth: 8,
        pulseWidth: 0.25,
        attack: 0.04,
        decay: 0.08,
        sustain: 0.15,
        release: 0.04,
        lpfCutoff: 0.85,
        hpfCutoff: 0.18
      }],
      effects: {
        delay: { time: 0.14, feedback: 0.25, mix: 0.28, enabled: true }
      }
    }
  },
  {
    name: "Buzzy Sync Lead",
    settings: {
      masterVolume: 0.7,
      defaultOctave: 5,
      oscillators: [{
        type: 'sawtooth',
        bitDepth: 24,
        attack: 0.01,
        decay: 0.11,
        sustain: 0.3,
        release: 0.18,
        lpfCutoff: 1,
        hpfCutoff: 0.15,
        fat: true,
        fatVoiceCount: 6,
        fatBreadth: 0.46,
        fatDetune: 16
      }],
      effects: {
        flange: { delay: 0.005, feedback: 0.53, rate: 0.25, depth: 0.0027, waveform: 'sawtooth', enabled: true }
      }
    }
  },
  {
    name: "8bit Perc FX",
    settings: {
      masterVolume: 0.8,
      defaultOctave: 2,
      oscillators: [{
        type: 'bytebeat',
        bitDepth: 8,
        byteBeatExpression: "t*(((t>>9|t>>13)&25&t>>6))",
        attack: 0.001,
        decay: 0.12,
        sustain: 0.0,
        release: 0.032,
        lpfCutoff: 1,
        hpfCutoff: 0.18
      }],
    }
  },
  {
    name: "Lush Analog Stack",
    settings: {
      masterVolume: 0.66,
      defaultOctave: 3,
      oscillators: [
        {
          type: 'sawtooth',
          bitDepth: 24,
          attack: 0.13,
          decay: 0.24,
          sustain: 0.75,
          release: 1.18,
          lpfCutoff: 0.6,
          hpfCutoff: 0,
          fat: true,
          fatVoiceCount: 6,
          fatBreadth: 0.33,
          fatDetune: 18
        },
        {
          type: 'triangle',
          bitDepth: 32,
          attack: 0.16,
          decay: 0.18,
          sustain: 0.5,
          release: 0.62,
          lpfCutoff: 0.88,
          hpfCutoff: 0.09
        }
      ],
      effects: {
        chorus: { rate1: 0.52, rate2: 0.74, depth: 0.009, mix: 0.41, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.7, decay: 4.2, enabled: true }
      }
    }
  },
  {
    name: "Noise Sweep Drop",
    settings: {
      masterVolume: 0.6,
      defaultOctave: 4,
      oscillators: [{
        type: 'noise',
        noiseType: 'pink',
        bitDepth: 16,
        attack: 0.08,
        decay: 0.5,
        sustain: 0.05,
        release: 0.2,
        lpfCutoff: 1.0,
        hpfCutoff: 0.01
      }],
      effects: {
        sweep: { startFreq: 10000, endFreq: 200, duration: 2, resonance: 15, enabled: true },
        reverb: { mix: 0.23, decay: 2.2, enabled: true }
      }
    }
  },
  {
    name: "Phased Funk",
    settings: {
      masterVolume: 0.79,
      defaultOctave: 3,
      oscillators: [{
        type: 'square',
        bitDepth: 24,
        attack: 0.07,
        decay: 0.17,
        sustain: 0.4,
        release: 0.21,
        lpfCutoff: 0.68,
        hpfCutoff: 0.0,
        fat: true,
        fatVoiceCount: 4,
        fatBreadth: 0.23,
        fatDetune: 13
      }],
      effects: {
        flange: { delay: 0.008, feedback: 0.78, rate: 0.4, depth: 0.0043, waveform: 'triangle', enabled: true },
        chorus: { rate1: 0.51, rate2: 1.0, depth: 0.009, mix: 0.2, waveform: 'triangle', enabled: true }
      }
    }
  },
  {
    name: "Pulse Pluck Delay",
    settings: {
      masterVolume: 0.63,
      defaultOctave: 7,
      oscillators: [{
        type: 'pulse',
        bitDepth: 16,
        pulseWidth: 0.39,
        attack: 0.002,
        decay: 0.06,
        sustain: 0.1,
        release: 0.037,
        lpfCutoff: 1,
        hpfCutoff: 0.22
      }],
      effects: {
        delay: { time: 0.19, feedback: 0.13, mix: 0.18, enabled: true }
      }
    }
  },
  {
    name: "Epic FM Stack",
    settings: {
      masterVolume: 0.71,
      defaultOctave: 3,
      oscillators: [
        {
          type: 'fm',
          bitDepth: 24,
          fmRatio: 1.5,
          fmDepth: 34,
          fmWaveform: 'triangle',
          fmFeedback: 8,
          level: 0.85,
          attack: 0.11,
          decay: 0.22,
          sustain: 0.25,
          release: 0.84,
          lpfCutoff: 0.39,
          hpfCutoff: 0.09,
          fat: true,
          fatVoiceCount: 4,
          fatBreadth: 0.19,
          fatDetune: 7
        }
      ],
      effects: {
        compressor: { threshold: -17, knee: 6, ratio: 6, attack: 0.012, release: 0.11, enabled: true },
        chorus: { rate1: 0.3, rate2: 0.8, depth: 0.011, mix: 0.19, waveform: 'triangle', enabled: true }
      }
    }
  },
  {
    name: "Mono PWM Lead",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 5,
      oscillators: [{
        type: 'pwm',
        bitDepth: 16,
        pulseWidth: 0.41,
        pwmRate: 9,
        pwmDepth: 0.17,
        attack: 0.01,
        decay: 0.07,
        sustain: 0.38,
        release: 0.2,
        lpfCutoff: 0.96,
        hpfCutoff: 0.13
      }],
      effects: {
        reverb: { mix: 0.19, decay: 1.3, enabled: true }
      }
    }
  },
  {
    name: "Super Wide Strings",
    settings: {
      masterVolume: 0.64,
      defaultOctave: 3,
      oscillators: [
        {
          type: 'triangle',
          bitDepth: 32,
          attack: 0.28,
          decay: 0.18,
          sustain: 0.76,
          release: 1.3,
          lpfCutoff: 0.8,
          hpfCutoff: 0.09,
          fat: true,
          fatVoiceCount: 6,
          fatBreadth: 0.51,
          fatDetune: 17
        }
      ],
      effects: {
        chorus: { rate1: 0.32, rate2: 0.73, depth: 0.011, mix: 0.56, waveform: 'triangle', enabled: true },
        reverb: { mix: 0.75, decay: 6, enabled: true }
      }
    }
  },
  {
    name: "Digital Detune FM",
    settings: {
      masterVolume: 0.65,
      defaultOctave: 4,
      oscillators: [{
        type: 'fm',
        bitDepth: 16,
        fmRatio: 1.3,
        fmDepth: 33,
        fmWaveform: 'square',
        fmFeedback: 16,
        level: 0.97,
        attack: 0.09,
        decay: 0.17,
        sustain: 0.32,
        release: 0.15,
        lpfCutoff: 0.74,
        hpfCutoff: 0.17,
        fat: true,
        fatVoiceCount: 5,
        fatBreadth: 0.13,
        fatDetune: 7
      }],
      effects: {
        reverb: { mix: 0.12, decay: 0.82, enabled: true }
      }
    }
  }
];

// Add the PWM presets to the enhancedPresets array
export const enhancedPresetsUpdated = [
  ...enhancedPresets,
  ...fmPresets,
  ...pwmPresets,
  ...fatPresets,
  ...extraPresets,
  ...enhancedPresetsGimini
];

// Add EQ presets to each preset
export function addEQPresetsToLibrary(presets) {
  // Default flat EQ preset
  const flatEQ = [
    { frequency: 60, gain: 0 },
    { frequency: 170, gain: 0 },
    { frequency: 350, gain: 0 },
    { frequency: 1000, gain: 0 },
    { frequency: 3500, gain: 0 },
    { frequency: 10000, gain: 0 }
  ];
  
  // Custom EQ presets for certain sounds
  const eqPresets = {
    "Analog Lead": [
      { frequency: 60, gain: 3 },
      { frequency: 170, gain: 1 },
      { frequency: 350, gain: 0 },
      { frequency: 1000, gain: 2 },
      { frequency: 3500, gain: 4 },
      { frequency: 10000, gain: 3 }
    ],
    "Warm Pad": [
      { frequency: 60, gain: 2 },
      { frequency: 170, gain: 1 },
      { frequency: 350, gain: -1 },
      { frequency: 1000, gain: -2 },
      { frequency: 3500, gain: 0 },
      { frequency: 10000, gain: -3 }
    ],
    "8-bit Game": [
      { frequency: 60, gain: -4 },
      { frequency: 170, gain: 2 },
      { frequency: 350, gain: 4 },
      { frequency: 1000, gain: 0 },
      { frequency: 3500, gain: 2 },
      { frequency: 10000, gain: 5 }
    ],
    "Brass Section": [
      { frequency: 60, gain: -2 },
      { frequency: 170, gain: 0 },
      { frequency: 350, gain: 4 },
      { frequency: 1000, gain: 3 },
      { frequency: 3500, gain: -1 },
      { frequency: 10000, gain: -4 }
    ],
    "Lo-Fi Piano": [
      { frequency: 60, gain: 1 },
      { frequency: 170, gain: 0 },
      { frequency: 350, gain: 2 },
      { frequency: 1000, gain: -2 },
      { frequency: 3500, gain: -3 },
      { frequency: 10000, gain: -6 }
    ],
    "Retro Pulse Arp": [
      { frequency: 60, gain: 0 },
      { frequency: 170, gain: 1 },
      { frequency: 350, gain: 3 },
      { frequency: 1000, gain: 2 },
      { frequency: 3500, gain: 0 },
      { frequency: 10000, gain: -2 }
    ],
    "FM Metallic Hit": [
      { frequency: 60, gain: -6 },
      { frequency: 170, gain: -3 },
      { frequency: 350, gain: 1 },
      { frequency: 1000, gain: 4 },
      { frequency: 3500, gain: 6 },
      { frequency: 10000, gain: 5 }
    ],
    "Dark PWM Bass": [
        { frequency: 60, gain: 5 },
        { frequency: 170, gain: 3 },
        { frequency: 350, gain: -1 },
        { frequency: 1000, gain: -4 },
        { frequency: 3500, gain: -6 },
        { frequency: 10000, gain: -9 }
    ],
    "Psytrance Lead": [
        { frequency: 60, gain: -5 }, 
        { frequency: 170, gain: -2 }, 
        { frequency: 350, gain: 0 },
        { frequency: 1000, gain: 3 }, 
        { frequency: 3500, gain: 5 }, 
        { frequency: 10000, gain: 4 }
    ],
    "Octave Doubled Power": [
        { frequency: 60, gain: -3 }, 
        { frequency: 170, gain: 0 }, 
        { frequency: 350, gain: 2 },
        { frequency: 1000, gain: 4 }, 
        { frequency: 3500, gain: 3 }, 
        { frequency: 10000, gain: 1 }
    ],
    "FM Glitch Machine": [
        { frequency: 60, gain: -6 }, 
        { frequency: 170, gain: -3 }, 
        { frequency: 350, gain: 1 },
        { frequency: 1000, gain: 4 }, 
        { frequency: 3500, gain: 6 }, 
        { frequency: 10000, gain: 7 }
    ]
  };
  
  // Apply EQ presets to each preset
  presets.forEach(preset => {
    // Ensure all effect objects have the 'enabled' property explicitly set
    if (preset.settings.effects) {
      Object.keys(preset.settings.effects).forEach(effectName => {
        // Make sure the enabled flag is set explicitly (not undefined)
        if (preset.settings.effects[effectName].enabled === undefined) {
          preset.settings.effects[effectName].enabled = true;
        }
      });
    }
    
    // Use custom EQ preset if available, otherwise use the flat preset
    preset.settings.eq = eqPresets[preset.name] || flatEQ;
  });
  
  return presets;
}

// Add new presets
export const enhancedPresetsNew = [
  {
    name: "Classic Piano",
    settings: {
        masterVolume: 0.8,
        defaultOctave: 4,
        oscillators: [{
            type: 'sampler',
            sample: 'Piano_C1_ff.flac',
            sampleRootNote: 'C1',
            level: 1.0,
            attack: 0.01,
            decay: 1.0,
            sustain: 0.7,
            release: 0.5,
            lpfCutoff: 1,
            hpfCutoff: 0
        }],
        effects: {
            reverb: { mix: 0.2, decay: 2.0, enabled: true }
        }
    }
  },
  {
    name: "Ethereal Harp",
    settings: {
        masterVolume: 0.7,
        defaultOctave: 5,
        oscillators: [{
            type: 'sampler',
            sample: 'EWHarp_Normal_C4_v3.flac',
            sampleRootNote: 'C4',
            level: 0.9,
            attack: 0.01,
            decay: 1.5,
            sustain: 0.5,
            release: 1.0,
            lpfCutoff: 0.9,
            hpfCutoff: 0.1
        }],
        effects: {
            reverb: { mix: 0.5, decay: 4.0, enabled: true },
            chorus: { rate1: 0.4, rate2: 0.6, depth: 0.005, mix: 0.3, waveform: 'sine', enabled: true }
        }
    }
  },
  {
    name: "Vibraphone",
    settings: {
        masterVolume: 0.75,
        defaultOctave: 4,
        oscillators: [{
            type: 'sampler',
            sample: 'Vibraphone_hard_C3_v2.flac',
            sampleRootNote: 'C3',
            level: 1.0,
            attack: 0.01,
            decay: 2.0,
            sustain: 0.0,
            release: 1.5,
            lpfCutoff: 1.0,
            hpfCutoff: 0.05
        }],
        effects: {
            tremolo: { rate: 3, depth: 0.3, waveform: 'sine', enabled: true }
        }
    }
  },
  {
    name: "Glockenspiel",
    settings: {
        masterVolume: 0.8,
        defaultOctave: 6,
        oscillators: [{
            type: 'sampler',
            sample: 'glockenspiel_loud_C5_01.flac',
            sampleRootNote: 'C5',
            level: 0.9,
            attack: 0.01,
            decay: 1.5,
            sustain: 0.2,
            release: 1.0,
            lpfCutoff: 1.0,
            hpfCutoff: 0.1
        }],
        effects: {
            airPresence: { airAmount: 7, presenceAmount: 5, airFrequency: 12000, presenceFrequency: 4500, airQ: 1.2, enabled: true }
        }
    }
  }
];

// Combine all presets
export const allPresets = [...enhancedPresetsUpdated, ...enhancedPresetsNew];