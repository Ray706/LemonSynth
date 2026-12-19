// note-history-playback.js -- Play back note history independently

// Parse a timestamp string of the format 'hh:mm:ss.sssZ'
function parseTimestamp(str) {
  // Accepts e.g. 05:40:41.282Z
  const m = str.match(/(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?/);
  if (!m) return 0;
  const [, hh, mm, ss, ms] = m;
  return (
    parseInt(hh, 10) * 3600000 +
    parseInt(mm, 10) * 60000 +
    parseInt(ss, 10) * 1000 +
    (ms ? parseInt(ms, 10) : 0)
  );
}

// Parse the note history, extracting a timestamp in ISO for each event
function parseHistory(raw) {
  if (!raw) return [];
  let lines = raw.split(/\r?\n/).filter(Boolean),
      events = [];
  for (let line of lines) {
    // Modified regex to better capture the timestamp format in the history
    if (!/Note (On|Off):/.test(line)) continue;
    let m = line.match(/^([\d-]+T[\d:.]+Z) - Note (On|Off): ([A-G]#?\d)\s?(?:\(Duration:\s([\d.]+)s\))?/);
    if (!m) continue;
    const [, time, type, note, dur] = m;
    const ms = new Date(time).getTime(); // Convert ISO timestamp to milliseconds
    events.push({
      type: type === 'On' ? 'noteon' : 'noteoff',
      note,
      ms,
      duration: dur ? parseFloat(dur) * 1000 : undefined,
      rawTime: time,
      iso: time // Store the original ISO time string
    });
  }
  // Re-base times so first "note on" is at time 0 for playback
  let minMS = Number.MAX_SAFE_INTEGER;
  for (let i = 0; i < events.length; ++i) {
    if (events[i].type === "noteon") {
      minMS = Math.min(minMS, events[i].ms);
    }
  }
  if (minMS < Number.MAX_SAFE_INTEGER) {
    events.forEach(e => { e.ms -= minMS; });
  }
  return events;
}

let isPlayingFlag = false;
let playbackTimeouts = [];

// It is assumed the play button is available in window.lemonSynthNoteHistoryPlayBtn
function attachNoteHistoryPlayback(oscillatorManager, audioChain, octaveDoubler) {
  // Look for required UI
  let playBtn = window.lemonSynthNoteHistoryPlayBtn || document.getElementById("play-history-btn");
  if (!playBtn) {
    // Try again later if not present
    setTimeout(() => attachNoteHistoryPlayback(oscillatorManager, audioChain, octaveDoubler), 300);
    return;
  }

  function setPlayVisual(on) {
    if (!playBtn) return;
    if (on) {
      playBtn.classList.add("active");
      playBtn.textContent = "■";
    } else {
      playBtn.classList.remove("active");
      playBtn.textContent = "▶";
    }
  }

  function clearAllTimeouts() {
    playbackTimeouts.forEach(t => clearTimeout(t));
    playbackTimeouts = [];
  }

  function stopPlayback() {
    isPlayingFlag = false;
    clearAllTimeouts();
    setPlayVisual(false);
  }

  function playHistory(speed = 1.0) {
    if (isPlayingFlag) return;
    const noteHistoryTextElem = document.getElementById("note-history");
    let text = noteHistoryTextElem?.value || "";
    let events = [];
    
    // Try to parse events from text first
    events = parseHistory(text);
    
    // If parseHistory failed or found no events but we have recordingBuffer
    if (!events.length && window.noteHistoryRecorder && window.noteHistoryRecorder.getRecordingBuffer) {
      const recordingBuffer = window.noteHistoryRecorder.getRecordingBuffer();
      if (Array.isArray(recordingBuffer) && recordingBuffer.length > 0) {
        events = recordingBuffer;
        console.log("Using recording buffer for playback instead of parsing text");
      }
    }

    if (!events.length) {
      alert("No note performance history to play.");
      return;
    }
    
    console.log(`Found ${events.length} events to play:`, events.slice(0, 3));
    
    setPlayVisual(true);

    // Force resume audio context before playing
    if (window.audioContext && window.audioContext.state === 'suspended') {
      window.audioContext.resume().catch(e => console.warn("Error resuming context:", e));
    } else if (window.currentAudioChain?.masterGainNode?.context) {
      window.currentAudioChain.masterGainNode.context.resume().catch(e => console.warn("Error resuming context:", e));
    }

    isPlayingFlag = true;
    // For each event, schedule either a note on or note off
    let heldNotes = new Map();

    events.forEach((evt, idx) => {
      // NoteOn
      if (evt.type === "noteon") {
        let nextOffIdx = events.findIndex((e, i2) => i2 > idx && e.type === 'noteoff' && e.note === evt.note);
        // Schedule note on at evt.ms/speed
        let tOn = evt.ms / speed;
        playbackTimeouts.push(setTimeout(() => {
          if (!isPlayingFlag) return;
          let freq = window.keyToFrequency ? window.keyToFrequency(evt.note) : 440;
          let rel;
          
          // Try all available playback methods, giving priority to octave doubler
          if (window.currentOctaveDoubler && window.currentOscillatorManager && 
              typeof window.currentOctaveDoubler.playNote === "function") {
            rel = window.currentOctaveDoubler.playNote(window.currentOscillatorManager, evt.note, freq);
          } else if (window.currentOscillatorManager && 
                    typeof window.currentOscillatorManager.playNote === "function") {
            rel = window.currentOscillatorManager.playNote(evt.note, freq);
          } else if (window.playNoteDirectly && typeof window.playNoteDirectly === "function") {
            rel = window.playNoteDirectly(evt.note);
          } else if (octaveDoubler && typeof octaveDoubler.playNote === "function") {
            rel = octaveDoubler.playNote(oscillatorManager, evt.note, freq);
          } else if (oscillatorManager && typeof oscillatorManager.playNote === "function") {
            rel = oscillatorManager.playNote(evt.note, freq);
          } else {
            console.warn("No playback method available for note:", evt.note);
            rel = () => {};
          }
          
          heldNotes.set(evt.note, rel);
        }, tOn));

        // Schedule noteoff if duration is provided, otherwise wait for the explicit noteoff event
        if (evt.duration) {
          playbackTimeouts.push(setTimeout(() => {
            if (!isPlayingFlag) return;
            let rel = heldNotes.get(evt.note);
            if (rel) { rel(); heldNotes.delete(evt.note); }
          }, tOn + evt.duration / speed));
        } else if (nextOffIdx !== -1 && events[nextOffIdx].ms !== undefined) {
          let tOff = events[nextOffIdx].ms / speed;
          playbackTimeouts.push(setTimeout(() => {
            if (!isPlayingFlag) return;
            let rel = heldNotes.get(evt.note);
            if (rel) { rel(); heldNotes.delete(evt.note); }
          }, tOff));
        }
      }
    });

    // Stop playback at last event
    let lastMS = Math.max(...events.map(e => e.ms + (e.duration || 0)));
    playbackTimeouts.push(setTimeout(() => stopPlayback(), lastMS / speed + 100));
  }

  // Setup click/tap events
  playBtn.onclick = function() {
    if (!isPlayingFlag) {
      setPlayVisual(true);
      playHistory(1.0);
    } else {
      stopPlayback();
    }
  };

  // Expose stop/play for advanced interop if needed
  window.lemonSynthNoteHistoryPlayback = {
    playHistory,
    stopPlayback,
    isPlaying: () => isPlayingFlag
  };
}

// For module usage, auto-attach when script runs
if (typeof window !== "undefined") {
  // Try to wire up after short delay; attempts multiple global references
  setTimeout(() => {
    attachNoteHistoryPlayback(
      window.currentOscillatorManager || (window.noteHistoryRecorder ? window.noteHistoryRecorder.oscillatorManager : undefined),
      window.currentAudioChain,
      window.currentOctaveDoubler
    );
  }, 1200);
}