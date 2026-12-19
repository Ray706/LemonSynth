# Lemon Synth - Comprehensive Built-in Preset List

This document is the full technical reference for all factory presets in Lemon Synth, categorized by synthesis engine and sonic character. Each entry now includes specific details on Oscillator layers, LFO modulation, and Octave Doubler status.

## 1. General & Analog Modeling
1.  **Default**: Standard pulse wave starter.
    - **Settings**: `Osc Count: 1`, `Osc: [Pulse, 32-bit, PW: 0.5, ADSR: 0.01/0.1/0.8/0.1]`, `Octave Doubler: Disabled`
2.  **Analog Lead**: Bright sawtooth with delay and reverb.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.01/0.1/0.8/0.5]`, `Effects: [Delay: 0.2/0.2/0.2, Reverb: 0.3/2.5]`, `Octave Doubler: Disabled`
3.  **Warm Pad**: Soft sine with heavy chorus and long release.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, 32-bit, ADSR: 0.5/0.3/0.8/1.2]`, `Effects: [Chorus: LFO 0.6Hz/0.8Hz, Depth: 0.007, Mix: 0.6, Reverb: 0.4/4]`, `Octave Doubler: Disabled`
4.  **8-bit Game**: Quantized 8-bit pulse for retro scoring.
    - **Settings**: `Osc Count: 1`, `Osc: [Pulse, 8-bit, PW: 0.25, ADSR: 0.01/0.1/0.6/0.05]`, `Octave Doubler: Disabled`
5.  **Ambient Drone**: Deep sine with high reverb mix.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, 32-bit, ADSR: 1.5/0.5/0.9/3.0]`, `Effects: [Reverb: 0.7/5, Chorus: LFO 0.3Hz/0.4Hz]`, `Octave Doubler: Disabled`
6.  **Acid Bass**: Filtered sawtooth with resonance sweep.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.01/0.2/0.3/0.1, LPF: 0.3]`, `Effects: [Sweep: 300->3000, Dur: 0.5, Res: 10]`, `Octave Doubler: Disabled`
7.  **Dubstep Wobble**: LFO-modulated tremolo on a sawtooth.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit]`, `Effects: [Tremolo: LFO 4Hz, Square Wave, Depth: 0.7]`, `Octave Doubler: Disabled`
8.  **Sci-Fi FX**: Noise-based sweep with heavy flanging.
    - **Settings**: `Osc Count: 1`, `Osc: [Noise (White), 16-bit, ADSR: 0.01/0.3/0.4/0.5]`, `Effects: [Flange: LFO 0.3Hz, Sine, Feedback: 0.8, Sweep: 8000->200]`, `Octave Doubler: Disabled`
9.  **Classic Organ**: Layered sines for a drawbar effect.
    - **Settings**: `Osc Count: 2`, `Osc 1: [Sine, ADSR: 0.01/0.05/1.0/0.1]`, `Osc 2: [Sine, ADSR: 0.01/0.05/0.7/0.1]`, `Effects: [Chorus: LFO 0.4Hz/0.5Hz]`, `Octave Doubler: Disabled`
10. **Icy Bells**: High-pitched triangle with Air enhancement.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, 32-bit, ADSR: 0.01/0.4/0.1/1.5]`, `Effects: [Reverb: 0.5/4, Air: Amount 8, Freq 12k]`, `Octave Doubler: Disabled`
11. **Glitch Hop**: Fast-decay sawtooth with tight delay.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 16-bit, ADSR: 0.01/0.06/0.4/0.1]`, `Effects: [Delay: 0.12/0.5/0.3]`, `Octave Doubler: Disabled`
12. **Ethereal Voices**: Soft sine with lush chorus.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, 32-bit, ADSR: 0.3/0.2/0.8/1.0]`, `Effects: [Chorus: LFO 0.2Hz/0.25Hz, Reverb: 0.6/4]`, `Octave Doubler: Disabled`
13. **Plucky Bass**: Triangle wave with quick decay.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, 32-bit, ADSR: 0.01/0.2/0.2/0.3, LPF: 0.4]`, `Octave Doubler: Disabled`
14. **Cosmic Sweep**: Sine wave with a slow frequency sweep.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, 32-bit, ADSR: 0.1/0.2/0.7/1.0]`, `Effects: [Sweep: 100->8000, Dur: 3.0, Reverb: 0.3/3]`, `Octave Doubler: Disabled`
15. **Industrial Noise**: Brown noise with industrial delay.
    - **Settings**: `Osc Count: 1`, `Osc: [Noise (Brown), 16-bit, ADSR: 0.05/0.1/0.7/0.5]`, `Effects: [Delay: 0.25/0.6/0.3]`, `Octave Doubler: Disabled`
