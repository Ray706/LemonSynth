import { createOscillatorManager } from './create-oscillator-manager.js';
import { createWavetableEditor } from './wavetable-editor.js';

////
// Helper: Translate a given i18n key, fallback to English.
function tr(key) {
  let lang = localStorage.getItem('lemonSynthLanguage') || 'en';
  let t = (window.translations && window.translations[lang] && window.translations[lang][key]) ||
          (window.translations && window.translations['en'] && window.translations['en'][key]) ||
          key;
  return t;
}

export function initializeOscillatorUI(audioContext, destination) {
  // Create oscillator manager
  const oscillatorManager = createOscillatorManager(audioContext, destination);
  
  // Initialize oscillator UI
  updateOscillatorUI(oscillatorManager);
  
  // Add button to add a new oscillator
  document.getElementById('add-oscillator').addEventListener('click', () => {
    const newOsc = oscillatorManager.addOscillator();
    updateOscillatorUI(oscillatorManager);
  });
  
  return oscillatorManager;
}

// Function to update oscillator UI from the oscillator manager
export function updateOscillatorUI(oscillatorManager) {
  const oscillatorsContainer = document.getElementById('oscillators-container');
  
  // Save the current state of oscillators before clearing the container
  const existingOscillators = {};
  oscillatorsContainer.querySelectorAll('.oscillator-group').forEach(oscElement => {
    const oscId = oscElement.dataset.id;
    existingOscillators[oscId] = {
      type: oscElement.querySelector(`#osc-${oscId}-type`)?.value,
      carrierType: oscElement.querySelector(`#osc-${oscId}-carrier-type`)?.value, 
      level: oscElement.querySelector(`#osc-${oscId}-level`)?.value,
      bitDepth: oscElement.querySelector(`#osc-${oscId}-bit-depth`)?.value,
      attack: oscElement.querySelector(`#osc-${oscId}-attack`)?.value,
      decay: oscElement.querySelector(`#osc-${oscId}-decay`)?.value,
      sustain: oscElement.querySelector(`#osc-${oscId}-sustain`)?.value,
      release: oscElement.querySelector(`#osc-${oscId}-release`)?.value,
      lpfCutoff: oscElement.querySelector(`#osc-${oscId}-lpf-cutoff`)?.value,
      hpfCutoff: oscElement.querySelector(`#osc-${oscId}-hpf-cutoff`)?.value,
      pulseWidth: oscElement.querySelector(`#osc-${oscId}-pulse-width`)?.value,
      noiseType: oscElement.querySelector(`#osc-${oscId}-noise-type`)?.value,
      // Add FM params if they exist
      fmRatio: oscElement.querySelector(`#osc-${oscId}-fm-ratio`)?.value,
      fmDepth: oscElement.querySelector(`#osc-${oscId}-fm-depth`)?.value,
      fmWaveform: oscElement.querySelector(`#osc-${oscId}-fm-waveform`)?.value,
      fmFeedback: oscElement.querySelector(`#osc-${oscId}-fm-feedback`)?.value,
      // Add PWM params if they exist
      pwmRate: oscElement.querySelector(`#osc-${oscId}-pwm-rate`)?.value,
      pwmDepth: oscElement.querySelector(`#osc-${oscId}-pwm-depth`)?.value,
      // Add ByteBeat param
      byteBeatExpression: oscElement.querySelector(`#osc-${oscId}-bytebeat-expression`)?.value,
      // Add Fat params
      fat: oscElement.querySelector(`#osc-${oscId}-fat`)?.checked,
      fatBreadth: oscElement.querySelector(`#osc-${oscId}-fatBreadth`)?.value,
      fatDetune: oscElement.querySelector(`#osc-${oscId}-fatDetune`)?.value,
      fatVoiceCount: oscElement.querySelector(`#osc-${oscId}-fatVoiceCount`)?.value,
      amModulatorWaveform: oscElement.querySelector(`#osc-${oscId}-am-modulator-waveform`)?.value,
      amModulatorFrequency: oscElement.querySelector(`#osc-${oscId}-am-modulator-frequency`)?.value,
      amModulationDepth: oscElement.querySelector(`#osc-${oscId}-am-modulation-depth`)?.value,
      sample: oscElement.querySelector(`#osc-${oscId}-sample-selector`)?.value,
      sampleRootNote: oscElement.querySelector(`#osc-${oscId}-sample-root-note`)?.value,
    };
  });
  
  oscillatorsContainer.innerHTML = '';
  
  const oscillators = oscillatorManager.getOscillators();
  oscillators.forEach((osc, idx) => {
    // Apply saved values if they exist for this oscillator
    if (existingOscillators[osc.id]) {
      const savedValues = existingOscillators[osc.id];
      // Only update values that were actually changed by the user
      if (savedValues.type) osc.settings.type = savedValues.type;
      if (savedValues.carrierType) osc.settings.carrierType = savedValues.carrierType; 
      if (savedValues.level) osc.settings.level = parseFloat(savedValues.level);
      if (savedValues.bitDepth) osc.settings.bitDepth = parseInt(savedValues.bitDepth);
      if (savedValues.attack) osc.settings.attack = parseFloat(savedValues.attack);
      if (savedValues.decay) osc.settings.decay = parseFloat(savedValues.decay);
      if (savedValues.sustain) osc.settings.sustain = parseFloat(savedValues.sustain);
      if (savedValues.release) osc.settings.release = parseFloat(savedValues.release);
      if (savedValues.lpfCutoff) osc.settings.lpfCutoff = parseFloat(savedValues.lpfCutoff);
      if (savedValues.hpfCutoff) osc.settings.hpfCutoff = parseFloat(savedValues.hpfCutoff);
      if (savedValues.pulseWidth) osc.settings.pulseWidth = parseFloat(savedValues.pulseWidth);
      if (savedValues.noiseType) osc.settings.noiseType = savedValues.noiseType;
      // Apply saved FM, PWM, ByteBeat, Fat values
      if (savedValues.fmRatio) osc.settings.fmRatio = parseFloat(savedValues.fmRatio);
      if (savedValues.fmDepth) osc.settings.fmDepth = parseFloat(savedValues.fmDepth);
      if (savedValues.fmWaveform) osc.settings.fmWaveform = savedValues.fmWaveform;
      if (savedValues.fmFeedback) osc.settings.fmFeedback = parseFloat(savedValues.fmFeedback);
      if (savedValues.pwmRate) osc.settings.pwmRate = parseFloat(savedValues.pwmRate);
      if (savedValues.pwmDepth) osc.settings.pwmDepth = parseFloat(savedValues.pwmDepth);
      if (savedValues.byteBeatExpression) osc.settings.byteBeatExpression = savedValues.byteBeatExpression;
      if (savedValues.fat !== undefined) osc.settings.fat = savedValues.fat;
      if (savedValues.fatBreadth) osc.settings.fatBreadth = parseFloat(savedValues.fatBreadth);
      if (savedValues.fatDetune) osc.settings.fatDetune = parseFloat(savedValues.fatDetune);
      if (savedValues.fatVoiceCount) osc.settings.fatVoiceCount = parseInt(savedValues.fatVoiceCount);
      if (savedValues.amModulatorWaveform) osc.settings.amModulatorWaveform = savedValues.amModulatorWaveform;
      if (savedValues.amModulatorFrequency) osc.settings.amModulatorFrequency = parseFloat(savedValues.amModulatorFrequency);
      if (savedValues.amModulationDepth) osc.settings.amModulationDepth = parseFloat(savedValues.amModulationDepth);
      // Add Sampler params
      if (savedValues.sample) osc.settings.sample = savedValues.sample;
      if (savedValues.sampleRootNote) osc.settings.sampleRootNote = savedValues.sampleRootNote;
    }
    
    const oscDiv = createOscillatorControls(osc, oscillatorManager, idx + 1); 
    oscillatorsContainer.appendChild(oscDiv);
  });
}

