// Helper functions to track and restore effects state when audio context changes

// Store the tracked state globally
let globalEffectsState = null;

/**
 * Captures current effects state (enabled/disabled and parameters)
 */
export function trackEffectsState(effectsManager) {
  if (!effectsManager || !effectsManager.effects) {
      globalEffectsState = null;
      return null;
  };

  const state = {};
  const effects = effectsManager.effects;

  // Track enabled state and parameters for each effect
  Object.keys(effects).forEach(effectName => {
    const effect = effects[effectName];
    const checkbox = document.getElementById(`${effectName}-on`);
    const isEnabled = checkbox ? checkbox.checked : false;

    state[effectName] = {
      enabled: isEnabled,
      params: {}
    };

    // Capture parameters ONLY if the effect is currently enabled
    if (isEnabled) {
        const effectContent = document.getElementById(`${effectName}-content`);
        if (effectContent) {
            effectContent.querySelectorAll('input[type="range"], select').forEach(input => {
                 const paramName = input.id.replace(`${effectName}-`, '');
                 
                 // Special handling for doubler position
                 if (effectName === 'doubler' && (paramName === 'positionX' || paramName === 'positionY')) {
                     const indicator = document.getElementById('doubler-spatial-indicator');
                     if (indicator) {
                         const left = parseFloat(indicator.style.left || '50%') || 50;
                         const top = parseFloat(indicator.style.top || '50%') || 50;
                         state[effectName].params['positionX'] = (left / 50) - 1;
                         state[effectName].params['positionY'] = (top / 50) - 1;
                     }
                 } else {
                     state[effectName].params[paramName] = (input.type === 'range' ? parseFloat(input.value) : input.value);
                 }
            });
            
            // Correct delay value for doubler (convert ms to s)
            if (effectName === 'doubler' && state[effectName].params.delay !== undefined) {
                state[effectName].params.delay /= 1000; 
            }
        }
    }
  });

  console.log("Tracked effects state:", state);
  globalEffectsState = state; // Store globally
  return state;
}

/**
 * Restores effects state after audio context changes
 */
export function restoreEffectsState(effectsManager, previousState) {
  if (!effectsManager || !previousState) return;
  console.log("Restoring effects state:", previousState);

  // Immediately update the manager's state based on previousState
  Object.keys(previousState).forEach(effectName => {
      const effectState = previousState[effectName];
      if (effectsManager.effects[effectName]) {
          // Update the effect manager directly
          // Convert doubler delay back to ms for update function if needed
           let paramsToUpdate = { ...effectState.params };
           if (effectName === 'doubler' && paramsToUpdate.delay !== undefined) {
               paramsToUpdate.delay *= 1000; // Convert s back to ms for UI/update function
           }
          
          effectsManager.updateEffect(effectName, effectState.enabled, paramsToUpdate);
      }
  });
  
  // Update UI elements after a short delay to ensure they exist
  setTimeout(() => {
      console.log("Applying state to UI elements");
      Object.keys(previousState).forEach(effectName => {
          const effectState = previousState[effectName];
          const checkbox = document.getElementById(`${effectName}-on`);

          if (checkbox) {
              checkbox.checked = effectState.enabled;
          }

          if (effectState.enabled && effectState.params) {
              Object.keys(effectState.params).forEach(param => {
                  const control = document.getElementById(`${effectName}-${param}`);
                  let valueToSet = effectState.params[param];
                  
                  // Convert doubler delay back to ms for UI
                  if (effectName === 'doubler' && param === 'delay' && valueToSet !== undefined) {
                      valueToSet *= 1000;
                  }

                  if (control && valueToSet !== undefined) {
                      control.value = valueToSet;
                      // Trigger input event for sliders to update visuals
                      if (control.type === 'range') {
                          control.dispatchEvent(new Event('input', { bubbles: true }));
                      }
                  }
              });

              // Special UI handling for doubler spatial position
              if (effectName === 'doubler' && effectState.params.positionX !== undefined && effectState.params.positionY !== undefined) {
                  const indicator = document.getElementById('doubler-spatial-indicator');
                  if (indicator) {
                      const percentX = (effectState.params.positionX + 1) * 50;
                      const percentY = (effectState.params.positionY + 1) * 50;
                      indicator.style.left = `${percentX}%`;
                      indicator.style.top = `${percentY}%`;

                      const display = document.getElementById('doubler-position-display');
                      if (display) {
                          display.textContent = `X: ${effectState.params.positionX.toFixed(2)}, Y: ${effectState.params.positionY.toFixed(2)}`;
                      }
                  }
                  // Update width indicator as well
                  if (effectState.params.width !== undefined) {
                      import('./doubler-ui.js').then(module => {
                          module.updateWidthIndicator?.(effectState.params.width);
                      });
                  }
              }
          }
      });
  }, 150); // Increased delay slightly
}

// New function to restore state for a specific dynamically loaded effect UI
window.restoreEffectStateIfNeeded = (effectName, effectsManager) => {
    if (globalEffectsState && globalEffectsState[effectName]) {
        const effectState = globalEffectsState[effectName];
        console.log(`Restoring state for dynamically loaded effect: ${effectName}`, effectState);

        // Restore manager state
        let paramsToUpdate = { ...effectState.params };
         if (effectName === 'doubler' && paramsToUpdate.delay !== undefined) {
             paramsToUpdate.delay *= 1000; // Convert s back to ms for UI/update function
         }
        effectsManager.updateEffect(effectName, effectState.enabled, paramsToUpdate);

        // Restore UI state (checkbox, inputs, special UI)
        setTimeout(() => {
            const checkbox = document.getElementById(`${effectName}-on`);
            if (checkbox) checkbox.checked = effectState.enabled;

            if (effectState.enabled && effectState.params) {
                 Object.keys(effectState.params).forEach(param => {
                    const control = document.getElementById(`${effectName}-${param}`);
                     let valueToSet = effectState.params[param];
                    // Convert doubler delay back to ms for UI
                    if (effectName === 'doubler' && param === 'delay' && valueToSet !== undefined) {
                        valueToSet *= 1000;
                    }
                    if (control && valueToSet !== undefined) {
                         control.value = valueToSet;
                         if (control.type === 'range') {
                             control.dispatchEvent(new Event('input', { bubbles: true }));
                         }
                     }
                });
                 // Doubler special UI
                 if (effectName === 'doubler' && effectState.params.positionX !== undefined && effectState.params.positionY !== undefined) {
                    const indicator = document.getElementById('doubler-spatial-indicator');
                    if (indicator) {
                        const percentX = (effectState.params.positionX + 1) * 50;
                        const percentY = (effectState.params.positionY + 1) * 50;
                        indicator.style.left = `${percentX}%`;
                        indicator.style.top = `${percentY}%`;
                        const display = document.getElementById('doubler-position-display');
                        if (display) display.textContent = `X: ${effectState.params.positionX.toFixed(2)}, Y: ${effectState.params.positionY.toFixed(2)}`;
                    }
                    if (effectState.params.width !== undefined) {
                        import('./doubler-ui.js').then(module => {
                            module.updateWidthIndicator?.(effectState.params.width);
                        });
                    }
                }
            }
        }, 50); // Short delay for UI elements
    }
};