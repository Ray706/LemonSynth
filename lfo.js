// New file: lfo.js
// Encapsulates Low-Frequency Oscillator (LFO) logic with anti-aliasing

import { trackNode, releaseNode } from './audio-manager.js';

// Cache for PeriodicWave objects to avoid redundant calculations
const periodicWaveCache = new Map();

function generatePeriodicWave(audioContext, waveformType, harmonics = 64) {
    const cacheKey = `${waveformType}-${harmonics}-${audioContext.sampleRate}`;
    if (periodicWaveCache.has(cacheKey)) {
        return periodicWaveCache.get(cacheKey);
    }

    // Adjust harmonics based on sample rate for better anti-aliasing at higher rates
    const adjustedHarmonics = audioContext.sampleRate >= 88200 ? harmonics * 2 : harmonics;
    
    const real = new Float32Array(adjustedHarmonics + 1); // +1 for DC offset (index 0)
    const imag = new Float32Array(adjustedHarmonics + 1);
    real[0] = 0; // No DC offset
    imag[0] = 0;

    switch (waveformType) {
        case 'square':
        case 'pulse': // Treat pulse as square for periodic wave, width handled differently if needed
            // Harmonics with Hann window to reduce aliasing and ensure smooth loops
            for (let n = 1; n <= adjustedHarmonics; n += 2) { // Odd harmonics only
                // Enhanced Hann window with extra tapering for high frequencies
                const windowFactor = 0.5 * (1 - Math.cos(2 * Math.PI * n / adjustedHarmonics)) * 
                                    Math.pow(1 - n / adjustedHarmonics, 0.2);
                real[n] = 0;
                imag[n] = 4 / (n * Math.PI) * windowFactor;
            }
            break;
        case 'sawtooth':
            // Apply windowing for smoother loop transitions
            for (let n = 1; n <= adjustedHarmonics; n++) {
                const windowFactor = 0.5 * (1 - Math.cos(2 * Math.PI * n / adjustedHarmonics)) * 
                                    Math.pow(1 - n / adjustedHarmonics, 0.2);
                real[n] = 0;
                imag[n] = 2 / (n * Math.PI) * (n % 2 === 0 ? -1 : 1) * windowFactor;
            }
            break;
        case 'triangle':
            for (let n = 1; n <= adjustedHarmonics; n += 2) { // Odd harmonics only
                const windowFactor = 0.5 * (1 - Math.cos(2 * Math.PI * n / adjustedHarmonics)) * 
                                    Math.pow(1 - n / adjustedHarmonics, 0.2);
                real[n] = 8 / (Math.pow(Math.PI * n, 2)) * (((n - 1) / 2) % 2 === 0 ? 1 : -1) * windowFactor;
                imag[n] = 0;
            }
            break;
        case 'sine': // Fallback for sine, though createOscillator('sine') is better
        default:
            real[1] = 0;
            imag[1] = 1; // Fundamental frequency
            break;
    }

    // Apply additional zero-crossing enforcement for smoother loops
    if (audioContext.sampleRate >= 88200) {
        // Extra zero-crossing enforcement for high sample rates
        const nyquist = adjustedHarmonics - 1;
        for (let i = Math.floor(nyquist * 0.9); i <= adjustedHarmonics; i++) {
            real[i] = 0;
            imag[i] = 0;
        }
    }

    try {
        const periodicWave = audioContext.createPeriodicWave(real, imag, { disableNormalization: false });
        periodicWaveCache.set(cacheKey, periodicWave);
        return periodicWave;
    } catch (error) {
        console.error(`Error creating PeriodicWave for ${waveformType}:`, error);
        // Fallback to basic oscillator if PeriodicWave fails
        const fallbackOsc = audioContext.createOscillator();
        fallbackOsc.type = waveformType === 'pulse' ? 'square' : waveformType;
        return fallbackOsc; // Return an oscillator node in case of error
    }
}

