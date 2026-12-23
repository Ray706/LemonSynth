# Lemon Synth

![Editor screenshot](Uploads/IMG_0943.jpeg)

Lemon Synth is a browser-based, polyphonic synthesizer by Raymond Curtis Dukes. It is built with vanilla JavaScript and the Web Audio API and runs without a build step.

- **WebSim project:** v544
- **Project history:** Originally created in 2025
- **WebSim project page:** [Lemon Synth](https://websim.com/@RaymondDukes706/lemon-synth)
- **Hosted app:** [LemonSynth.on.websim.com](https://LemonSynth.on.websim.com)

## Features

- Multiple oscillator types, including Pulse, PWM, Sawtooth, Sine, Triangle, Noise, ByteBeat, FM, AM, and sampler
- Per-oscillator ADSR envelopes, filters, and unison mode
- Microtonal tuning systems and customizable keyboard mapping
- Built-in sampler with instrument samples
- Effects including delay, filter sweep, tremolo, flanger, convolution reverb, chorus, compressor, and spatial doubler
- Multi-band equalizer and octave doubler
- Performance recording with JSON and MIDI import/export
- Preset library and user preset management
- Multiple visual themes and language support
- Mouse, touch, computer keyboard, and external MIDI controller input

## Run locally

Serve the project directory with a local web server, then open it in a modern browser:

```bash
python3 -m http.server 8000
```

Visit `http://localhost:8000`.

## Keyboard controls

- White keys: `Z X C V B N M` (lower octave), `Q W E R T Y U` (upper octave)
- Black keys: `S D G H J` (lower octave), `2 3 5 6 7` (upper octave)

Keyboard mappings can be changed in the app.

## Credits

Sample sources and their license details are listed in [`CREDITS.TXT`](CREDITS.TXT). Additional system architecture notes are in [`Architecture.md`](Architecture.md).

## License

Lemon Synth is dedicated to the public domain under CC0 1.0 Universal. See [`LICENSE`](LICENSE) for the dedication and legal code.