16. **Synthwave Lead**: Classic 80s sawtooth lead.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.01/0.1/0.6/0.3]`, `Effects: [Chorus: LFO 0.6Hz/0.8Hz, Delay: 0.3/0.3/0.25]`, `Octave Doubler: Disabled`
17. **Lo-Fi Piano**: Band-limited triangle with 16-bit reduction.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, 16-bit, ADSR: 0.01/0.4/0.3/0.8]`, `Effects: [Reverb: 0.3/1.5]`, `Octave Doubler: Disabled`
18. **Brass Section**: Swelling sawtooth with chorus.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.1/0.1/0.8/0.3, LPF: 0.5]`, `Effects: [Chorus: LFO 0.3Hz/0.4Hz]`, `Octave Doubler: Disabled`
19. **Space Theremin**: Sliding sine with flange.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, 32-bit, ADSR: 0.2/0.1/0.9/0.8]`, `Effects: [Reverb: 0.5/5, Flange: LFO 0.15Hz, Sine]`, `Octave Doubler: Disabled`
20. **Distorted Guitar**: Aggressive sawtooth with presence boost.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 24-bit, ADSR: 0.01/0.1/0.8/0.2, LPF: 0.6]`, `Effects: [Presence: Amount 8, Freq 2.5k]`, `Octave Doubler: Disabled`
21. **Synth Bass Compressed**: Heavy bass with dynamics processing.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.01/0.2/0.4/0.1]`, `Effects: [Compressor: -24dB, Ratio 12:1]`, `Octave Doubler: Disabled`
22. **Punchy Lead**: Compressed lead for cutting through mixes.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.01/0.15/0.6/0.3]`, `Effects: [Compressor: -20dB, Ratio 8:1, Delay: 0.25]`, `Octave Doubler: Disabled`
23. **Compressed Piano**: Stabilized triangle keys.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, 32-bit, ADSR: 0.005/0.5/0.4/0.7]`, `Effects: [Compressor: -30dB, Ratio 4:1, Reverb: 0.3/2]`, `Octave Doubler: Disabled`
24. **Dynamic Strings**: Expressive swelling sawtooth.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.08/0.2/0.7/0.8]`, `Effects: [Compressor: -25dB, Ratio 6:1, Chorus: LFO 0.5Hz/0.7Hz]`, `Octave Doubler: Disabled`
25. **Wide Spacious Pads**: Stereo-spread sine pads.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, 32-bit, ADSR: 0.5/0.3/0.8/1.5]`, `Effects: [Doubler: 3D Spatial, PosY -0.3, Reverb: 0.4]`, `Octave Doubler: Disabled`
26. **Doubled Lead**: Multi-voice lead with Haas effect.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.02/0.1/0.7/0.3]`, `Effects: [Doubler: 3D Spatial, PosX 0.2, Delay: 0.25]`, `Octave Doubler: Disabled`
27. **Thick Bass**: Doubled bass with compression.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 32-bit, ADSR: 0.01/0.2/0.4/0.1]`, `Effects: [Doubler: 3D Spatial, PosY 0.4, Compressor: -24dB]`, `Octave Doubler: Disabled`
28. **Octave Doubled Lead**: Multi-octave sawtooth lead.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, ADSR: 0.01/0.1/0.7/0.3]`, `Octave Doubler: Enabled (+1 Oct: Vol 0.7, -1 Oct: Vol 0.5)`
29. **Wide Analog Pad**: Rich layered pad with spatial motion.
    - **Settings**: `Osc Count: 2`, `Osc 1: [Sawtooth, ADSR: 0.4/0.3/0.7/1.0]`, `Osc 2: [Triangle, ADSR: 0.5/0.3/0.7/1.2]`, `Effects: [Doubler: 3D Infinity Path, Chorus: LFO 0.4Hz/0.6Hz]`, `Octave Doubler: Disabled`

## 2. FM (Frequency Modulation) Synthesis
30. **FM Bell**: Metallic percussive chime.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 3.2, Depth: 80, Mod Wave: Sine, FB: 15, ADSR: 0.01/0.8/0.2/1.2]`, `Octave Doubler: Disabled`
31. **FM Bass**: Solid, punchy digital bass.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 1.5, Depth: 40, Mod Wave: Triangle, FB: 30, ADSR: 0.01/0.1/0.8/0.1]`, `Effects: [Compressor: -20dB]`, `Octave Doubler: Disabled`
32. **FM Electric Piano**: Classic DX-style Tine sound.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 2.0, Depth: 35, Mod Wave: Sine, FB: 10, ADSR: 0.01/0.3/0.6/0.5]`, `Effects: [Chorus: LFO 0.7Hz/0.9Hz, Reverb: 0.25]`, `Octave Doubler: Disabled`
33. **FM Brass**: Sharp, modulated brass stabs.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 1.0, Depth: 45, Mod Wave: Sawtooth, FB: 25, ADSR: 0.05/0.1/0.9/0.1]`, `Octave Doubler: Disabled`
34. **FM Plucked String**: High-ratio percussive string.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 5.0, Depth: 90, Mod Wave: Triangle, FB: 40, ADSR: 0.001/1.0/0.0/0.1]`, `Octave Doubler: Disabled`
35. **FM Metallic Pad**: Modulated pad with industrial undertones.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 4.7, Depth: 60, Mod Wave: Sine, FB: 25, ADSR: 0.3/0.2/0.7/1.5]`, `Effects: [Reverb: 0.5/4.0, Chorus: LFO 0.5Hz/0.7Hz]`, `Octave Doubler: Disabled`
36. **FM Crystal**: High-frequency shimmering bells.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 6.0, Depth: 70, FB: 5, Fat: 3v, ADSR: 0.01/0.5/0.1/1.0]`, `Effects: [Reverb: 0.6, Air: Amount 8]`, `Octave Doubler: Disabled`
37. **FM Retro Game Lead**: 4-operator style aggressive lead.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, 16-bit, Ratio: 2.5, Depth: 50, Mod Wave: Square, FB: 15, ADSR: 0.01/0.1/0.6/0.2]`, `Octave Doubler: Disabled`
38. **FM Glass Pad**: Smooth, transparent textures.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 7.2, Depth: 20, FB: 10, Fat: 4v, ADSR: 0.5/0.3/0.7/1.8]`, `Effects: [Reverb: 0.7, Chorus: LFO 0.3Hz/0.4Hz]`, `Octave Doubler: Disabled`
39. **FM Percussive**: Complex transient hit.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, 24-bit, Ratio: 9.0, Depth: 95, Mod Wave: Triangle, FB: 60, ADSR: 0.001/0.3/0.0/0.1]`, `Octave Doubler: Disabled`
40. **FM Metallic Hit**: Sharp industrial percussion.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, 24-bit, Ratio: 8.1, Depth: 75, Mod Wave: Square, FB: 55, ADSR: 0.001/0.2/0.0/0.3]`, `Octave Doubler: Disabled`
41. **FM Pluck Echoes**: Delayed FM plucks.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 3.0, Depth: 85, ADSR: 0.001/0.2/0.0/0.05]`, `Effects: [Delay: 0.375, Reverb: 0.35]`, `Octave Doubler: Disabled`
42. **FM Glitch Machine**: Chaos-modulated FM pulses.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, 16-bit, Ratio: 0.7, Depth: 95, Mod Wave: Square, FB: 65, ADSR: 0.001/0.05/0.0/0.01]`, `Effects: [Delay: 0.08/0.6/0.4]`, `Octave Doubler: Disabled`
43. **Wide FM EP**: Broad stereo electric piano.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Fat: 5v, Ratio: 2.0, Depth: 29, ADSR: 0.02/0.23/0.3/0.3]`, `Effects: [Chorus: LFO 0.6Hz/0.5Hz, Reverb: 0.2]`, `Octave Doubler: Disabled`
44. **Epic FM Stack**: Layered FM voices for massive scale.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Fat: 4v, Ratio: 1.5, Depth: 34, ADSR: 0.11/0.22/0.25/0.84]`, `Effects: [Compressor: -17dB, Chorus: LFO 0.3Hz/0.8Hz]`, `Octave Doubler: Disabled`
45. **Digital Detune FM**: Cold, detuned digital textures.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, 16-bit, Fat: 5v, Ratio: 1.3, Depth: 33, Mod Wave: Square, FB: 16, ADSR: 0.09/0.17/0.32/0.15]`, `Effects: [Reverb: 0.12/0.82]`, `Octave Doubler: Disabled`
46. **Crystalline Keys**: Fragile, high-octave FM keys.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Fat: 3v, Ratio: 5.4, Depth: 53, Mod Wave: Tri, FB: 6, ADSR: 0.008/0.4/0.21/1.23]`, `Effects: [Reverb: 0.37, Air: 7]`, `Octave Doubler: Disabled`
47. **AmbiModulated Bell**: Ethereal modulated chime.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Ratio: 6.9, Depth: 91, Mod Wave: Tri, FB: 12, ADSR: 0.01/0.4/0.12/2.23]`, `Effects: [Chorus: LFO 0.42Hz/0.55Hz, Reverb: 0.33/6.5]`, `Octave Doubler: Disabled`
48. **Fat FM Retro Harmony**: Unison-spread FM lead.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, 24-bit, Fat: 5v, Ratio: 2.6, Depth: 56, Mod Wave: Square, FB: 13, ADSR: 0.01/0.13/0.31/0.61]`, `Effects: [Chorus: LFO 0.28Hz/0.5Hz, Reverb: 0.17]`, `Octave Doubler: Disabled`
49. **FM Dream Keys**: Soft, layered FM chime keys.
    - **Settings**: `Osc Count: 1`, `Osc: [FM, Fat: 4v, Ratio: 2.8, Depth: 62, Mod Wave: Tri, FB: 8, ADSR: 0.01/0.5/0.35/1.1]`, `Effects: [Chorus: LFO 0.6Hz/0.7Hz, Reverb: 0.35, Air: 5]`, `Octave Doubler: Disabled`

