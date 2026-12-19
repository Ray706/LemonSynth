import { createKeyboard, keyToFrequency } from './keyboard.js';
import { getAudioContext, releaseAllNodes, getActiveNodeCount } from './audio-manager.js';
import { initializeOscillatorUI, updateOscillatorUI } from './oscillator-ui.js';
import { createAudioChain } from './audio-connections.js';
import config from './config.js';
import { initPresetUI } from './presets.js';
import { applyEQPreset, captureEQState } from './eq-presets.js';
import { setupEffectUIListeners } from './ui-setup.js';
import { createOctaveDoubler } from './octave-doubler.js';
import { setupOctaveDoublerUI } from './octave-doubler-ui.js';
import { initializeMIDI } from './midi-controller.js';
import { createNoteHistoryRecorder } from './note-history.js';
import { translations } from './i18n-data.js'; // Import translations

let audioChain;
let oscillatorManager;
let octaveDoubler;
let midiController;
let noteHistoryRecorder;
let currentOctave = config.defaultOctave;
let audioPerformanceInterval;
// Global state for anti-aliasing
window.antiAliasEnabled = true;

// Global state for current language
let currentLanguage = 'en'; // Default to English

let midiAccess;
let midiStatus = {
  connected: false,
  deviceCount: 0,
  lastMessage: ''
};

// --- i18n Translation Functionality ---
window.translateUI = function(lang = null) {
    if (lang) {
        currentLanguage = lang;
        localStorage.setItem('lemonSynthLanguage', lang);
    } else {
        currentLanguage = localStorage.getItem('lemonSynthLanguage') || 'en';
    }

    const langTranslations = translations[currentLanguage] || translations['en'];

    document.querySelectorAll('[data-i18n-key]').forEach(element => {
        const key = element.dataset.i18nKey;
        if (langTranslations[key]) {
            // Handle different element types
            if (element.tagName === 'INPUT' && element.type === 'button') {
                element.value = langTranslations[key];
            } else if (element.tagName === 'OPTION') {
                // Need to be careful not to overwrite value
                element.textContent = langTranslations[key];
            } else if (element.tagName === 'BUTTON') {
                 // Handle copy button specific logic
                if (key === 'copyUrl' && element.classList.contains('copy-button') && element.textContent !== 'Copy URL' && element.textContent !== langTranslations[key]) {
                   // Don't overwrite "Copied!" or "Copy Failed"
                } else {
                    element.textContent = langTranslations[key];
                }
            }
            else {
                element.textContent = langTranslations[key];
            }
        } else {
            console.warn(`Missing translation for key: ${key} in language: ${currentLanguage}`);
            // Fallback to English if key missing in current language
            if (translations['en'][key]) {
                 if (element.tagName === 'INPUT' && element.type === 'button') {
                    element.value = translations['en'][key];
                } else {
                    element.textContent = translations['en'][key];
                }
            }
        }
    });

    // Specific updates for dynamically generated or complex elements might be needed here
    // For example, update labels within generated oscillator/effect controls if needed
    if (oscillatorManager) {
       updateOscillatorUI(oscillatorManager); // This will now use translateElement in its creation logic
    }
    // Update dynamically added UI elements if they exist
    const doublerTab = document.querySelector('.effects-tab[data-effect="doubler"]');
    if (doublerTab) doublerTab.textContent = langTranslations['doubler'] || 'Doubler';
    const doublerTitle = document.querySelector('#doubler-content .effect-title h3');
    if (doublerTitle) doublerTitle.textContent = langTranslations['doublerEffectTitle'] || 'Doubler Effect';
    // Add more dynamic updates for other effects/UI as needed...

    // Update dynamically loaded UI for compressor/doubler if they exist
    window.restoreEffectStateIfNeeded?.('compressor', audioChain?.effectsManager);
    window.restoreEffectStateIfNeeded?.('doubler', audioChain?.effectsManager);

    // Update preset editor modal text if it exists
    const presetEditorTitle = document.querySelector('#preset-editor-modal h2');
    if (presetEditorTitle) presetEditorTitle.textContent = langTranslations['presetEditorTitle'] || 'Preset Editor';
    const presetEditorInstructions = document.querySelector('#preset-editor-modal .preset-editor-instructions');
    if (presetEditorInstructions) presetEditorInstructions.textContent = langTranslations['presetEditorInstructions'] || 'Manage your presets...';
    const resetPresetsBtn = document.getElementById('reset-presets-btn');
    if (resetPresetsBtn) resetPresetsBtn.textContent = langTranslations['resetPresets'] || 'Reset Presets';

     // Update Note History controls
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    if (clearHistoryBtn) clearHistoryBtn.textContent = langTranslations['clear'] || 'Clear';
    const copyHistoryBtn = document.getElementById('copy-history-btn');
    if (copyHistoryBtn) copyHistoryBtn.textContent = langTranslations['copy'] || 'Copy';
    const exportJsonBtn = document.querySelector('.export-json-btn');
    if (exportJsonBtn) exportJsonBtn.textContent = langTranslations['exportJson'] || 'Export JSON';
    const importJsonBtn = document.querySelector('.import-json-btn');
    if (importJsonBtn) importJsonBtn.textContent = langTranslations['importJson'] || 'Import JSON';
    const exportMidiBtn = document.querySelector('.export-json-btn[style*="background-color: #2196F3"]');
     if (exportMidiBtn) exportMidiBtn.textContent = langTranslations['exportMidi'] || 'Export MIDI';
     const recBtn = document.querySelector('.rec-button');
     if (recBtn) {
         recBtn.textContent = recBtn.classList.contains('active') ? langTranslations['recButtonActive'] : langTranslations['recButton'];
     }
      const playBtn = document.getElementById('play-history-btn');
      if(playBtn) {
           playBtn.textContent = playBtn.classList.contains('active') ? langTranslations['stopButton'] : langTranslations['playButton'];
      }

    // Update modal titles/content
    const modalTitle = document.getElementById('modal-title');
    if (modalTitle && modalTitle.dataset.i18nKey) {
        modalTitle.textContent = langTranslations[modalTitle.dataset.i18nKey] || 'Lemon Synth';
    }
    const modalShareTitle = document.querySelector('.share-content h3');
     if (modalShareTitle && modalShareTitle.dataset.i18nKey) {
        modalShareTitle.textContent = langTranslations[modalShareTitle.dataset.i18nKey] || 'Share Lemon Synth';
     }
     const modalShareDesc = document.querySelector('.share-content p');
     if (modalShareDesc && modalShareDesc.dataset.i18nKey) {
        modalShareDesc.textContent = langTranslations[modalShareDesc.dataset.i18nKey] || 'Share this WebSim project...';
     }

    // Update language selector to reflect current language
    const langSelector = document.getElementById('language-selector');
    if (langSelector) langSelector.value = currentLanguage;

    console.log(`UI translated to: ${currentLanguage}`);
    window.dispatchEvent(new CustomEvent('lemonSynthLanguageChanged'));
}

