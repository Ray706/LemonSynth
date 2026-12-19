import config from './config.js';
import { applyEQPreset, captureEQState } from './eq-presets.js';
// Import enhanced presets (make sure to use the *updated* version with all presets)
import { enhancedPresetsUpdated as enhancedPresets, addEQPresetsToLibrary } from './preset-library.js';
import { updatePresetUIElements, setEffectCheckboxState } from './preset-loader.js';
import { updateWidthIndicator } from './doubler-ui.js';
import { disableAllEffects, enablePresetEffects } from './preset-effect-handler.js';

// --- Use the correct, fully populated default preset list ---
const defaultPresets = addEQPresetsToLibrary(enhancedPresets);

// Flag to track if management listeners are attached
let managementListenersAttached = false;

// Load user presets from localStorage
function loadUserPresets() {
  try {
    const presets = localStorage.getItem('lemonSynthUserPresets');
    return presets ? JSON.parse(presets) : [];
  } catch (e) {
    console.error('Error loading user presets:', e);
    return [];
  }
}

// Save user presets to localStorage
function saveUserPresets(presets) {
  try {
    localStorage.setItem('lemonSynthUserPresets', JSON.stringify(presets));
  } catch (e) {
    console.error('Error saving user presets:', e);
    return false;
  }
}

// Get all presets (default + user)
function getAllPresets() {
  const userPresets = loadUserPresets();
  // Always combine defaultPresets (which now includes FM, PWM, FAT) with user
  return [...defaultPresets, ...userPresets];
}

