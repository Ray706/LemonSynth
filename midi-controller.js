// New file for MIDI controller support
export function initializeMIDI(oscillatorManager, octaveDoubler) {
  let midiAccess = null;
  let activeNotes = new Map();
  let midiStatus = {
    connected: false,
    deviceCount: 0,
    lastMessage: 'No MIDI activity'
  };

  function onMIDISuccess(access) {
    console.log('MIDI Access obtained successfully');
    midiAccess = access;
    midiStatus.connected = true;

    // Setup listeners for connect/disconnect events
    access.onstatechange = (event) => {
      updateDeviceList();
      
      const device = event.port;
      const isConnected = device.state === 'connected';
      const isInput = device.type === 'input';
      
      if (isInput) {
        if (isConnected) {
          console.log(`MIDI input device '${device.name}' connected`);
          midiStatus.lastMessage = `Device connected: ${device.name}`;
        } else {
          console.log(`MIDI input device '${device.name}' disconnected`);
          midiStatus.lastMessage = `Device disconnected: ${device.name}`;
        }
      }
      
      updateMIDIStatusDisplay();
    };
    
    // Set up initial connections
    updateDeviceList();
    updateMIDIStatusDisplay();
  }

  function onMIDIFailure(error) {
    console.error('Failed to access MIDI devices:', error);
    midiStatus.connected = false;
    midiStatus.lastMessage = `MIDI access error: ${error.message || 'Browser may not support WebMIDI'}`;
    updateMIDIStatusDisplay();
  }

  function updateDeviceList() {
    if (!midiAccess) return;
    
    // Clear existing connections first
    for (let input of midiAccess.inputs.values()) {
      input.onmidimessage = null;
    }
    
    // Count and connect to all available input devices
    let deviceCount = 0;
    for (let input of midiAccess.inputs.values()) {
      deviceCount++;
      input.onmidimessage = handleMIDIMessage;
    }
    
    midiStatus.deviceCount = deviceCount;
    if (deviceCount === 0) {
      midiStatus.lastMessage = 'No MIDI devices detected';
    } else {
      midiStatus.lastMessage = `${deviceCount} MIDI device${deviceCount !== 1 ? 's' : ''} connected`;
    }
    
    updateMIDIStatusDisplay();
  }

  function updateMIDIStatusDisplay() {
    const statusElement = document.getElementById('midi-status');
    if (statusElement) {
      if (midiStatus.connected) {
        statusElement.innerHTML = `
          <span class="status-connected">MIDI ${midiStatus.deviceCount > 0 ? 'Ready' : 'Enabled'}</span>
          <span class="midi-device-count">${midiStatus.deviceCount} device${midiStatus.deviceCount !== 1 ? 's' : ''}</span>
          <span class="midi-message">${midiStatus.lastMessage}</span>
        `;
      } else {
        statusElement.innerHTML = `<span class="status-disconnected">MIDI Disconnected</span>`;
      }
    }
  }

  function handleMIDIMessage(message) {
    const command = message.data[0] & 0xF0; // Mask channel for command
    const channel = message.data[0] & 0x0F; // Mask command for channel
    const noteNumber = message.data[1];
    const velocity = message.data[2] / 127.0; // Convert to 0-1 range
    
    switch (command) {
      case 0x90: // Note On
        if (velocity > 0) {
          noteOn(noteNumber, velocity);
        } else {
          noteOff(noteNumber); // Some devices send Note On with 0 velocity for Note Off
        }
        break;
        
      case 0x80: // Note Off
        noteOff(noteNumber);
        break;
        
      case 0xB0: // Control Change
        handleControlChange(channel, noteNumber, velocity);
        break;
    }
    
    // Update status display with last MIDI event
    if (command === 0x90 && velocity > 0) {
      midiStatus.lastMessage = `Note On: ${noteNumberToName(noteNumber)} (${noteNumber}) - Vel: ${Math.round(velocity * 127)}`;
    } else if (command === 0x80 || (command === 0x90 && velocity === 0)) {
      midiStatus.lastMessage = `Note Off: ${noteNumberToName(noteNumber)} (${noteNumber})`;
    } else if (command === 0xB0) {
      midiStatus.lastMessage = `Control Change: CC${noteNumber} - Value: ${Math.round(velocity * 127)}`;
    }
    
    updateMIDIStatusDisplay();
  }

  function noteOn(noteNumber, velocity) {
    // Don't retrigger already active notes
    if (activeNotes.has(noteNumber)) return;
    
    const noteName = noteNumberToName(noteNumber);
    const frequency = noteNumberToFrequency(noteNumber);
    
    // Use the octave doubler to play the note (which will route through oscillatorManager)
    const releaseFunction = octaveDoubler.playNote(oscillatorManager, noteName, frequency, velocity);
    
    // Store release function for later note off
    activeNotes.set(noteNumber, releaseFunction);
    
    // Highlight the corresponding keyboard key if possible
    highlightKeyboardKey(noteName);
    
    // Record note in history - try multiple ways for reliability
    if (typeof window.recordNote === 'function') {
        window.recordNote(noteName, true);
    } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
        window.noteHistoryRecorder.recordNote(noteName, true);
    }
  }

  function noteOff(noteNumber) {
    if (activeNotes.has(noteNumber)) {
      const releaseFunction = activeNotes.get(noteNumber);
      const noteName = noteNumberToName(noteNumber); // Store note name before release
      
      // Release the note
      if (typeof releaseFunction === 'function') {
        releaseFunction();
      }
      
      // Remove from active notes
      activeNotes.delete(noteNumber);
      
      // Remove highlight from the corresponding keyboard key
      unhighlightKeyboardKey(noteName);
      
      // Record note off in history - try multiple ways for reliability
      if (typeof window.recordNote === 'function') {
          window.recordNote(noteName, false);
      } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
          window.noteHistoryRecorder.recordNote(noteName, false);
      }
    }
  }

  function handleControlChange(channel, controller, value) {
    // Handle common MIDI CC messages
    switch (controller) {
      case 1: // Modulation Wheel
        // Could be mapped to an effect parameter
        break;
        
      case 7: // Volume
        const volumeControl = document.getElementById('master-volume');
        if (volumeControl) {
          volumeControl.value = value;
          volumeControl.dispatchEvent(new Event('input'));
        }
        break;
        
      case 74: // Filter Cutoff (common mapping)
        const lpfControl = document.getElementById('lpf-cutoff');
        if (lpfControl) {
          lpfControl.value = value;
          lpfControl.dispatchEvent(new Event('input'));
        }
        break;
    }
  }

  function highlightKeyboardKey(noteName) {
    const keyElement = document.querySelector(`.key[data-note="${noteName}"]`);
    if (keyElement) {
      keyElement.classList.add('active');
    }
  }

  function unhighlightKeyboardKey(noteName) {
    const keyElement = document.querySelector(`.key[data-note="${noteName}"]`);
    if (keyElement) {
      keyElement.classList.remove('active');
    }
  }

  function noteNumberToName(noteNumber) {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const octave = Math.floor(noteNumber / 12) - 1;
    const note = notes[noteNumber % 12];
    return note + octave;
  }

  function noteNumberToFrequency(noteNumber) {
    // A4 (note 69) = 440 Hz
    return 440 * Math.pow(2, (noteNumber - 69) / 12);
  }

  // Create UI for MIDI status
  function createMIDIStatusUI() {
    // Create the MIDI status container if it doesn't exist
    let midiStatusContainer = document.getElementById('midi-status-container');
    
    if (!midiStatusContainer) {
      midiStatusContainer = document.createElement('div');
      midiStatusContainer.id = 'midi-status-container';
      
      midiStatusContainer.innerHTML = `
        <div id="midi-status">
          <span class="status-disconnected">MIDI Initializing...</span>
        </div>
      `;
      
      // Find a good place to insert the status display
      const keyboardControls = document.getElementById('keyboard-controls');
      if (keyboardControls) {
        keyboardControls.parentNode.insertBefore(midiStatusContainer, keyboardControls);
      } else {
        // Fallback if keyboard controls not found yet
        const container = document.getElementById('container');
        if (container) {
          const firstChild = container.firstChild;
          container.insertBefore(midiStatusContainer, firstChild);
        }
      }
      
      // Add styles for the MIDI status display
      const styleElement = document.createElement('style');
      styleElement.textContent = `
        #midi-status-container {
          display: flex;
          justify-content: center;
          margin-bottom: 10px;
          background: rgba(255, 255, 255, 0.5);
          border-radius: 8px;
          padding: 8px;
        }
        
        #midi-status {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
          font-size: 14px;
        }
        
        .status-connected {
          color: #4CAF50;
          font-weight: bold;
        }
        
        .status-disconnected {
          color: #F44336;
          font-weight: bold;
        }
        
        .midi-device-count {
          background: rgba(0, 0, 0, 0.05);
          padding: 3px 8px;
          border-radius: 12px;
        }
        
        .midi-message {
          color: #666;
          font-style: italic;
        }
      `;
      document.head.appendChild(styleElement);
    }
  }

  // Function to start MIDI access
  function start() {
    createMIDIStatusUI();
    
    if (navigator.requestMIDIAccess) {
      navigator.requestMIDIAccess({ sysex: false })
        .then(onMIDISuccess)
        .catch(onMIDIFailure);
    } else {
      console.error('WebMIDI is not supported in this browser');
      midiStatus.connected = false;
      midiStatus.lastMessage = 'WebMIDI not supported in this browser';
      updateMIDIStatusDisplay();
    }
  }

  // Function to release all MIDI resources
  function cleanup() {
    // Release all active notes
    for (const [noteNumber, releaseFn] of activeNotes.entries()) {
      if (typeof releaseFn === 'function') {
        releaseFn();
      }
    }
    activeNotes.clear();
    
    // Remove event listeners from MIDI inputs
    if (midiAccess) {
      for (let input of midiAccess.inputs.values()) {
        input.onmidimessage = null;
      }
      midiAccess.onstatechange = null;
    }
  }

  return {
    start,
    cleanup,
    getStatus: () => ({ ...midiStatus }),
  };
}