// Helper to create a simple pulse oscillator (non-anti-aliased)
// Kept separate for cases where anti-aliasing is off or not applicable
function createBasicPulseOscillator(audioContext, frequency) {
    const pulseWidth = 0.5; // Default 50% duty cycle - TODO: make configurable?
    const osc = trackNode(audioContext.createOscillator());
    osc.type = 'square';
    osc.frequency.value = frequency;

    // Use WaveShaper to approximate pulse width control (simple method)
    const shaper = trackNode(audioContext.createWaveShaper());
    const curve = new Float32Array(2);
    // This basic waveshaper just passes square wave through for now
    // More complex curve needed for true variable pulse width
    curve[0] = -1;
    curve[1] = 1;
    shaper.curve = curve;

    osc.connect(shaper);
    osc.start();

    return {
        node: shaper, // The actual output node
        oscillatorNode: osc, // The base oscillator
        frequency: osc.frequency, // Expose frequency param
        connect: shaper.connect,
        disconnect: shaper.disconnect,
        stop: osc.stop,
        // Add dummy type property if needed by consumers
        type: 'pulse'
    };
}

/**
 * Creates an LFO instance.
 * @param {AudioContext} audioContext
 * @param {object} initialParams - { frequency, depth, waveform, antiAlias }
 * @returns {object} LFO instance with control methods
 */
