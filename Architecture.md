# Lemon Synth: Architectural Analysis & Technical Documentation

## 1. Overview
Lemon Synth is a comprehensive, polyphonic, browser-based synthesizer built using the native Web Audio API and vanilla JavaScript. It follows a modular architecture where distinct systems (synthesis, effects, presets, UI) are decoupled into ES modules.

## 2. Core Audio Architecture
The application utilizes a serial-parallel audio graph.

### 2.1. Audio Graph Topology
1.  **Oscillator Nodes**: Generated per-note.
2.  **Per-Oscillator Filters**: Each oscillator has its own LPF/HPF.
3.  **Summing Node**: All active oscillators are mixed into a source gain node.
4.  **Effects Rack**: Parallel processing chain (Delay, Sweep, Tremolo, Flange, Reverb, Chorus, Air & Presence, Compressor, 3D Doubler, and separate Octave Doubler) with bypass logic.
5.  **Global Equalizer**: A 6-band peaking filter chain.
6.  **Master Output Chain**: Global HPF -> Global LPF -> Master Gain -> Destination.

### 2.2. Synthesis Engine (`create-oscillator-manager.js`)
The engine supports multiple generation techniques:
-   **Standard Native**: Sine, Sawtooth, Triangle.
-   **Buffer-Based**: Pulse (anti-aliased), Noise (White, Pink, Brown, Tonal), and ByteBeat (algorithmic math expressions).
-   **Modulation Synthesis**: 
    -   **FM**: Modulator oscillator targeting Carrier frequency.
    -   **AM**: LFO targeting a GainNode's gain.
    -   **PWM**: LFO modulating a WaveShaper/Pulse width.
-   **Sampler**: `AudioBufferSourceNode` with variable `playbackRate` for pitch shifting.
-   **Fat (Unison)**: A multi-voice instantiation pattern where N oscillators are created with slight detune and stereo breadth per single MIDI note.

## 3. Modular System Design

### 3.1. Audio Lifecycle Management (`audio-manager.js`)
To prevent memory leaks, a tracking system maintains a `Set` of all active `AudioNode` instances. The `releaseNode` and `releaseAllNodes` functions ensure that whenever the AudioContext is re-initialized (e.g., sample rate change), all previous resources are properly disconnected and garbage collected.

### 3.2. Performance Recording (`note-history.js`)
Uses an event-bus pattern. Note On/Off events are captured with high-resolution timestamps (`performance.now()`) relative to a session start. 
-   **MIDI Export**: Converts internal event objects into a Standard MIDI File (Type 0) by calculating delta ticks based on a defined PPQN (480) and BPM.

### 3.3. Advanced Spatialization (`doubler.js`)
Implements 3D audio using the `PannerNode` with the `HRTF` (Head-Related Transfer Function) model. It supports up to 4 voices, each panned dynamically in 3D space (X, Y, Z coordinates) to create depth and width beyond standard stereo panning.

### 3.4. LFO & Anti-Aliasing (`lfo.js`)
Uses `createPeriodicWave` for non-sine LFOs. By calculating the Fourier coefficients for square, sawtooth, and triangle waves, the app generates band-limited waveforms that avoid the aliasing artifacts common in standard `OscillatorNode` types when modulated at high frequencies.

## 4. UI and State Management

### 4.1. Theming & i18n
-   **Theming**: Pure CSS variable injection via body classes.
-   **i18n**: A centralized `translations` object in `i18n-data.js`. The UI utilizes `data-i18n-key` attributes; a global `translateUI()` function scans the DOM to update text nodes and attributes dynamically.

### 4.2. Preset System
Presets are structured JSON objects containing the full state of oscillators, effects, and global settings. 
-   **Factory Presets**: Defined in `preset-library.js`.
-   **User Presets**: Persisted in `localStorage`.
-   **Reactivity**: When a preset is applied, the `oscillator-ui.js` module performs a partial or full DOM reconstruction to reflect the new state.

## 5. Security Architecture
The application features a "Client-Side Sandbox" approach:
-   **ByteBeat Sanitization**: Mathematical expressions are checked against a regex whitelist to prevent the execution of malicious JS (`window`, `document`, `fetch`, etc.) within the generated `new Function()` scope.
-   **Input Validation**: Preset imports are sanitized to ensure names and parameters do not contain script injection vectors.

## 6. Microtonal Tuning Implementation
Tuning is intercepted at the `playNote` level. A `lemonSynthGetTuning` helper provides frequency adjustment factors based on selected temperaments (Pythagorean, Just, etc.). The `adjustedFreq` is computed using:
`Freq = BaseFreq * 2^(CentsOffset / 1200)`

## 7. Component Specifications: Effects & Features

### 7.1. Delay
The Delay effect utilizes a standard `DelayNode` with a maximum delay time of 2.0 seconds. It features a feedback loop controlled by a `GainNode`. To ensure stability at high feedback levels, a `DynamicsCompressorNode` acts as a hard limiter within the feedback path, preventing runaway digital clipping.

### 7.2. Filter Sweep
A resonant low-pass `BiquadFilterNode` that executes a linear frequency transition. It is triggered by an amplitude-sensing logic: an `AnalyserNode` monitors the summing bus, and once the signal crosses a threshold, the filter ramps its frequency from `startFreq` to `endFreq` over a specified `duration`.

### 7.3. Tremolo
Implements amplitude modulation using a specialized LFO module. A `ConstantSourceNode` provides a DC offset of 1.0, which is summed with the LFO signal at the `gain` parameter of a `GainNode`. This creates oscillation around unity gain, effectively ducking the volume according to the LFO's waveform.

### 7.4. Flange
A comb-filtering effect created by modulating a short `DelayNode` (1ms to 20ms) with a low-frequency oscillator. It includes a feedback path to accentuate the metallic "sweeping" resonances characteristic of the effect.

### 7.5. Reverb (Algorithmic Convolution)
Unlike standard delay-based reverbs, this uses a `ConvolverNode`. The required Impulse Response is generated on-the-fly as an `AudioBuffer` containing Gaussian white noise shaped by an exponential decay function. This provides a high-quality spatial density without external assets.

### 7.6. Chorus
Summons a lush ensemble sound by routing the dry signal through two parallel `DelayNode` voices (25ms and 35ms base offsets). Each delay time is modulated by independent LFOs with slightly different rates and phases to prevent predictable patterns and simulate human-like pitch variance.

### 7.7. Air & Presence
A dual-filter psychoacoustic enhancer. "Air" utilizes a `highshelf` filter (typically 10kHz+) to add brilliance and breathiness. "Presence" utilizes a `peaking` filter (typically 3kHz) to improve clarity and bring the sound forward in the mix.

### 7.8. Compressor
A dynamic range processor utilizing the native `DynamicsCompressorNode`. It provides standard controls for `threshold`, `knee`, `ratio`, `attack`, and `release`, allowing for peak leveling or aggressive sustain pumping effects.

### 7.9. 3D Doubler
A sophisticated spatialization engine using the `PannerNode` (HRTF model). It supports up to 4 voices. Each voice is given a unique delay (Haas effect) and LFO-driven detuning. It features an interactive X/Y/Z spatial visualizer and automated motion paths (Circle, Infinity, Random Walk) to move voices through 3D space.

### 7.10. Octave Doubler
A logic-layer utility that intercepts note-on events. Instead of being an audio effect, it instructs the `OscillatorManager` to instantiate additional oscillators at fixed frequency intervals (e.g., root * 2 or root / 2). Each generated octave has independent gain scaling for balancing sub-harmonics and overtones.