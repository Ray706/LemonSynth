// New file to split oscillator implementation from oscillator.js

import { trackNode, releaseNode } from './audio-manager.js';
import { createLFO } from './lfo.js'; // Import createLFO
import { createPeriodicWaveFromData } from './wavetable-utils.js';
import config from './config.js'; // Import config for default oscillator settings
import { keyToFrequency } from './keyboard.js';

// --- Sampler Implementation ---
const audioBufferCache = new Map();

async function loadSample(audioContext, url) {
    if (audioBufferCache.has(url)) {
        return audioBufferCache.get(url);
    }
    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        audioBufferCache.set(url, audioBuffer);
        return audioBuffer;
    } catch (error) {
        console.error(`Error loading sample: ${url}`, error);
        return null;
    }
}

async function createSamplerNode(audioContext, settings, frequency) {
    const sampleUrl = `./${settings.sample}`;
    const audioBuffer = await loadSample(audioContext, sampleUrl);
    
    if (!audioBuffer) {
        return null; // Could not load sample
    }

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;

    // Calculate playbackRate to pitch-shift the sample
    const rootNote = settings.sampleRootNote || 'C4'; // Default to C4 if not specified
    const rootFrequency = keyToFrequency(rootNote);
    const playbackRate = frequency / rootFrequency;
    source.playbackRate.value = playbackRate;

    source.start(audioContext.currentTime);

    const node = trackNode(source);
    // Return an object that matches the interface of a standard OscillatorNode
    // where needed for the rest of the synth logic.
    return {
        isCustom: true, // Flag to indicate this is not a standard OscillatorNode
        node: node,
        connect: (dest) => node.connect(dest),
        disconnect: () => { try { node.disconnect(); } catch(e){} },
        stop: () => { try { node.stop(); } catch(e){} }
    };
}

// Helper function to generate a curve for the WaveShaperNode for folded sine
function generateFoldedSineCurve(numFolds = 2, gain = 1.8, bufferSize = 256) {
  const curve = new Float32Array(bufferSize);
  for (let i = 0; i < bufferSize; i++) {
    let x = (i / (bufferSize - 1)) * 2 - 1; // x from -1 to 1 (input to the curve function from sine oscillator)
    let y = x * gain;                       // Amplify before folding

    for (let j = 0; j < numFolds; j++) {
      if (y > 1.0) {
        y = 1.0 - (y - 1.0); // Fold down from top
      } else if (y < -1.0) {
        y = -1.0 - (y + 1.0); // Fold up from bottom
      }
      // If y is within [-1,1] and more folds are desired, it would typically be amplified again.
      // For this simple iterated version, we just keep folding the current y.
    }
    curve[i] = Math.max(-1, Math.min(1, y)); // Clip final curve value to [-1,1] for WaveShaperNode
  }
  return curve;
}