## 3. PWM (Pulse Width Modulation)
50. **PWM Lead**: Sweeping pulse width lead.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, LFO Rate: 3.5Hz, Depth: 0.35, PW: 0.4, ADSR: 0.01/0.1/0.7/0.2]`, `Effects: [Reverb: 0.3, Chorus: LFO 0.6Hz/0.8Hz]`, `Octave Doubler: Disabled`
51. **PWM Pad**: Gently oscillating pulse pad.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, LFO Rate: 0.7Hz, Depth: 0.4, PW: 0.6, ADSR: 0.3/0.2/0.8/1.0]`, `Effects: [Chorus: LFO 0.4Hz/0.5Hz, Reverb: 0.5]`, `Octave Doubler: Disabled`
52. **PWM Bass**: Dynamic mid-range bass.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, LFO Rate: 1.5Hz, Depth: 0.25, PW: 0.3, ADSR: 0.01/0.15/0.5/0.1]`, `Effects: [Compressor: -20dB]`, `Octave Doubler: Disabled`
53. **PWM Orchestral**: Layered PWM for string-like textures.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 5v, LFO Rate: 0.4Hz, Depth: 0.2, ADSR: 0.1/0.2/0.7/0.6]`, `Effects: [Reverb: 0.4, Chorus: LFO 0.3Hz/0.4Hz]`, `Octave Doubler: Disabled`
54. **PWM Wobble Bass**: Fast modulation bass.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, LFO Rate: 5.0Hz, Depth: 0.6, PW: 0.35, ADSR: 0.01/0.2/0.6/0.2]`, `Effects: [Compressor: -22dB]`, `Octave Doubler: Disabled`
55. **PWM Retro Synth**: Classic DCO-style PWM.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, 16-bit, LFO Rate: 2.0Hz, Depth: 0.3, PW: 0.45, ADSR: 0.01/0.15/0.5/0.2]`, `Effects: [Delay: 0.25/0.25/0.3]`, `Octave Doubler: Disabled`
56. **PWM Ambient Sweep**: Slow filtered pulse textures.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 4v, LFO Rate: 0.3Hz, Depth: 0.4, PW: 0.55, ADSR: 0.4/0.3/0.7/1.5]`, `Effects: [Sweep: 600->4k, Reverb: 0.6]`, `Octave Doubler: Disabled`
57. **Dream PWM Strings**: High-voice unison PWM strings.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 5v, LFO Rate: 0.25Hz, Depth: 0.45, PW: 0.58, ADSR: 0.7/0.25/0.7/2.2]`, `Effects: [Chorus: LFO 0.33Hz/0.6Hz, Reverb: 0.54]`, `Octave Doubler: Disabled`
58. **Mystic PWM Sweep**: Resonant sweeping pulse lead.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 3v, LFO Rate: 6.4Hz, Depth: 0.22, ADSR: 0.2/0.15/0.6/0.5]`, `Effects: [Sweep: 600->7k, Reverb: 0.39]`, `Octave Doubler: Disabled`
59. **Wide PWM Organ**: Rotating speaker style PWM organ.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 4v, LFO Rate: 0.9Hz, Depth: 0.19, ADSR: 0.03/0.06/0.82/0.28]`, `Effects: [Doubler: Square Path, Chorus: LFO 0.42Hz/0.5Hz]`, `Octave Doubler: Disabled`
60. **Super Bright PWM**: High-frequency emphasize PWM.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 4v, LFO Rate: 7.8Hz, Depth: 0.17, ADSR: 0.02/0.07/0.41/0.15]`, `Effects: [Chorus: LFO 0.7Hz/1.3Hz, Saw Wave, Air: 9, Presence: 7]`, `Octave Doubler: Disabled`
61. **Mono PWM Lead**: Focused single-voice PWM lead.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, 16-bit, LFO Rate: 9Hz, Depth: 0.17, PW: 0.41, ADSR: 0.01/0.07/0.38/0.2]`, `Effects: [Reverb: 0.19/1.3]`, `Octave Doubler: Disabled`
62. **PWM String Machine**: Vintage ensemble PWM.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 4v, LFO Rate: 0.5Hz, Depth: 0.3, PW: 0.5, ADSR: 0.2/0.1/0.9/0.8]`, `Effects: [Chorus: LFO 0.3Hz/0.5Hz]`, `Octave Doubler: Disabled`
63. **Dark PWM Bass**: Low-passed, heavy pulse bass.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, 24-bit, Fat: 3v, LFO Rate: 0.2Hz, Depth: 0.15, PW: 0.65, ADSR: 0.015/0.3/0.6/0.2]`, `Effects: [Compressor: -24dB]`, `Octave Doubler: Disabled`
64. **WideSpace PWM ARP**: Arpeggio-ready wide pulse.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, 16-bit, Fat: 5v, LFO Rate: 2.9Hz, Depth: 0.36, ADSR: 0.011/0.14/0.54/0.21]`, `Effects: [Chorus: LFO 0.51Hz/0.8Hz, Reverb: 0.19]`, `Octave Doubler: Disabled`

## 4. Fat (Unison) & Hyper-Unison
65. **Fat Sawtooth Lead**: 5-voice detuned saw.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, Fat: 5v, Breadth: 0.4, Detune: 12, ADSR: 0.01/0.1/0.7/0.3]`, `Effects: [Chorus: LFO 0.5Hz/0.7Hz, Reverb: 0.25]`, `Octave Doubler: Disabled`
66. **Fat Pulse Pad**: 6-voice detuned pulse.
    - **Settings**: `Osc Count: 1`, `Osc: [Pulse, Fat: 6v, Breadth: 0.5, Detune: 15, ADSR: 0.3/0.2/0.7/1.0]`, `Effects: [Reverb: 0.5]`, `Octave Doubler: Disabled`