// Helper function to translate dynamically created elements
window.translateElement = function(element, key) {
    const langTranslations = translations[currentLanguage] || translations['en'];
    if (element && langTranslations[key]) {
        // Handle different element types
        if (element.tagName === 'BUTTON') {
            element.textContent = langTranslations[key];
        } else if (element.tagName === 'LABEL') {
            element.textContent = langTranslations[key];
        } else if (element.tagName === 'H3') {
            element.textContent = langTranslations[key];
        } else if (element.tagName === 'SPAN' && element.classList.contains('enable-label')) { // Example for specific spans
             element.textContent = langTranslations[key];
        }
        else { // Default to textContent
            element.textContent = langTranslations[key];
        }
    } else if (element) {
         console.warn(`Missing translation for dynamic key: ${key} in language: ${currentLanguage}`);
         // Optionally fallback to English text if needed
         if (translations['en'][key]) {
             element.textContent = translations['en'][key];
         }
    }
}
// ---------------------------------------

function initializeAudioContext() {
  const currentEQState = captureEQState();
  console.log("Captured EQ state before context change:", currentEQState);

  if (audioChain && audioChain.cleanup) {
    audioChain.cleanup();
  }
  // Cleanup effects manager specifically before releasing nodes
  if (window.currentEffectsManager && window.currentEffectsManager.cleanup) {
      window.currentEffectsManager.cleanup();
  }

  releaseAllNodes();

  clearInterval(audioPerformanceInterval);
  const sampleRate = parseInt(document.getElementById('sample-rate').value);

  const audioContext = getAudioContext(sampleRate);

  if (audioContext.state === 'suspended') {
    audioContext.resume().then(() => console.log("AudioContext resumed"));
  }

  audioChain = createAudioChain(audioContext, currentEQState);

  // Setup Analyser for Visualizer before Oscillator Manager
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 2048;
  audioChain.masterGainNode.connect(analyser);
  analyser.connect(audioContext.destination);
  window.currentAnalyser = analyser;

  oscillatorManager = initializeOscillatorUI(audioContext, audioChain.sourceNode);

  if (oscillatorManager && oscillatorManager.setEffectsManager) {
    oscillatorManager.setEffectsManager(audioChain.effectsManager);
  }

  // Initialize octave doubler
  octaveDoubler = createOctaveDoubler();
  setupOctaveDoublerUI(octaveDoubler);

  // Make oscillatorManager and octaveDoubler globally accessible for iOS support
  window.currentOscillatorManager = oscillatorManager;
  window.currentOctaveDoubler = octaveDoubler;

  // Also expose a global function for iOS compatibility
  window.recordNote = function(note, isNoteOn) {
    if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
      window.noteHistoryRecorder.recordNote(note, isNoteOn);
    }
  };

  // Initialize MIDI controller with our sound generating components
  midiController = initializeMIDI(oscillatorManager, octaveDoubler);
  midiController.start();

  const keyboardElement = document.getElementById('keyboard');
  keyboardElement.innerHTML = '';

  createKeyboard(keyboardElement, async (key, frequency) => {
    // --- Apply tuning system here before playback ---
    let adjustedFreq = frequency;
    if (typeof window.lemonSynthGetTuning === 'function') {
      const parts = /([A-G]#?)(\d)/.exec(key);
      if (parts) {
        const [ , noteName, octave] = parts;
        const tuning = window.lemonSynthGetTuning();
        if (tuning && tuning.retuneBeforePlay) {
          // --- PATCH: call lemonSynthRetuneAllKeys before playing notes ---
          if (typeof window.lemonSynthRetuneAllKeys === 'function') {
            window.lemonSynthRetuneAllKeys();
          }
          // Use key's dataset if present (assigned by lemonSynthRetuneAllKeys), else compute as fallback
          let keyElem = document.querySelector(`.key[data-note="${key}"]`);
          if (keyElem && keyElem.dataset.adjustedFreq) {
            adjustedFreq = parseFloat(keyElem.dataset.adjustedFreq);
          } else {
            // Now get correct cents & adjust
            const cents = tuning.getCentsFor(noteName, parseInt(octave));
            adjustedFreq = frequency * Math.pow(2, cents / 1200);
          }
        }
      }
    }
    if (oscillatorManager && octaveDoubler) {
      const releaseFn = await octaveDoubler.playNote(oscillatorManager, key, adjustedFreq);
      return releaseFn;
    }
    return () => {};
  }, (key, frequency) => {
    // onKeyUp - currently unused, but placeholder remains
  });

  setupEffectsUI(audioChain.effectsManager);

  initPresetUI(audioChain, oscillatorManager, audioChain.effectsManager);

  // Re-apply anti-aliasing setting to the new effects manager
  updateAntiAliasing(window.antiAliasEnabled, audioChain.effectsManager);

  audioPerformanceInterval = setInterval(() => {
    const nodeCount = getActiveNodeCount();
    // Slightly increased warning threshold
    if (nodeCount > 150) {
      console.warn("Performance alert: High node count:", nodeCount, ". Consider reducing complexity or effects.");
    }
  }, 5000);

  // Apply translations after UI setup
  window.translateUI();

  // --- Patch: Watch for tuning system/cents/retune setting changes and call lemonSynthRetuneAllKeys ---
  // Setup the event listeners after the DOM and initial UI are ready
  setupTuningRetuneWatcher();
}