// Function to update existing oscillator UI without recreating
function updateExistingOscillatorUI(oscElement, osc, oscillatorManager) {
  // Update controls only if they exist and their value doesn't match the model
  const typeSelect = oscElement.querySelector(`#osc-${osc.id}-type`);
  if (typeSelect && typeSelect.value !== osc.settings.type) {
    typeSelect.value = osc.settings.type;
    // Update special controls when type changes
    updateOscControls(oscElement, osc.id, osc.settings.type, oscillatorManager);
  }
  
  const levelInput = oscElement.querySelector(`#osc-${osc.id}-level`);
  if (levelInput && levelInput.value !== osc.settings.level.toString()) {
    levelInput.value = osc.settings.level.toString();
  }
  
  // Update each control if it exists
  const updateControl = (id, value) => {
    const control = oscElement.querySelector(`#osc-${osc.id}-${id}`);
    if (control && value !== undefined && control.value !== value.toString()) {
      control.value = value.toString();
    }
  };
  
  updateControl('bit-depth', osc.settings.bitDepth);
  updateControl('attack', osc.settings.attack);
  updateControl('decay', osc.settings.decay);
  updateControl('sustain', osc.settings.sustain);
  updateControl('release', osc.settings.release);
  updateControl('lpf-cutoff', osc.settings.lpfCutoff);
  updateControl('hpf-cutoff', osc.settings.hpfCutoff);
  
  // Update type-specific controls
  if (osc.settings.type === 'pulse' || osc.settings.type === 'pwm') {
    updateControl('pulse-width', osc.settings.pulseWidth);
  }
  if (osc.settings.type === 'pwm') {
    updateControl('pwm-rate', osc.settings.pwmRate);
    updateControl('pwm-depth', osc.settings.pwmDepth);
  }
  if (osc.settings.type === 'noise') {
    updateControl('noise-type', osc.settings.noiseType);
  }
  if (osc.settings.type === 'bytebeat') {
    updateControl('bytebeat-expression', osc.settings.byteBeatExpression);
  }
  if (osc.settings.type === 'fm') {
    updateControl('fm-ratio', osc.settings.fmRatio);
    updateControl('fm-depth', osc.settings.fmDepth);
    updateControl('fm-waveform', osc.settings.fmWaveform);
    updateControl('fm-feedback', osc.settings.fmFeedback);
  }
  if (osc.settings.type === 'am') {
    updateControl('carrier-type', osc.settings.carrierType); 
    updateControl('am-modulator-waveform', osc.settings.amModulatorWaveform);
    updateControl('am-modulator-frequency', osc.settings.amModulatorFrequency);
    updateControl('am-modulation-depth', osc.settings.amModulationDepth);
  }
  if (osc.settings.type === 'sampler') {
    updateControl('sample-selector', osc.settings.sample);
  }
  
  // Update Fat controls
  const fatCheckbox = oscElement.querySelector(`#osc-${osc.id}-fat`);
  if (fatCheckbox && osc.settings.fat !== undefined && fatCheckbox.checked !== osc.settings.fat) {
    fatCheckbox.checked = osc.settings.fat;
  }
  updateControl('fatBreadth', osc.settings.fatBreadth);
  updateControl('fatDetune', osc.settings.fatDetune);
  updateControl('fatVoiceCount', osc.settings.fatVoiceCount);
}

