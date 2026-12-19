// EQ preset handling functionality
export function applyEQPreset(eqSettings) {
  if (!eqSettings || !Array.isArray(eqSettings)) return;
  
  const eqSliders = document.querySelectorAll('.eq-slider');
  
  // Match preset settings to EQ sliders by frequency
  eqSettings.forEach(setting => {
    const slider = Array.from(eqSliders).find(
      slider => parseFloat(slider.getAttribute('data-frequency')) === setting.frequency
    );
    
    if (slider) {
      slider.value = setting.gain;
      // Trigger the input event to update the filter
      slider.dispatchEvent(new Event('input'));
    }
  });
}

export function captureEQState() {
  const eqSettings = [];
  document.querySelectorAll('.eq-slider').forEach(slider => {
    eqSettings.push({
      frequency: parseFloat(slider.getAttribute('data-frequency')),
      gain: parseFloat(slider.value)
    });
  });
  return eqSettings;
}