// --- Patch Function: Setup Tuning Event Watchers for Retuning All Keys ---
function setupTuningRetuneWatcher() {
  // Debounce function to avoid excessive refresh calls
  let debounceRetune = null;
  function callRetuneAllKeysDebounced() {
    if (debounceRetune) {
      clearTimeout(debounceRetune);
    }
    debounceRetune = setTimeout(() => {
      if (typeof window.lemonSynthRetuneAllKeys === 'function') {
        window.lemonSynthRetuneAllKeys();
      }
    }, 50);
  }

  // System selector
  const tuningSystemSelect = document.getElementById('tuning-system');
  if (tuningSystemSelect && !tuningSystemSelect._retuneListenerAttached) {
    tuningSystemSelect.addEventListener('change', callRetuneAllKeysDebounced);
    tuningSystemSelect._retuneListenerAttached = true;
  }
  // Retune before play checkbox
  const retuneCheckbox = document.getElementById('tuning-retune-before-play');
  if (retuneCheckbox && !retuneCheckbox._retuneListenerAttached) {
    retuneCheckbox.addEventListener('change', callRetuneAllKeysDebounced);
    retuneCheckbox._retuneListenerAttached = true;
  }
  // All custom cents inputs
  function attachCentsInputsListeners() {
    const centsInputs = document.querySelectorAll('#tuning-cents-values input[type="number"]');
    centsInputs.forEach(input => {
      if (!input._retuneListenerAttached) {
        input.addEventListener('input', callRetuneAllKeysDebounced);
        input._retuneListenerAttached = true;
      }
    });
  }
  attachCentsInputsListeners();

  // Watch for the custom cents fields being regenerated (when system switches to "custom")
  const centsSection = document.getElementById('tuning-cents-section');
  if (centsSection && !centsSection._observerSetup) {
    // Use a MutationObserver to watch for changes inside cents values area
    const observer = new MutationObserver(() => {
      attachCentsInputsListeners();
    });
    observer.observe(centsSection, { childList: true, subtree: true });
    centsSection._observerSetup = true;
  }
}

function setupEffectsUI(effectsManager) {
  setupEffectUIListeners(effectsManager);

  // Always import and setup Compressor UI
  import('./compressor-ui.js').then(module => {
    if (typeof module.setupCompressorUI === 'function') {
      module.setupCompressorUI(effectsManager);
      window.restoreEffectStateIfNeeded?.('compressor', effectsManager);
      window.translateUI(); // Translate newly added UI
    }
  }).catch(err => console.error("Failed to load Compressor UI:", err));

  // Always import and setup Doubler UI
  import('./doubler-ui.js').then(module => {
    if (typeof module.setupDoublerUI === 'function') {
      module.setupDoublerUI(effectsManager);
      window.restoreEffectStateIfNeeded?.('doubler', effectsManager);
      window.translateUI(); // Translate newly added UI
    }
  }).catch(err => console.error("Failed to load Doubler UI:", err));
}

// Function to update anti-aliasing state globally
function updateAntiAliasing(enabled, effectsManager) {
    window.antiAliasEnabled = enabled;
    console.log("Anti-aliasing " + (enabled ? "enabled" : "disabled"));

    if (effectsManager && effectsManager.effects) {
        // Update LFOs in effects that use them
        ['tremolo', 'flange', 'chorus'].forEach(effectName => {
            const effect = effectsManager.effects[effectName];
            if (effect) {
                // If the effect has LFOs, update their antiAlias setting
                 if (effect.lfo && typeof effect.lfo.setAntiAlias === 'function') {
                     effect.lfo.setAntiAlias(enabled);
                 }
                 if (effect.lfo1 && typeof effect.lfo1.setAntiAlias === 'function') {
                     effect.lfo1.setAntiAlias(enabled);
                 }
                 if (effect.lfo2 && typeof effect.lfo2.setAntiAlias === 'function') {
                      effect.lfo2.setAntiAlias(enabled);
                 }
            }
        });
    }
}

function onMIDISuccess(access) {
  console.log('MIDI Access obtained successfully');
  midiAccess = access;
  midiStatus.connected = true;

  // Setup listeners for connect/disconnect events
  access.onstatechange = (event) => {
    updateDeviceList();

    const device = event.port;
    const isConnected = device.state === 'connected';
    const isInput = device.type === 'input';

    if (isInput) {
      if (isConnected) {
        console.log(`MIDI input device '${device.name}' connected`);
        midiStatus.lastMessage = `Device connected: ${device.name}`;
      } else {
        console.log(`MIDI input device '${device.name}' disconnected`);
        midiStatus.lastMessage = `Device disconnected: ${device.name}`;
      }
    }

    updateMIDIStatusDisplay();
  };

  // Set up initial connections
  updateDeviceList();
  updateMIDIStatusDisplay();
}

function updateMIDIStatusDisplay() {
  const statusElement = document.getElementById('midi-status');
  if (statusElement) {
    if (midiStatus && midiStatus.connected) {
      statusElement.innerHTML = `
        <span class="status-connected">MIDI ${midiStatus.deviceCount > 0 ? 'Ready' : 'Enabled'}</span>
        <span class="midi-device-count">${midiStatus.deviceCount} device${midiStatus.deviceCount !== 1 ? 's' : ''}</span>
        <span class="midi-message">${midiStatus.lastMessage || 'No activity'}</span>
      `;
    } else {
      statusElement.innerHTML = `<span class="status-disconnected">MIDI Disconnected</span>`;
    }
  }
}