67. **Mega Unison Strings**: 12-voice massive string stack.
    - **Settings**: `Osc Count: 2`, `Osc 1: [Tri, Fat: 8v, 0.6b, 20d], Osc 2: [Saw, Fat: 4v, 0.3b, 10d], ADSR: 0.15/0.2/0.8/0.8`, `Effects: [Reverb: 0.45, Chorus: LFO 0.4Hz/0.5Hz]`, `Octave Doubler: Disabled`
68. **Fat Bass Destroyer**: Aggressive unison bass.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, Fat: 4v, Breadth: 0.25, Detune: 8, ADSR: 0.01/0.15/0.6/0.2]`, `Effects: [Compressor: -20dB]`, `Octave Doubler: Disabled`
69. **Unison Sine Ensemble**: Thick sine organ/pad.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, Fat: 6v, Breadth: 0.4, Detune: 10, ADSR: 0.2/0.2/0.7/0.8]`, `Effects: [Reverb: 0.4]`, `Octave Doubler: Disabled`
70. **Hyper Fat Ultra**: Extreme 8-voice detuning.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, Fat: 8v, Breadth: 0.65, Detune: 19, ADSR: 0.05/0.22/0.7/0.9]`, `Effects: [Chorus: LFO 0.6Hz/0.75Hz, Delay: 0.2, Air: 7]`, `Octave Doubler: Disabled`
71. **Fat PWM PowerPad**: Multi-voice PWM textures.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, 24-bit, Fat: 7v, LFO Rate: 1.8Hz, Depth: 0.52, ADSR: 0.25/0.41/0.75/1.5]`, `Effects: [Reverb: 0.6]`, `Octave Doubler: Disabled`
72. **Phased Unison Lead**: Unison saw with flanger.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, Fat: 5v, Breadth: 0.42, Detune: 15, ADSR: 0.035/0.18/0.6/0.42]`, `Effects: [Flange: LFO 0.18Hz, Triangle Wave, 0.7 FB, Air: 8]`, `Octave Doubler: Disabled`
73. **Super Pluck Fat Pad**: Plucked transients with unison body.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, 24-bit, Fat: 6v, Breadth: 0.55, Detune: 17, ADSR: 0.008/0.19/0.18/0.45]`, `Effects: [Chorus: LFO 0.41Hz/0.6Hz, Delay: 0.2]`, `Octave Doubler: Disabled`
74. **FAT Vintage Detune**: Classic "out-of-tune" analog vibe.
    - **Settings**: `Osc Count: 1`, `Osc: [Sawtooth, 24-bit, Fat: 6v, Breadth: 0.53, Detune: 22, ADSR: 0.04/0.13/0.92/0.39]`, `Effects: [Chorus: LFO 0.3Hz/0.31Hz, Delay: 0.22, Air: 7]`, `Octave Doubler: Disabled`
