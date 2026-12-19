// Compressor effect implementation for Lemon Synth
import { trackNode } from './audio-manager.js';

export function createCompressor(audioContext) {
  const compressor = trackNode(audioContext.createDynamicsCompressor());
  
  // Set default values
  compressor.threshold.value = -24;
  compressor.knee.value = 30;
  compressor.ratio.value = 12;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.25;
  
  return compressor;
}

export function updateCompressorSettings(compressor, settings) {
  if (!compressor) return;
  
  const now = compressor.context.currentTime;
  
  if (settings.threshold !== undefined) {
    compressor.threshold.setValueAtTime(settings.threshold, now);
  }
  
  if (settings.knee !== undefined) {
    compressor.knee.setValueAtTime(settings.knee, now);
  }
  
  if (settings.ratio !== undefined) {
    compressor.ratio.setValueAtTime(settings.ratio, now);
  }
  
  if (settings.attack !== undefined) {
    compressor.attack.setValueAtTime(settings.attack, now);
  }
  
  if (settings.release !== undefined) {
    compressor.release.setValueAtTime(settings.release, now);
  }
}