// Apply a preset to the system
function applyPreset(preset, audioChain, oscillatorManager, effectsManager) {
  const settings = preset.settings;

  // RESET CONTROLS TO DEFAULTS FIRST
  document.getElementById('master-volume').value = config.masterVolume;
  audioChain.updateMasterVolume(config.masterVolume);

  document.getElementById('octave').value = config.defaultOctave;
  document.getElementById('octave').dispatchEvent(new Event('change'));

  document.getElementById('lpf-cutoff').value = 1;
  audioChain.updateLPFCutoff(1);
  document.getElementById('hpf-cutoff').value = 0;
  audioChain.updateHPFCutoff(0);

  disableAllEffects(effectsManager);
  applyEQPreset(config.eq);

  if (window.currentOctaveDoubler) {
    window.currentOctaveDoubler.updateSettings({
      enabled: false,
      octavesUp: 1,
      octavesDown: 0,
      upVolume: 0.7,
      downVolume: 0.6
    });
    const octaveDoublerUI = document.getElementById('octave-doubler-enable');
    if (octaveDoublerUI) {
      octaveDoublerUI.checked = false;
      octaveDoublerUI.dispatchEvent(new Event('change'));
    }
    if (document.getElementById('octave-doubler-up')) {
      document.getElementById('octave-doubler-up').value = 1;
      document.getElementById('octave-doubler-down').value = 0;
      document.getElementById('octave-doubler-up-vol').value = 0.7;
      document.getElementById('octave-doubler-down-vol').value = 0.6;
    }
  }

  const currentOscs = oscillatorManager.getOscillators();
  for (let i = currentOscs.length - 1; i >= 0; i--) {
    if (i > 0) {
      oscillatorManager.removeOscillator(currentOscs[i].id);
    }
  }

  const defaultOscSettings = {
    type: 'pulse',
    bitDepth: 32,
    pulseWidth: 0.5,
    noiseType: 'white',
    byteBeatExpression: "-10*t^t%1",
    fmRatio: 2.0,
    fmDepth: 50,
    fmWaveform: 'sine',
    fmFeedback: 0,
    amModulatorWaveform: 'sine',
    amModulatorFrequency: 5,
    amModulationDepth: 0.5,
    pwmRate: 2.0,
    pwmDepth: 0.3,
    level: 1.0,
    attack: 0.01,
    decay: 0.1,
    sustain: 0.8,
    release: 0.1,
    lpfCutoff: 1,
    hpfCutoff: 0,
    fat: false,
    fatVoiceCount: 3,
    fatBreadth: 0.3,
    fatDetune: 10,
  };

  oscillatorManager.updateOscillator(oscillatorManager.getOscillators()[0].id, defaultOscSettings);
  window.updateOscillatorUI(oscillatorManager);

  // APPLY THE PRESET SETTINGS

  if (settings.masterVolume !== undefined) {
    document.getElementById('master-volume').value = settings.masterVolume;
    audioChain.updateMasterVolume(settings.masterVolume);
  }

  if (settings.defaultOctave !== undefined) {
    document.getElementById('octave').value = settings.defaultOctave;
    document.getElementById('octave').dispatchEvent(new Event('change'));
  }

  // Fix: Apply *all* oscillators properly, supporting all new types
  if (settings.oscillators) {
    const currentManagerOscs = oscillatorManager.getOscillators();
    // Ensure oscillatorManager has enough oscillators, remove extras
    while (oscillatorManager.getOscillators().length > settings.oscillators.length && oscillatorManager.getOscillators().length > 1) {
        oscillatorManager.removeOscillator(oscillatorManager.getOscillators()[oscillatorManager.getOscillators().length - 1].id);
    }
    while (oscillatorManager.getOscillators().length < settings.oscillators.length) {
        oscillatorManager.addOscillator();
    }
    
    settings.oscillators.forEach((oscPresetSettings, index) => {
      const targetOscillator = oscillatorManager.getOscillators()[index];
      if (!targetOscillator) return; // Should not happen if logic above is correct

      const oscId = targetOscillator.id;
      
      // Start with a full set of defaults, then merge preset-specific settings
      const baseDefaultsForOsc = { ...defaultOscSettings }; 
      const freshOscSettings = { ...baseDefaultsForOsc, ...oscPresetSettings };
      
      oscillatorManager.updateOscillator(oscId, freshOscSettings);
    });

    window.updateOscillatorUI(oscillatorManager); // Update UI after all oscillator states are set

    // This timeout block is for ensuring UI elements reflect the state if direct manipulation is needed
    // after updateOscillatorUI might have run.
    settings.oscillators.forEach((osc, index) => {
      if (index >= oscillatorManager.getOscillators().length) return;
      const oscId = oscillatorManager.getOscillators()[index].id;
      
      // Trigger change on type selector to ensure UI consistency for special controls
      const typeSelector = document.getElementById(`osc-${oscId}-type`);
      if (typeSelector && typeSelector.value !== osc.type) {
        typeSelector.value = osc.type;
        typeSelector.dispatchEvent(new Event('change')); // This triggers updateOscControls
      }
      
      // After type change, the UI should be correct. Force-set specific values if needed.
      setTimeout(() => {
        // Helper to set value and dispatch event
        const setUiValue = (elementId, value, eventName = 'input') => {
          const el = document.getElementById(elementId);
          if (el && value !== undefined) {
            el.value = value;
            el.dispatchEvent(new Event(eventName));
          }
        };
        const setCheckboxValue = (elementId, checked) => {
             const el = document.getElementById(elementId);
             if (el && checked !== undefined) {
                 el.checked = checked;
                 el.dispatchEvent(new Event('change'));
             }
        };

        if (osc.type === 'pulse' && osc.pulseWidth !== undefined) setUiValue(`osc-${oscId}-pulse-width`, osc.pulseWidth);
        if (osc.type === 'noise' && osc.noiseType !== undefined) setUiValue(`osc-${oscId}-noise-type`, osc.noiseType, 'change');
        if (osc.type === 'bytebeat' && osc.byteBeatExpression !== undefined) setUiValue(`osc-${oscId}-bytebeat-expression`, osc.byteBeatExpression, 'change');
        
        if (osc.type === 'fm') {
          setUiValue(`osc-${oscId}-fm-ratio`, osc.fmRatio);
          setUiValue(`osc-${oscId}-fm-depth`, osc.fmDepth);
          setUiValue(`osc-${oscId}-fm-waveform`, osc.fmWaveform, 'change');
          setUiValue(`osc-${oscId}-fm-feedback`, osc.fmFeedback);
        }
        if (osc.type === 'am') {
          setUiValue(`osc-${oscId}-am-modulator-waveform`, osc.amModulatorWaveform, 'change');
          setUiValue(`osc-${oscId}-am-modulator-frequency`, osc.amModulatorFrequency);
          setUiValue(`osc-${oscId}-am-modulation-depth`, osc.amModulationDepth);
        }
        if (osc.type === 'pwm') {
          if(osc.pulseWidth !== undefined) setUiValue(`osc-${oscId}-pulse-width`, osc.pulseWidth);
          setUiValue(`osc-${oscId}-pwm-rate`, osc.pwmRate);
          setUiValue(`osc-${oscId}-pwm-depth`, osc.pwmDepth);
        }
        if (osc.type === 'wavetable') {
          // data is not directly in a UI field, manager handles it via the settings merge
        }

        if (osc.fat !== undefined) setCheckboxValue(`osc-${oscId}-fat`, osc.fat);
        if (osc.fatBreadth !== undefined) setUiValue(`osc-${oscId}-fatBreadth`, osc.fatBreadth);
        if (osc.fatDetune !== undefined) setUiValue(`osc-${oscId}-fatDetune`, osc.fatDetune);
        if (osc.fatVoiceCount !== undefined) setUiValue(`osc-${oscId}-fatVoiceCount`, osc.fatVoiceCount);
        
        // General ADSR, filters, etc. should be covered by updateOscillatorUI and the freshOscSettings
        if(osc.level !== undefined) setUiValue(`osc-${oscId}-level`, osc.level);
        if(osc.attack !== undefined) setUiValue(`osc-${oscId}-attack`, osc.attack);
        if(osc.decay !== undefined) setUiValue(`osc-${oscId}-decay`, osc.decay);
        if(osc.sustain !== undefined) setUiValue(`osc-${oscId}-sustain`, osc.sustain);
        if(osc.release !== undefined) setUiValue(`osc-${oscId}-release`, osc.release);
        if(osc.lpfCutoff !== undefined) setUiValue(`osc-${oscId}-lpf-cutoff`, osc.lpfCutoff);
        if(osc.hpfCutoff !== undefined) setUiValue(`osc-${oscId}-hpf-cutoff`, osc.hpfCutoff);
        if(osc.bitDepth !== undefined) setUiValue(`osc-${oscId}-bit-depth`, osc.bitDepth, 'change');


      }, 100); // Delay to ensure UI elements are rendered/updated by type change
    });
  }

  if (settings.effects) {
    enablePresetEffects(settings.effects, effectsManager);
  }

  if (settings.eq) {
    applyEQPreset(settings.eq);
  }

  if (settings.lpfCutoff !== undefined) {
    document.getElementById('lpf-cutoff').value = settings.lpfCutoff;
    audioChain.updateLPFCutoff(settings.lpfCutoff);
  }

  if (settings.hpfCutoff !== undefined) {
    document.getElementById('hpf-cutoff').value = settings.hpfCutoff;
    audioChain.updateHPFCutoff(settings.hpfCutoff);
  }

  if (settings.octaveDoubler && window.currentOctaveDoubler) {
    window.currentOctaveDoubler.updateSettings(settings.octaveDoubler);
    const octaveDoublerUI = document.getElementById('octave-doubler-enable');
    if (octaveDoublerUI) {
      octaveDoublerUI.checked = settings.octaveDoubler.enabled;
      octaveDoublerUI.dispatchEvent(new Event('change'));
    }
    if (document.getElementById('octave-doubler-up')) {
      document.getElementById('octave-doubler-up').value = settings.octaveDoubler.octavesUp;
      document.getElementById('octave-doubler-down').value = settings.octaveDoubler.octavesDown || 0;
      document.getElementById('octave-doubler-up-vol').value = settings.octaveDoubler.upVolume;
      document.getElementById('octave-doubler-down-vol').value = settings.octaveDoubler.downVolume;
    }
  }

  console.log('Applied preset:', preset.name);
}