// Function to create UI controls for an oscillator (with translations)
function createOscillatorControls(osc, oscillatorManager, oscIdx) {
  const oscDiv = document.createElement('div');
  oscDiv.className = 'oscillator-group';
  oscDiv.dataset.id = osc.id;
  
  const titleDiv = document.createElement('div');
  titleDiv.className = 'oscillator-title';
  
  const titleH3 = document.createElement('h3');
  // Use translated Oscillator N label
  let lang = localStorage.getItem('lemonSynthLanguage') || 'en';
  let t = (window.translations && window.translations[lang]) || window.translations?.en || {};
  let oscLab = t["oscillatorN"] ? t["oscillatorN"].replace('{n}', oscIdx) : `Oscillator ${oscIdx}`;
  titleH3.textContent = oscLab;
  
  const removeBtn = document.createElement('button');
  removeBtn.className = 'remove-oscillator';
  removeBtn.textContent = tr('remove');
  removeBtn.onclick = () => {
    if (oscillatorManager.getOscillators().length > 1) {
      oscillatorManager.removeOscillator(osc.id);
      updateOscillatorUI(oscillatorManager);
    } else {
      alert('You must have at least one oscillator');
    }
  };
  
  titleDiv.appendChild(titleH3);
  titleDiv.appendChild(removeBtn);
  oscDiv.appendChild(titleDiv);
  
  // Create controls based on oscillator settings
  const controls = [
    {
      type: 'select',
      id: `osc-${osc.id}-type`,
      label: tr('oscType'),
      value: osc.settings.type,
      options: [
        { value: 'pulse', text: tr('pulse') },
        { value: 'pwm', text: tr('pwm') },
        { value: 'sawtooth', text: tr('sawtooth') },
        { value: 'sine', text: tr('sine') },
        { value: 'triangle', text: tr('triangle') },
        { value: 'foldedSine', text: tr('foldedSine') }, 
        { value: 'noise', text: tr('noise') },
        { value: 'bytebeat', text: tr('bytebeat') },
        { value: 'fm', text: tr('fm') },
        { value: 'am', text: tr('am') },
        { value: 'sampler', text: 'Sampler' },
        { value: 'wavetable', text: 'Wavetable' },
      ],
      onChange: (value) => {
        oscillatorManager.updateOscillator(osc.id, { type: value });
        updateOscControls(oscDiv, osc.id, value, oscillatorManager);
      }
    },
    {
      type: 'range',
      id: `osc-${osc.id}-level`,
      label: tr('level'),
      min: 0,
      max: 1,
      step: 0.01,
      value: osc.settings.level || 1.0,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { level: parseFloat(value) })
    },
    {
      type: 'select',
      id: `osc-${osc.id}-bit-depth`,
      label: tr('bitDepth'),
      value: osc.settings.bitDepth,
      options: [
        { value: '32', text: tr('bitDepth32') },
        { value: '24', text: tr('bitDepth24') },
        { value: '16', text: tr('bitDepth16') },
        { value: '8', text: tr('bitDepth8') }
      ],
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { bitDepth: parseInt(value) })
    },
    {
      type: 'range',
      id: `osc-${osc.id}-attack`,
      label: tr('attack'),
      min: 0.001,
      max: 2,
      step: 0.001,
      value: osc.settings.attack,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { attack: parseFloat(value) })
    },
    {
      type: 'range',
      id: `osc-${osc.id}-decay`,
      label: tr('decay'),
      min: 0.001,
      max: 2,
      step: 0.001,
      value: osc.settings.decay,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { decay: parseFloat(value) })
    },
    {
      type: 'range',
      id: `osc-${osc.id}-sustain`,
      label: tr('sustain'),
      min: 0,
      max: 1,
      step: 0.01,
      value: osc.settings.sustain,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { sustain: parseFloat(value) })
    },
    {
      type: 'range',
      id: `osc-${osc.id}-release`,
      label: tr('release'),
      min: 0.001,
      max: 2,
      step: 0.001,
      value: osc.settings.release,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { release: parseFloat(value) })
    },
    {
      type: 'range',
      id: `osc-${osc.id}-lpf-cutoff`,
      label: tr('lpfCutoff'),
      min: 0,
      max: 1,
      step: 0.01,
      value: osc.settings.lpfCutoff,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { lpfCutoff: parseFloat(value) })
    },
    {
      type: 'range',
      id: `osc-${osc.id}-hpf-cutoff`,
      label: tr('hpfCutoff'),
      min: 0,
      max: 1,
      step: 0.01,
      value: osc.settings.hpfCutoff,
      onChange: (value) => oscillatorManager.updateOscillator(osc.id, { hpfCutoff: parseFloat(value) })
    }
  ];
  
  // Add controls to oscillator div
  controls.forEach(control => {
    const controlDiv = document.createElement('div');
    controlDiv.className = 'oscillator-control';
    
    const label = document.createElement('label');
    label.htmlFor = control.id;
    label.textContent = control.label;
    
    let input;
    if (control.type === 'select') {
      input = document.createElement('select');
      control.options.forEach(option => {
        const opt = document.createElement('option');
        opt.value = option.value;
        opt.textContent = option.text;
        if (control.value.toString() === option.value) {
          opt.selected = true;
        }
        input.appendChild(opt);
      });
    } else if (control.type === 'range') {
      input = document.createElement('input');
      input.type = 'range';
      input.min = control.min;
      input.max = control.max;
      input.step = control.step;
      input.value = control.value;
    }
    
    input.id = control.id;
    input.addEventListener('change', (e) => control.onChange(e.target.value));
    
    controlDiv.appendChild(label);
    controlDiv.appendChild(input);
    oscDiv.appendChild(controlDiv);
  });
  
  // Add the "Fat" controls, always present
  addFatControls(oscDiv, osc, oscillatorManager);
  
  // Add special controls based on the oscillator type
  function updateOscControls(oscDiv, oscId, type, oscillatorManager) {
    // Get the current oscillator settings
    const oscillator = oscillatorManager.getOscillators().find(osc => osc.id == oscId);
    
    // Remove existing special controls
    oscDiv.querySelectorAll('.pulse-width-control, .noise-type-control, .bytebeat-control, .fm-control, .pwm-control, .am-control, .carrier-type-control, .sampler-control').forEach(el => el.remove());
    
    // Add appropriate special controls based on type
    if (type === 'pulse') {
      // Use the current value from oscillator if available, otherwise default
      const pulseWidth = oscillator?.settings?.pulseWidth || 0.5;
      addPulseWidthControl(oscDiv, oscId, pulseWidth, oscillatorManager);
    } else if (type === 'pwm') {
      // Add PWM-specific controls
      const pulseWidth = oscillator?.settings?.pulseWidth || 0.5;
      const pwmRate = oscillator?.settings?.pwmRate || 2.0;
      const pwmDepth = oscillator?.settings?.pwmDepth || 0.3;
      addPWMControls(oscDiv, oscId, { pulseWidth, pwmRate, pwmDepth }, oscillatorManager);
    } else if (type === 'noise') {
      // Use the current value from oscillator if available, otherwise default
      const noiseType = oscillator?.settings?.noiseType || 'white';
      addNoiseTypeControl(oscDiv, oscId, noiseType, oscillatorManager);
    } else if (type === 'bytebeat') {
      // Use the current expression from oscillator if available, otherwise default
      const byteBeatExpression = oscillator?.settings?.byteBeatExpression || "-10*t^t%1";
      addByteBeatControl(oscDiv, oscId, byteBeatExpression, oscillatorManager);
    } else if (type === 'fm') {
      // Add FM synthesis controls
      const fmRatio = oscillator?.settings?.fmRatio || 2.0;
      const fmDepth = oscillator?.settings?.fmDepth || 50;
      const fmWaveform = oscillator?.settings?.fmWaveform || 'sine';
      const fmFeedback = oscillator?.settings?.fmFeedback || 0;
      
      addFMControls(oscDiv, oscId, { fmRatio, fmDepth, fmWaveform, fmFeedback }, oscillatorManager);
    } else if (type === 'am') {
      // Add Carrier Type Selector for AM
      const carrierType = oscillator?.settings?.carrierType || 'sine';
      addCarrierTypeControl(oscDiv, oscId, carrierType, oscillatorManager);

      // Add AM synthesis controls
      const amModulatorWaveform = oscillator?.settings?.amModulatorWaveform || 'sine';
      const amModulatorFrequency = oscillator?.settings?.amModulatorFrequency || 5;
      const amModulationDepth = oscillator?.settings?.amModulationDepth || 0.5;
      addAMControls(oscDiv, oscId, { amModulatorWaveform, amModulatorFrequency, amModulationDepth }, oscillatorManager);
    } else if (type === 'sampler') {
      const sample = oscillator?.settings?.sample || 'Xylophone_Hard_C4_ff_01_far.flac';
      addSamplerControl(oscDiv, oscId, sample, oscillatorManager);
    } else if (type === 'wavetable') {
      const data = oscillator?.settings?.wavetableData || [];
      addWavetableControl(oscDiv, oscId, data, oscillatorManager);
    }
    // No specific controls for 'foldedSine', 'sine', 'sawtooth', 'triangle' by default
  }

  updateOscControls(oscDiv, osc.id, osc.settings.type, oscillatorManager);
  
  return oscDiv;
}