75. **Massive Fat Stack**: Double-layered unison oscillators.
    - **Settings**: `Osc Count: 2`, `Osc 1: [Saw, Fat: 8v, 25d], Osc 2: [Tri, Fat: 3v, 8d], ADSR: 0.022/0.21/0.41/0.38`, `Effects: [Chorus: LFO 0.59Hz/0.71Hz, Compressor: -18dB]`, `Octave Doubler: Disabled`
76. **Rich Detune Pluck**: High-voice count triangle plucks.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, Fat: 6v, Breadth: 0.44, Detune: 14, ADSR: 0.008/0.21/0.18/0.47]`, `Effects: [Chorus: LFO 0.43Hz/0.55Hz, Reverb: 0.19]`, `Octave Doubler: Disabled`
77. **Layered Unison Saw**: Two layers of unison saws.
    - **Settings**: `Osc Count: 2`, `Osc 1: [Saw, Fat: 5v], Osc 2: [Saw, Fat: 3v], ADSR: 0.05/0.15/0.8/0.5`, `Effects: [Delay: 0.25 mix]`, `Octave Doubler: Disabled`
78. **Fat Square Bass**: Thickened square wave bass.
    - **Settings**: `Osc Count: 1`, `Osc: [Pulse, Fat: 3v, Breadth: 0.3, Detune: 5, ADSR: 0.01/0.2/0.5/0.1]`, `Effects: [Compressor: -22dB]`, `Octave Doubler: Disabled`
79. **Fat Triangle Flute**: Breathy unison triangle.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, Fat: 3v, Breadth: 0.15, Detune: 8, ADSR: 0.05/0.2/0.6/0.4]`, `Effects: [Reverb: 0.3, Air: 6]`, `Octave Doubler: Disabled`
80. **Lush Analog Stack**: Warm, layered detuned saws.
    - **Settings**: `Osc Count: 2`, `Osc 1: [Saw, Fat: 6v, 18d], Osc 2: [Tri, ADSR: 0.16/0.18/0.5/0.62]`, `Effects: [Chorus: LFO 0.52Hz/0.74Hz, Reverb: 0.7]`, `Octave Doubler: Disabled`
