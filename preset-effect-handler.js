// New file to handle effect state management during preset loading
import { updatePresetUIElements } from './preset-loader.js'; // Import needed for doubler UI
import config from './config.js'; // Import config for default effect settings

/**
 * Disables all effects visually and in the audio manager, resetting their parameters to defaults.
 * @param {Object} effectsManager - The effects manager
 */
export function disableAllEffects(effectsManager) {
  if (!effectsManager || !effectsManager.effects) return;

  // Find all effect checkboxes and uncheck them
  document.querySelectorAll('input[type="checkbox"][id$="-on"]').forEach(checkbox => {
    const effectName = checkbox.id.replace('-on', '');
    const defaultEffectSettings = config.effects[effectName] || {};

    // 1. Uncheck the UI checkbox
    if (checkbox.checked) {
        checkbox.checked = false;
        // No need to dispatch 'change' here as we'll update manager directly
    }

    // 2. Reset UI parameter controls to their defaults
    const effectContent = document.getElementById(`${effectName}-content`);
    if (effectContent) {
        Object.entries(defaultEffectSettings).forEach(([paramName, defaultValue]) => {
            // Skip 'enabled' as it's handled by the checkbox
            if (paramName === 'enabled') return;

            const control = document.getElementById(`${effectName}-${paramName}`);
            if (control) {
                let valueToSet = defaultValue;
                // Special case for doubler delay (UI is ms, config is s)
                if (effectName === 'doubler' && paramName === 'delay' && valueToSet !== undefined) {
                    valueToSet *= 1000;
                }
                control.value = valueToSet;

                // Dispatch input/change event for visual updates (e.g., slider displays)
                if (control.type === 'range' || control.tagName === 'SELECT') {
                    control.dispatchEvent(new Event('input', { bubbles: true }));
                    if (control.tagName === 'SELECT') {
                        control.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }
            }
        });
        // Special UI reset for doubler
        if (effectName === 'doubler') {
            updatePresetUIElements(effectName, defaultEffectSettings); // This handles spatial/width indicators
            
            // Explicitly reset motion path and speed UI
            const modeSelect = document.getElementById('doubler-spatial-mode');
            if (modeSelect) {
              modeSelect.value = defaultEffectSettings.motionPath || 'manual';
              modeSelect.dispatchEvent(new Event('change')); // Trigger UI update if any
            }
            const speedSlider = document.getElementById('doubler-movement-speed');
            const speedDisplay = document.getElementById('doubler-speed-display');
            if (speedSlider && speedDisplay) {
              speedSlider.value = defaultEffectSettings.motionSpeed || 1.0;
              speedDisplay.textContent = `${(defaultEffectSettings.motionSpeed || 1.0).toFixed(1)} Hz`;
              speedSlider.dispatchEvent(new Event('input'));
            }
            // Stop any ongoing doubler animation
            if (typeof window.stopDoublerPathAnimation === 'function') {
              window.stopDoublerPathAnimation();
            }
             if (typeof window.updateDoublerPathAnimationSpeed === 'function') {
              window.updateDoublerPathAnimationSpeed(defaultEffectSettings.motionSpeed || 1.0);
            }

            // Reset voice count UI
            const voiceCountInput = document.getElementById('doubler-voice-count');
            const voiceCountDisplay = document.getElementById('doubler-voice-count-display');
             if (voiceCountInput && voiceCountDisplay) {
                voiceCountInput.value = defaultEffectSettings.voiceCount || 2;
                voiceCountDisplay.textContent = `${defaultEffectSettings.voiceCount || 2} voices`;
                voiceCountInput.dispatchEvent(new Event('input'));
            }
        }
    }
    
    // 3. Update the effect in effectsManager to actually disable it AND reset its parameters
    if (effectsManager.updateEffect) {
      effectsManager.updateEffect(effectName, false, { ...defaultEffectSettings });
    }
  });
}

/**
 * Enables only effects specified in the preset and applies their settings
 * @param {Object} presetEffects - Effects from the preset { effectName: { enabled: true, ...params } }
 * @param {Object} effectsManager - The effects manager
 */
export function enablePresetEffects(presetEffects, effectsManager) {
  if (!presetEffects || !effectsManager) return;

  // Apply each effect setting from the preset
  Object.entries(presetEffects).forEach(([effectName, effectSettingsFromPreset]) => {
    const checkbox = document.getElementById(`${effectName}-on`);
    if (checkbox) {
      // Determine if the effect should be enabled based on the preset
      const shouldEnable = effectSettingsFromPreset.enabled === true;

      // Start with default settings for this effect, then merge preset settings
      // This ensures any parameters NOT in the preset get sensible defaults.
      const defaultParamsForThisEffect = config.effects[effectName] || {};
      const paramsToApply = { ...defaultParamsForThisEffect, ...effectSettingsFromPreset };
      delete paramsToApply.enabled; // 'enabled' is handled by the checkbox and manager call

      Object.entries(paramsToApply).forEach(([param, value]) => {
          let valueForUI = value;
          // Convert doubler delay from seconds (saved) to ms (UI)
          if (effectName === 'doubler' && param === 'delay' && valueForUI !== undefined) {
              valueForUI *= 1000;
          }
           
          const input = document.getElementById(`${effectName}-${param}`);
          if (input && valueForUI !== undefined) {
            input.value = valueForUI;
            // Trigger input event to update visual elements like sliders
            if (input.type === 'range' || input.tagName === 'SELECT') { // Changed to tagName for select
                 input.dispatchEvent(new Event('input', { bubbles: true }));
                 // Also trigger change for selects if needed
                 if (input.tagName === 'SELECT') { // Changed to tagName
                     input.dispatchEvent(new Event('change', { bubbles: true }));
                 }
            }
          }
      });
      
       // Special UI handling for doubler spatial/width after setting values
       if (effectName === 'doubler') {
           updatePresetUIElements(effectName, paramsToApply); // Pass merged params
           // Handle voice count display
           if (paramsToApply.voiceCount !== undefined) {
               const voiceCountInput = document.getElementById('doubler-voice-count');
               const voiceCountDisplay = document.getElementById('doubler-voice-count-display');
               if (voiceCountInput && voiceCountInput.value !== paramsToApply.voiceCount.toString()) {
                   voiceCountInput.value = paramsToApply.voiceCount;
                   voiceCountInput.dispatchEvent(new Event('input')); // Ensure display updates
               } else if (voiceCountInput && voiceCountDisplay){ // if value is same, still update display
                   voiceCountDisplay.textContent = `${paramsToApply.voiceCount} voices`;
               }
           }
           // Handle displays for other parameters
           if (paramsToApply.detune !== undefined) {
               const detuneDisplay = document.getElementById('doubler-detune-display');
               if (detuneDisplay) {
                   detuneDisplay.textContent = `${paramsToApply.detune} cents`;
               }
           }
           if (paramsToApply.delay !== undefined) {
               const delayDisplay = document.getElementById('doubler-delay-display');
               if (delayDisplay) {
                   // Convert from seconds to ms for display
                   delayDisplay.textContent = `${Math.round(paramsToApply.delay * 1000)} ms`;
               }
           }
           if (paramsToApply.width !== undefined) {
               const widthDisplay = document.getElementById('doubler-width-display');
               if (widthDisplay) {
                   widthDisplay.textContent = `${Math.round(paramsToApply.width * 100)}%`;
               }
           }
           // Handle motion path settings if present in the preset
           if (paramsToApply.motionPath !== undefined) {
               const modeSelect = document.getElementById('doubler-spatial-mode');
               if (modeSelect && modeSelect.value !== paramsToApply.motionPath) {
                   modeSelect.value = paramsToApply.motionPath;
                   modeSelect.dispatchEvent(new Event('change')); // To trigger animation logic
               } else if (modeSelect) { // if value is same, still call animation logic
                   if (paramsToApply.motionPath !== 'manual' && typeof window.startDoublerPathAnimation === 'function') {
                       window.startDoublerPathAnimation(paramsToApply.motionPath);
                   } else if (paramsToApply.motionPath === 'manual' && typeof window.stopDoublerPathAnimation === 'function') {
                       window.stopDoublerPathAnimation();
                   }
               }
           }
           if (paramsToApply.motionSpeed !== undefined) {
               const speedSlider = document.getElementById('doubler-movement-speed');
               const speedDisplay = document.getElementById('doubler-speed-display');
               if (speedSlider && speedSlider.value !== paramsToApply.motionSpeed.toString()) {
                   speedSlider.value = paramsToApply.motionSpeed;
                   speedSlider.dispatchEvent(new Event('input')); // To update display and animation speed
               } else if (speedSlider && speedDisplay) { // if value is same, update display and animation speed
                    speedDisplay.textContent = `${paramsToApply.motionSpeed.toFixed(1)} Hz`;
                     if (typeof window.updateDoublerPathAnimationSpeed === 'function') {
                       window.updateDoublerPathAnimationSpeed(paramsToApply.motionSpeed);
                   }
               }
           }
       }

      // NOW update the checkbox state and trigger the effect update
      // Always update the manager, even if checkbox state doesn't change, to apply new params
      const previousCheckedState = checkbox.checked;
      checkbox.checked = shouldEnable;
      effectsManager.updateEffect(effectName, shouldEnable, paramsToApply);
      
      if (checkbox.checked !== previousCheckedState) {
         checkbox.dispatchEvent(new Event('change'));
      }

    } else {
        console.warn(`Checkbox not found for effect: ${effectName}-on`);
    }
  });
}