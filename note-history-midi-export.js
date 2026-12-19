// note-history-midi-export.js -- MIDI exporter for Lemon Synth note history
// Exports note history events as a standard MIDI file
// Exported function: exportEventsAsMIDI(events, options?)

function noteNameToMidiNumber(note) {
  // Accepts "C4", "G#3", etc. Returns MIDI note number
  const noteMap = { "C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11 };
  const m = /^([A-G]#?)(\d)$/.exec(note);
  if (!m) return 60; // Default to C4
  const [, name, octaveStr] = m;
  const octave = parseInt(octaveStr, 10);
  return 12 * (octave + 1) + noteMap[name];
}

// Given events = [{type: 'noteon'|'noteoff', note, ms, ...}]
export async function exportEventsAsMIDI(events, { presetName = "Lemon Synth Note History", bpm = 120 } = {}) {
  events = Array.from(events).sort((a, b) => a.ms - b.ms);

  // If no 'ms' field, synthesize sequential timing
  if (!events[0]?.ms) {
    let time = 0;
    for (let e of events) {
      e.ms = time;
      time += 500;
    }
  }

  // MIDI file format constants
  const PPQN = 480; // Pulses per quarter note (resolution)
  const MS_PER_MIN = 60000;
  const msPerBeat = MS_PER_MIN / bpm;

  // Convert ms timestamps to delta ticks in MIDI time
  let midiEvents = [];
  let absTicks = [];
  let startMS = events.length ? events[0].ms : 0;
  let lastTick = 0;

  // Track held notes by name to handle overlaps
  let noteOnMap = {};

  for (let e of events) {
    let tMS = e.ms - startMS;
    let tick = Math.round((tMS / msPerBeat) * PPQN);
    absTicks.push(tick);
    // Note: On purpose, we do not accumulate delta ticks here, but calculate them later (stable for sorting over simultaneous events)
    midiEvents.push({
      absTick: tick,
      type: e.type === 'noteon' ? 0x90 : 0x80,
      note: noteNameToMidiNumber(e.note),
      velocity: (e.type === 'noteon') ? 96 : 0
    });
  }

  // Sort midiEvents by absTick, with noteOff before noteOn at same tick (important for GM compatibility)
  midiEvents.sort((a, b) => {
    if (a.absTick !== b.absTick) return a.absTick - b.absTick;
    // noteOff (0x80) *before* noteOn (0x90) at the same tick for correct playback
    return a.type - b.type;
  });

  // Convert absTicks to delta times
  let runningTick = 0;
  for (let evt of midiEvents) {
    evt.delta = evt.absTick - runningTick;
    runningTick = evt.absTick;
  }

  // Helper for writing variable-length MIDI values (delta times)
  function writeVarLen(val) {
    // val must be unsigned integer
    let buf = [];
    let value = val;
    buf.unshift(value & 0x7F);
    value >>= 7;
    while (value > 0) {
      buf.unshift((value & 0x7F) | 0x80);
      value >>= 7;
    }
    return buf;
  }

  // Helper for writing strings as bytes
  function strToBytes(str) {
    // Only allow low ASCII in MIDI meta events
    return Array.from(str.replace(/[^\x20-\x7E]/g, "")).map(c => c.charCodeAt(0));
  }

  // Write header chunk (MThd)
  function writeHeader(numTracks, ppqn) {
    return [
      0x4D, 0x54, 0x68, 0x64, // "MThd"
      0x00, 0x00, 0x00, 0x06, // header length
      0x00, 0x00,             // format 0
      0x00, 0x01,             // number of tracks (always 1)
      (ppqn >> 8) & 0xFF, ppqn & 0xFF
    ];
  }

  // Write a track chunk (MTrk) as standard MIDI Type 0
  function writeTrack(events, metaEvents = []) {
    let trackData = [];

    // Track name meta event, immediately after track start
    const trackName = (typeof presetName === "string" ? presetName : "Lemon Synth Note History").slice(0, 31);
    const trackNameBytes = strToBytes(trackName);
    // Write at delta time 0
    trackData.push(0x00, 0xFF, 0x03, trackNameBytes.length, ...trackNameBytes);

    // Tempo meta event (must appear before note events)
    // The value is in microseconds per quarter note (PPQ)
    // msPerBeat * 1000 = microseconds per quarter note
    const mpqn = Math.round(msPerBeat * 1000);
    // Write at delta time 0 (just after name)
    trackData.push(
      0x00, 0xFF, 0x51, 0x03,
      (mpqn >> 16) & 0xFF,
      (mpqn >> 8) & 0xFF,
      mpqn & 0xFF
    );

    // Optional: General MIDI System On sysex/meta for GM compatibility (especially for Windows Media Player)
    // SysEx for GM System On: F0 7E 7F 09 01 F7 (delta=0)
    trackData.push(
      0x00, 0xF0, 0x05, 0x7E, 0x7F, 0x09, 0x01, 0xF7
    );

    // [Optional] Set channel volume to 100 (0x64)
    // delta=0 controller 0xB0 (channel 0), controller #7 (volume) = 100
    trackData.push(0x00, 0xB0, 0x07, 0x64);

    // Add other meta events if supplied
    for (let ev of metaEvents) {
      if (Array.isArray(ev)) {
        trackData.push(...ev);
      }
    }

    // Running status is NOT used here for compatibility
    // Write note events (delta time, eventType, note, velocity)
    for (let evt of events) {
      trackData.push(...writeVarLen(evt.delta));
      trackData.push(evt.type, evt.note, evt.velocity);
    }

    // Write End-of-Track meta event (delta=0, FF 2F 00)
    trackData.push(0x00, 0xFF, 0x2F, 0x00);

    // Write track chunk header and calculate length
    let len = trackData.length;
    let lenBytes = [
      (len >> 24) & 0xFF,
      (len >> 16) & 0xFF,
      (len >> 8) & 0xFF,
      len & 0xFF
    ];
    return [
      0x4D, 0x54, 0x72, 0x6B, // "MTrk"
      ...lenBytes,
      ...trackData
    ];
  }

  // Compose type 0 file (header, one track)
  let header = writeHeader(1, PPQN);
  let track = writeTrack(midiEvents);

  let bytes = new Uint8Array([...header, ...track]);
  let blob = new Blob([bytes], { type: 'audio/midi' });

  // Download
  let a = document.createElement('a');
  let filename = `lemon-synth-history-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.mid`;
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }, 100);

  return bytes;
}