// Capture the current state as a preset
function captureCurrentState() {
  const preset = {
    name: '',
    settings: {
      masterVolume: parseFloat(document.getElementById('master-volume').value),
      defaultOctave: parseInt(document.getElementById('octave').value),
      lpfCutoff: parseFloat(document.getElementById('lpf-cutoff').value),
      hpfCutoff: parseFloat(document.getElementById('hpf-cutoff').value),
      oscillators: [],
      effects: {},
      eq: captureEQState(),
      octaveDoubler: window.currentOctaveDoubler ? window.currentOctaveDoubler.getSettings() : null
    }
  };

  // Capture oscillator settings
  document.querySelectorAll('.oscillator-group').forEach(oscElement => {
    const oscId = oscElement.dataset.id;
    const osc = {
      type: oscElement.querySelector(`#osc-${oscId}-type`).value,
      bitDepth: parseInt(oscElement.querySelector(`#osc-${oscId}-bit-depth`).value),
      attack: parseFloat(oscElement.querySelector(`#osc-${oscId}-attack`).value),
      decay: parseFloat(oscElement.querySelector(`#osc-${oscId}-decay`).value),
      sustain: parseFloat(oscElement.querySelector(`#osc-${oscId}-sustain`).value),
      release: parseFloat(oscElement.querySelector(`#osc-${oscId}-release`).value),
      lpfCutoff: parseFloat(oscElement.querySelector(`#osc-${oscId}-lpf-cutoff`).value),
      hpfCutoff: parseFloat(oscElement.querySelector(`#osc-${oscId}-hpf-cutoff`).value),
      level: parseFloat(oscElement.querySelector(`#osc-${oscId}-level`).value)
    };

    // Add optional type-specific properties
    if (osc.type === 'pulse') {
      const pulseWidthElement = oscElement.querySelector(`#osc-${oscId}-pulse-width`);
      if (pulseWidthElement) {
        osc.pulseWidth = parseFloat(pulseWidthElement.value);
      }
    } else if (osc.type === 'noise') {
      const noiseTypeElement = oscElement.querySelector(`#osc-${oscId}-noise-type`);
      if (noiseTypeElement) {
        osc.noiseType = noiseTypeElement.value;
      }
    } else if (osc.type === 'bytebeat') {
      const byteBeatElement = oscElement.querySelector(`#osc-${oscId}-bytebeat-expression`);
      if (byteBeatElement) {
        osc.byteBeatExpression = byteBeatElement.value;
      }
    } else if (osc.type === 'fm') {
      const fmRatioElement = oscElement.querySelector(`#osc-${oscId}-fm-ratio`);
      if (fmRatioElement) osc.fmRatio = parseFloat(fmRatioElement.value);
      const fmDepthElement = oscElement.querySelector(`#osc-${oscId}-fm-depth`);
      if (fmDepthElement) osc.fmDepth = parseFloat(fmDepthElement.value);
      const fmWaveformElement = oscElement.querySelector(`#osc-${oscId}-fm-waveform`);
      if (fmWaveformElement) osc.fmWaveform = fmWaveformElement.value;
      const fmFeedbackElement = oscElement.querySelector(`#osc-${oscId}-fm-feedback`);
      if (fmFeedbackElement) osc.fmFeedback = parseFloat(fmFeedbackElement.value);
    } else if (osc.type === 'am') { // Capture AM params
      const amModWaveElement = oscElement.querySelector(`#osc-${oscId}-am-modulator-waveform`);
      if (amModWaveElement) osc.amModulatorWaveform = amModWaveElement.value;
      const amModFreqElement = oscElement.querySelector(`#osc-${oscId}-am-modulator-frequency`);
      if (amModFreqElement) osc.amModulatorFrequency = parseFloat(amModFreqElement.value);
      const amModDepthElement = oscElement.querySelector(`#osc-${oscId}-am-modulation-depth`);
      if (amModDepthElement) osc.amModulationDepth = parseFloat(amModDepthElement.value);
    } else if (osc.type === 'pwm') {
      const pulseWidthElement = oscElement.querySelector(`#osc-${oscId}-pulse-width`);
      if (pulseWidthElement) osc.pulseWidth = parseFloat(pulseWidthElement.value);
      const pwmRateElement = oscElement.querySelector(`#osc-${oscId}-pwm-rate`);
      if (pwmRateElement) osc.pwmRate = parseFloat(pwmRateElement.value);
      const pwmDepthElement = oscElement.querySelector(`#osc-${oscId}-pwm-depth`);
      if (pwmDepthElement) osc.pwmDepth = parseFloat(pwmDepthElement.value);
    } else if (osc.type === 'wavetable') {
        const oscData = oscillatorManager.getOscillators().find(o => o.id == oscId);
        if (oscData && oscData.settings.wavetableData) {
            osc.wavetableData = oscData.settings.wavetableData;
        }
    }

    // Capture Fat settings
    const fatCheckbox = oscElement.querySelector(`#osc-${oscId}-fat`);
    if (fatCheckbox) osc.fat = fatCheckbox.checked;
    const fatBreadthElement = oscElement.querySelector(`#osc-${oscId}-fatBreadth`);
    if (fatBreadthElement) osc.fatBreadth = parseFloat(fatBreadthElement.value);
    const fatDetuneElement = oscElement.querySelector(`#osc-${oscId}-fatDetune`);
    if (fatDetuneElement) osc.fatDetune = parseFloat(fatDetuneElement.value);
    const fatVoiceCountElement = oscElement.querySelector(`#osc-${oscId}-fatVoiceCount`);
    if (fatVoiceCountElement) osc.fatVoiceCount = parseInt(fatVoiceCountElement.value);
    

    preset.settings.oscillators.push(osc);
  });

  // Capture effect settings
  document.querySelectorAll('input[type="checkbox"][id$="-on"]').forEach(checkbox => {
    const effectName = checkbox.id.replace('-on', '');
    if (checkbox.checked) {
      const effectSettings = {
        enabled: true // Explicitly set enabled to true
      };

      // Find all inputs for this effect
      document.querySelectorAll(`[id^="${effectName}-"]`).forEach(input => {
        if (input.id === `${effectName}-on`) return; // Skip the 'on' checkbox itself

        const paramName = input.id.replace(`${effectName}-`, '');
        
        // Special handling for doubler position
        if (effectName === 'doubler' && (paramName === 'positionX' || paramName === 'positionY')) {
           const indicator = document.getElementById('doubler-spatial-indicator');
           if (indicator) {
               const left = parseFloat(indicator.style.left || '50%') || 50;
               const top = parseFloat(indicator.style.top || '50%') || 50;
               effectSettings['positionX'] = (left / 50) - 1;
               effectSettings['positionY'] = (top / 50) - 1;
           }
        } else {
           effectSettings[paramName] = input.type === 'checkbox' ? input.checked :
                                     (input.type === 'range' ? parseFloat(input.value) : input.value);
        }
      });
      
      // Correct delay value to seconds for doubler
      if (effectName === 'doubler' && effectSettings.delay !== undefined) {
         effectSettings.delay /= 1000; // Convert ms from UI to seconds for saving
      }

      preset.settings.effects[effectName] = effectSettings;
    }
  });

  return preset;
}