function updateDeviceList() {
  // Not implemented yet
}

// Tuning adjustment function used during note playback
function applyTuningToNote(note, octave) {
  // Get tuning info
  if (typeof window.lemonSynthGetTuning === 'function') {
    const tuningFunc = window.lemonSynthGetTuning();
    if (tuningFunc.retuneBeforePlay) {
      const cents = tuningFunc.getCentsFor(note.replace(/[0-9]/g, ""), octave);
      if (!cents || Math.abs(cents) < 0.001) return null;

      // Returns a function that, when given base frequency, applies the cents adjustment
      return function(frequency) {
        // Cents to frequency factor
        const newFreq = frequency * Math.pow(2, cents / 1200);
        return newFreq;
      };
    }
  }
  return null;
}

// --- Event Listeners ---

function setupGlobalControls() {
    document.getElementById('master-volume').addEventListener('input', (e) => {
       if (audioChain) {
           audioChain.updateMasterVolume(parseFloat(e.target.value));
       }
    });

    document.getElementById('sample-rate').addEventListener('change', (e) => {
        // Enable anti-aliasing when switching to 96000Hz for better quality
        if (e.target.value === '96000') {
            const aaCheckbox = document.getElementById('anti-alias');
            if (aaCheckbox && !aaCheckbox.checked) {
                aaCheckbox.checked = true;
                window.antiAliasEnabled = true;
            }
        }
        initializeAudioContext();
    });
    document.getElementById('lpf-cutoff').addEventListener('input', () => {
        if (audioChain) {
            audioChain.updateLPFCutoff(parseFloat(document.getElementById('lpf-cutoff').value));
        }
    });
    document.getElementById('hpf-cutoff').addEventListener('input', () => {
        if (audioChain) {
            audioChain.updateHPFCutoff(parseFloat(document.getElementById('hpf-cutoff').value));
        }
    });

    document.getElementById('octave').addEventListener('change', () => {
      currentOctave = parseInt(document.getElementById('octave').value);
      const keyboardElement = document.getElementById('keyboard');
      keyboardElement.innerHTML = '';
      createKeyboard(keyboardElement, async (key, frequency) => {
        // --- Apply tuning system here before playback ---
        let adjustedFreq = frequency;
        if (typeof window.lemonSynthGetTuning === 'function') {
          const parts = /([A-G]#?)(\d)/.exec(key);
          if (parts) {
            const [ , noteName, octave] = parts;
            const tuning = window.lemonSynthGetTuning();
            if (tuning && tuning.retuneBeforePlay) {
              // --- PATCH: call lemonSynthRetuneAllKeys before playing notes ---
              if (typeof window.lemonSynthRetuneAllKeys === 'function') {
                window.lemonSynthRetuneAllKeys();
              }
              // Use key's dataset if present (assigned by lemonSynthRetuneAllKeys), else compute as fallback
              let keyElem = document.querySelector(`.key[data-note="${key}"]`);
              if (keyElem && keyElem.dataset.adjustedFreq) {
                adjustedFreq = parseFloat(keyElem.dataset.adjustedFreq);
              } else {
                // Now get correct cents & adjust
                const cents = tuning.getCentsFor(noteName, parseInt(octave));
                adjustedFreq = frequency * Math.pow(2, cents / 1200);
              }
            }
          }
        }
        if (oscillatorManager && octaveDoubler) {
          const releaseFn = await octaveDoubler.playNote(oscillatorManager, key, adjustedFreq);
          return releaseFn;
        }
        return () => {};
      }, (key, frequency) => {
        // onKeyUp - currently unused, but placeholder remains
      });
      updateKeyMap(currentOctave);
    });

    // --- Anti-Aliasing Checkbox ---
    const aaDiv = document.getElementById('anti-alias-control');
    if (aaDiv) {
        const aaCheckbox = aaDiv.querySelector('#anti-alias');
        if(aaCheckbox) {
            aaCheckbox.checked = window.antiAliasEnabled; // Set initial state
            aaCheckbox.addEventListener('change', (e) => {
                updateAntiAliasing(e.target.checked, audioChain?.effectsManager);
            });
        }
    } else {
         // Create if it doesn't exist (fallback)
        const keyboardControls = document.getElementById('keyboard-controls');
         if (keyboardControls && !document.getElementById('anti-alias-control')) {
             const newAaDiv = document.createElement('div');
             newAaDiv.id = 'anti-alias-control';
             newAaDiv.innerHTML = `
                 <label for="anti-alias" data-i18n-key="antiAliasLFOs">Anti-Alias LFOs:</label>
                 <input id="anti-alias" type="checkbox">
             `;
             const aaCheckbox = newAaDiv.querySelector('#anti-alias');
             aaCheckbox.checked = window.antiAliasEnabled;
             aaCheckbox.addEventListener('change', (e) => {
                 updateAntiAliasing(e.target.checked, audioChain?.effectsManager);
             });
             const volumeControl = document.getElementById('master-volume')?.parentNode;
             if (volumeControl) {
                 keyboardControls.insertBefore(newAaDiv, volumeControl.nextSibling);
             } else {
                 keyboardControls.appendChild(newAaDiv); // Append if volume control not found
             }
         }
    }


     // --- Keyboard Input ---
    setupKeyboardInput();

    // --- Language Selector ---
    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
      languageSelector.value = localStorage.getItem('lemonSynthLanguage') || 'en'; // Set initial value
      languageSelector.addEventListener('change', (e) => {
        window.translateUI(e.target.value);
      });
    }
}