// --- Wavetable Control ---
function addWavetableControl(oscDiv, oscId, data, oscillatorManager) {
  const controlDiv = document.createElement('div');
  controlDiv.className = 'oscillator-control wavetable-control';

  const label = document.createElement('label');
  label.textContent = 'Custom Waveform';

  const editBtn = document.createElement('button');
  editBtn.className = 'preset-btn';
  editBtn.textContent = 'Edit Waveform';
  editBtn.style.padding = '4px 8px';
  editBtn.style.fontSize = '12px';

  const editor = createWavetableEditor((newData) => {
    oscillatorManager.updateOscillator(oscId, { wavetableData: newData });
  });

  editBtn.onclick = () => editor.open(oscillatorManager.getOscillators().find(o => o.id == oscId).settings.wavetableData);

  controlDiv.appendChild(label);
  controlDiv.appendChild(editBtn);

  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  insertAfter(controlDiv, typeControl);
}

// Fat controls for "fatter" waveform (spread, detune, voice count)
// Always added, but only take effect when enabled
function addFatControls(oscDiv, osc, oscillatorManager) {
  const fatDiv = document.createElement('div');
  fatDiv.className = 'oscillator-control fat-control';
  fatDiv.style.marginTop = '10px';
  fatDiv.style.background = 'rgba(255,255,200,0.5)';

  // Fat enable checkbox
  const enableLabel = document.createElement('label');
  enableLabel.style.fontWeight = 'bold';
  enableLabel.htmlFor = `osc-${osc.id}-fat`;
  enableLabel.innerHTML = `<input type="checkbox" id="osc-${osc.id}-fat"> ${tr('fatUnison')}`;

  const fatCheckbox = enableLabel.querySelector('input');
  fatCheckbox.checked = !!osc.settings.fat;
  fatCheckbox.style.marginRight = '6px';
  fatCheckbox.addEventListener('change', (e) => {
    oscillatorManager.updateOscillator(osc.id, { fat: e.target.checked });
  });

  // Breadth slider (width/spread)
  const breadthLabel = document.createElement('label');
  breadthLabel.htmlFor = `osc-${osc.id}-fatBreadth`;
  breadthLabel.textContent = tr('fatBreadth');
  breadthLabel.style.fontWeight = '';
  const breadthSlider = document.createElement('input');
  breadthSlider.type = 'range';
  breadthSlider.id = `osc-${osc.id}-fatBreadth`;
  breadthSlider.min = 0;
  breadthSlider.max = 1;
  breadthSlider.step = 0.01;
  breadthSlider.value = (osc.settings.fatBreadth === undefined) ? 0.3 : osc.settings.fatBreadth;

  const breadthDisplay = document.createElement('span');
  breadthDisplay.style.fontSize = '12px';
  breadthDisplay.style.marginLeft = '7px';
  breadthDisplay.textContent = `${Math.round(parseFloat(breadthSlider.value) * 100)}%`;

  breadthSlider.addEventListener('input', e => {
    oscillatorManager.updateOscillator(osc.id, { fatBreadth: parseFloat(e.target.value) });
    breadthDisplay.textContent = `${Math.round(parseFloat(e.target.value) * 100)}%`;
  });

  // Detune slider
  const detuneLabel = document.createElement('label');
  detuneLabel.htmlFor = `osc-${osc.id}-fatDetune`;
  detuneLabel.textContent = tr('fatDetune');
  detuneLabel.style.fontWeight = '';
  const detuneSlider = document.createElement('input');
  detuneSlider.type = 'range';
  detuneSlider.id = `osc-${osc.id}-fatDetune`;
  detuneSlider.min = 0;
  detuneSlider.max = 50;
  detuneSlider.step = 1;
  detuneSlider.value = (osc.settings.fatDetune === undefined) ? 10 : osc.settings.fatDetune;

  const detuneDisplay = document.createElement('span');
  detuneDisplay.style.fontSize = '12px';
  detuneDisplay.style.marginLeft = '7px';
  detuneDisplay.textContent = `${detuneSlider.value} cents`;

  detuneSlider.addEventListener('input', e => {
    oscillatorManager.updateOscillator(osc.id, { fatDetune: parseFloat(e.target.value) });
    detuneDisplay.textContent = `${e.target.value} cents`;
  });

  // Voice count slider (2-8)
  const voicesLabel = document.createElement('label');
  voicesLabel.htmlFor = `osc-${osc.id}-fatVoiceCount`;
  voicesLabel.textContent = tr('fatVoices');
  voicesLabel.style.fontWeight = '';
  const voicesSlider = document.createElement('input');
  voicesSlider.type = 'range';
  voicesSlider.id = `osc-${osc.id}-fatVoiceCount`;
  voicesSlider.min = 2;
  voicesSlider.max = 8;
  voicesSlider.step = 1;
  voicesSlider.value = (osc.settings.fatVoiceCount === undefined) ? 3 : osc.settings.fatVoiceCount;

  const voicesDisplay = document.createElement('span');
  voicesDisplay.style.fontSize = '12px';
  voicesDisplay.style.marginLeft = '7px';
  voicesDisplay.textContent = `${voicesSlider.value} ${tr('fatVoices').toLowerCase()}`;

  voicesSlider.addEventListener('input', e => {
    oscillatorManager.updateOscillator(osc.id, { fatVoiceCount: parseInt(e.target.value) });
    voicesDisplay.textContent = `${e.target.value} ${tr('fatVoices').toLowerCase()}`;
  });

  // Assemble controls
  fatDiv.appendChild(enableLabel);
  fatDiv.appendChild(document.createElement('br'));
  fatDiv.appendChild(breadthLabel);
  fatDiv.appendChild(breadthSlider);
  fatDiv.appendChild(breadthDisplay);
  fatDiv.appendChild(document.createElement('br'));
  fatDiv.appendChild(detuneLabel);
  fatDiv.appendChild(detuneSlider);
  fatDiv.appendChild(detuneDisplay);
  fatDiv.appendChild(document.createElement('br'));
  fatDiv.appendChild(voicesLabel);
  fatDiv.appendChild(voicesSlider);
  fatDiv.appendChild(voicesDisplay);

  // Visual cue if "fat" is not supported for this osc type
  const notSupported = !(['pulse', 'pwm', 'sawtooth', 'triangle', 'sine', 'foldedSine', 'wavetable'].includes(osc.settings.type)); 
  if (notSupported) {
    const warnDiv = document.createElement('div');
    warnDiv.style.color = "#cc6600";
    warnDiv.style.fontSize = '11px';
    warnDiv.textContent = "Fat (unison) only available for pulse, pwm, sawtooth, triangle, sine, and folded sine."; 
    fatDiv.appendChild(warnDiv);
    fatDiv.style.opacity = "0.6";
  } else {
    fatDiv.style.opacity = '';
  }

  const lastControl = oscDiv.querySelector('.oscillator-control:last-of-type');
  if (lastControl && lastControl.parentNode) {
    lastControl.parentNode.insertBefore(fatDiv, lastControl.nextSibling);
  } else {
    oscDiv.appendChild(fatDiv);
  }
}