81. **Super Wide Strings**: Maximum spread string ensemble.
    - **Settings**: `Osc Count: 1`, `Osc: [Triangle, Fat: 6v, Breadth: 0.51, Detune: 17, ADSR: 0.28/0.18/0.76/1.3]`, `Effects: [Chorus: LFO 0.32Hz/0.73Hz, Reverb: 0.75]`, `Octave Doubler: Disabled`

## 5. ByteBeat (Algorithmic)
82. **Cosmic ByteBeat**: Glitchy mathematical textures.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 16-bit, Expr: "(t>>t*5)*-15&t^t&63", ADSR: 0.01/0.1/0.8/0.3]`, `Effects: [Reverb: 0.4, Delay: 0.3]`, `Octave Doubler: Disabled`
83. **ByteBeat Drone**: Continuous algorithmic oscillation.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 8-bit, Expr: "-120*t^1", ADSR: 0.05/0.1/0.9/0.2]`, `Effects: [Air: 6, Presence: 4]`, `Octave Doubler: Disabled`
84. **ByteBeat Cosmic Explorer**: Shifting math-based patterns.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 16-bit, Expr: "(t*5&t>>7)|(t*3&t>>10)", ADSR: 0.01/0.2/0.7/0.4]`, `Effects: [Reverb: 0.4, Delay: 0.25]`, `Octave Doubler: Disabled`
85. **ByteBeat Ambient**: Softer algorithmic textures.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 12-bit, Expr: "((t*5&t/3)|(t/5+t&127))%15", ADSR: 0.3/0.4/0.6/1.2]`, `Effects: [Air: 6, Reverb: 0.7]`, `Octave Doubler: Disabled`
86. **ByteBeat Percussion**: Rhythmically gated math noise.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 8-bit, Expr: "t/100*t%127", ADSR: 0.001/0.2/0.1/0.3]`, `Effects: [Compressor: -24dB]`, `Octave Doubler: Disabled`
87. **ByteBeat Distant Nebula**: Deep space mathematical pad.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 16-bit, Expr: "((t*3&t/13)|(t/9+t&123))%31", ADSR: 0.15/0.33/0.5/2.0]`, `Effects: [Reverb: 0.75, Air: 8]`, `Octave Doubler: Disabled`
88. **Hi-Fi Harsh ByteBeat**: High-bit depth aggressive math synth.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 16-bit, Expr: "-10*t^t%1", ADSR: 0.01/0.1/0.8/0.3]`, `Effects: [Compressor: -22dB, Air: 9]`, `Octave Doubler: Disabled`
89. **Thick ByteBeat FX**: Layered algorithmic sound effects.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 16-bit, Expr: "((t/9&t/7)|(t/11+t&88))%13", ADSR: 0.07/0.13/0.67/0.98]`, `Effects: [Delay: 0.33 mix, Reverb: 0.46]`, `Octave Doubler: Disabled`
90. **Bitwave Fat Warble**: Lo-fi detuned ByteBeat.
    - **Settings**: `Osc Count: 2`, `Osc 1: [ByteBeat, 12-bit], Osc 2: [Tri, ADSR: 0.02/0.1/0.35/1.0]`, `Effects: [Reverb: 0.37]`, `Octave Doubler: Disabled`