export function createLFO(audioContext, initialParams = {}) {
    const {
        frequency = 5,
        depth = 0.5,
        waveform = 'sine',
        antiAlias = false // Default anti-aliasing off
    } = initialParams;

    let oscNode = null;
    let gainNode = trackNode(audioContext.createGain());
    gainNode.gain.value = depth;
    let currentWaveform = waveform;
    let currentFrequency = frequency;
    let currentAntiAlias = antiAlias;

    function setupOscillator() {
        // Clean up existing oscillator if any
        if (oscNode) {
            if (typeof oscNode.stop === 'function') {
                try { oscNode.stop(); } catch (e) { /* ignore */ }
            }
            if (oscNode.disconnect) oscNode.disconnect();
            releaseNode(oscNode.node || oscNode); // Release the actual node
            if (oscNode.oscillatorNode) releaseNode(oscNode.oscillatorNode); // Release base osc if pulse
            oscNode = null;
        }

        if (currentAntiAlias && ['square', 'sawtooth', 'triangle', 'pulse'].includes(currentWaveform)) {
            // Use PeriodicWave for anti-aliased waveforms
            const periodicWave = generatePeriodicWave(audioContext, currentWaveform);
            if (periodicWave instanceof PeriodicWave) {
                oscNode = trackNode(audioContext.createOscillator());
                oscNode.setPeriodicWave(periodicWave);
                
                // Ensure oscillator starts at zero phase for cleaner transitions
                const now = audioContext.currentTime;
                oscNode.frequency.cancelScheduledValues(now);
                // Start at very low frequency then ramp up for clean start at zero crossing
                oscNode.frequency.setValueAtTime(0.01, now);
                oscNode.frequency.exponentialRampToValueAtTime(currentFrequency, now + 0.005);
                
                console.log(`LFO: Using PeriodicWave for ${currentWaveform}`);
            } else {
                // Fallback if generatePeriodicWave returned an oscillator node
                console.warn(`LFO: PeriodicWave failed for ${currentWaveform}, falling back.`);
                oscNode = trackNode(periodicWave); // It's already an oscillator node
            }
        } else if (currentWaveform === 'pulse' && !currentAntiAlias) {
            // Use basic pulse oscillator when AA is off
            console.log("LFO: Using basic pulse oscillator");
            const pulseOsc = createBasicPulseOscillator(audioContext, currentFrequency);
            // Wrap basic pulse osc to match OscillatorNode interface where needed
            oscNode = {
                node: pulseOsc.node, // The actual output node
                oscillatorNode: pulseOsc.oscillatorNode, // The base oscillator
                frequency: pulseOsc.oscillatorNode.frequency, // Expose frequency param
                connect: pulseOsc.connect,
                disconnect: pulseOsc.disconnect,
                stop: pulseOsc.stop,
                // Add dummy type property if needed by consumers
                type: 'pulse'
            };
        } else {
            // Standard oscillator for sine or when AA is off for others
            console.log(`LFO: Using standard oscillator for ${currentWaveform}`);
            oscNode = trackNode(audioContext.createOscillator());
            oscNode.type = currentWaveform;
            
            // Ensure oscillator starts at zero crossings
            const now = audioContext.currentTime;
            oscNode.frequency.cancelScheduledValues(now);
            // Start at very low frequency then ramp up for clean start at zero crossing
            oscNode.frequency.setValueAtTime(0.01, now);
            oscNode.frequency.exponentialRampToValueAtTime(currentFrequency, now + 0.005);
        }

        // Set frequency and connect
        if (oscNode && oscNode.frequency) { // Check if oscNode has frequency (PeriodicWave osc does)
            oscNode.frequency.value = currentFrequency;
        }
        if (oscNode) {
            const connectSource = oscNode.node || oscNode; // Use shaper output for basic pulse
            connectSource.connect(gainNode);
            if (typeof oscNode.start === 'function') {
                try { oscNode.start(); } catch(e) { /* ignore if already started */ }
            }
        }
    }

    setupOscillator(); // Initial setup

    return {
        output: gainNode, // The gain node controls the depth and is the output

        setFrequency(value) {
            currentFrequency = value;
            if (oscNode && oscNode.frequency) {
                oscNode.frequency.value = value;
            } else if (oscNode && oscNode.setFrequency) { // For wrapped basic pulse
                oscNode.setFrequency(value);
            }
        },

        setDepth(value) {
            gainNode.gain.value = value;
        },

        setWaveform(value) {
            if (value !== currentWaveform) {
                currentWaveform = value;
                setupOscillator(); // Recreate oscillator for new waveform
            }
        },

        setAntiAlias(value) {
            if (value !== currentAntiAlias) {
                currentAntiAlias = value;
                console.log(`LFO: Anti-aliasing set to ${value} for ${currentWaveform}`);
                setupOscillator(); // Recreate oscillator with new AA setting
            }
        },

        connect(destination) {
            gainNode.connect(destination);
        },

        disconnect() {
            if (oscNode) {
                const nodeToDisconnect = oscNode.node || oscNode;
                if (nodeToDisconnect.disconnect) nodeToDisconnect.disconnect();
                // Also stop and release the underlying oscillator node
                if (typeof oscNode.stop === 'function') {
                    try { oscNode.stop(); } catch (e) { /* ignore */ }
                }
                releaseNode(oscNode.node || oscNode);
                if (oscNode.oscillatorNode) releaseNode(oscNode.oscillatorNode); // Release base osc if pulse
            }
            if (gainNode.disconnect) gainNode.disconnect();
            releaseNode(gainNode);
        },

        // Method to update multiple parameters at once
        update(params) {
            let needsRebuild = false;
            if (params.antiAlias !== undefined && params.antiAlias !== currentAntiAlias) {
                currentAntiAlias = params.antiAlias;
                console.log(`LFO: Anti-aliasing set to ${currentAntiAlias} via update()`);
                needsRebuild = true;
            }
            if (params.waveform !== undefined && params.waveform !== currentWaveform) {
                currentWaveform = params.waveform;
                needsRebuild = true;
            }

            if (needsRebuild) {
                if (params.frequency !== undefined) currentFrequency = params.frequency;
                if (params.depth !== undefined) gainNode.gain.value = params.depth;
                setupOscillator.call(this); // Fix: Bind setupOscillator to this context
            } else {
                // Only update parameters if no rebuild needed
                if (params.frequency !== undefined) this.setFrequency(params.frequency);
                if (params.depth !== undefined) this.setDepth(params.depth);
            }
        }
    };
}