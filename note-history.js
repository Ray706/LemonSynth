// note-history.js -- Note performance recorder for Lemon Synth

const HISTORY_HEADER = "--- NOTE HISTORY ---";

function getTimeMS() {
  return performance.now();
}

export function createNoteHistoryRecorder(oscillatorManager, audioChain, octaveDoubler) {
  let isRecordingFlag = false;
  let historyEvents = [];
  let noteOnMap = new Map();
  let sessionStart = 0;
  let recordingBuffer = [];
  let noteHistoryTextElem = document.getElementById("note-history");
  let recBtn, playBtn;
  let workingIndicator;
  let exportBtn, importBtn;
  let exportMIDIButton, midiExportBtn; // New
  let importInput;

  function reset() {
    isRecordingFlag = false;
    historyEvents = [];
    noteOnMap.clear();
    recordingBuffer = [];
    if (noteHistoryTextElem) {
      noteHistoryTextElem.value = "";
    }
  }

  function formatDuration(ms) {
    if (isNaN(ms)) return "";
    return (ms / 1000).toFixed(2) + "s";
  }

  function setupUI() {
    let container = document.querySelector('.note-history-container');
    if (!container) return;
    if (container.querySelector('.rec-container')) return; // Already present

    const recContainer = document.createElement('div');
    recContainer.className = "rec-container";
    recContainer.style.display = 'inline-flex';
    recContainer.style.alignItems = 'center';

    recBtn = document.createElement('button');
    recBtn.textContent = "REC";
    recBtn.className = "rec-button";
    recBtn.onclick = toggleRecording;

    playBtn = document.createElement('button');
    playBtn.textContent = "▶";
    playBtn.id = "play-history-btn";
    playBtn.className = "play-button";
    playBtn.disabled = true; // only enabled after history exists

    workingIndicator = document.createElement('span');
    workingIndicator.className = "working-indicator";
    workingIndicator.textContent = "Working...";

    // Move export/import buttons to the note-history-controls instead
    exportBtn = document.createElement('button');
    exportBtn.textContent = "Export JSON";
    exportBtn.className = "export-json-btn";
    exportBtn.onclick = exportHistoryJson;
    exportBtn.disabled = true; // Only enabled when history exists

    midiExportBtn = document.createElement('button');
    midiExportBtn.textContent = "Export MIDI";
    midiExportBtn.className = "export-json-btn midi-export-btn";
    midiExportBtn.style.marginLeft = "5px";
    midiExportBtn.onclick = exportHistoryMidi;
    midiExportBtn.disabled = true;

    importBtn = document.createElement('button');
    importBtn.textContent = "Import JSON";
    importBtn.className = "import-json-btn";
    importBtn.style.marginLeft = "5px";
    importBtn.onclick = () => importInput.click();

    importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = '.json';
    importInput.style.display = 'none';
    importInput.onchange = importHistoryJson;

    recContainer.appendChild(recBtn);
    recContainer.appendChild(playBtn);
    recContainer.appendChild(workingIndicator);
    // Removed exportBtn and importBtn from here
    recContainer.appendChild(importInput); // Keep the hidden input here

    container.appendChild(recContainer);

    // Get the note-history-controls div
    const noteHistoryControls = container.querySelector('.note-history-controls');
    if (noteHistoryControls) {
        // Add the export and import buttons to the controls
        noteHistoryControls.appendChild(exportBtn);
        noteHistoryControls.appendChild(midiExportBtn);
        noteHistoryControls.appendChild(importBtn);
    }

    document.getElementById('clear-history-btn')?.addEventListener('click', () => {
      reset();
      noteHistoryTextElem.value = "";
      playBtn.disabled = true;
      exportBtn.disabled = true;
      midiExportBtn.disabled = true;
    });
    document.getElementById('copy-history-btn')?.addEventListener('click', () => {
      noteHistoryTextElem.select();
      document.execCommand('copy');
    });

    window.lemonSynthNoteHistoryPlayBtn = playBtn;
    
    import('./note-history-playback.js').catch(err => {
      console.error("Failed to load note history playback module:", err);
    });
  }

  function setRecVisual(on) {
    if (!recBtn) return;
    if (on) {
      recBtn.classList.add("active");
      recBtn.textContent = "REC ●";
    } else {
      recBtn.classList.remove("active");
      recBtn.textContent = "REC";
    }
  }

  function setWorking(on) {
    if (!workingIndicator) return;
    if (on) {
      workingIndicator.classList.add("active");
      workingIndicator.style.display = "inline";
    } else {
      workingIndicator.classList.remove("active");
      workingIndicator.style.display = "none";
    }
  }

  function startRecording() {
    if (isRecordingFlag) return;
    reset();
    isRecordingFlag = true;
    sessionStart = getTimeMS();
    historyEvents = [];
    recordingBuffer = [];
    noteOnMap.clear();
    setRecVisual(true);
    setWorking(false);

    const header = buildHeader();
    if (noteHistoryTextElem) {
      noteHistoryTextElem.value = header + "\n" + HISTORY_HEADER + "\n";
    }
    addToHistory("--- RECORDING STARTED ---");
    writeCurrentSettings();

    if (window.lemonSynthNoteHistoryPlayBtn) window.lemonSynthNoteHistoryPlayBtn.disabled = true;
    if (exportBtn) exportBtn.disabled = true;
    if (midiExportBtn) midiExportBtn.disabled = true;
  }

  function stopRecording() {
    isRecordingFlag = false;
    setRecVisual(false);
    addToHistory("--- RECORDING STOPPED ---");
    recordingBuffer = historyEvents.slice();
    if (window.lemonSynthNoteHistoryPlayBtn) window.lemonSynthNoteHistoryPlayBtn.disabled = false;
    if (exportBtn) exportBtn.disabled = false;
    if (midiExportBtn) midiExportBtn.disabled = false;
  }

  function recordNote(note, isNoteOn) {
    if (!isRecordingFlag) return;
    const ms = getTimeMS() - sessionStart;
    const now = new Date().toISOString();
    if (isNoteOn) {
      historyEvents.push({
        type: 'noteon',
        note,
        ms,
        iso: now
      });
      addToHistory(`${now} - Note On: ${note}`);
      noteOnMap.set(note, ms);
    } else {
      let noteOnT = noteOnMap.get(note);
      let duration = noteOnT != null ? ms - noteOnT : null;
      historyEvents.push({
        type: 'noteoff',
        note,
        ms,
        duration,
        iso: now
      });
      addToHistory(`${now} - Note Off: ${note}` + (duration != null ? ` (Duration: ${formatDuration(duration)})` : ""));
      noteOnMap.delete(note);
    }
  }

  function addToHistory(msg) {
    if (!noteHistoryTextElem) return;
    noteHistoryTextElem.value += msg + "\n";
    noteHistoryTextElem.scrollTop = noteHistoryTextElem.scrollHeight;
  }

  function buildHeader() {
    const mv = document.getElementById('master-volume')?.value;
    const oct = document.getElementById('octave')?.value;
    const aa = document.getElementById('anti-alias')?.checked ? "On" : "Off";
    const sr = document.getElementById('sample-rate')?.value;
    const lpf = document.getElementById('lpf-cutoff')?.value;
    const hpf = document.getElementById('hpf-cutoff')?.value;

    let oscSection = "";
    document.querySelectorAll('.oscillator-group').forEach((osc, i) => {
      const id = osc.dataset.id;
      const type = osc.querySelector(`#osc-${id}-type`)?.value;
      const lvl = osc.querySelector(`#osc-${id}-level`)?.value;
      const bd = osc.querySelector(`#osc-${id}-bit-depth`)?.value + "bit";
      const pulse = osc.querySelector(`#osc-${id}-pulse-width`)?.value;
      const att = osc.querySelector(`#osc-${id}-attack`)?.value;
      const dec = osc.querySelector(`#osc-${id}-decay`)?.value;
      const sus = osc.querySelector(`#osc-${id}-sustain`)?.value;
      const rel = osc.querySelector(`#osc-${id}-release`)?.value;
      const lpfc = osc.querySelector(`#osc-${id}-lpf-cutoff`)?.value;
      const hpfC = osc.querySelector(`#osc-${id}-hpf-cutoff`)?.value;
      oscSection += `\nOscillator ${i + 1}:\nType: ${type}\nLevel: ${lvl}\nBit Depth: ${bd}\nPulse Width: ${pulse}\nADSR: ${att}s, ${dec}s, ${sus}, ${rel}s\nFilters: LPF ${lpfc}, HPF ${hpfC}\n`;
    });

    let eqSection = "\nEqualizer Settings:\n";
    document.querySelectorAll('.eq-slider').forEach(slider => {
      const freq = slider.getAttribute('data-frequency');
      const gain = slider.value;
      eqSection += `${freq}${freq < 1000 ? "Hz" : "Hz".replace("10000Hz", "10kHz")}: ${gain}dB\n`;
    });

    let effectsSection = "\nEffect Settings:\n";
    document.querySelectorAll('input[type="checkbox"][id$="-on"]').forEach(checkbox => {
      const effectName = checkbox.id.replace('-on', '');
      const enabled = checkbox.checked ? "Enabled" : "Disabled";
      let params = [];
      document.querySelectorAll(`[id^="${effectName}-"]`).forEach(input => {
        if (input.id === `${effectName}-on`) return;
        let param = input.id.replace(`${effectName}-`, '');
        let val = input.value;
        if (input.type === 'range' && input.id.includes('delay') && effectName !== "delay") {
          val = `${val}ms`;
        }
        if (input.type === 'range' && ['attack', 'release', 'decay', 'duration'].includes(param)) {
          val = `${val}s`;
        }
        if (param === 'detune') val = val + "cents";
        if (param === 'airAmount' || param === 'presenceAmount' || param === 'threshold') val = val + "dB";
        if (param === 'ratio') val = val + ":1";
        params.push(`  ${param[0].toUpperCase() + param.slice(1).replace(/([a-z])([A-Z])/g, "$1 $2")}: ${val}`);
      });
      effectsSection += `${effectName[0].toUpperCase() + effectName.slice(1)}: ${enabled}\n${params.join('\n')}\n`;
    });

    let octDoublSec = "\nOctave Doubler:\n";
    const odEnable = document.getElementById('octave-doubler-enable')?.checked ? "Yes" : "No";
    const odUp  = document.getElementById('octave-doubler-up')?.value;
    const odDn  = document.getElementById('octave-doubler-down')?.value;
    const odUpV = document.getElementById('octave-doubler-up-vol')?.value;
    const odDnV = document.getElementById('octave-doubler-down-vol')?.value;
    octDoublSec += `Enabled: ${odEnable}\nOctaves Up: ${odUp}\nOctaves Down: ${odDn}\nUp Volume: ${odUpV}\nDown Volume: ${odDnV}\n`;

    return [
      "--- INITIAL SETTINGS ---",
      `Master Volume: ${mv}`,
      `Octave: ${oct}`,
      `Anti-Alias: ${aa}`,
      `Sample Rate: ${sr}Hz`,
      `LPF Cutoff: ${lpf}`,
      `HPF Cutoff: ${hpf}`,
      oscSection,
      eqSection,
      effectsSection,
      octDoublSec,
      ""
    ].join("\n");
  }

  function writeCurrentSettings() {
    addToHistory("Current Settings:\n" + buildHeader().replace("--- INITIAL SETTINGS ---\n", ""));
  }

  function toggleRecording() {
    if (!isRecordingFlag) {
      startRecording();
    } else {
      stopRecording();
    }
  }

  function initialize() {
    setupUI();
    setTimeout(function() {
      let recContainer = document.querySelector('.rec-container');
      let presetManagement = document.querySelector('.preset-management');
      let placeholder = document.getElementById('note-rec-play-placeholder');
      if (recContainer && presetManagement && placeholder) {
        if (recContainer.parentNode) recContainer.parentNode.removeChild(recContainer);
        placeholder.parentNode.replaceChild(recContainer, placeholder);
        recContainer.style.marginLeft = "10px";
        recContainer.style.display = "inline-flex";
        recContainer.style.alignItems = "center";
      }

      const noteHistoryElem = document.getElementById('note-history');
      // Enable MIDI export button if history exists
      let hasHistory = noteHistoryElem && noteHistoryElem.value && noteHistoryElem.value.includes('Note On:');
      if (noteHistoryElem && playBtn) playBtn.disabled = !hasHistory;
      if (exportBtn) exportBtn.disabled = !hasHistory;
      if (midiExportBtn) midiExportBtn.disabled = !hasHistory;
    }, 800);
  }

  function exportHistoryJson() {
    if (!historyEvents.length && !recordingBuffer.length) {
      alert('No note history to export');
      return;
    }

    const historyData = {
      settings: buildHeader(), 
      events: recordingBuffer.length ? recordingBuffer : historyEvents,
      textLog: noteHistoryTextElem?.value || '', 
      timestamp: new Date().toISOString(),
      version: '1.0'
    };

    const jsonString = JSON.stringify(historyData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `lemon-synth-history-${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.json`;
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function importHistoryJson(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (!data.events || !Array.isArray(data.events)) {
          throw new Error('Invalid JSON format: missing events array');
        }
        
        if (noteHistoryTextElem) {
          if (data.textLog) {
            noteHistoryTextElem.value = data.textLog;
          } else {
            let displayText = data.settings || buildHeader();
            displayText += "\n" + HISTORY_HEADER + "\n";
            displayText += "--- IMPORTED NOTE HISTORY ---\n";
            
            data.events.forEach(evt => {
              const eventTime = new Date(evt.iso || evt.ms).toISOString();
              if (evt.type === 'noteon') {
                displayText += `${eventTime} - Note On: ${evt.note}\n`;
              } else if (evt.type === 'noteoff') {
                const durationText = evt.duration ? ` (Duration: ${formatDuration(evt.duration)})` : '';
                displayText += `${eventTime} - Note Off: ${evt.note}${durationText}\n`;
              }
            });
            
            noteHistoryTextElem.value = displayText;
          }
        }
        
        recordingBuffer = data.events;
        historyEvents = data.events;
        
        if (playBtn) playBtn.disabled = false;
        if (exportBtn) exportBtn.disabled = false;
        if (midiExportBtn) midiExportBtn.disabled = false;
        
        event.target.value = '';
        
        alert('Note history imported successfully');
      } catch (error) {
        console.error('Failed to import note history:', error);
        alert(`Failed to import note history: ${error.message}`);
        event.target.value = '';
      }
    };
    
    reader.onerror = () => {
      alert('Error reading file');
      event.target.value = '';
    };
    
    reader.readAsText(file);
  }

  // --------- MIDI EXPORT LOGIC ---------
  // The actual heavy lifting is done in note-history-midi-export.js, we just call it.
  async function exportHistoryMidi() {
    // Ensure events buffer is populated
    let events = recordingBuffer && recordingBuffer.length ? recordingBuffer : historyEvents;
    if (!events.length && noteHistoryTextElem && noteHistoryTextElem.value) {
      // Parse from text if needed (parsing code from note-history-playback)
      // Reproduced for robustness
      let lines = noteHistoryTextElem.value.split(/\r?\n/).filter(Boolean), arr = [];
      for (let line of lines) {
        if (!/Note (On|Off):/.test(line)) continue;
        let m = line.match(/^([\d-]+T[\d:.]+Z) - Note (On|Off): ([A-G]#?\d)\s?(?:\(Duration:\s([\d.]+)s\))?/);
        if (!m) continue;
        const [, time, type, note, dur] = m;
        const ms = new Date(time).getTime();
        arr.push({
          type: type === 'On' ? 'noteon' : 'noteoff',
          note,
          ms,
          duration: dur ? parseFloat(dur) * 1000 : undefined,
          rawTime: time,
          iso: time
        });
      }
      if (arr.length) events = arr;
    }

    if (!events.length) {
      alert("No note performance history to export as MIDI.");
      return;
    }

    setWorking(true);

    try {
      // Dynamically import the MIDI exporter
      const { exportEventsAsMIDI } = await import('./note-history-midi-export.js');
      await exportEventsAsMIDI(events, {
        presetName: "Lemon Synth",
        bpm: 120
      });
    } catch (err) {
      alert("Failed to export MIDI: " + err.message);
      console.error(err);
    } finally {
      setWorking(false);
    }
  }

  return {
    initialize,
    recordNote,
    isRecording: () => isRecordingFlag,
    addToHistory,
    getNoteHistory: () => {
      return noteHistoryTextElem?.value || "";
    },
    getRecordingBuffer: () => recordingBuffer,
    oscillatorManager: oscillatorManager, 
    audioChain: audioChain, 
    octaveDoubler: octaveDoubler, 
    exportHistoryJson, 
    importHistoryJson  
  };
}

if (typeof window !== 'undefined') {
  window.createNoteHistoryRecorder = createNoteHistoryRecorder;
}