function setupKeyboardInput() {
    document.addEventListener('keydown', (event) => {
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'SELECT' || event.target.tagName === 'TEXTAREA') {
        return;
      }

      const lowerKey = event.key.toLowerCase(); // Handle shift key etc.
      const noteName = keyMap[lowerKey];
      if (noteName && !activeKeys[lowerKey]) {
        const keyElement = document.querySelector(`.key[data-note="${noteName}"]`);
        if (keyElement && !keyElement.release) {
          keyElement.dispatchEvent(new MouseEvent('mousedown', {
              bubbles: true,
              cancelable: true,
              view: window
          }));
          activeKeys[lowerKey] = true;
          
          // Force immediate recording of note on even when buffering
          if (typeof window.recordNote === 'function') {
              window.recordNote(noteName, true);
          } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
              window.noteHistoryRecorder.recordNote(noteName, true);
          }
        }
      }
    });

    document.addEventListener('keyup', (event) => {
      const lowerKey = event.key.toLowerCase();
      const noteName = keyMap[lowerKey];
      if (noteName && activeKeys[lowerKey]) {
        const keyElement = document.querySelector(`.key[data-note="${noteName}"]`);
        if (keyElement && keyElement.release) {
           keyElement.dispatchEvent(new MouseEvent('mouseup', {
                bubbles: true,
                cancelable: true,
                view: window
            }));
            
            // Force immediate recording of note off even when buffering
            if (typeof window.recordNote === 'function') {
                window.recordNote(noteName, false);
            } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                window.noteHistoryRecorder.recordNote(noteName, false);
            }
        }
        activeKeys[lowerKey] = false;
      }
    });
}

const keyMap = {}; // Initialize empty, will be populated by updateKeyMap
const activeKeys = {};

function updateKeyMap(baseOctave) {
    // Lower row
    keyMap['z'] = 'C' + baseOctave;
    keyMap['s'] = 'C#' + baseOctave;
    keyMap['x'] = 'D' + baseOctave;
    keyMap['d'] = 'D#' + baseOctave;
    keyMap['c'] = 'E' + baseOctave;
    keyMap['v'] = 'F' + baseOctave;
    keyMap['g'] = 'F#' + baseOctave;
    keyMap['b'] = 'G' + baseOctave;
    keyMap['h'] = 'G#' + baseOctave;
    keyMap['n'] = 'A' + baseOctave;
    keyMap['j'] = 'A#' + baseOctave;
    keyMap['m'] = 'B' + baseOctave;
    // Upper row (overlaps with lower row notes but higher octave)
    keyMap['q'] = 'C' + (baseOctave + 1);
    keyMap['2'] = 'C#' + (baseOctave + 1);
    keyMap['w'] = 'D' + (baseOctave + 1);
    keyMap['3'] = 'D#' + (baseOctave + 1);
    keyMap['e'] = 'E' + (baseOctave + 1);
    keyMap['r'] = 'F' + (baseOctave + 1);
    keyMap['5'] = 'F#' + (baseOctave + 1);
    keyMap['t'] = 'G' + (baseOctave + 1);
    keyMap['6'] = 'G#' + (baseOctave + 1);
    keyMap['y'] = 'A' + (baseOctave + 1);
    keyMap['7'] = 'A#' + (baseOctave + 1);
    keyMap['u'] = 'B' + (baseOctave + 1);
}

function playNote(note, frequency, volume = 1.0) {
  const now = audioChain.masterGainNode.context.currentTime;
  const nodeMap = new Map();
  
  // If the sweep effect is enabled, trigger a new sweep
  if (audioChain?.effectsManager?.effects?.sweep && document.getElementById('sweep-on')?.checked) {
    // Force a new sweep for each note
    const startFreq = parseFloat(document.getElementById('sweep-start').value);
    const endFreq = parseFloat(document.getElementById('sweep-end').value);
    const duration = parseFloat(document.getElementById('sweep-duration').value);
    const resonance = parseFloat(document.getElementById('sweep-resonance').value);
    
    // Use the effect's builtin startSweep if available, otherwise fallback to update
    if (typeof audioChain.effectsManager.effects.sweep.startSweep === 'function') {
      audioChain.effectsManager.effects.sweep.startSweep();
    } else {
      audioChain.effectsManager.effects.sweep.update({
        startFreq, endFreq, duration, resonance,
        forceReset: true // Add this flag to force reset
      });
    }
  }
  
  for (const osc of oscillatorManager.oscillators) {
    const settings = osc.settings;
    // Apply the oscillator's level to the volume
    const oscVolume = volume * (settings.level || 1.0);
    
    // Create oscillator based on type
    let oscillator;
    try {
      if (settings.type === 'pulse') {
        oscillator = trackNode(audioChain.masterGainNode.context.createOscillator());
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = frequency;
        const pulseWidth = settings.pulseWidth;
        const gainNode = trackNode(audioChain.masterGainNode.context.createGain());
        gainNode.gain.value = 0.5;
        gainNode.connect(audioChain.masterGainNode);
        const pulseOscillator = trackNode(audioChain.masterGainNode.context.createOscillator());
        pulseOscillator.type = 'sawtooth';
        pulseOscillator.frequency.value = frequency * 2;
        pulseOscillator.connect(gainNode);
        oscillator.connect(gainNode);
        gainNode.gain.value = pulseWidth;
      } else if (settings.type === 'noise') {
        oscillator = trackNode(audioChain.masterGainNode.context.createOscillator());
        oscillator.type = 'noise';
        oscillator.frequency.value = frequency;
      } else if (settings.type === 'bytebeat') {
        oscillator = createByteBeatOscillator(audioChain.masterGainNode.context, frequency, settings.byteBeatExpression || "-10*t^t%1", settings.bitDepth);
      } else {
        oscillator = trackNode(audioChain.masterGainNode.context.createOscillator());
        oscillator.type = settings.type;
        oscillator.frequency.value = frequency;
      }
      
      // Create filter chain for this oscillator
      const lpf = trackNode(audioChain.masterGainNode.context.createBiquadFilter());
      lpf.type = "lowpass";
      lpf.frequency.value = settings.lpfCutoff * audioChain.masterGainNode.context.sampleRate / 2;
      
      const hpf = trackNode(audioChain.masterGainNode.context.createBiquadFilter());
      hpf.type = "highpass";
      hpf.frequency.value = settings.hpfCutoff * audioChain.masterGainNode.context.sampleRate / 2;
      
      // Create gain node for envelope with volume parameter
      const gainNode = trackNode(audioChain.masterGainNode.context.createGain());
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(oscVolume, now + Math.max(0.005, settings.attack));
      gainNode.gain.linearRampToValueAtTime(settings.sustain * oscVolume, now + Math.max(0.005, settings.attack) + Math.max(0.005, settings.decay));
      
      // Connect all nodes
      oscillator.connect(gainNode);
      gainNode.connect(hpf);
      hpf.connect(lpf);
      lpf.connect(audioChain.masterGainNode);
      
      // Start oscillator with a tiny ramp to avoid clicks
      if (oscillator.start && settings.type !== 'bytebeat' && settings.type !== 'noise') { 
        oscillator.start(now);
      }
      
      // Store nodes for later release
      nodeMap.set(osc.id, { oscillator, gainNode, hpf, lpf, settings });
    } catch (e) {
      console.error("Error creating oscillator:", e);
    }
  }
  
  // Return release function
  return () => {
    const now = audioChain.masterGainNode.context.currentTime;
    
    for (const [id, { oscillator, gainNode, hpf, lpf, settings }] of nodeMap.entries()) {
      // Only release if the node hasn't been released yet
      if (gainNode && !gainNode.released) {
        gainNode.released = true;
        
        const releaseTime = Math.min(0.5, Math.max(0.05, settings.release));
        
        // Apply envelope for release
        try {
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(gainNode.gain.value || settings.sustain, now);
          gainNode.gain.linearRampToValueAtTime(0, now + releaseTime);
          
          // Schedule cleanup after release
          setTimeout(() => {
            releaseNode(oscillator);
            releaseNode(gainNode);
            releaseNode(hpf);
            releaseNode(lpf);
          }, releaseTime * 1000 + 100);
          
          // Set a timeout as fallback for cleanup
          if (oscillator && typeof oscillator.stop === 'function') {
            oscillator.stop(now + releaseTime + 0.05);
          }
        } catch (e) {
          console.warn("Error during note release:", e);
          releaseNode(oscillator);
          releaseNode(gainNode);
          releaseNode(hpf);
          releaseNode(lpf);
        }
      }
    }
  };
}