function addPWMControls(oscDiv, oscId, values, oscillatorManager) {
  // Add base pulse width control
  const pulseWidthDiv = document.createElement('div');
  pulseWidthDiv.className = 'oscillator-control pwm-control';
  
  const pulseWidthLabel = document.createElement('label');
  pulseWidthLabel.htmlFor = `osc-${oscId}-pulse-width`;
  pulseWidthLabel.textContent = tr('pulseWidth');
  
  const pulseWidthInput = document.createElement('input');
  pulseWidthInput.type = 'range';
  pulseWidthInput.id = `osc-${oscId}-pulse-width`;
  pulseWidthInput.min = 0.01;
  pulseWidthInput.max = 0.99;
  pulseWidthInput.step = 0.01;
  pulseWidthInput.value = values.pulseWidth;
  
  pulseWidthInput.addEventListener('input', (e) => {
    oscillatorManager.updateOscillator(oscId, { pulseWidth: parseFloat(e.target.value) });
  });
  
  pulseWidthDiv.appendChild(pulseWidthLabel);
  pulseWidthDiv.appendChild(pulseWidthInput);
  
  // Add PWM rate control
  const rateDiv = document.createElement('div');
  rateDiv.className = 'oscillator-control pwm-control';
  
  const rateLabel = document.createElement('label');
  rateLabel.htmlFor = `osc-${oscId}-pwm-rate`;
  rateLabel.textContent = tr('pwmRate');
  
  const rateInput = document.createElement('input');
  rateInput.type = 'range';
  rateInput.id = `osc-${oscId}-pwm-rate`;
  rateInput.min = 0.1;
  rateInput.max = 20;
  rateInput.step = 0.1;
  rateInput.value = values.pwmRate;
  
  const rateDisplay = document.createElement('span');
  rateDisplay.id = `osc-${oscId}-pwm-rate-display`;
  rateDisplay.className = 'param-display';
  rateDisplay.textContent = values.pwmRate + ' Hz';
  
  rateInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { pwmRate: value });
    rateDisplay.textContent = value + ' Hz';
  });
  
  rateDiv.appendChild(rateLabel);
  rateDiv.appendChild(rateInput);
  rateDiv.appendChild(rateDisplay);
  
  // Add PWM depth control
  const depthDiv = document.createElement('div');
  depthDiv.className = 'oscillator-control pwm-control';
  
  const depthLabel = document.createElement('label');
  depthLabel.htmlFor = `osc-${oscId}-pwm-depth`;
  depthLabel.textContent = tr('pwmDepth');
  
  const depthInput = document.createElement('input');
  depthInput.type = 'range';
  depthInput.id = `osc-${oscId}-pwm-depth`;
  depthInput.min = 0;
  depthInput.max = 0.9;
  depthInput.step = 0.01;
  depthInput.value = values.pwmDepth;
  
  const depthDisplay = document.createElement('span');
  depthDisplay.id = `osc-${oscId}-pwm-depth-display`;
  depthDisplay.className = 'param-display';
  depthDisplay.textContent = Math.round(values.pwmDepth * 100) + '%';
  
  depthInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { pwmDepth: value });
    depthDisplay.textContent = Math.round(value * 100) + '%';
  });
  
  depthDiv.appendChild(depthLabel);
  depthDiv.appendChild(depthInput);
  depthDiv.appendChild(depthDisplay);
  
  // Find where to insert these controls (after the oscillator type)
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  const insertAfter = (newNode, referenceNode) => {
    referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
  };
  
  // Insert the controls
  insertAfter(pulseWidthDiv, typeControl);
  insertAfter(rateDiv, pulseWidthDiv);
  insertAfter(depthDiv, rateDiv);
}

