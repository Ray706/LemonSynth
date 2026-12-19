// New file to handle preset loading operations
import { updateWidthIndicator } from './doubler-ui.js';

// Function to safely update UI elements for preset loading
export function updatePresetUIElements(effectName, effectSettings) {
  // Special handling for spatial controls in doubler effect
  if (effectName === 'doubler' && 
      effectSettings.positionX !== undefined && 
      effectSettings.positionY !== undefined) {
    
    // Update spatial position indicator
    const indicator = document.getElementById('doubler-spatial-indicator');
    if (indicator) {
      // Convert from -1,1 to 0,100 percentage for positioning
      const percentX = (effectSettings.positionX + 1) * 50;
      const percentY = (effectSettings.positionY + 1) * 50;
      indicator.style.left = `${percentX}%`;
      indicator.style.top = `${percentY}%`;
      
      // Update position display text
      const display = document.getElementById('doubler-position-display');
      if (display) {
        display.textContent = `X: ${effectSettings.positionX.toFixed(2)}, Y: ${effectSettings.positionY.toFixed(2)}`;
      }
    }
    
    // Update width indicator if present
    if (effectSettings.width !== undefined && typeof updateWidthIndicator === 'function') {
      updateWidthIndicator(effectSettings.width);
    }
  }
}

export function setEffectCheckboxState(effectName, value) {
  const checkbox = document.getElementById(`${effectName}-on`);
  if (checkbox) {
    checkbox.checked = value;
    return true;
  }
  return false;
}

export function setInputValue(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) {
    element.value = value;
    element.dispatchEvent(new Event('input'));
    return true;
  }
  return false;
}

// Add new function to handle import preset process with single prompt
export async function handlePresetImport(fileInput, refreshCallback) {
  try {
    const file = fileInput.files[0];
    if (!file) {
      alert('No file selected');
      return;
    }

    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async (event) => {
        try {
          // --- SECURITY: Check and sanitize preset import file content ---
          const text = event.target.result;
          if (typeof text !== 'string' || text.length > 1_000_000) {
            alert('Invalid preset file or file too large.');
            reject('Invalid file');
            return;
          }

          // Parse preset JSON
          const presets = JSON.parse(text);

          // --- SECURITY: Validate structure and allowed types ---
          if (!Array.isArray(presets) || presets.length > 100) {
            alert('Invalid preset file format: Expected an array of up to 100 presets.');
            reject('Invalid file format');
            return;
          }

          // Whitelist allowed fields
          function validatePreset(preset) {
            if (
              typeof preset !== "object" ||
              typeof preset.name !== "string" ||
              typeof preset.settings !== "object" ||
              preset.name.length > 48 ||
              /[<>$;]/.test(preset.name)
            ) return false;
            // Check for any fields in settings not on an allowed list
            const allowed = [
              "masterVolume", "defaultOctave", "lpfCutoff", "hpfCutoff",
              "oscillators", "effects", "eq", "octaveDoubler"
            ];
            for (let k in preset.settings) {
              if (!allowed.includes(k)) return false;
            }
            // ByteBeat safety (do weak check here; runtime does deep check)
            if (preset.settings.oscillators) {
              if (!Array.isArray(preset.settings.oscillators)) return false;
              for (let osc of preset.settings.oscillators) {
                if (osc.type === "bytebeat" && typeof osc.byteBeatExpression === "string") {
                  // Very basic sandbox check
                  if (/[<>;$\\]/.test(osc.byteBeatExpression)) return false;
                  if (/window|document|import|Function|require|eval/.test(osc.byteBeatExpression)) return false;
                }
              }
            }
            return true;
          }

          const validatedPresets = presets.filter(validatePreset);

          if (validatedPresets.length !== presets.length) {
            alert('One or more invalid presets were detected and skipped for security.');
          }

          if (validatedPresets.length === 0) {
            alert('No valid presets found in this file.');
            resolve([]);
            return;
          }

          // --- proceed as before ---
          const userPresets = await window.loadUserPresets();
          const existingNames = userPresets.map(p => p.name);

          // Filter out presets with names that already exist
          const newPresets = validatedPresets.filter(p => !existingNames.includes(p.name));

          if (newPresets.length === 0) {
            alert('All presets in this file already exist in your collection.');
            resolve(userPresets);
            return;
          }

          // Add only unique presets
          const updatedPresets = [...userPresets, ...newPresets];
          await window.saveUserPresets(updatedPresets);

          // Clear file input
          fileInput.value = '';

          if (typeof refreshCallback === 'function') {
            refreshCallback();
          }

          alert(`Successfully imported ${newPresets.length} new presets!`);
          resolve(updatedPresets);
        } catch (e) {
          console.error('Error parsing preset file:', e);
          alert('Error parsing preset file: ' + e.message);
          reject(e);
        }
      };

      reader.onerror = (e) => {
        alert('Error reading file');
        reject(e);
      };

      reader.readAsText(file);
    });
  } catch (e) {
    console.error('Import process error:', e);
    alert('Import failed: ' + e.message);
  }
}