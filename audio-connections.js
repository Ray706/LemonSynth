import { trackNode } from './audio-manager.js';
import { createEQ } from './eq.js';
import { createEffects } from './effects.js';
import { trackEffectsState, restoreEffectsState } from './effects-state-manager.js';

// Create and connect the audio processing chain
export function createAudioChain(audioContext, initialEQSettings = null) { 
  // Track existing effect states before creating new context/nodes
  const previousEffectsState = window.currentEffectsManager ? 
    trackEffectsState(window.currentEffectsManager) : null;

  // Create master volume control
  const masterGainNode = trackNode(audioContext.createGain());
  masterGainNode.gain.value = parseFloat(document.getElementById('master-volume').value);
  masterGainNode.connect(audioContext.destination);

  // Create filters
  const lpf = trackNode(audioContext.createBiquadFilter());
  lpf.type = "lowpass";
  // Use current UI value for initialization
  lpf.frequency.value = parseFloat(document.getElementById('lpf-cutoff').value) * audioContext.sampleRate / 2;
  lpf.connect(masterGainNode);

  const hpf = trackNode(audioContext.createBiquadFilter());
  hpf.type = "highpass";
  // Use current UI value for initialization
  hpf.frequency.value = parseFloat(document.getElementById('hpf-cutoff').value) * audioContext.sampleRate / 2;
  hpf.connect(lpf);

  // Create source gain node for oscillators
  const sourceNode = trackNode(audioContext.createGain());

  // Create EQ - connect it after source node and before effects
  // Pass initialEQSettings to createEQ
  const eqInputNode = createEQ(audioContext, hpf, initialEQSettings); 

  // Initialize effects - connect effects between source and EQ input
  const effectsManager = createEffects(audioContext, sourceNode, eqInputNode); 

  // Store the effects manager for global access
  window.currentEffectsManager = effectsManager;

  // Restore previous states if they exist
  if (previousEffectsState) {
    restoreEffectsState(effectsManager, previousEffectsState);
  }

  return {
    masterGainNode,
    lpf,
    hpf,
    sourceNode,
    effectsManager,

    updateMasterVolume(value) {
      masterGainNode.gain.setValueAtTime(value, audioContext.currentTime);
    },

    updateLPFCutoff(value) {
       const targetFreq = Math.max(20, value * audioContext.sampleRate / 2); 
      lpf.frequency.setTargetAtTime(targetFreq, audioContext.currentTime, 0.01); 
    },

    updateHPFCutoff(value) {
       const targetFreq = Math.max(20, value * audioContext.sampleRate / 2); 
      hpf.frequency.setTargetAtTime(targetFreq, audioContext.currentTime, 0.01); 
    },

    cleanup() {
      if (effectsManager && effectsManager.effects.sweep && effectsManager.effects.sweep.cleanup) {
        effectsManager.effects.sweep.cleanup();
      }
    }
  };
}