// Add FM synthesis controls to oscillator
function addFMControls(oscDiv, oscId, values, oscillatorManager) {
  const ratioDiv = document.createElement('div');
  ratioDiv.className = 'oscillator-control fm-control';
  
  const ratioLabel = document.createElement('label');
  ratioLabel.htmlFor = `osc-${oscId}-fm-ratio`;
  ratioLabel.textContent = tr('fmRatio');
  
  const ratioInput = document.createElement('input');
  ratioInput.type = 'range';
  ratioInput.id = `osc-${oscId}-fm-ratio`;
  ratioInput.min = 0.1;
  ratioInput.max = 8;
  ratioInput.step = 0.1;
  ratioInput.value = values.fmRatio;
  
  const ratioDisplay = document.createElement('span');
  ratioDisplay.id = `osc-${oscId}-fm-ratio-display`;
  ratioDisplay.className = 'param-display';
  ratioDisplay.textContent = values.fmRatio;
  
  ratioInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { fmRatio: value });
    ratioDisplay.textContent = value;
  });
  
  ratioDiv.appendChild(ratioLabel);
  ratioDiv.appendChild(ratioInput);
  ratioDiv.appendChild(ratioDisplay);
  
  // Add FM Depth control
  const depthDiv = document.createElement('div');
  depthDiv.className = 'oscillator-control fm-control';
  
  const depthLabel = document.createElement('label');
  depthLabel.htmlFor = `osc-${oscId}-fm-depth`;
  depthLabel.textContent = tr('fmDepth');
  
  const depthInput = document.createElement('input');
  depthInput.type = 'range';
  depthInput.id = `osc-${oscId}-fm-depth`;
  depthInput.min = 0;
  depthInput.max = 100;
  depthInput.step = 1;
  depthInput.value = values.fmDepth;
  
  const depthDisplay = document.createElement('span');
  depthDisplay.id = `osc-${oscId}-fm-depth-display`;
  depthDisplay.className = 'param-display';
  depthDisplay.textContent = values.fmDepth;
  
  depthInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { fmDepth: value });
    depthDisplay.textContent = value;
  });
  
  depthDiv.appendChild(depthLabel);
  depthDiv.appendChild(depthInput);
  depthDiv.appendChild(depthDisplay);
  
  // Add FM Waveform control
  const waveDiv = document.createElement('div');
  waveDiv.className = 'oscillator-control fm-control';
  
  const waveLabel = document.createElement('label');
  waveLabel.htmlFor = `osc-${oscId}-fm-waveform`;
  waveLabel.textContent = tr('fmWaveform');
  
  const waveSelect = document.createElement('select');
  waveSelect.id = `osc-${oscId}-fm-waveform`;
  
  const waveOptions = [
    { value: 'sine', text: tr('sine') },
    { value: 'square', text: tr('square') },
    { value: 'sawtooth', text: tr('sawtooth') },
    { value: 'triangle', text: tr('triangle') }
  ];
  
  waveOptions.forEach(option => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (values.fmWaveform === option.value) {
      opt.selected = true;
    }
    waveSelect.appendChild(opt);
  });
  
  waveSelect.addEventListener('change', (e) => {
    oscillatorManager.updateOscillator(oscId, { fmWaveform: e.target.value });
  });
  
  waveDiv.appendChild(waveLabel);
  waveDiv.appendChild(waveSelect);
  
  // Add FM Feedback control
  const feedbackDiv = document.createElement('div');
  feedbackDiv.className = 'oscillator-control fm-control';
  
  const feedbackLabel = document.createElement('label');
  feedbackLabel.htmlFor = `osc-${oscId}-fm-feedback`;
  feedbackLabel.textContent = tr('fmFeedback');
  
  const feedbackInput = document.createElement('input');
  feedbackInput.type = 'range';
  feedbackInput.id = `osc-${oscId}-fm-feedback`;
  feedbackInput.min = 0;
  feedbackInput.max = 100;
  feedbackInput.step = 1;
  feedbackInput.value = values.fmFeedback;
  
  const feedbackDisplay = document.createElement('span');
  feedbackDisplay.id = `osc-${oscId}-fm-feedback-display`;
  feedbackDisplay.className = 'param-display';
  feedbackDisplay.textContent = values.fmFeedback;
  
  feedbackInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { fmFeedback: value });
    feedbackDisplay.textContent = value;
  });
  
  feedbackDiv.appendChild(feedbackLabel);
  feedbackDiv.appendChild(feedbackInput);
  feedbackDiv.appendChild(feedbackDisplay);
  
  // Find where to insert these controls (after the oscillator type)
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  const insertAfter = (newNode, referenceNode) => {
    referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
  };
  
  // Insert the FM controls
  insertAfter(ratioDiv, typeControl);
  insertAfter(depthDiv, ratioDiv);
  insertAfter(waveDiv, depthDiv);
  insertAfter(feedbackDiv, waveDiv);
}

function addPulseWidthControl(oscDiv, oscId, value, oscillatorManager) {
  const controlDiv = document.createElement('div');
  controlDiv.className = 'oscillator-control pulse-width-control';
  
  const label = document.createElement('label');
  label.htmlFor = `osc-${oscId}-pulse-width`;
  label.textContent = tr('pulseWidth');
  
  const input = document.createElement('input');
  input.type = 'range';
  input.id = `osc-${oscId}-pulse-width`;
  input.min = 0.01;
  input.max = 0.99;
  input.step = 0.01;
  input.value = value;
  
  input.addEventListener('input', (e) => {
    oscillatorManager.updateOscillator(oscId, { pulseWidth: parseFloat(e.target.value) });
  });
  
  controlDiv.appendChild(label);
  controlDiv.appendChild(input);
  
  // Find where to insert this control (after the oscillator type)
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  typeControl.parentNode.insertBefore(controlDiv, typeControl.nextSibling);
}