91. **ByteBeat Glitch Arp**: Rapidly shifting math sequences.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 8-bit, Expr: "(((t/t&63)+t&63/13&t)*t>>4)", ADSR: 0.001/0.1/0.3/0.1]`, `Effects: [Delay: 0.4 mix, Reverb: 0.2]`, `Octave Doubler: Disabled`
92. **ByteBeat Arcade**: Classic 8-bit algorithmic melodies.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 8-bit, Expr: "t*(((t>>9|t>>13)&25&t>>6))", ADSR: 0.001/0.1/0.0/0.05]`, `Effects: [Delay: 0.15 mix]`, `Octave Doubler: Disabled`
93. **8bit Perc FX**: Hard-hitting math transients.
    - **Settings**: `Osc Count: 1`, `Osc: [ByteBeat, 8-bit, Expr: "t*(((t>>9|t>>13)&25&t>>6))", ADSR: 0.001/0.12/0.0/0.032]`, `Octave Doubler: Disabled`

## 6. AM (Amplitude Modulation) & 3D Spatial
94. **AM Classic Tremolo**: Modulator-driven sine tremolo.
    - **Settings**: `Osc Count: 1`, `Osc: [AM, Sine Carrier, AM LFO: 6Hz, Sine, Depth 0.7, ADSR: 0.02/0.2/0.7/0.3]`, `Effects: [Reverb: 0.2]`, `Octave Doubler: Disabled`
95. **AM Growl Bass**: High-speed AM for aggressive growls.
    - **Settings**: `Osc Count: 1`, `Osc: [AM, Fat Saw Carrier, AM LFO: 30Hz, Sawtooth, Depth 0.8, ADSR: 0.01/0.15/0.6/0.2]`, `Effects: [Compressor: -18dB]`, `Octave Doubler: Disabled`
96. **AM Rhythmic Pulse**: Gated pulse waves via AM.
    - **Settings**: `Osc Count: 1`, `Osc: [AM, Pulse Carrier, AM LFO: 8Hz, Square, Depth 1.0, ADSR: 0.005/0.1/0.5/0.1]`, `Effects: [Delay: 0.375]`, `Octave Doubler: Disabled`
97. **Doubled Velvet Chorus**: 3D spatialized unison pad.
    - **Settings**: `Osc Count: 1`, `Osc: [Tri, Fat: 6v, ADSR: 0.32/0.31/0.87/1.15]`, `Effects: [Doubler: 3D Infinity Path, Chorus: LFO 0.45Hz/0.48Hz, Reverb: 0.41]`, `Octave Doubler: Disabled`
98. **NeoFat PWM Dream**: Moving spatial PWM pad.
    - **Settings**: `Osc Count: 1`, `Osc: [PWM, Fat: 7v, LFO Rate: 0.33Hz, ADSR: 0.8/0.25/0.75/2.3]`, `Effects: [Chorus: LFO 0.21Hz/0.51Hz, Reverb: 0.63, Doubler: 3D Width 1.0]`, `Octave Doubler: Disabled`
