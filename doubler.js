// Doubler effect with stereo widening for Lemon Synth
import { trackNode } from './audio-manager.js';

/**
 * Creates a reverb impulse response buffer.
 * Adapted from 3DSense project.
 * @param {AudioContext} audioContext
 * @param {number} size - Room size parameter (0 to 1)
 * @returns {AudioBuffer}
 */
function createReverbImpulse(audioContext, size) {
  const sampleRate = audioContext.sampleRate;
  // Scale size to a reasonable decay time in seconds
  const decayTime = Math.max(0.1, size * 4); 
  const length = Math.max(1, Math.floor(sampleRate * decayTime));
  const impulse = audioContext.createBuffer(2, length, sampleRate);
  
  const leftChannel = impulse.getChannelData(0);
  const rightChannel = impulse.getChannelData(1);
  
  // Create exponential decay impulse
  for (let i = 0; i < length; i++) {
    const n = 1 - (i / length);
    const env = Math.pow(n, 2.5); // Steeper decay curve
    leftChannel[i] = (Math.random() * 2 - 1) * env;
    rightChannel[i] = (Math.random() * 2 - 1) * env;
  }
  
  return impulse;
}

export function createDoubler(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const voiceSummingNode = trackNode(audioContext.createGain());
  voiceSummingNode.gain.value = 1; // FIX: This was 0, silencing the effect.

  const voices = [];
  for (let i = 0; i < 4; i++) { // Support up to 4 voices
    voices.push(createVoice(audioContext, i % 2 === 0 ? -1 : 1));
  }

  // Reverb components
  const convolver = trackNode(audioContext.createConvolver());
  const reverbWetGain = trackNode(audioContext.createGain());
  const reverbBypassGain = trackNode(audioContext.createGain());

  // Parameters
  let params = {
    detune: 10,
    delay: 0.02, // seconds
    width: 0.8, // 0-1.5 (allows for super-wide stereo)
    mix: 0.5,
    positionX: 0, // -1 to 1
    positionY: 0,
    positionZ: 0,
    distance: 1,
    voiceCount: 2,
    reverbEnabled: false,
    roomSize: 0.5,
    reverbMix: 0.5
  };

  // Initial reverb setup
  convolver.buffer = createReverbImpulse(audioContext, params.roomSize);

  // Audio graph setup
  for (const voice of voices) {
    inputNode.connect(voice.input);
    voice.output.connect(voiceSummingNode); // Voices' panned outputs go to the summing node
  }

  // Reverb path
  voiceSummingNode.connect(reverbBypassGain);
  voiceSummingNode.connect(convolver);
  convolver.connect(reverbWetGain);

  reverbBypassGain.connect(outputNode);
  reverbWetGain.connect(outputNode);

  // Update voice positions based on parameters
  updateVoices(voices, params);

  return {
    input: inputNode,
    output: outputNode, // This is the wet signal output, its gain is controlled by params.mix
    internalSummingNode: voiceSummingNode, // Not used externally, but name is now clear
    update: (options) => {
      if (options.detune !== undefined) params.detune = options.detune;
      if (options.delay !== undefined) params.delay = options.delay;
      if (options.width !== undefined) params.width = options.width;
      if (options.mix !== undefined) {
        params.mix = options.mix;
        outputNode.gain.value = params.mix;
      }
      if (options.positionX !== undefined) params.positionX = options.positionX;
      if (options.positionY !== undefined) params.positionY = options.positionY;
      if (options.positionZ !== undefined) params.positionZ = options.positionZ;
      if (options.distance !== undefined) params.distance = options.distance;
      if (options.voiceCount !== undefined) params.voiceCount = options.voiceCount;
      if (options.reverbEnabled !== undefined) params.reverbEnabled = options.reverbEnabled;
      if (options.roomSize !== undefined) {
        params.roomSize = options.roomSize;
        convolver.buffer = createReverbImpulse(audioContext, params.roomSize);
      }
      if (options.reverbMix !== undefined) params.reverbMix = options.reverbMix;

      // Update reverb mix gains
      const now = audioContext.currentTime;
      reverbWetGain.gain.setValueAtTime(params.reverbEnabled ? params.reverbMix : 0, now);
      reverbBypassGain.gain.setValueAtTime(params.reverbEnabled ? 1 - params.reverbMix : 1, now);
      outputNode.gain.value = params.mix;

      updateVoices(voices, params);
    },
    getParams: () => params
  };
}

