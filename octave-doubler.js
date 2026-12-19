// Octave doubler functionality for Lemon Synth
import { keyToFrequency } from './keyboard.js';

export function createOctaveDoubler() {
  // Default settings
  let settings = {
    enabled: false,
    octavesUp: 1,
    octavesDown: 0,
    upVolume: 0.7,
    downVolume: 0.6
  };
  
  // Current active notes with their release functions
  const activeNotes = new Map();
  
  // Function to play a note with octave doubling
  async function playNote(oscillatorManager, note, frequency, volume = 1.0) {
    // First, make sure any previous instances of this note are released
    releaseNote(note);
    
    // If doubler is not enabled, just play the main note
    if (!settings.enabled) {
      const releaseFn = await oscillatorManager.playNote(note, frequency, volume);
      activeNotes.set(note, [releaseFn]);
      return () => releaseNote(note);
    }
    
    // Play main note
    const releaseMainNote = await oscillatorManager.playNote(note, frequency, volume);
    const releaseFunctions = [releaseMainNote];
    
    // Play octaves above
    for (let i = 1; i <= settings.octavesUp; i++) {
      const octaveUpFrequency = frequency * Math.pow(2, i);
      const octaveUpNote = `${note.slice(0, -1)}${parseInt(note.slice(-1)) + i}`;
      const releaseUpNote = await oscillatorManager.playNote(octaveUpNote, octaveUpFrequency, settings.upVolume * volume);
      releaseFunctions.push(releaseUpNote);
    }
    
    // Play octaves below
    for (let i = 1; i <= settings.octavesDown; i++) {
      const octaveDownFrequency = frequency / Math.pow(2, i);
      const octaveDownNote = `${note.slice(0, -1)}${parseInt(note.slice(-1)) - i}`;
      const releaseDownNote = await oscillatorManager.playNote(octaveDownNote, octaveDownFrequency, settings.downVolume * volume);
      releaseFunctions.push(releaseDownNote);
    }
    
    // Store all release functions for this note
    activeNotes.set(note, releaseFunctions);
    
    // Return a function to release all related notes
    return () => releaseNote(note);
  }
  
  // Function to release a note and all its octaves
  function releaseNote(note) {
    if (activeNotes.has(note)) {
      const releaseFunctions = activeNotes.get(note);
      releaseFunctions.forEach(release => {
        if (typeof release === 'function') {
          release();
        }
      });
      activeNotes.delete(note);
      return true;
    }
    return false;
  }
  
  // Function to release all active notes
  function releaseAllNotes() {
    for (const note of activeNotes.keys()) {
      releaseNote(note);
    }
  }
  
  // Function to update settings
  function updateSettings(newSettings) {
    // Update only provided settings
    if (newSettings.enabled !== undefined) settings.enabled = newSettings.enabled;
    if (newSettings.octavesUp !== undefined) settings.octavesUp = newSettings.octavesUp;
    if (newSettings.octavesDown !== undefined) settings.octavesDown = newSettings.octavesDown;
    if (newSettings.upVolume !== undefined) settings.upVolume = newSettings.upVolume;
    if (newSettings.downVolume !== undefined) settings.downVolume = newSettings.downVolume;
    
    return settings;
  }
  
  // Return public API
  return {
    playNote,
    releaseNote,
    releaseAllNotes,
    updateSettings,
    getSettings: () => ({ ...settings })
  };
}