function addNoiseTypeControl(oscDiv, oscId, value, oscillatorManager) {
  const controlDiv = document.createElement('div');
  controlDiv.className = 'oscillator-control noise-type-control';
  
  const label = document.createElement('label');
  label.htmlFor = `osc-${oscId}-noise-type`;
  label.textContent = tr('noiseType');
  
  const select = document.createElement('select');
  select.id = `osc-${oscId}-noise-type`;
  
  const options = [
    { value: 'white', text: tr('whiteNoise') },
    { value: 'pink', text: tr('pinkNoise') },
    { value: 'brown', text: tr('brownNoise') },
    { value: 'tonal', text: tr('tonalNoise') }
  ];
  
  options.forEach(option => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (value === option.value) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
  
  select.addEventListener('change', (e) => {
    oscillatorManager.updateOscillator(oscId, { noiseType: e.target.value });
  });
  
  controlDiv.appendChild(label);
  controlDiv.appendChild(select);
  
  // Find where to insert this control (after the oscillator type)
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  typeControl.parentNode.insertBefore(controlDiv, typeControl.nextSibling);
}

function addByteBeatControl(oscDiv, oscId, value, oscillatorManager) {
  const controlDiv = document.createElement('div');
  controlDiv.className = 'oscillator-control bytebeat-control';
  
  const label = document.createElement('label');
  label.htmlFor = `osc-${oscId}-bytebeat-expression`;
  label.textContent = tr('bytebeatExpression');
  
  const select = document.createElement('select');
  select.id = `osc-${oscId}-bytebeat-expression`;
  
  const byteBeatOptions = [
    { value: "-10*t^t%1", text: tr('modulatedPulse') },
    { value: "-120*t^1", text: tr('droneWave') },
    { value: "-70*t^t", text: tr('harshNoise') },
    { value: "(t*5&t>>7)|(t*3&t>>10)", text: tr('tunedPattern') },
    { value: "(t>>t*5)*-15&t^t&63", text: tr('glitchTexture') },
    { value: "(t-t<<1+t&63|t&63)<<13&t>>t/3", text: tr('quantumWaves') },
    { value: "(((t/t&63)+t&63/13&t)*t>>4)", text: tr('complexHarmonic') },
    { value: "t/100*t%127", text: tr('frequencySweep') }
  ];
  
  byteBeatOptions.forEach(option => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (value === option.value) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
  
  select.addEventListener('change', (e) => {
    // Immediately update oscillator when expression changes
    oscillatorManager.updateOscillator(oscId, { byteBeatExpression: e.target.value });
    
    // Force refresh if there are active notes
    const activeNotes = document.querySelectorAll('.key.active');
    if (activeNotes.length > 0) {
      // Refresh active notes to apply the new expression
      activeNotes.forEach(key => {
        if (key.release) {
          // Store note info
          const note = key.dataset.note;
          // Import keyToFrequency function directly to fix scope issues
          const keyToFrequency = (key) => {
            const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
            const octave = parseInt(key.slice(-1));
            const note = key.slice(0, -1);
            const noteIndex = notes.indexOf(note);
            return 440 * Math.pow(2, (octave - 4) + (noteIndex - 9) / 12);
          };
          const frequency = keyToFrequency(note);
          key.release();
          delete key.release;
          
          // Re-trigger after a very short delay
          setTimeout(() => {
            key.dispatchEvent(new MouseEvent('mousedown', {
              bubbles: true,
              cancelable: true,
              view: window
            }));
          }, 10);
        }
      });
    }
  });
  
  controlDiv.appendChild(label);
  controlDiv.appendChild(select);
  
  // Find where to insert this control (after the oscillator type)
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  typeControl.parentNode.insertBefore(controlDiv, typeControl.nextSibling);
}

// Helper to insert a new node after a reference node
const insertAfter = (newNode, referenceNode) => {
  referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
};

// Add Carrier Type Selector for AM Oscillator
function addCarrierTypeControl(oscDiv, oscId, value, oscillatorManager) {
  const controlDiv = document.createElement('div');
  controlDiv.className = 'oscillator-control carrier-type-control'; 
  
  const label = document.createElement('label');
  label.htmlFor = `osc-${oscId}-carrier-type`;
  label.textContent = tr('oscType'); 
  
  const select = document.createElement('select');
  select.id = `osc-${oscId}-carrier-type`;
  
  const options = [
    { value: 'sine', text: tr('sine') },
    { value: 'pulse', text: tr('pulse') },
    { value: 'pwm', text: tr('pwm') },
    { value: 'sawtooth', text: tr('sawtooth') },
    { value: 'triangle', text: tr('triangle') },
    { value: 'foldedSine', text: tr('foldedSine') },
    { value: 'noise', text: tr('noise') },
    { value: 'bytebeat', text: tr('bytebeat') },
  ];
  
  options.forEach(option => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (value === option.value) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
  
  select.addEventListener('change', (e) => {
    oscillatorManager.updateOscillator(oscId, { carrierType: e.target.value });
    // If carrierType changes to something that needs its own special controls (e.g. pulse width for pulse carrier)
    // those would need to be shown/hidden dynamically. For now, this selector only changes the carrier type.
    // The existing updateOscControls logic doesn't handle nested special controls based on carrierType,
    // so this only affects the sound, not further UI changes for the carrier's own params.
  });
  
  controlDiv.appendChild(label);
  controlDiv.appendChild(select);
  
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  insertAfter(controlDiv, typeControl); 
}

// Add AM Synthesis controls
function addAMControls(oscDiv, oscId, values, oscillatorManager) {
  // Modulator Waveform Select
  const waveDiv = document.createElement('div');
  waveDiv.className = 'oscillator-control am-control'; 
  
  const waveLabel = document.createElement('label');
  waveLabel.htmlFor = `osc-${oscId}-am-modulator-waveform`;
  waveLabel.textContent = tr('amModulatorWaveform');
  
  const waveSelect = document.createElement('select');
  waveSelect.id = `osc-${oscId}-am-modulator-waveform`;
  
  const waveOptions = [
    { value: 'sine', text: tr('sine') },
    { value: 'square', text: tr('square') },
    { value: 'sawtooth', text: tr('sawtooth') },
    { value: 'triangle', text: tr('triangle') }
  ];
  
  waveOptions.forEach(option => {
    const opt = document.createElement('option');
    opt.value = option.value;
    opt.textContent = option.text;
    if (values.amModulatorWaveform === option.value) {
      opt.selected = true;
    }
    waveSelect.appendChild(opt);
  });
  
  waveSelect.addEventListener('change', (e) => {
    oscillatorManager.updateOscillator(oscId, { amModulatorWaveform: e.target.value });
  });
  
  waveDiv.appendChild(waveLabel);
  waveDiv.appendChild(waveSelect);

  // Modulator Frequency Slider
  const freqDiv = document.createElement('div');
  freqDiv.className = 'oscillator-control am-control';
  
  const freqLabel = document.createElement('label');
  freqLabel.htmlFor = `osc-${oscId}-am-modulator-frequency`;
  freqLabel.textContent = tr('amModulatorFrequency');
  
  const freqInput = document.createElement('input');
  freqInput.type = 'range';
  freqInput.id = `osc-${oscId}-am-modulator-frequency`;
  freqInput.min = 0.1; 
  freqInput.max = 100; 
  freqInput.step = 0.1;
  freqInput.value = values.amModulatorFrequency;
  
  const freqDisplay = document.createElement('span');
  freqDisplay.id = `osc-${oscId}-am-modulator-frequency-display`;
  freqDisplay.className = 'param-display'; 
  freqDisplay.textContent = `${values.amModulatorFrequency} Hz`;
  
  freqInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { amModulatorFrequency: value });
    freqDisplay.textContent = `${value.toFixed(1)} Hz`;
  });
  
  freqDiv.appendChild(freqLabel);
  freqDiv.appendChild(freqInput);
  freqDiv.appendChild(freqDisplay);

  // Modulation Depth Slider
  const depthDiv = document.createElement('div');
  depthDiv.className = 'oscillator-control am-control';
  
  const depthLabel = document.createElement('label');
  depthLabel.htmlFor = `osc-${oscId}-am-modulation-depth`;
  depthLabel.textContent = tr('amModulationDepth');
  
  const depthInput = document.createElement('input');
  depthInput.type = 'range';
  depthInput.id = `osc-${oscId}-am-modulation-depth`;
  depthInput.min = 0;
  depthInput.max = 1; 
  depthInput.step = 0.01;
  depthInput.value = values.amModulationDepth;
  
  const depthDisplay = document.createElement('span');
  depthDisplay.id = `osc-${oscId}-am-modulation-depth-display`;
  depthDisplay.className = 'param-display';
  depthDisplay.textContent = `${Math.round(values.amModulationDepth * 100)}%`;
  
  depthInput.addEventListener('input', (e) => {
    const value = parseFloat(e.target.value);
    oscillatorManager.updateOscillator(oscId, { amModulationDepth: value });
    depthDisplay.textContent = `${Math.round(value * 100)}%`;
  });
  
  depthDiv.appendChild(depthLabel);
  depthDiv.appendChild(depthInput);
  depthDiv.appendChild(depthDisplay);

  // Find where to insert these controls
  // Insert after the carrier type selector if it exists, otherwise after the main type selector.
  let referenceNode = oscDiv.querySelector(`#osc-${oscId}-carrier-type`)?.parentNode;
  if (!referenceNode) {
    referenceNode = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  }
  
  insertAfter(waveDiv, referenceNode);
  insertAfter(freqDiv, waveDiv);
  insertAfter(depthDiv, freqDiv);
}

