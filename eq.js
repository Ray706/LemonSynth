import { trackNode } from './audio-manager.js';
import { captureEQState } from './eq-presets.js'; 

export function createEQ(audioContext, destination, initialSettings = null) {
    const eqContainer = document.getElementById('eq');

    // Store existing filter settings if no initial settings are provided
    // This is a fallback in case initialSettings aren't passed correctly
    const existingFilters = initialSettings ? [] : captureEQState();

    // Always clear and recreate EQ for proper connections
    eqContainer.innerHTML = '';

    // Define the frequency bands for our EQ
    const frequencies = [60, 170, 350, 1000, 3500, 10000];
    const filters = [];

    // Create an input gain node for the EQ chain
    const inputNode = trackNode(audioContext.createGain());
    let lastNode = inputNode;

    // Create all filters
    frequencies.forEach((freq) => {
        const filter = trackNode(audioContext.createBiquadFilter());
        filter.type = 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1;

        // Determine initial gain value: Use provided initialSettings, then fallback to existing, then default to 0
        let initialGain = 0;
        if (initialSettings) {
            const setting = initialSettings.find(f => f.frequency === freq);
            if (setting) {
                initialGain = setting.gain;
            }
        } else {
            const savedFilter = existingFilters.find(f => f.frequency === freq);
            if (savedFilter) {
                initialGain = savedFilter.gain;
            }
        }
        filter.gain.value = initialGain;

        // Connect the previous node to this filter
        lastNode.connect(filter);
        lastNode = filter;

        filters.push(filter);

        // Create the UI slider
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = -12;
        slider.max = 12;
        slider.value = initialGain; 
        slider.step = 0.1;
        slider.className = 'eq-slider';
        slider.setAttribute('data-frequency', freq);
        slider.setAttribute('title', `${freq}Hz: ${initialGain}dB`);

        // Update filter when slider changes
        slider.addEventListener('input', () => {
            const value = parseFloat(slider.value);
            filter.gain.value = value;
            slider.setAttribute('title', `${freq}Hz: ${value}dB`);
            
            // Record EQ change in history if recording is active
            if (window.noteHistoryRecorder && 
                typeof window.noteHistoryRecorder.isRecording === 'function' && 
                window.noteHistoryRecorder.isRecording()) {
                const timestamp = new Date().toISOString().split('T')[1];
                window.noteHistoryRecorder.addToHistory(`${timestamp} - EQ ${freq}Hz: ${value}dB`);
            }
        });

        const freqLabel = document.createElement('div');
        freqLabel.className = 'freq-label';
        freqLabel.textContent = freq < 1000 ? `${freq}Hz` : `${freq/1000}kHz`;

        const sliderContainer = document.createElement('div');
        sliderContainer.className = 'eq-slider-container';
        sliderContainer.appendChild(slider);
        sliderContainer.appendChild(freqLabel);

        eqContainer.appendChild(sliderContainer);
    });

    // Connect the last filter to the destination
    lastNode.connect(destination);

    console.log("EQ (re)created with", filters.length, "bands. Initial settings provided:", !!initialSettings);
    return inputNode;
}