function releaseNode(node) {
  if (node) {
    if (node.stop) {
      node.stop();
    }
    if (node.disconnect) {
      node.disconnect();
    }
  }
}

function sanitizeString(s) {
  return s.replace(/[&<>"']/g, function(m) {
    return ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[m];
  });
}

window.addEventListener("message", function(e) {
  if (typeof e.data === "string" && (e.data.includes("<script") || e.origin.startsWith("http"))) {
    console.warn("Blocked potentially dangerous postMessage content");
    return;
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    // Release any held keys
    Object.keys(activeKeys).forEach(key => {
        if (activeKeys[key]) {
            const noteName = keyMap[key];
            if (noteName) {
                const keyElement = document.querySelector(`.key[data-note="${noteName}"]`);
                 if (keyElement && keyElement.release) {
                     // Use mouseup to trigger the release logic correctly
                     keyElement.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
                 }
                 
                 // Force explicit note-off recording when visibility changes
                 if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                     window.noteHistoryRecorder.recordNote(noteName, false);
                 }
            }
            activeKeys[key] = false; // Mark key as inactive
        }
    });
    // Also release all octave doubler notes
    if (octaveDoubler) {
      octaveDoubler.releaseAllNotes();
    }
    
    // Process any remaining notes in the buffer and clean up hanging notes
    if (window.noteHistoryRecorder) {
      if (typeof window.noteHistoryRecorder.cleanupHangingNotes === 'function') {
        window.noteHistoryRecorder.cleanupHangingNotes();
      }
      if (typeof window.noteHistoryRecorder.processNoteBuffer === 'function') {
        window.noteHistoryRecorder.processNoteBuffer();
      }
    }
  }
});

window.addEventListener('beforeunload', () => {
  clearInterval(audioPerformanceInterval);
  // Cleanup effects manager specifically
  if (window.currentEffectsManager && window.currentEffectsManager.cleanup) {
    window.currentEffectsManager.cleanup();
  }
  // Release octave doubler notes
  if (octaveDoubler) {
    octaveDoubler.releaseAllNotes();
  }
  // Clean up MIDI controller resources
  if (midiController) {
    midiController.cleanup();
  }
  // Process any remaining notes in the history buffer
  if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.processNoteBuffer === 'function') {
    window.noteHistoryRecorder.processNoteBuffer();
  }
  releaseAllNodes();
});