// Export presets to JSON file
function exportPresets() {
  const presets = loadUserPresets();
  if (presets.length === 0) {
    alert('No user presets to export.');
    return;
  }

  const dataStr = JSON.stringify(presets, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

  const exportFileDefaultName = 'lemon-synth-presets.json';

  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportFileDefaultName);
  linkElement.click();
  // No need to remove the link element immediately, browser handles it
}

// Import presets from JSON file - Simplify to use the new handler
function importPresets(fileInput) {
  // This is now just a wrapper that calls the handler in preset-loader.js
  const handleImport = async () => {
    try {
      await window.presetImportHandler(fileInput, () => {
        // Refresh the UI with current oscillatorManager and audioChain
        if (window.refreshPresetUICallback) {
          window.refreshPresetUICallback(window.currentAudioChain,
                                        window.currentOscillatorManager,
                                        window.currentEffectsManager);
        }
      });
    } catch (error) {
      console.error("Import error:", error);
    }
  };

  handleImport();
  return Promise.resolve(); // Return empty promise for backward compatibility
}

// Function to attach management button listeners only once
function attachPresetManagementListeners(audioChain, oscillatorManager, effectsManager) {
    if (managementListenersAttached) return;

    const presetSelect = document.getElementById('preset-select');
    const presets = getAllPresets(); // Need presets for save logic

    document.getElementById('save-preset-btn').addEventListener('click', () => {
        const presetName = prompt('Enter a name for your preset:');
        if (!presetName) return;

        const preset = captureCurrentState();
        preset.name = presetName;

        const userPresets = loadUserPresets();
        
        // Check if preset name already exists
        if (userPresets.some(p => p.name === presetName)) {
            if (!confirm(`A preset named "${presetName}" already exists. Overwrite?`)) {
                return;
            }
            // Remove existing preset with the same name
            const updatedUserPresets = userPresets.filter(p => p.name !== presetName);
             updatedUserPresets.push(preset);
             if (saveUserPresets(updatedUserPresets)) {
                // Refresh UI
                initPresetUI(audioChain, oscillatorManager, effectsManager); 
                // Select the updated preset
                const updatedPresets = getAllPresets();
                const newIndex = updatedPresets.findIndex(p => p.name === presetName);
                presetSelect.value = newIndex; 
                alert('Preset updated successfully!');
             } else {
                 alert('Error saving preset. Storage may be full or unavailable.');
             }
        } else {
            userPresets.push(preset);
            if (saveUserPresets(userPresets)) {
                // Refresh UI
                initPresetUI(audioChain, oscillatorManager, effectsManager); 
                // Select the new preset
                presetSelect.value = getAllPresets().length - 1;
                alert('Preset saved successfully!');
            } else {
                alert('Error saving preset. Storage may be full or unavailable.');
            }
        }
    });

    document.getElementById('export-presets-btn').addEventListener('click', () => {
        exportPresets();
    });

    document.getElementById('import-presets-input').addEventListener('change', (event) => {
        importPresets(event.target);
    });

    document.getElementById('import-presets-btn').addEventListener('click', () => {
        document.getElementById('import-presets-input').click();
    });

    // Add the Edit Presets button listener if it exists
    const editPresetsBtn = document.getElementById('edit-presets-btn');
    if (editPresetsBtn) {
        // Listener setup might be inside initPresetEditor, ensure it's handled there.
        // Or add listener here if not handled elsewhere.
    }
    
    managementListenersAttached = true;
    console.log("Preset management listeners attached.");
}

