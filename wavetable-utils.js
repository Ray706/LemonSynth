/**
 * wavetable-utils.js
 * Utilities for converting time-domain waveform data into frequency-domain coefficients
 * and generating Web Audio API PeriodicWave objects.
 */

/**
 * Converts a single-cycle time-domain array into a PeriodicWave.
 * Uses Discrete Fourier Transform (DFT).
 * 
 * @param {AudioContext} audioContext 
 * @param {Float32Array|Array} data - Array of values (typically 256 samples) from -1.0 to 1.0.
 * @returns {PeriodicWave}
 */
export function createPeriodicWaveFromData(audioContext, data) {
    const n = data.length;
    // We only need up to the Nyquist frequency (n/2)
    const real = new Float32Array(n / 2 + 1);
    const imag = new Float32Array(n / 2 + 1);

    // Discrete Fourier Transform (DFT)
    // We are converting the time-domain cycle into frequency-domain components (harmonics)
    for (let k = 0; k <= n / 2; k++) {
        let r = 0;
        let i = 0;
        for (let t = 0; t < n; t++) {
            const angle = (2 * Math.PI * k * t) / n;
            r += data[t] * Math.cos(angle);
            i -= data[t] * Math.sin(angle);
        }
        // Normalize by n. For k=0 (DC offset) it's 1/n, 
        // for others we usually double for a real-valued signal, 
        // but createPeriodicWave handles normalization automatically.
        real[k] = r / n;
        imag[k] = i / n;
    }

    return audioContext.createPeriodicWave(real, imag, { disableNormalization: false });
}

/**
 * Normalizes a waveform array to the -1.0 to 1.0 range.
 */
export function normalizeWaveform(data) {
    let max = 0;
    for (let i = 0; i < data.length; i++) {
        const abs = Math.abs(data[i]);
        if (abs > max) max = abs;
    }
    if (max === 0) return data;
    const normalized = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) {
        normalized[i] = data[i] / max;
    }
    return normalized;
}

/**
 * Applies a simple low-pass filter (smoothing) to the waveform data.
 */
export function smoothWaveform(data, strength = 0.5) {
    const smoothed = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) {
        const prev = data[(i - 1 + data.length) % data.length];
        const next = data[(i + 1) % data.length];
        const current = data[i];
        smoothed[i] = current * (1 - strength) + ((prev + next) / 2) * strength;
    }
    return smoothed;
}

/**
 * Generates standard waveform data arrays.
 */
export function getStandardWaveformData(type, length = 256) {
    const data = new Float32Array(length);
    for (let i = 0; i < length; i++) {
        const t = i / length;
        switch (type) {
            case 'sine':
                data[i] = Math.sin(2 * Math.PI * t);
                break;
            case 'sawtooth':
                data[i] = 1 - 2 * t;
                break;
            case 'square':
                data[i] = t < 0.5 ? 1 : -1;
                break;
            case 'triangle':
                data[i] = t < 0.5 ? (4 * t - 1) : (3 - 4 * t);
                break;
            default:
                data[i] = 0;
        }
    }
    return data;
}