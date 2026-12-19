// Configuration settings for the synth
export default {
    masterVolume: 0.8,  // Default master volume level
    defaultOctave: 4,   // Default starting octave
    
    // Default EQ settings (flat EQ)
    eq: [
        { frequency: 60, gain: 0 },
        { frequency: 170, gain: 0 },
        { frequency: 350, gain: 0 },
        { frequency: 1000, gain: 0 },
        { frequency: 3500, gain: 0 },
        { frequency: 10000, gain: 0 }
    ],
    
    // Default oscillators
    oscillators: [
        {
            type: 'pulse',
            carrierType: 'sine', // Default carrier for AM, not used by others unless type is 'am'
            bitDepth: 32,
            pulseWidth: 0.5,
            noiseType: 'white',
            level: 1.0,
            attack: 0.01,
            decay: 0.1,
            sustain: 0.8,
            release: 0.1,
            lpfCutoff: 1,
            hpfCutoff: 0,
            // AM defaults //
            amModulatorWaveform: 'sine',
            amModulatorFrequency: 5,
            amModulationDepth: 0.5,
            // FM defaults
            fmRatio: 2.0,
            fmDepth: 50,
            fmWaveform: 'sine',
            fmFeedback: 0,
            // PWM defaults
            pwmRate: 2.0,
            pwmDepth: 0.3,
            // Fat defaults
            fat: false,
            fatVoiceCount: 3,
            fatBreadth: 0.3,
            fatDetune: 10,
            // Sampler defaults
            sample: 'Xylophone_Hard_C4_ff_01_far.flac',
            sampleRootNote: 'C4',
            // Wavetable defaults
            wavetableData: Array.from({length: 256}, (_, i) => Math.sin(2 * Math.PI * i / 256)),
        }
    ],
    
    // Default effect settings
    effects: {
        delay: {
            time: 0.3,      // Delay time in seconds
            feedback: 0.4,   // Feedback amount (0-1)
            mix: 0.5         // Wet/dry mix
        },
        sweep: {
            startFreq: 500,  // Starting frequency
            endFreq: 5000,   // Ending frequency
            duration: 2.0,   // Sweep duration in seconds
            resonance: 5     // Filter resonance
        },
        tremolo: {
            rate: 6,         // LFO rate in Hz
            depth: 0.5,      // Tremolo depth
            waveform: 'sine' // LFO waveform type
        },
        flange: {
            delay: 0.005,    // Base delay time
            feedback: 0.6,   // Feedback amount
            rate: 0.2,       // LFO rate
            depth: 0.002,    // Modulation depth
            waveform: 'sine' // LFO waveform type
        },
        reverb: {
            mix: 0.2,        // Wet/dry mix
            decay: 2         // Decay multiplier
        },
        chorus: {
            rate1: 0.5,      // First LFO rate
            rate2: 0.7,      // Second LFO rate
            depth: 0.005,    // Modulation depth
            mix: 0.5,        // Effect mix
            waveform: 'sine' // LFO waveform type
        },
        airPresence: {
            airAmount: 5,           // Air boost in dB
            presenceAmount: 3,      // Presence boost in dB
            airFrequency: 10000,    // Air center frequency
            presenceFrequency: 3000, // Presence center frequency
            airQ: 1                 // Air Q factor
        },
        compressor: {
            threshold: -24,         // Threshold in dB
            knee: 30,               // Knee in dB
            ratio: 12,              // Compression ratio
            attack: 0.003,          // Attack time in seconds
            release: 0.25,          // Release time in seconds
            enabled: false          // Default state (disabled)
        },
        doubler: {           // Add this section
            mix: 0.5,        // Effect mix
            detune: 10,      // Detune amount in cents
            delay: 0.02,     // Delay time in seconds
            width: 0.8,      // Stereo width
            positionX: 0,    // X position in stereo field
            positionY: 0,    // Y position in stereo field
            voiceCount: 2,   // Number of voices (2-4)
            motionPath: 'manual', // Default motion path
            motionSpeed: 1.0,     // Default motion speed
            enabled: false   // Default state (disabled)
        }
    }
};