// Initialize preset UI
function initPresetUI(audioChain, oscillatorManager, effectsManager) {
  window.currentAudioChain = audioChain;
  window.currentOscillatorManager = oscillatorManager;
  window.currentEffectsManager = effectsManager;

  window.loadUserPresets = loadUserPresets;
  window.saveUserPresets = saveUserPresets;

  const presetSelect = document.getElementById('preset-select');
  const presets = getAllPresets();
  const currentSelectedValue = presetSelect.value;

  // --- Ensure all presets from enhancedPresets library are included ---
  presetSelect.innerHTML = '';
  presets.forEach((preset, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = preset.name + (index >= defaultPresets.length ? ' (User)' : '');
    presetSelect.appendChild(option);
  });

  if (currentSelectedValue !== null && currentSelectedValue < presets.length) {
      presetSelect.value = currentSelectedValue;
  } else if (presets.length > 0) {
      presetSelect.value = 0;
  }

  presetSelect.onchange = null;
  presetSelect.addEventListener('change', () => {
    const selectedIndex = parseInt(presetSelect.value);
    if (selectedIndex >= 0 && selectedIndex < presets.length) {
      applyPreset(presets[selectedIndex], audioChain, oscillatorManager, effectsManager);
    }
  });

  attachPresetManagementListeners(audioChain, oscillatorManager, effectsManager);

  if (!document.getElementById('edit-presets-btn')) {
    const editPresetsBtn = document.createElement('button');
    editPresetsBtn.id = 'edit-presets-btn';
    editPresetsBtn.className = 'preset-btn';
    editPresetsBtn.textContent = 'Edit Presets';

    const importBtn = document.getElementById('import-presets-btn');
    if (importBtn && importBtn.parentNode) {
       importBtn.parentNode.insertBefore(editPresetsBtn, importBtn.nextSibling);
    }
  }
  window.refreshPresetUICallback = initPresetUI;

  // Copy button logic & import handler remain unchanged
  const copyButton = document.querySelector('.copy-button');
  if (copyButton && !copyButton.listenerAttached) {
      copyButton.addEventListener('click', function() {
          const urlInput = document.querySelector('.share-url');
          urlInput.select();
          document.execCommand('copy');
          this.textContent = 'Copied!';
          setTimeout(() => {
              this.textContent = 'Copy URL';
          }, 2000);
      });
      copyButton.listenerAttached = true;
  }
  if (!window.presetImportHandler) {
    import('./preset-loader.js').then(module => {
      window.presetImportHandler = module.handlePresetImport;
    });
  }
}

// Export functions as before
export {
  defaultPresets,
  loadUserPresets,
  saveUserPresets,
  getAllPresets,
  applyPreset,
  captureCurrentState,
  exportPresets,
  importPresets,
  initPresetUI
};