# Roadmap: Wavetable Synthesis & Custom Waveform Maker

This document outlines the engineering tasks required to implement a Wavetable Synthesis engine with a custom Waveform Maker, integrated into the Lemon Synth ecosystem.

## Phase 1: Core Wavetable Engine Implementation
*Goal: Enable the Web Audio API to play custom wavetables using `PeriodicWave`.*

- [x] **1.1. Wavetable Data Structure**
    - Define a standard format for custom waveforms (e.g., an array of 64, 128, or 256 floating-point values representing one cycle).
- [x] **1.2. PeriodicWave Generation Logic**
    - Implement a utility in `audio-manager.js` or a new `wavetable-utils.js` to convert time-domain arrays into Frequency Domain (Real/Imaginary) coefficients using a Discrete Fourier Transform (DFT).
    - Create a wrapper for `audioContext.createPeriodicWave()`.
- [x] **1.3. Oscillator Manager Integration**
    - Update `create-oscillator-manager.js` to support a new type: `wavetable`.
    - Modify `playNote` to instantiate `OscillatorNode` instances using the generated `PeriodicWave` instead of standard types.

## Phase 2: Wavetable Maker UI (The Editor)
*Goal: Create an interactive visual interface for drawing and editing waveforms.*

- [x] **2.1. Visual Waveform Canvas**
    - Create a dedicated modal or expandable UI component for drawing waveforms.
    - Use a `<canvas>` element with mouse/touch listeners to allow users to "draw" the wave cycle.
- [x] **2.2. Waveform Manipulation Tools**
    - Add "Smooth" (low-pass filtering of the array).
    - Add "Normalize" (scaling values to the -1.0 to 1.0 range).
    - Add "Presets" (Sine, Square, Saw shortcuts as starting points).
    - Add "Phase Shift" tools.
- [x] **2.3. Real-time Preview**
    - Connect the editor to a temporary preview oscillator so users can hear changes as they draw.

## Phase 3: Preset Persistence & Serialization
*Goal: Ensure custom waveforms are saved within User Presets and persist in `localStorage`.*

- [x] **3.1. Update Preset Capture Logic**
    - Modify `captureCurrentState` in `presets.js` to include the raw floating-point array of the wavetable when the oscillator type is set to `wavetable`.
- [x] **3.2. Update Preset Loading Logic**
    - Update `applyPreset` in `presets.js` to re-generate the `PeriodicWave` from the stored array data upon loading.
- [x] **3.3. UI Reconstruction**
    - Ensure `oscillator-ui.js` properly renders the "Edit Wavetable" button and displays the stored wave thumbnail when a wavetable preset is selected.

## Phase 4: Export & Import Functionality
*Goal: Allow sharing of custom waveforms independent of presets.*

- [x] **4.1. Individual Waveform Export**
    - Add a button in the Wavetable Maker to export the current waveform as a `.json` file (array data) or a single-cycle `.wav` file.
- [x] **4.2. Waveform Import**
    - Implement a file reader that parses incoming JSON/WAV files and populates the canvas/engine with the imported data.
- [x] **4.3. Library Management**
    - Create a "User Waveform Library" separate from presets, allowing users to select their saved custom waves across different oscillator slots.