// --- New function for Sampler controls ---
function addSamplerControl(oscDiv, oscId, value, oscillatorManager) {
  const controlDiv = document.createElement('div');
  controlDiv.className = 'oscillator-control sampler-control';
  
  const label = document.createElement('label');
  label.htmlFor = `osc-${oscId}-sample-selector`;
  label.textContent = 'Instrument';
  
  const select = document.createElement('select');
  select.id = `osc-${oscId}-sample-selector`;
  
  const samples = [
    { name: 'Piano', file: 'Piano_C1_ff.flac', rootNote: 'C1' },
    { name: 'Upright Piano', file: 'UprightPiano_C1_f.flac', rootNote: 'C1' },
    { name: 'Clavichord', file: 'Clavichord_C4.flac', rootNote: 'C4' },
    { name: 'Harp', file: 'EWHarp_Normal_C4_v3.flac', rootNote: 'C4' },
    { name: 'Vibraphone', file: 'Vibraphone_hard_C3_v2.flac', rootNote: 'C3' },
    { name: 'Marimba', file: 'Marimba_hit_Outrigger_C4_ff.flac', rootNote: 'C4' },
    { name: 'Xylophone', file: 'Xylophone_Hard_C4_ff_01_far.flac', rootNote: 'C4' },
    { name: 'Glockenspiel', file: 'glockenspiel_loud_C5_01.flac', rootNote: 'C5' },
    { name: 'Tubular Bells', file: 'TubularBells_hit_C4_v4_1.flac', rootNote: 'C4' },
    { name: 'Chromatic Percussion', file: 'ChromaticPercussion_C4.flac', rootNote: 'C4' },
    { name: 'Glass Tap', file: 'Glass_Tap_C5.flac', rootNote: 'C5' },
    { name: 'Wood Block', file: 'WoodBlock Hi.flac', rootNote: 'C5' }
  ];
  
  samples.forEach(sampleInfo => {
    const opt = document.createElement('option');
    opt.value = sampleInfo.file;
    opt.textContent = sampleInfo.name;
    opt.dataset.rootNote = sampleInfo.rootNote;
    if (value === sampleInfo.file) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
  
  select.addEventListener('change', (e) => {
    const selectedOption = e.target.options[e.target.selectedIndex];
    const sampleFile = e.target.value;
    const rootNote = selectedOption.dataset.rootNote;

    oscillatorManager.updateOscillator(oscId, { 
      sample: sampleFile,
      sampleRootNote: rootNote
    });

    // If there is only one oscillator, and it is a Sampler, adjust the octave
    // for specific instruments as requested.
    if (oscillatorManager.getOscillators().length === 1) {
      const octaveSelect = document.getElementById('octave');
      if (octaveSelect) {
        if (sampleFile === 'UprightPiano_C1_f.flac') {
          if (octaveSelect.value !== '1') {
            octaveSelect.value = '1';
            octaveSelect.dispatchEvent(new Event('change'));
          }
        } else if (sampleFile === 'Piano_C1_ff.flac') {
          if (octaveSelect.value !== '0') {
            octaveSelect.value = '0';
            octaveSelect.dispatchEvent(new Event('change'));
          }
        } else {
            if (octaveSelect.value !== '3') {
                octaveSelect.value = '3';
                octaveSelect.dispatchEvent(new Event('change'));
            }
        }
      }
    }
  });
  
  controlDiv.appendChild(label);
  controlDiv.appendChild(select);
  
  const typeControl = oscDiv.querySelector(`#osc-${oscId}-type`).parentNode;
  insertAfter(controlDiv, typeControl);
}