function optimizeForMobile() {
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
    const sampleRateSelect = document.getElementById('sample-rate');
    if (sampleRateSelect.value !== '44100') {
        console.log("Optimizing for mobile: Setting sample rate to 44100Hz");
        sampleRateSelect.value = '44100';
        // Manually trigger initialization since 'change' event might not fire if value is already 44100
        initializeAudioContext();
    }
    
    // For mobile devices, also force anti-aliasing on for better quality
    const aaCheckbox = document.getElementById('anti-alias');
    if (aaCheckbox && !aaCheckbox.checked) {
        aaCheckbox.checked = true;
        updateAntiAliasing(true, audioChain?.effectsManager);
    }
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  window.forceResumeAudioContext = function() {
    if (audioChain?.masterGainNode?.context) {
        return audioChain.masterGainNode.context.resume();
    } else if (window.audioContext) {
        return window.audioContext.resume();
    }
    return Promise.resolve();
  };

  window.initializeAudioContext = initializeAudioContext;

  // Load saved language before setting up controls
  currentLanguage = localStorage.getItem('lemonSynthLanguage') || 'en';

  setupGlobalControls(); // Setup listeners for global controls
  updateKeyMap(currentOctave); // Initialize keymap
  initializeAudioContext(); // Initial audio setup
  optimizeForMobile();

  // Initial translation after everything is loaded
  window.translateUI();

  // --- Upload Audio Handler (uses WebSim upload API) ---
  (function setupUploadAudio() {
    const uploadBtn = document.getElementById('upload-audio-btn');
    const uploadInput = document.getElementById('upload-audio-input');

    if (!uploadBtn || !uploadInput) return;

    uploadBtn.addEventListener('click', () => {
      uploadInput.click();
    });

    uploadInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      uploadBtn.disabled = true;
      const originalText = uploadBtn.textContent;
      uploadBtn.textContent = 'Uploading...';

      try {
        // Prefer the websim upload helper if available
        let url = null;
        if (window.websim && typeof window.websim.uploadFile === 'function') {
          url = await window.websim.uploadFile(file);
        } else if (window.websim && typeof window.websim.upload === 'function') {
          // older helper name
          url = await window.websim.upload(file);
        } else if (window.websim && typeof window.websim.uploadFile === 'undefined' && typeof window.websim.generateImage2 === 'function') {
          // fallback: try window.websim.uploadFile may be injected later
          url = await window.websim.uploadFile?.(file);
        } else if (typeof window.fetch === 'function') {
          // Last-resort: try a POST to /api/uploads (best-effort, may fail)
          const form = new FormData();
          form.append('file', file);
          const resp = await fetch('/api/uploads', { method: 'POST', body: form });
          if (resp.ok) {
            const body = await resp.json();
            url = body.url || body.fileUrl || null;
          } else {
            throw new Error('Upload endpoint returned ' + resp.status);
          }
        } else {
          throw new Error('No upload API available in this environment');
        }

        if (!url) throw new Error('Upload did not return a URL');

        // Show result to user and copy to clipboard
        alert('Upload complete:\n' + url);
        try {
          await navigator.clipboard.writeText(url);
          uploadBtn.textContent = 'Uploaded & Copied';
        } catch (err) {
          uploadBtn.textContent = 'Uploaded';
        }

        // Optionally: add the uploaded file as a sampler option (best-effort)
        try {
          // Append a new option to any sampler selectors present
          document.querySelectorAll('select[id$="-sample-selector"]').forEach(sel => {
            const opt = document.createElement('option');
            opt.value = url;
            opt.textContent = 'Uploaded: ' + file.name;
            opt.dataset.rootNote = 'C4';
            sel.appendChild(opt);
          });
        } catch (e) {
          console.warn('Could not add uploaded file to sampler selectors', e);
        }
      } catch (err) {
        console.error('Audio upload failed:', err);
        alert('Audio upload failed: ' + (err && err.message ? err.message : 'unknown error'));
      } finally {
        uploadBtn.disabled = false;
        setTimeout(() => { uploadBtn.textContent = originalText; }, 1200);
        uploadInput.value = ''; // clear selection
      }
    });
  })();

  // Load note history playback explicitly
  try {
    const historyPlaybackModule = await import('./note-history-playback.js');
    console.log("Note history playback module loaded successfully");
  } catch (err) {
    console.error("Failed to load Note History Playback:", err);
  }

  try {
    const presetEditorModule = await import('./preset-editor.js');
    if (typeof presetEditorModule.initPresetEditor === 'function') {
      // Pass the latest references after initialization
      presetEditorModule.initPresetEditor(audioChain, oscillatorManager, audioChain?.effectsManager);
      window.translateUI(); // Ensure modal is translated
    }
  } catch (err) {
      console.error("Failed to load Preset Editor UI:", err);
  }

  window.noteHistoryRecorder = createNoteHistoryRecorder(
    oscillatorManager || { getOscillators: () => [] },
    audioChain || { masterGainNode: { context: null } },
    octaveDoubler || { playNote: () => {}, releaseNote: () => {}, releaseAllNotes: () => {} }
  );

  // Store these global references explicitly for iOS
  window.currentOscillatorManager = oscillatorManager;
  window.currentOctaveDoubler = octaveDoubler;
  window.currentAudioChain = audioChain;

  // Also expose the AudioContext globally for iOS playback
  window.audioContext = audioChain?.masterGainNode?.context;

  // Expose keyToFrequency helper globally for note history
  window.keyToFrequency = keyToFrequency;

  // Expose updateOscillatorUI globally
  window.updateOscillatorUI = updateOscillatorUI;

  // Expose createByteBeatOscillator globally for oscillator UI
  window.createByteBeatOscillator = createByteBeatOscillator;

  setTimeout(() => {
    if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.initialize === 'function') {
      window.noteHistoryRecorder.initialize();
      console.log("Note history recorder initialized from main");
    }
  }, 500);

  // Enhanced audio context resumption for iOS and mobile
  const resumeAudio = () => {
    const currentAudioContext = audioChain?.masterGainNode?.context || window.audioContext;
    if (currentAudioContext && currentAudioContext.state === 'suspended') {
      currentAudioContext.resume().then(() => {
        console.log('AudioContext resumed by user interaction.');
        
        // On iOS, this is a good time to initialize the note history recorder
        if (/iPad|iPhone|iPod/.test(navigator.userAgent) && window.noteHistoryRecorder) {
          if (typeof window.noteHistoryRecorder.initialize === 'function') {
            window.noteHistoryRecorder.initialize();
            console.log("Note history recorder initialized for iOS");
          }
        }
      }).catch(err => console.error("Error resuming AudioContext:", err));
    }

    // Update global references for iOS playback
    window.currentOscillatorManager = oscillatorManager;
    window.currentOctaveDoubler = octaveDoubler;
    window.currentAudioChain = audioChain;
    window.audioContext = currentAudioContext;

    // No need to remove listeners immediately - we want any touch to resume audio on iOS
  };

  // Add listeners for multiple interaction types
  ['click', 'touchstart', 'keydown'].forEach(eventName => {
    document.addEventListener(eventName, resumeAudio, { capture: true });
  });

  // Make key functions directly accessible for iOS playback system
  window.playNote = window.playNote || function(note, frequency, volume = 1.0) {
    if (octaveDoubler && oscillatorManager) {
      return octaveDoubler.playNote(oscillatorManager, note, frequency, volume);
    }
    return null;
  };

  // Make sure playback functions are also directly available
  window.playNoteDirectly = function(note) {
    if (!note) return null;

    console.log("Direct note playback:", note);

    try {
      // First try to resume audio context
      const context = window.currentAudioChain?.masterGainNode?.context || window.audioContext;
      if (context && context.state === 'suspended') {
        context.resume().catch(e => console.warn("Context resume error:", e));
      }

      // Try multiple approaches to play the note
      if (window.currentOscillatorManager && typeof window.keyToFrequency === 'function') {
        const frequency = window.keyToFrequency(note);
        return window.currentOscillatorManager.playNote(note, frequency, 0.8);
      }
      else if (window.currentOctaveDoubler && window.currentOscillatorManager) {
        const frequency = window.keyToFrequency ? window.keyToFrequency(note) : 440 * Math.pow(2, (note.charCodeAt(0) - 'A'.charCodeAt(0)) / 12);
        return window.currentOctaveDoubler.playNote(window.currentOscillatorManager, note, frequency);
      }

      // Last resort fallback
      console.warn("Using fallback method for playing note:", note);
      const fallbackFrequency = note.includes('#') ? 466.16 : 440; // Default to A4 or A#4 if we can't calculate
      const oscManager = window.currentOscillatorManager || window.oscillatorManager;
      if (oscManager) {
        return oscManager.playNote(note, fallbackFrequency);
      }
    } catch (e) {
      console.error("Error in direct note playback:", e);
    }

    return null;
  };

  window.updateGlobalReferences = function() {
    window.currentOscillatorManager = oscillatorManager || window.currentOscillatorManager;
    window.currentOctaveDoubler = octaveDoubler || window.currentOctaveDoubler;
    window.currentAudioChain = audioChain || window.currentAudioChain;
    window.audioContext = audioChain?.masterGainNode?.context || window.audioContext;
  };

  setInterval(window.updateGlobalReferences, 1000);

  function updateRecContainerMarginForLang(lang) {
      // Remove any previously set data-lang attribute for safety
      document.body.removeAttribute('data-lang');
      if (lang === 'de' || lang === 'ja') {
          // Set a data-lang attribute to activate the CSS rule (see style.css)
          document.body.setAttribute('data-lang', lang);
          // If .rec-container present, also adjust its margin directly (just in case)
          setTimeout(() => {
              const recContainer = document.querySelector('.rec-container');
              if (recContainer) {
                  recContainer.style.marginTop = "16px";
              }
          }, 100);
      } else {
          // For other languages, ensure default margin
          setTimeout(() => {
              const recContainer = document.querySelector('.rec-container');
              if (recContainer) {
                  recContainer.style.marginTop = "-18px";
              }
          }, 100);
      }
  }

  // Hook adjustment into translation system and language selector
  const originalTranslateUI = window.translateUI;
  window.translateUI = function(lang = null) {
      originalTranslateUI(lang);
      const selectedLang = lang || (localStorage.getItem('lemonSynthLanguage') || 'en');
      updateRecContainerMarginForLang(selectedLang);
  };

  // Call once on initial load
  const initialLang = localStorage.getItem('lemonSynthLanguage') || 'en';
  updateRecContainerMarginForLang(initialLang);

  // Start Visualizer Loop
  startOscilloscope();

  if (window.initializeMIDI && window.midiController) {
    const origNoteOn = window.midiController && window.midiController.noteOn;
    window.midiController.noteOn = function(noteNumber, velocity) {
      if (typeof window.lemonSynthGetTuning === 'function') {
        const base = window.midiController.noteNumberToName(noteNumber);
        const parts = /([A-G]#?)(\d)/.exec(base);
        let adjFreq = window.midiController.noteNumberToFrequency(noteNumber);
        if (parts) {
          const [ , noteName, octave] = parts;
          const tuning = window.lemonSynthGetTuning();
          if (tuning && tuning.retuneBeforePlay) {
            const cents = tuning.getCentsFor(noteName, parseInt(octave));
            adjFreq = adjFreq * Math.pow(2, cents/1200);
          }
        }
        // Play using adjusted freq
        if (octaveDoubler && oscillatorManager) {
          const rel = octaveDoubler.playNote(oscillatorManager, base, adjFreq, velocity);
          return rel;
        }
      }
      // Fallback to original
      return origNoteOn ? origNoteOn.apply(this, arguments) : undefined;
    };
  }
});

function startOscilloscope() {
    const canvas = document.getElementById('oscilloscope');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    function draw() {
        requestAnimationFrame(draw);
        if (!window.currentAnalyser) return;

        const bufferLength = window.currentAnalyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        window.currentAnalyser.getByteTimeDomainData(dataArray);

        // Adjust canvas size to parent if needed
        if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Get theme-specific stroke color
        let strokeColor = '#f0c040';
        if (document.body.classList.contains('theme-8bit')) strokeColor = '#00ff00';
        else if (document.body.classList.contains('theme-pico8')) strokeColor = '#ff004d';
        else if (document.body.classList.contains('theme-dark')) strokeColor = '#f0c040';
        else if (document.body.classList.contains('theme-1bit')) strokeColor = '#ffffff';

        ctx.lineWidth = 2;
        ctx.strokeStyle = strokeColor;
        ctx.beginPath();

        const sliceWidth = canvas.width * 1.0 / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = v * canvas.height / 2;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);

            x += sliceWidth;
        }

        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
    }
    draw();
}