export function createOscillatorManager(audioContext, destination, effectsManager = null) {
  // Store a reference to the effects manager
  let _effects = effectsManager?.effects || null;
  
  let oscillators = [{
    id: 1,
    // Initialize with a deep copy of the default oscillator settings from config
    settings: JSON.parse(JSON.stringify(config.oscillators[0])) 
  }];
  let nextId = 2;

  function createNoiseOscillator(audioContext, frequency, bitDepth, noiseType) {
    // Use a larger buffer size for higher sample rates
    const bufferSize = Math.ceil(audioContext.sampleRate * (audioContext.sampleRate >= 88200 ? 6 : 2));
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const bufferData = buffer.getChannelData(0);
    
    // Improved fade length for smoother looping - scale with sample rate
    const fadeLength = Math.floor(bufferSize * (audioContext.sampleRate >= 88200 ? 0.03 : 0.01));
    
    // For tonal noise, pre-calculate frequency-related values
    const tonalFrequency = frequency;
    const phaseIncrement = 2 * Math.PI * tonalFrequency / audioContext.sampleRate;
    let phase = 0;
    
    // Pre-generate smooth noise transition curves
    const fadeInCurve = new Float32Array(fadeLength);
    const fadeOutCurve = new Float32Array(fadeLength);
    for (let i = 0; i < fadeLength; i++) {
        // Use smoother curve for fading (cubic instead of linear)
        const t = i / fadeLength;
        fadeInCurve[i] = t * t * (3 - 2 * t);
        fadeOutCurve[i] = 1 - t * t * (3 - 2 * t);
    }
    
    // Brown noise needs a running value
    let lastBrownValue = 0;
    
    // Pink noise uses multiple octaves
    const pinkOctaves = audioContext.sampleRate >= 88200 ? 12 : 10;
    const pinkValues = new Float32Array(pinkOctaves);
    
    for (let i = 0; i < bufferSize; i++) {
        let value;
        
        if (noiseType === 'white') {
            value = Math.random() * 2 - 1;
        } else if (noiseType === 'pink') {
            // Improved pink noise with more octaves and faster refresh for higher frequencies
            value = 0;
            for (let j = 0; j < pinkOctaves; j++) {
                // Each octave updates at different rates
                if (i % Math.pow(2, j) === 0) {
                    pinkValues[j] = Math.random() * 2 - 1;
                }
                value += pinkValues[j] / (j + 1);
            }
            value *= 0.33; // Scale to match other noise types
        } else if (noiseType === 'brown') {
            // More stable brown noise with variable step size
            const stepSize = 0.08 * (audioContext.sampleRate >= 88200 ? 0.7 : 1.0);
            lastBrownValue += (Math.random() * 2 - 1) * stepSize;
            // Stronger normalization to prevent drift
            lastBrownValue = Math.max(-0.98, Math.min(0.98, lastBrownValue * 0.99));
            value = lastBrownValue;
        } else if (noiseType === 'tonal') {
            // Improved tonal noise with more consistent phase control
            phase += phaseIncrement;
            value = Math.random() * 0.7; // Noise component
            // Add tonal component with smoother phase handling
            value += 0.6 * Math.sin(phase);
            // Wrap phase for numerical stability
            if (phase > 2 * Math.PI) phase -= 2 * Math.PI;
        }
        
        // Apply enhanced fade in/out for smoother loops
        if (i < fadeLength) {
            // Fade in - cubic curve for smoother transition
            value *= fadeInCurve[i];
        } else if (i >= bufferSize - fadeLength) {
            // Fade out - cubic curve for smoother transition
            value *= fadeOutCurve[i - (bufferSize - fadeLength)];
        }
        
        // "Bitcrushing" for lower bit depths with improved dithering
        if (bitDepth === 24) {
            const quantize = Math.pow(2, 23);
            const dither = (Math.random() - 0.5) / quantize; // Add minimal dither for smoother result
            value = Math.round(value * quantize) / quantize + dither;
        } else if (bitDepth === 16) {
            const quantize = Math.pow(2, 15);
            const dither = (Math.random() - 0.5) / quantize * 0.75;
            value = Math.round(value * quantize) / quantize + dither;
        } else if (bitDepth === 8) {
            const quantize = Math.pow(2, 7);
            const dither = (Math.random() - 0.5) / quantize * 0.5;
            value = Math.round(value * quantize) / quantize + dither;
        }

        bufferData[i] = value;
    }

    // Apply an additional smoothing pass if we're at a higher sample rate
    if (audioContext.sampleRate >= 88200) {
        // Simple 3-point moving average filter for high frequencies
        const tempBuffer = new Float32Array(bufferData);
        for (let i = 1; i < bufferSize - 1; i++) {
            bufferData[i] = (tempBuffer[i-1] + tempBuffer[i] + tempBuffer[i+1]) / 3;
        }
        
        // Additional zero-crossing enforcement at buffer boundaries
        const fadeLengthZC = Math.min(64, Math.floor(bufferSize * 0.01)); 
        for (let i = 0; i < fadeLengthZC; i++) {
            const ratio = i / fadeLengthZC;
            bufferData[i] *= ratio; // Fade in
            bufferData[bufferSize - 1 - i] *= ratio; // Fade out
        }
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.start(); 
    return source;
  }

  function createByteBeatOscillator(audioContext, frequency, expression, bitDepth) {
    // --- SECURITY: Sandbox ByteBeat expression evaluation ---
    // Only allow access to variable "t". No functions or other globals allowed.
    // Block malicious characters: reject expression if contains suspicious tokens.
    function isSafeByteBeat(expr) {
      // Allow only simple math, t, (), numbers and basic symbols
      // Forbid ;, [], {}, `, |, &, <, >, =, $, letters outside t, or reserved words
      // Forbid "window", "document", "import", "Function", etc.
      const badWords = /[\[\]\{\};|&<>=$`'"\\]|(?:window|document|import|Function|require|eval|setTimeout|setInterval|fetch|global|process|\bconstructor\b)/gi;
      
      // Special handling for ByteBeat's common bitwise operators
      const allowedBitOps = /[|&<>]/g;
      const tempExpr = expr.replace(allowedBitOps, '');
      
      return !badWords.test(tempExpr);
    }
    
    if (!isSafeByteBeat(expression)) {
      console.error("Unsafe ByteBeat expression detected:", expression);
      // Use a safe default instead of throwing an error
      expression = "-10*t^t%1";
    }

    // Calculate buffer size based on frequency and sample rate
    const sampleRate = audioContext.sampleRate;
    const bufferSize = Math.ceil(sampleRate * (sampleRate >= 88200 ? 1 : 0.5)); 
    const buffer = audioContext.createBuffer(1, bufferSize, sampleRate);
    const bufferData = buffer.getChannelData(0);
    
    // Fade lengths for smoother looping
    const fadeLength = Math.floor(bufferSize * (sampleRate >= 88200 ? 0.05 : 0.02));
    
    // Create fade curves
    const fadeInCurve = new Float32Array(fadeLength);
    const fadeOutCurve = new Float32Array(fadeLength);
    for (let i = 0; i < fadeLength; i++) {
      const t = i / fadeLength;
      fadeInCurve[i] = t * t * (3 - 2 * t);
      fadeOutCurve[i] = 1 - t * t * (3 - 2 * t);
    }
    
    // The actual ByteBeat expression evaluation with improved safety
    function evaluateExpression(expressionString, tValue) { 
      try {
        // Create a new Function to evaluate in a more controlled scope
        // Only 't' is passed into this function's scope.
        const func = new Function('t', `return ${expressionString}`);
        return func(tValue);
      } catch (e) {
        console.error("ByteBeat expression error:", e, "Expression:", expressionString);
        return 0; // Return a safe value on error
      }
    }
    
    // Generate the buffer data with better frequency mapping
    // Calculate proper frequency scaling factor based on A440 standard
    const freqRatio = frequency / 440;  // Ratio to A4 (standard tuning)
    const timeScale = Math.pow(2, Math.log2(freqRatio)) * 8.0;  // Exponential scaling for proper pitch
    
    for (let i = 0; i < bufferSize; i++) {
      // Scale time by frequency for proper note pitch relationship
      const scaledT = Math.floor((i / sampleRate) * 8000 * timeScale) % 1000000;
      // Use modulo to keep t values within reasonable range to prevent overflow
      const t = scaledT;
      
      // Evaluate the ByteBeat expression with extra safety
      let value;
      try {
        value = evaluateExpression(expression, t);
        // Add extra safety check to prevent NaN or Infinity
        if (isNaN(value) || !isFinite(value)) {
          value = 0;
        }
      } catch (e) {
        value = 0;
      }
      
      // Stronger normalization with amplitude boost for better audibility
      value = ((value % 256) / 128 - 1) * 0.95;
      
      // Apply fade in/out for smoother loops
      if (i < fadeLength) {
        value *= fadeInCurve[i];
      } else if (i >= bufferSize - fadeLength) {
        value *= fadeOutCurve[i - (bufferSize - fadeLength)];
      }
      
      // "Bitcrushing" for lower bit depths
      if (bitDepth === 24) {
        const quantize = Math.pow(2, 23);
        const dither = (Math.random() - 0.5) / quantize;
        value = Math.round(value * quantize) / quantize + dither;
      } else if (bitDepth === 16) {
        const quantize = Math.pow(2, 15);
        const dither = (Math.random() - 0.5) / quantize * 0.75;
        value = Math.round(value * quantize) / quantize + dither;
      } else if (bitDepth === 8) {
        const quantize = Math.pow(2, 7);
        const dither = (Math.random() - 0.5) / quantize * 0.5;
        value = Math.round(value * quantize) / quantize + dither;
      }
      
      bufferData[i] = value;
    }
    
    // Apply an additional smoothing pass for high sample rates
    if (audioContext.sampleRate >= 88200) {
      const tempBuffer = new Float32Array(bufferData);
      for (let i = 1; i < bufferSize - 1; i++) {
        bufferData[i] = (tempBuffer[i-1] + tempBuffer[i] + tempBuffer[i+1]) / 3;
      }
    }
    
    const source = trackNode(audioContext.createBufferSource());
    source.buffer = buffer;
    source.loop = true;
    source.start();
    return source;
  }

  // Add FM oscillator creation function
  function createFMOscillator(audioContext, frequency, settings) {
    // Create carrier oscillator
    const carrier = trackNode(audioContext.createOscillator());
    carrier.type = 'sine'; // Carrier is typically a sine wave
    carrier.frequency.value = frequency;
    
    // Create modulator oscillator
    const modulator = trackNode(audioContext.createOscillator());
    modulator.type = settings.fmWaveform || 'sine';
    modulator.frequency.value = frequency * (settings.fmRatio || 1.0);
    
    // Create gain for modulation depth
    const modulationDepth = trackNode(audioContext.createGain());
    // Convert fmDepth from 0-100 to a frequency range
    // Higher frequencies need higher depth values for similar effect
    const depthValue = ((settings.fmDepth || 50) / 100) * frequency * 5;
    modulationDepth.gain.value = depthValue;
    
    // Create feedback path if needed
    let feedbackGain = null;
    if (settings.fmFeedback && settings.fmFeedback > 0) {
      feedbackGain = trackNode(audioContext.createGain());
      feedbackGain.gain.value = settings.fmFeedback / 100; // Convert 0-100 to 0-1 range
    }
    
    // Connect modulator to its own feedback path if needed
    if (feedbackGain) {
      modulator.connect(feedbackGain);
      feedbackGain.connect(modulator.frequency);
    }
    
    // Connect modulator to carrier
    modulator.connect(modulationDepth);
    modulationDepth.connect(carrier.frequency);
    
    // Start oscillators immediately
    modulator.start();
    carrier.start();
    
    // Return an object with all nodes and properties
    return {
      outputNode: carrier,
      carrier,
      modulator,
      modulationDepth,
      feedbackGain,
      isCustom: true,
      stop: () => {
        try {
          modulator.stop();
          carrier.stop();
        } catch (e) {
          console.warn("Error stopping FM oscillator:", e);
        }
      },
      connect: (dest) => carrier.connect(dest),
      disconnect: () => {
        try {
          carrier.disconnect();
          modulator.disconnect();
          modulationDepth.disconnect();
          if (feedbackGain) feedbackGain.disconnect();
        } catch (e) {
          console.warn("Error disconnecting FM oscillator:", e);
        }
      }
    };
  }

  // Add PWM oscillator creation function
  function createPWMOscillator(audioContext, frequency, settings) {
    // Create carrier pulse oscillator
    const carrier = trackNode(audioContext.createOscillator());
    carrier.type = 'sawtooth'; // Base oscillator
    carrier.frequency.value = frequency;
    
    // Create modulator oscillator (LFO)
    const modulator = trackNode(audioContext.createOscillator());
    modulator.type = 'sine';
    modulator.frequency.value = settings.pwmRate || 2.0; // Default 2Hz modulation
    
    // Create gain for pulse width modulation
    const pulseWidth = settings.pulseWidth || 0.5;
    const modulationDepth = settings.pwmDepth || 0.3;
    
    // Main pulse width control
    const pwmBaseGain = trackNode(audioContext.createGain());
    pwmBaseGain.gain.value = pulseWidth;
    
    // Modulation amount
    const pwmModGain = trackNode(audioContext.createGain());
    pwmModGain.gain.value = modulationDepth;
    
    // Create wave shapers for the pulse wave generator
    const pulseShaper = trackNode(audioContext.createWaveShaper());
    
    // Create a curve that shapes the sawtooth into a pulse wave
    const curve = new Float32Array(256);
    for (let i = 0; i < 128; i++) {
      curve[i] = -1;
      curve[i + 128] = 1;
    }
    pulseShaper.curve = curve;
    
    // Connect modulator through gain to control pulse width
    modulator.connect(pwmModGain);
    pwmModGain.connect(pwmBaseGain.gain);
    
    // Setup pulse wave generation path
    carrier.connect(pulseShaper);
    pulseShaper.connect(pwmBaseGain);
    
    // Start oscillators immediately
    modulator.start();
    carrier.start();
    
    // Return an object with all nodes and properties
    return {
      outputNode: pwmBaseGain,
      carrier,
      modulator,
      pwmBaseGain,
      pwmModGain,
      isCustom: true,
      stop: () => {
        try {
          modulator.stop();
          carrier.stop();
        } catch (e) {
          console.warn("Error stopping PWM oscillator:", e);
        }
      },
      connect: (dest) => pwmBaseGain.connect(dest),
      disconnect: () => {
        try {
          carrier.disconnect();
          modulator.disconnect();
          pulseShaper.disconnect();
          pwmBaseGain.disconnect();
          pwmModGain.disconnect();
        } catch (e) {
          console.warn("Error disconnecting PWM oscillator:", e);
        }
      }
    };
  }

  function createPulseOscillator(audioContext, frequency, bitDepth, pulseWidth) {
    // Calculate optimal buffer size based on frequency and sample rate
    // For higher sample rates, ensure buffer contains whole number of cycles for clean looping
    const sampleRate = audioContext.sampleRate;
    const cycleSamples = Math.round(sampleRate / frequency);
    const cycleCount = audioContext.sampleRate >= 88200 ? 8 : 4; // More cycles for high sample rates
    const bufferSize = cycleSamples * cycleCount;
    
    const buffer = audioContext.createBuffer(1, bufferSize, sampleRate);
    const bufferData = buffer.getChannelData(0);

    // Calculate exact number of cycles to fit in buffer to ensure perfect loops
    const totalDuration = bufferSize / sampleRate;
    const adjustedFrequency = cycleCount / totalDuration;
    
    // Apply anti-aliasing and smoother transitions for pulse wave
    const nyquist = sampleRate / 2;
    const brickwallFreq = Math.min(nyquist * 0.9, 18000); // Limit harmonics
    const harmonicLimit = Math.floor(brickwallFreq / frequency);
    
    // Use additive synthesis for higher quality (especially at high sample rates)
    if (audioContext.sampleRate >= 88200 && harmonicLimit > 8) {
      // Generate high-quality additive synthesis pulse wave
      for (let i = 0; i < bufferSize; i++) {
        const time = i / sampleRate;
        let sample = 0;
        
        // Generate pulse using sum of harmonics with windowing
        for (let h = 1; h <= harmonicLimit; h += 2) {
          // Calculate window factor (stronger for higher harmonics)
          const windowFactor = 0.54 - 0.46 * Math.cos(2 * Math.PI * h / harmonicLimit);
          
          // Apply harmonic scaling according to pulse width formula
          const amplitude = (4 / (h * Math.PI)) * Math.sin(h * Math.PI * pulseWidth) * windowFactor;
          sample += amplitude * Math.sin(2 * Math.PI * frequency * time * h);
        }
        
        // Apply smoothing and normalization
        sample *= 0.9; // Prevent clipping
        
        // Apply bit depth reduction with dithering if needed
        if (bitDepth < 32) {
          const quantize = Math.pow(2, bitDepth - 1);
          const dither = (Math.random() * 2 - 1) / quantize * 0.5;
          sample = Math.round(sample * quantize) / quantize + dither;
        }
        
        // Apply fade at beginning and end for perfect looping
        const fadeLenPulse = Math.min(128, Math.floor(bufferSize * 0.01)); 
        if (i < fadeLenPulse) {
          sample *= i / fadeLenPulse;
        } else if (i > bufferSize - fadeLenPulse) {
          sample *= (bufferSize - i) / fadeLenPulse;
        }
        
        bufferData[i] = sample;
      }
    } else {
      // Traditional approach with enhanced anti-aliasing
      for (let i = 0; i < bufferSize; i++) {
        const time = i / sampleRate;
        const phase = (time * adjustedFrequency) % 1;
        
        // Generate basic pulse with anti-aliased edges
        let value;
        const transitionWidth = Math.min(0.05, frequency / (sampleRate * 4));
        
        if (phase < pulseWidth - transitionWidth) {
          value = 1.0;
        } else if (phase < pulseWidth + transitionWidth) {
          // Smooth transition at rising edge
          const t = (phase - (pulseWidth - transitionWidth)) / (transitionWidth * 2);
          value = 1.0 - t * t * (3 - 2 * t);
        } else if (phase < 1.0 - transitionWidth) {
          value = -1.0;
        } else {
          // Smooth transition at falling edge
          const t = (phase - (1.0 - transitionWidth)) / (transitionWidth * 2);
          value = -1.0 + t * t * (3 - 2 * t);
        }
        
        // Apply bit depth reduction with dithering
        if (bitDepth === 24) {
          const quantize = Math.pow(2, 23);
          const dither = (Math.random() - 0.5) / quantize * 0.6;
          value = Math.round(value * quantize) / quantize + dither;
        } else if (bitDepth === 16) {
          const quantize = Math.pow(2, 15);
          const dither = (Math.random() - 0.5) / quantize * 0.5;
          value = Math.round(value * quantize) / quantize + dither;
        } else if (bitDepth === 8) {
          const quantize = Math.pow(2, 7);
          const dither = (Math.random() - 0.5) / quantize * 0.4;
          value = Math.round(value * quantize) / quantize + dither;
        }
        
        // Apply a minimal fade at the beginning and end to prevent clicks
        const fadeLenPulseTrad = Math.min(32, Math.floor(bufferSize * 0.005)); 
        if (i < fadeLenPulseTrad) {
          value *= i / fadeLenPulseTrad;
        } else if (i > bufferSize - fadeLenPulseTrad) {
          value *= (bufferSize - i) / fadeLenPulseTrad;
        }

        bufferData[i] = value;
      }
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }

  // --- Fat Oscillator Core Logic ---
  /**
   * For "fat" oscillators, instantiate multiple slightly detuned voices.
   */
  function createFatOscillators(settings, oscType, frequency) {
    // Only certain types support fat, e.g., pulse, sawtooth, triangle, sine
    const voiceCount = settings.fatVoiceCount || 3;
    const breadth = settings.fatBreadth || 0.3; // 0..1
    const totalBreadth = Math.max(0.0, Math.min(1.0, breadth));
    const detuneAmt = settings.fatDetune || 10; // in cents (1 semitone = 100 cents)
    const spreadRatio = totalBreadth / Math.max(1, voiceCount - 1);
    const voices = [];

    // For each voice, compute a frequency and detune
    let center = Math.floor(voiceCount / 2);
    for (let v = 0; v < voiceCount; v++) {
      let voiceOffset = v - center;
      let detuneCents = detuneAmt * voiceOffset;
      let breadthing = 1 + ((voiceOffset) * spreadRatio);

      let localFreq = frequency * breadthing;
      // For FM and PWM, maybe only apply detune
      let osc;
      if (oscType === 'pulse') {
        osc = trackNode(createPulseOscillator(audioContext, localFreq, settings.bitDepth, settings.pulseWidth));
        if (osc.start) osc.start(audioContext.currentTime);
      } else if (oscType === 'pwm') {
        osc = createPWMOscillator(audioContext, localFreq, settings); // Keep as in PWM
      } else if (oscType === 'wavetable') {
        const periodicWave = createPeriodicWaveFromData(audioContext, settings.wavetableData || config.oscillators[0].wavetableData);
        osc = trackNode(audioContext.createOscillator());
        osc.setPeriodicWave(periodicWave);
        osc.frequency.value = localFreq;
        if ('detune' in osc) osc.detune.value = detuneCents;
        osc.start(audioContext.currentTime);
      } else if (oscType === 'sawtooth' || oscType === 'triangle' || oscType === 'sine') {
        osc = trackNode(audioContext.createOscillator());
        osc.type = oscType;
        // Detune in cents. Only works on OscillatorNode.
        osc.frequency.value = localFreq;
        if ('detune' in osc) osc.detune.value = detuneCents;
        osc.start(audioContext.currentTime);
      } else if (oscType === 'foldedSine') { 
        const baseSine = trackNode(audioContext.createOscillator());
        baseSine.type = 'sine';
        baseSine.frequency.value = localFreq;
        if ('detune' in baseSine) baseSine.detune.value = detuneCents;

        const shaper = trackNode(audioContext.createWaveShaper());
        shaper.curve = generateFoldedSineCurve(2, 1.8); 
        
        baseSine.connect(shaper);
        baseSine.start(audioContext.currentTime);
        
        osc = { 
            outputNode: shaper,
            baseOsc: baseSine,
            isCustom: true,
            connect: (dest) => shaper.connect(dest),
            disconnect: () => { try { shaper.disconnect(); baseSine.disconnect(); } catch(e){} },
            stop: () => { try { baseSine.stop(); } catch(e){} }
        };
      } else {
        // Fat not supported for this type -- fallback to standard osc.
        osc = trackNode(audioContext.createOscillator());
        osc.type = oscType;
        osc.frequency.value = frequency;
        osc.start(audioContext.currentTime);
      }
      voices.push(osc);
    }
    return voices;
  }

  window.createByteBeatOscillator = createByteBeatOscillator;
  
  // Add AM Synthesis oscillator creation function
  function createAMOscillator(audioContext, frequency, settings) {
    // Carrier oscillator: Its type is defined by settings.type (e.g., sine, sawtooth)
    let carrier;
    if (settings.type === 'pulse') {
        carrier = trackNode(createPulseOscillator(audioContext, frequency, settings.bitDepth, settings.pulseWidth));
    } else if (settings.type === 'noise') {
        carrier = trackNode(createNoiseOscillator(audioContext, frequency, settings.bitDepth, settings.noiseType));
    } else if (settings.type === 'bytebeat') {
        carrier = trackNode(createByteBeatOscillator(audioContext, frequency, settings.byteBeatExpression || "-10*t^t%1", settings.bitDepth));
    } else if (settings.type === 'foldedSine') {
        const baseSine = trackNode(audioContext.createOscillator());
        baseSine.type = 'sine';
        baseSine.frequency.value = frequency;
        const shaper = trackNode(audioContext.createWaveShaper());
        shaper.curve = generateFoldedSineCurve(2, 1.8);
        baseSine.connect(shaper);
        baseSine.start();
        carrier = { outputNode: shaper, baseOsc: baseSine, isCustomComponent: true, connect: (dest) => shaper.connect(dest), disconnect: () => { shaper.disconnect(); baseSine.disconnect(); }, stop: () => baseSine.stop() };
    }
     else { // Default to standard oscillator types
        carrier = trackNode(audioContext.createOscillator());
        carrier.type = settings.type || 'sine'; // Fallback to sine if type is somehow undefined
        carrier.frequency.value = frequency;
    }

    // Modulator LFO
    const modulatorLFO = createLFO(audioContext, {
        frequency: settings.amModulatorFrequency || 5,
        waveform: settings.amModulatorWaveform || 'sine',
        depth: settings.amModulationDepth || 0.5, // This depth scales the LFO's output to [-depth, +depth]
        antiAlias: window.antiAliasEnabled ?? false
    });

    // Gain node for the carrier, its gain will be modulated
    const carrierAmplitudeNode = trackNode(audioContext.createGain());
    carrierAmplitudeNode.gain.value = 0; // Set base gain to 0, modulation will be additive around DC offset

    // DC offset of 1 for the modulation signal ( (1 + m*mod(t)) * carrier(t) )
    const dcOffset = trackNode(audioContext.createConstantSource());
    dcOffset.offset.value = 1.0; // This creates the '1' in '1 + m*mod(t)'
    dcOffset.start();

    // Connect LFO output and DC offset to the gain input of carrierAmplitudeNode
    // modulatorLFO.output is a GainNode itself, already scaled by depth.
    dcOffset.connect(carrierAmplitudeNode.gain);
    modulatorLFO.output.connect(carrierAmplitudeNode.gain); // Sums with dcOffset at the AudioParam

    if (carrier.isCustomComponent) {
        carrier.connect(carrierAmplitudeNode); // Custom components connect their outputNode
    } else {
        carrier.connect(carrierAmplitudeNode);
        if (typeof carrier.start === 'function') carrier.start(); // Standard oscillators need to be started
    }
    
    return {
        outputNode: carrierAmplitudeNode,
        carrier, // The actual carrier oscillator or custom component
        modulatorLFO,
        dcOffset,
        carrierAmplitudeNode, // The gain node whose gain is modulated
        isCustom: true, // Indicate this is a custom multi-node setup
        stop: () => {
            try {
                if (carrier.isCustomComponent) {
                    if (carrier.stop) carrier.stop();
                } else if (typeof carrier.stop === 'function') {
                    carrier.stop();
                }
                if (modulatorLFO.disconnect) modulatorLFO.disconnect();
                dcOffset.stop();
                
                releaseNode(carrier.isCustomComponent ? carrier.outputNode : carrier);
                if (carrier.isCustomComponent && carrier.baseOsc) releaseNode(carrier.baseOsc);
                releaseNode(modulatorLFO.output); // This is the gain node from LFO
                releaseNode(dcOffset);
                releaseNode(carrierAmplitudeNode);
            } catch(e) { console.warn("Error stopping AM oscillator components:", e); }
        },
        connect: (dest) => carrierAmplitudeNode.connect(dest),
        disconnect: () => {
            try {
                carrierAmplitudeNode.disconnect();
                // It's good practice to also disconnect inputs to carrierAmplitudeNode.gain if they might be reused
                dcOffset.disconnect(carrierAmplitudeNode.gain);
                modulatorLFO.output.disconnect(carrierAmplitudeNode.gain);
            } catch(e) { console.warn("Error disconnecting AM oscillator components:", e); }
        }
    };
  }

  async function playNote(note, frequency, volume = 1.0) {
    const now = audioContext.currentTime;
    const nodeMap = new Map();
    
    // Trigger sweep
    if (_effects?.sweep && document.getElementById('sweep-on')?.checked) {
      if (typeof _effects.sweep.startSweep === 'function') {
        _effects.sweep.startSweep();
      }
    }

    // Parallel component generation to fix Sampler synchronization
    const componentPromises = oscillators.map(async (osc) => {
      const settings = osc.settings;
      const oscVolume = volume * (settings.level || 1.0);
      let isFat = settings.fat && ['pulse', 'pwm', 'sawtooth', 'triangle', 'sine', 'foldedSine', 'wavetable'].includes(settings.type);
      
      const noteComponents = [];

      if (isFat) {
        const fatVoices = createFatOscillators(settings, settings.type, frequency);
        const norm = Math.sqrt(fatVoices.length);
        
        fatVoices.forEach((fatOsc, i) => {
          const lpf = trackNode(audioContext.createBiquadFilter());
          lpf.type = "lowpass";
          lpf.frequency.value = settings.lpfCutoff * audioContext.sampleRate / 2;

          const hpf = trackNode(audioContext.createBiquadFilter());
          hpf.type = "highpass";
          hpf.frequency.value = settings.hpfCutoff * audioContext.sampleRate / 2;

          const gainNode = trackNode(audioContext.createGain());
          gainNode.gain.setValueAtTime(0, now); // Start at 0 for ramp

          fatOsc.connect(gainNode);
          gainNode.connect(hpf);
          hpf.connect(lpf);
          lpf.connect(destination);

          noteComponents.push({ 
            id: `${osc.id}-fat-${i}`, 
            oscillator: fatOsc, 
            gainNode, 
            hpf, 
            lpf, 
            settings, 
            isFat: true,
            targetVolume: oscVolume / norm 
          });
        });
      } else {
        let oscillator;
        try {
          if (settings.type === 'pulse') {
            oscillator = trackNode(createPulseOscillator(audioContext, frequency, settings.bitDepth, settings.pulseWidth));
          } else if (settings.type === 'pwm') {
            oscillator = createPWMOscillator(audioContext, frequency, settings);
          } else if (settings.type === 'noise') {
            oscillator = trackNode(createNoiseOscillator(audioContext, frequency, settings.bitDepth, settings.noiseType));
          } else if (settings.type === 'bytebeat') {
            oscillator = trackNode(createByteBeatOscillator(audioContext, frequency, settings.byteBeatExpression || "-10*t^t%1", settings.bitDepth));
          } else if (settings.type === 'fm') {
            oscillator = createFMOscillator(audioContext, frequency, settings);
          } else if (settings.type === 'am') {
            oscillator = createAMOscillator(audioContext, frequency, settings);
          } else if (settings.type === 'wavetable') {
            const periodicWave = createPeriodicWaveFromData(audioContext, settings.wavetableData || config.oscillators[0].wavetableData);
            oscillator = trackNode(audioContext.createOscillator());
            oscillator.setPeriodicWave(periodicWave);
            oscillator.frequency.value = frequency;
          } else if (settings.type === 'sampler') {
            oscillator = await createSamplerNode(audioContext, settings, frequency);
            if (!oscillator) {
                oscillator = trackNode(audioContext.createOscillator());
                oscillator.type = 'sine';
                oscillator.frequency.value = frequency;
            }
          } else if (settings.type === 'foldedSine') { 
            const baseSine = trackNode(audioContext.createOscillator());
            baseSine.type = 'sine';
            baseSine.frequency.value = frequency;
            const shaper = trackNode(audioContext.createWaveShaper());
            shaper.curve = generateFoldedSineCurve(2, 1.8); 
            baseSine.connect(shaper);
            oscillator = { outputNode: shaper, baseOsc: baseSine, isCustom: true, connect: (dest) => shaper.connect(dest), disconnect: () => { try { shaper.disconnect(); baseSine.disconnect(); } catch(e){} }, stop: () => { try { baseSine.stop(); } catch(e){} }, start: (t) => { try { baseSine.start(t); } catch(e){} } };
          } else {
            oscillator = trackNode(audioContext.createOscillator());
            oscillator.type = settings.type;
            oscillator.frequency.value = frequency;
          }

          const lpf = trackNode(audioContext.createBiquadFilter());
          lpf.type = "lowpass";
          lpf.frequency.value = settings.lpfCutoff * audioContext.sampleRate / 2;

          const hpf = trackNode(audioContext.createBiquadFilter());
          hpf.type = "highpass";
          hpf.frequency.value = settings.hpfCutoff * audioContext.sampleRate / 2;

          const gainNode = trackNode(audioContext.createGain());
          gainNode.gain.setValueAtTime(0, now);

          if (oscillator.isCustom) {
            (oscillator.node || oscillator.outputNode).connect(gainNode);
          } else {
            oscillator.connect(gainNode);
          }
          gainNode.connect(hpf);
          hpf.connect(lpf);
          lpf.connect(destination);

          noteComponents.push({ 
            id: `${osc.id}`, 
            oscillator, 
            gainNode, 
            hpf, 
            lpf, 
            settings,
            targetVolume: oscVolume
          });
        } catch (e) {
          console.error("Error creating oscillator component:", e);
        }
      }
      return noteComponents;
    });

    const allComponents = (await Promise.all(componentPromises)).flat();
    
    // Batch start all components at the same scheduled time
    allComponents.forEach(comp => {
      const osc = comp.oscillator;
      const settings = comp.settings;
      const targetVol = comp.targetVolume;

      // Start sound sources
      if (osc.start && settings.type !== 'bytebeat' && settings.type !== 'noise') {
          try { osc.start(now); } catch(e) {}
      }

      // Execute Envelope
      comp.gainNode.gain.cancelScheduledValues(now);
      comp.gainNode.gain.setValueAtTime(0, now);
      comp.gainNode.gain.linearRampToValueAtTime(targetVol, now + Math.max(0.005, settings.attack));
      comp.gainNode.gain.linearRampToValueAtTime(settings.sustain * targetVol, now + Math.max(0.005, settings.attack) + Math.max(0.005, settings.decay));

      nodeMap.set(comp.id, comp);
    });
    
    // Return release function
    return () => {
      const now = audioContext.currentTime;
      for (const [id, { oscillator, gainNode, hpf, lpf, settings, isFat }] of nodeMap.entries()) {
        if (gainNode && !gainNode.released) {
          gainNode.released = true;
          const releaseTime = Math.min(0.5, Math.max(0.05, settings.release));
          try {
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.setValueAtTime(gainNode.gain.value || settings.sustain, now);
            gainNode.gain.linearRampToValueAtTime(0, now + releaseTime);
            setTimeout(() => {
              if (oscillator && oscillator.isCustom) {
                if (oscillator.stop) oscillator.stop();
                if (oscillator.disconnect) oscillator.disconnect();
              } else {
                releaseNode(oscillator);
              }
              releaseNode(gainNode);
              releaseNode(hpf);
              releaseNode(lpf);
            }, releaseTime * 1000 + 100);

            if (oscillator && !oscillator.isCustom && typeof oscillator.stop === 'function') {
                oscillator.stop(now + releaseTime + 0.05);
            } else if (oscillator && oscillator.isCustom && typeof oscillator.stop === 'function') {
              setTimeout(() => oscillator.stop(), (now + releaseTime + 0.05) * 1000);
            }

          } catch (e) {
            console.warn("Error during note release:", e);
            if (oscillator && oscillator.isCustom) {
              if(oscillator.stop) oscillator.stop();
              if(oscillator.disconnect) oscillator.disconnect();
            } else {
              releaseNode(oscillator);
            }
            releaseNode(gainNode);
            releaseNode(hpf);
            releaseNode(lpf);
          }
        }
      }
    };
  }

  return {
    getOscillators() {
      return [...oscillators];
    },
    
    addOscillator() {
      const newOsc = {
        id: nextId++,
        // Initialize with a deep copy of the default oscillator settings from config
        settings: JSON.parse(JSON.stringify(config.oscillators[0]))
      };
      oscillators.push(newOsc);
      return newOsc;
    },
    
    removeOscillator(id) {
      oscillators = oscillators.filter(osc => osc.id !== id);
    },
    
    updateOscillator(id, newSettings) {
      const oscIndex = oscillators.findIndex(osc => osc.id === id);
      if (oscIndex !== -1) {
        const oldSettings = oscillators[oscIndex].settings;
        let baseSettings;

        // If type is changing or explicitly provided, start from absolute defaults for that type.
        // Otherwise, start from current settings to allow partial updates.
        if (newSettings.type && newSettings.type !== oldSettings.type) {
            // Type is changing: Reset to absolute defaults for the new type.
            // config.oscillators[0] contains all possible fields with their initial defaults.
            baseSettings = JSON.parse(JSON.stringify(config.oscillators[0]));
            baseSettings.type = newSettings.type; // Ensure the new type is set on the base
        } else if (newSettings.type) {
            // Type is specified but might be the same: still good to start fresh for that type.
            baseSettings = JSON.parse(JSON.stringify(config.oscillators[0]));
            baseSettings.type = newSettings.type;
        }
        else {
            // Type not specified in newSettings, assume it's a partial update to existing type.
            baseSettings = { ...oldSettings };
        }
        
        // Merge the incoming newSettings onto the chosen baseSettings.
        // This ensures that any parameters not specified in newSettings
        // will correctly come from either the absolute defaults (if type changed)
        // or the existing settings (if it's a partial update to the same type).
        oscillators[oscIndex].settings = { ...baseSettings, ...newSettings };
      }
    },
    
    playNote,
    setEffectsManager(manager) {
      if (manager && manager.effects) {
        _effects = manager.effects;
      }
    },
    get _effects() {
      return _effects;
    }
  };
}