99. **Fatty DMZ Monster**: Aggressive spatialized bass.
    - **Settings**: `Osc Count: 1`, `Osc: [Saw, Fat: 8v, 25d, ADSR: 0.022/0.16/0.38/0.18]`, `Effects: [Compressor: -16dB, Chorus: LFO 0.44Hz/0.47Hz, Doubler: Wide]`, `Octave Doubler: Disabled`
100. **Moving Stereo Pad**: Infinity-path spatial pad.
    - **Settings**: `Osc Count: 1`, `Osc: [Sine, Fat: 4v, ADSR: 0.6/0.4/0.8/1.8]`, `Effects: [Doubler: 3D Infinity Path, Mix 0.7, Width 1.1, Reverb: 0.5]`, `Octave Doubler: Disabled`
101. **Phased Funk**: Flanged, spatialized rhythmic keys.
    - **Settings**: `Osc Count: 1`, `Osc: [Square, Fat: 4v, ADSR: 0.07/0.17/0.4/0.21]`, `Effects: [Flange: LFO 0.4Hz, Triangle, 0.78 FB, Chorus: LFO 0.51Hz/1.0Hz]`, `Octave Doubler: Disabled`

## 7. Sampler (Physical Instruments)
102. **Classic Piano**: Grand piano sample (C1).
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: Piano_C1_ff.flac, Root: C1, ADSR: 0.01/1.0/0.7/0.5`, `Effects: [Reverb: 0.2/2.0]`, `Octave Doubler: Disabled`
103. **Upright Piano**: Intimate piano sample.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: UprightPiano_C1_f.flac, Root: C1, ADSR: 0.01/0.8/0.6/0.4`, `Effects: [Reverb: 0.2]`, `Octave Doubler: Disabled`
104. **Clavichord**: Harpsichord-like plucked keys.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: Clavichord_C4.flac, Root: C4, ADSR: 0.01/0.6/0.0/0.3`, `Effects: [Air: 4]`, `Octave Doubler: Disabled`
105. **Ethereal Harp**: Resonant harp sample with reverb.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: EWHarp_Normal_C4_v3.flac, Root: C4, ADSR: 0.01/1.5/0.5/1.0`, `Effects: [Reverb: 0.5, Chorus: LFO 0.4Hz/0.6Hz]`, `Octave Doubler: Disabled`
106. **Vibraphone**: Hard-mallet vibraphone with tremolo.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: Vibraphone_hard_C3_v2.flac, Root: C3, ADSR: 0.01/2.0/0.0/1.5`, `Effects: [Tremolo: LFO 3Hz, Sine Wave, Depth 0.3]`, `Octave Doubler: Disabled`
107. **Marimba**: Woody percussion hit.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: Marimba_hit_Outrigger_C4_ff.flac, Root: C4, ADSR: 0.01/1.2/0.0/0.8`, `Octave Doubler: Disabled`
108. **Xylophone**: Bright, sharp percussive keys.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: Xylophone_Hard_C4_ff_01_far.flac, Root: C4, ADSR: 0.01/0.8/0.0/0.5`, `Octave Doubler: Disabled`
109. **Glockenspiel**: Metallic high-pitch chimes.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: glockenspiel_loud_C5_01.flac, Root: C5, ADSR: 0.01/1.5/0.2/1.0`, `Effects: [Air: 7, Presence: 5]`, `Octave Doubler: Disabled`
110. **Tubular Bells**: Orchestral bell hit.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: TubularBells_hit_C4_v4_1.flac, Root: C4, ADSR: 0.01/3.0/0.0/2.0`, `Effects: [Reverb: 0.4]`, `Octave Doubler: Disabled`
111. **Chromatic Percussion**: Tuned percussive strike.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: ChromaticPercussion_C4.flac, Root: C4, ADSR: 0.001/0.5/0.0/0.3`, `Octave Doubler: Disabled`
112. **Glass Tap**: Sampled water glass hit.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: Glass_Tap_C5.flac, Root: C5, ADSR: 0.001/0.4/0.0/0.2`, `Effects: [Reverb: 0.1]`, `Octave Doubler: Disabled`
113. **Wood Block**: Standard hollow wood strike.
     - **Settings**: `Osc Count: 1 (Sampler)`, `Sample: WoodBlock Hi.flac, Root: C5, ADSR: 0.001/0.2/0.0/0.1`, `Octave Doubler: Disabled`

---
*Note: Technical details for User presets will vary based on individual saves.*