function createVoice(audioContext, initialPan) {
  const input = trackNode(audioContext.createGain());
  
  // Create a delay for this voice
  const delay = trackNode(audioContext.createDelay(0.1));
  delay.delayTime.value = 0.02;

  // Create an LFO to modulate the delay time for detuning effect
  const lfo = trackNode(audioContext.createOscillator());
  lfo.type = 'sine';
  // Give each voice a slightly different LFO rate for more complex modulation
  lfo.frequency.value = 0.05 + Math.random() * 0.1;

  const lfoGain = trackNode(audioContext.createGain());
  lfoGain.gain.value = 0; // Will be controlled by detune parameter

  lfo.connect(lfoGain);
  lfoGain.connect(delay.delayTime); // Modulate delay time
  lfo.start();
  
  // Create panner for 3D positioning
  const panner = trackNode(audioContext.createPanner());
  panner.panningModel = 'HRTF'; // High-quality Head-Related Transfer Function
  panner.distanceModel = 'inverse'; // Standard distance model
  panner.refDistance = 1;
  panner.maxDistance = 10000;
  panner.rolloffFactor = 1;
  panner.coneInnerAngle = 360;
  panner.coneOuterAngle = 0;
  panner.coneOuterGain = 0;
  
  panner.positionX.value = initialPan;
  panner.positionY.value = 0;
  panner.positionZ.value = 0;
  
  // Connect nodes
  input.connect(delay);
  delay.connect(panner);
  
  return {
    input,
    output: panner, // The PannerNode is the output of this voice module
    delay,
    panner,
    lfoGain, // Expose lfoGain to be controlled
  };
}

function updateVoices(voices, params) {
  // Calculate spacing and positioning for all active voices
  const activeVoices = Math.min(voices.length, Math.max(1, parseInt(params.voiceCount, 10) || 2)); // Ensure at least 1 active voice
  
  // Convert cents to LFO modulation depth
  const detuneModDepth = (params.detune / 100) * 0.0025; // Max 2.5ms modulation for 100 cents
  
  // Apply different delay values and detuning to each voice
  for (let i = 0; i < voices.length; i++) {
    const voice = voices[i];
    if (i < activeVoices) {
        voice.input.gain.value = 1.0;
        // Apply different base delay to each voice for Haas effect
        voice.delay.delayTime.value = params.delay * (1 + i * 0.15); // Increased difference
        if (voice.lfoGain) {
          voice.lfoGain.gain.value = detuneModDepth;
        }
    } else {
        voice.input.gain.value = 0;
        if (voice.lfoGain) {
          voice.lfoGain.gain.value = 0;
        }
    }
  }

  // Disable voices beyond the active count by setting their input gain to 0
  for (let i = activeVoices; i < voices.length; i++) {
      voices[i].input.gain.value = 0; 
  }
  // Ensure active voices are audible (input gain should be 1)
  for (let i = 0; i < activeVoices; i++) {
      voices[i].input.gain.value = 1.0;
  }

  // Positioning for active voices
  if (activeVoices === 1) {
    updateVoicePosition(voices[0], params, 0, 0, -1.5);
  } else if (activeVoices === 2) {
    updateVoicePosition(voices[0], params, -2.5, 0.25, -2.0);
    updateVoicePosition(voices[1], params, 2.5, -0.25, 1.5);
  } else if (activeVoices === 3) {
    updateVoicePosition(voices[0], params, -3.0, 0.3, -2.0);
    updateVoicePosition(voices[1], params, 3.0, -0.3, 1.5);
    updateVoicePosition(voices[2], params, 0, 1.5, 2.0);
  } else if (activeVoices >= 4) { // Handles 4 voices
    updateVoicePosition(voices[0], params, -3.5, 0.6, -2.5);
    updateVoicePosition(voices[1], params, 3.5, -0.6, 2.0);
    updateVoicePosition(voices[2], params, -1.5, -1.5, 2.5);
    updateVoicePosition(voices[3], params, 1.5, 1.5, -1.8);
  }
}

function updateVoicePosition(voice, params, horizontalOffset, verticalOffset = 0, zBase = -0.5) {
  const width = params.width; // Width parameter scales the spread
  const centerX = params.positionX * 5; // Scale knob value for wider range
  const centerY = params.positionY * 5;
  const centerZ = params.positionZ * 5;

  const x = centerX + horizontalOffset * width;
  const y = centerY + verticalOffset * width;
  const z = centerZ + zBase;

  // Use exponential ramp for smoother transitions
  const now = voice.panner.context.currentTime;
  const rampTime = 0.05; // 50ms ramp for smooth changes

  voice.panner.positionX.linearRampToValueAtTime(x, now + rampTime);
  voice.panner.positionY.linearRampToValueAtTime(y, now + rampTime);
  voice.panner.positionZ.linearRampToValueAtTime(z, now + rampTime);

  // Update distance model params
  voice.panner.refDistance = Math.max(0.1, 10 - params.distance);
  voice.panner.rolloffFactor = Math.max(0.1, 10 - params.distance);
}