document.addEventListener('DOMContentLoaded', () => {
  // Audio Context Setup
  let audioContext;
  let source;
  let isPlaying = false;
  let audioBuffer = null;
  let analyserBefore, analyserAfter;
  let panner; // 3D audio panner node
  let convolver; // For reverb
  let gainNode;
  let masterVolumeNode;
  let isPoweredOn = false;

  // Positional parameters
  let positionX = 0;
  let positionY = 0;
  let positionZ = 0;
  let distance = 1;
  let roomSize = 0.5;
  let isReverbEnabled = false;
  let volumeValue_dB = 0;

  // Path automation variables
  let isAutomating = false;
  let automationPath = 'none';
  let pathSpeedValue = 1.0;
  let automationTime = 0;
  let animationFrameId;

  // DOM Elements
  const powerButton = document.getElementById('power-button');
  const positionXKnob = document.getElementById('position-x-knob');
  const positionYKnob = document.getElementById('position-y-knob');
  const positionZKnob = document.getElementById('position-z-knob');
  const distanceKnob = document.getElementById('distance-knob');
  const positionXValue = document.getElementById('position-x-value');
  const positionYValue = document.getElementById('position-y-value');
  const positionZValue = document.getElementById('position-z-value');
  const distanceValue = document.getElementById('distance-value');
  const reverbSwitch = document.getElementById('limiter-switch');
  const roomSizeKnob = document.getElementById('room-size-knob');
  const roomSizeValue = document.getElementById('room-size-value');
  const volumeKnob = document.getElementById('volume-knob');
  const volumeValue = document.getElementById('volume-value');
  const loadAudioBtn = document.getElementById('load-audio');
  const audioFileInput = document.getElementById('audio-file');
  const playAudioBtn = document.getElementById('play-audio');
  const stopAudioBtn = document.getElementById('stop-audio');
  const exportAudioBtn = document.getElementById('export-audio');
  const signalLed = document.getElementById('signal-led');
  const vuMeter = document.getElementById('vu-meter');
  const vuNeedle = document.querySelector('.vu-needle');
  const presetButtons = document.querySelectorAll('.preset-btn');
  const beforeCanvas = document.getElementById('before-canvas');
  const afterCanvas = document.getElementById('after-canvas');
  
  // Path automation elements
  const pathSelector = document.getElementById('path-selector');
  const pathSpeed = document.getElementById('path-speed');
  const speedValue = document.getElementById('speed-value');
  const startAutomationBtn = document.getElementById('start-automation');
  const stopAutomationBtn = document.getElementById('stop-automation');
  const emitterDot = document.querySelector('.emitter-dot');
  
  // Info box elements
  const infoToggle = document.querySelector('.info-toggle');
  const infoContent = document.querySelector('.info-content');
  
  // Set up canvases
  const beforeCtx = beforeCanvas.getContext('2d');
  const afterCtx = afterCanvas.getContext('2d');

  // Resize canvases
  function resizeCanvases() {
    beforeCanvas.width = beforeCanvas.clientWidth;
    beforeCanvas.height = beforeCanvas.clientHeight;
    afterCanvas.width = afterCanvas.clientWidth;
    afterCanvas.height = afterCanvas.clientHeight;
  }

  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);

  // Initialize Audio Context when interacting
  function initAudioContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      // Set up for spatial audio
      audioContext.listener.setPosition(0, 0, 0);
      setupAudioNodes();
    }
  }

  // Set up audio processing nodes
  function setupAudioNodes() {
    // Create analysers for before/after visualizations
    analyserBefore = audioContext.createAnalyser();
    analyserBefore.fftSize = 2048;
    analyserAfter = audioContext.createAnalyser();
    analyserAfter.fftSize = 2048;

    // Create 3D panner node
    panner = audioContext.createPanner();
    panner.panningModel = 'HRTF'; // Head-related transfer function for 3D
    panner.distanceModel = 'inverse';
    panner.refDistance = 1;
    panner.maxDistance = 10000;
    panner.rolloffFactor = 1;
    panner.coneInnerAngle = 360;
    panner.coneOuterAngle = 0;
    panner.coneOuterGain = 0;
    
    // Set initial position
    panner.setPosition(positionX, positionY, positionZ);

    // Create convolver for reverb
    convolver = audioContext.createConvolver();
    
    // Create 3D room simulation
    createReverb(roomSize);

    // Create gain node
    gainNode = audioContext.createGain();
    gainNode.gain.value = 1.0;

    // Create master volume gain node
    masterVolumeNode = audioContext.createGain();
    masterVolumeNode.gain.value = 1.0;

    // Set up audio path
    analyserBefore.connect(panner);
    
    // Reverb can be bypassed
    updateReverbState();
  }

  // Create reverb impulse response
  function createReverb(size) {
    const sampleRate = audioContext.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * size)); // Ensure at least 1 sample
    const impulse = audioContext.createBuffer(2, length, sampleRate);
    
    const leftChannel = impulse.getChannelData(0);
    const rightChannel = impulse.getChannelData(1);
    
    // Create room simulation
    for (let i = 0; i < length; i++) {
      const n = ((i / length) ** 2) * 1.5;
      const t = i / sampleRate;
      
      // Simple room simulation algorithm
      const value = ((Math.random() * 2 - 1) * Math.exp(-n * t));
      
      leftChannel[i] = value;
      rightChannel[i] = Math.random() < 0.5 ? value : value * 0.95; // Stereo simulation
    }
    
    convolver.buffer = impulse;
  }

  // Function to update reverb routing
  function updateReverbState() {
    // Disconnect existing connections
    panner.disconnect();
    convolver.disconnect();
    gainNode.disconnect();
    masterVolumeNode.disconnect();

    if (isReverbEnabled) {
      // Route through reverb
      panner.connect(convolver);
      convolver.connect(gainNode);
    } else {
      // Bypass reverb
      panner.connect(gainNode);
    }

    gainNode.connect(masterVolumeNode);
    masterVolumeNode.connect(analyserAfter);
    analyserAfter.connect(audioContext.destination);
  }

  // Power button event
  powerButton.addEventListener('click', () => {
    initAudioContext();
    isPoweredOn = !isPoweredOn;

    if (isPoweredOn) {
      powerButton.classList.add('on');
      update3DPositionSettings();
    } else {
      powerButton.classList.remove('on');
      // Reset to center
      panner.setPosition(0, 0, 0);
      
      // Stop any active automation
      if (isAutomating) {
        stopPathAutomation();
      }
    }
  });

  // Update 3D position settings
  function update3DPositionSettings() {
    if (!isPoweredOn) return;

    // Update panner node position
    panner.setPosition(positionX, positionY, positionZ);
    
    // Update distance model parameters - corrected relationship
    panner.refDistance = 10 - distance;
    // This creates a proper distance effect where higher distance values 
    // make the sound feel further away
    panner.rolloffFactor = 10 - distance;
    
    // Update emitter dot position in visualizer
    updateEmitterVisualizer();
  }
  
  // Update emitter dot position in the visualizer
  function updateEmitterVisualizer() {
    if (!emitterDot) return;
    
    // Map x, y position to visualizer coordinates
    // The visualizer shows a top-down view where:
    // - X axis maps directly to horizontal position
    // - Z axis maps to vertical position
    const visualizerSize = emitterDot.parentElement.offsetWidth;
    const centerPoint = visualizerSize / 2;
    
    // Calculate position (scaled to fit in the visualizer)
    // Limit to range of -5 to 5 for better visualization
    const scaledX = Math.max(-5, Math.min(5, positionX));
    const scaledZ = Math.max(-5, Math.min(5, positionZ));
    
    // Convert to px coordinates (center of visualizer is 0,0)
    const xPos = centerPoint + (scaledX / 5) * (centerPoint - 10);
    const yPos = centerPoint + (scaledZ / 5) * (centerPoint - 10);
    
    // Update dot position
    emitterDot.style.left = `${xPos}px`;
    emitterDot.style.top = `${yPos}px`;
    
    // Size based on Y position (height)
    const sizeScale = Math.max(0.5, Math.min(1.5, 1 - positionY / 10));
    emitterDot.style.transform = `translate(-50%, -50%) scale(${sizeScale})`;
    
    // Opacity based on distance
    const opacity = Math.max(0.3, Math.min(1, 1 - (distance - 1) / 9));
    emitterDot.style.opacity = opacity;
  }

  // Path automation functions
  function startPathAutomation() {
    if (isAutomating) return;
    
    automationPath = pathSelector.value;
    if (automationPath === 'none') return;
    
    isAutomating = true;
    automationTime = 0;
    
    // Enable/disable buttons
    startAutomationBtn.disabled = true;
    stopAutomationBtn.disabled = false;
    pathSelector.disabled = true;
    
    // Disable manual knobs during automation
    positionXKnob.style.pointerEvents = 'none';
    positionYKnob.style.pointerEvents = 'none';
    positionZKnob.style.pointerEvents = 'none';
    
    // Start animation loop
    updatePathPosition();
  }
  
  function stopPathAutomation() {
    if (!isAutomating) return;
    
    isAutomating = false;
    
    // Enable/disable buttons
    startAutomationBtn.disabled = false;
    stopAutomationBtn.disabled = true;
    pathSelector.disabled = false;
    
    // Re-enable manual knobs
    positionXKnob.style.pointerEvents = 'auto';
    positionYKnob.style.pointerEvents = 'auto';
    positionZKnob.style.pointerEvents = 'auto';
    
    // Cancel animation frame
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
  }
  
  function updatePathPosition() {
    if (!isAutomating) return;
    
    const speedMultiplier = parseFloat(pathSpeed.value);
    automationTime += 0.016 * speedMultiplier; // ~60fps with speed factor
    
    // Calculate position based on selected path
    let newX = 0, newY = 0, newZ = 0;
    
    switch (automationPath) {
      case 'circle':
        // Circular path on XZ plane
        newX = 4 * Math.cos(automationTime);
        newY = 0; // No Y movement in this path
        newZ = 4 * Math.sin(automationTime);
        break;
        
      case 'figure8':
        // Figure 8 path
        newX = 4 * Math.sin(automationTime);
        newY = Math.sin(automationTime * 2) * 2;
        newZ = 4 * Math.sin(automationTime * 2);
        break;
        
      case 'sine':
        // Sine wave path moving along Z axis
        newX = 4 * Math.sin(automationTime);
        newY = Math.cos(automationTime) * 2;
        newZ = automationTime % (Math.PI * 4) - Math.PI * 2;
        break;
        
      case 'random':
        // Random movement with smooth transitions
        if (Math.floor(automationTime) > Math.floor(automationTime - 0.016 * speedMultiplier)) {
          // Every ~1 second, set new target
          const targetX = (Math.random() * 10) - 5;
          const targetY = (Math.random() * 10) - 5;
          const targetZ = (Math.random() * 10) - 5;
          
          // Store as properties for smooth interpolation
          emitterDot.dataset.targetX = targetX;
          emitterDot.dataset.targetY = targetY;
          emitterDot.dataset.targetZ = targetZ;
        }
        
        // Smooth interpolation to target
        const targetX = parseFloat(emitterDot.dataset.targetX || 0);
        const targetY = parseFloat(emitterDot.dataset.targetY || 0);
        const targetZ = parseFloat(emitterDot.dataset.targetZ || 0);
        
        newX = positionX + (targetX - positionX) * 0.05 * speedMultiplier;
        newY = positionY + (targetY - positionY) * 0.05 * speedMultiplier;
        newZ = positionZ + (targetZ - positionZ) * 0.05 * speedMultiplier;
        break;
    }
    
    // Update position values
    positionX = newX;
    positionY = newY;
    positionZ = newZ;
    
    // Update display values
    positionXValue.textContent = `${newX.toFixed(1)} m`;
    positionYValue.textContent = `${newY.toFixed(1)} m`;
    positionZValue.textContent = `${newZ.toFixed(1)} m`;
    
    // Update knob positions
    updateKnobRotation(positionXKnob, newX, [-10, 10]);
    updateKnobRotation(positionYKnob, newY, [-10, 10]);
    updateKnobRotation(positionZKnob, newZ, [-10, 10]);
    
    // Update 3D audio
    update3DPositionSettings();
    
    // Continue animation
    animationFrameId = requestAnimationFrame(updatePathPosition);
  }
  
  function updateKnobRotation(knob, value, range) {
    const [min, max] = range;
    const rotation = ((value - min) / (max - min)) * 270 - 135;
    knob.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${rotation}deg)`;
  }
  
  // Event listeners for automation controls
  pathSelector.addEventListener('change', () => {
    automationPath = pathSelector.value;
    startAutomationBtn.disabled = automationPath === 'none';
  });
  
  pathSpeed.addEventListener('input', () => {
    speedValue.textContent = pathSpeed.value;
  });
  
  startAutomationBtn.addEventListener('click', startPathAutomation);
  stopAutomationBtn.addEventListener('click', stopPathAutomation);
  
  // Initialize buttons state
  startAutomationBtn.disabled = pathSelector.value === 'none';
  stopAutomationBtn.disabled = true;

  // Knob handling functions
  function setupKnobControl(knobElement, valueRange, initialValue, valueCallback) {
    let isDragging = false;
    let startY, startValue;

    // Set initial position
    const initialRotation = valueToRotation(initialValue, valueRange);
    knobElement.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${initialRotation}deg)`;

    function valueToRotation(value, range) {
      const [min, max] = range;
      // Map value to 0-270 degree rotation
      return ((value - min) / (max - min)) * 270 - 135;
    }

    function rotationToValue(rotation, range) {
      const [min, max] = range;
      // Map rotation back to value
      return min + ((rotation + 135) / 270) * (max - min);
    }

    knobElement.addEventListener('mousedown', (e) => {
      isDragging = true;
      startY = e.clientY;
      startValue = initialValue;
      document.body.style.cursor = 'grabbing';
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;

      // Calculate the change in vertical position
      const deltaY = startY - e.clientY;

      // Convert to a value change (100px = full range)
      const changePercent = deltaY / 100;
      const [min, max] = valueRange;
      const valueChange = (max - min) * changePercent;
      let newValue = Math.min(max, Math.max(min, startValue + valueChange));

      // Round to 0.1 for precise control
      newValue = Math.round(newValue * 10) / 10;

      const rotation = valueToRotation(newValue, valueRange);
      knobElement.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${rotation}deg)`;

      // Update the value and callback
      initialValue = newValue;
      valueCallback(newValue);
      
      // Check which control was changed and update accordingly
      if (knobElement === positionXKnob || knobElement === positionYKnob || 
          knobElement === positionZKnob || knobElement === distanceKnob) {
        update3DPositionSettings();
      } else if (knobElement === roomSizeKnob) {
        updateRoomSize();
      } else if (knobElement === volumeKnob) {
        updateMasterVolume();
      }
    });

    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        document.body.style.cursor = 'default';
      }
    });

    document.addEventListener('touchstart', (e) => {
      isDragging = true;
      startY = e.touches[0].clientY;
      startValue = initialValue;
      e.preventDefault();
    });

    document.addEventListener('touchmove', (e) => {
      if (!isDragging) return;

      const deltaY = startY - e.touches[0].clientY;
      const changePercent = deltaY / 100;
      const [min, max] = valueRange;
      const valueChange = (max - min) * changePercent;
      let newValue = Math.min(max, Math.max(min, startValue + valueChange));

      newValue = Math.round(newValue * 10) / 10;

      const rotation = valueToRotation(newValue, valueRange);
      knobElement.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${rotation}deg)`;

      initialValue = newValue;
      valueCallback(newValue);
      
      // Check which control was changed and update accordingly
      if (knobElement === positionXKnob || knobElement === positionYKnob || 
          knobElement === positionZKnob || knobElement === distanceKnob) {
        update3DPositionSettings();
      } else if (knobElement === roomSizeKnob) {
        updateRoomSize();
      } else if (knobElement === volumeKnob) {
        updateMasterVolume();
      }
    });

    document.addEventListener('touchend', () => {
      isDragging = false;
    });
  }

  // Initialize knob controls for 3D positioning
  setupKnobControl(positionXKnob, [-10, 10], positionX, (value) => {
    positionX = value;
    positionXValue.textContent = `${value.toFixed(1)} m`;
  });

  setupKnobControl(positionYKnob, [-10, 10], positionY, (value) => {
    positionY = value;
    positionYValue.textContent = `${value.toFixed(1)} m`;
  });

  setupKnobControl(positionZKnob, [-10, 10], positionZ, (value) => {
    positionZ = value;
    positionZValue.textContent = `${value.toFixed(1)} m`;
  });

  setupKnobControl(distanceKnob, [0.1, 10], distance, (value) => {
    distance = value;
    distanceValue.textContent = `${value.toFixed(1)} m`;
  });

  setupKnobControl(roomSizeKnob, [0.1, 1], roomSize, (value) => {
    roomSize = value;
    roomSizeValue.textContent = value.toFixed(1);
  });

  setupKnobControl(volumeKnob, [-12, 12], volumeValue_dB, (value) => {
    volumeValue_dB = value;
    volumeValue.textContent = `${value.toFixed(1)} dB`;
    updateMasterVolume();
  });

  // Update room size for reverb
  function updateRoomSize() {
    if (!isReverbEnabled) return;
    createReverb(roomSize);
    updateReverbState();
  }

  // Update master volume
  function updateMasterVolume() {
    if (!masterVolumeNode) return;
    
    // Convert dB to gain (0dB = gain of 1.0)
    const gain = Math.pow(10, volumeValue_dB / 20);
    masterVolumeNode.gain.value = gain;
  }

  // Reverb controls
  reverbSwitch.addEventListener('change', () => {
    isReverbEnabled = reverbSwitch.checked;
    updateRoomSize();
    updateReverbState();
  });

  // Load audio file
  loadAudioBtn.addEventListener('click', () => {
    audioFileInput.click();
  });

  audioFileInput.addEventListener('change', async (e) => {
    if (!e.target.files.length) return;

    initAudioContext();

    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = async (fileEvent) => {
      try {
        audioBuffer = await audioContext.decodeAudioData(fileEvent.target.result);
        playAudioBtn.disabled = false;
        stopAudioBtn.disabled = false;
        exportAudioBtn.disabled = false;
      } catch (err) {
        console.error('Error decoding audio data', err);
      }
    };

    reader.readAsArrayBuffer(file);
  });

  // Play audio
  playAudioBtn.addEventListener('click', () => {
    if (isPlaying || !audioBuffer) return;

    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    // Create a new source for each playback
    source = audioContext.createBufferSource();
    source.buffer = audioBuffer;

    // Connect source to the processing chain
    source.connect(analyserBefore);

    // Start playback
    source.start(0);
    isPlaying = true;
    source.onended = () => {
      isPlaying = false;
    };

    // Start visualizations
    drawVisualizations();
  });

  // Stop audio
  stopAudioBtn.addEventListener('click', () => {
    if (!isPlaying) return;

    source.stop();
    isPlaying = false;
  });

  // Updated presets for 3D audio
  presetButtons.forEach(button => {
    button.addEventListener('click', () => {
      presetButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      const preset = button.dataset.preset;

      // Apply preset settings
      switch(preset) {
        case 'small-room':
          apply3DPreset(0, 0, -2, 1.5, true, 0.3, 0);
          break;
        case 'large-hall':
          apply3DPreset(0, 1, -5, 4, true, 0.9, 0);
          break;
        case 'outdoor':
          apply3DPreset(2, 0, -3, 8, false, 0, 1);
          break;
        case 'close-up':
          apply3DPreset(0, 0, -0.5, 0.5, false, 0, 3);
          break;
      }
    });
  });

  // Apply 3D audio presets
  function apply3DPreset(x, y, z, dist, reverbEnabled = false, roomSizeVal = 0.5, volume = 0) {
    // Update knob positions
    function updateKnob(knob, value, range) {
      const rotation = ((value - range[0]) / (range[1] - range[0])) * 270 - 135;
      knob.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${rotation}deg)`;
    }

    // Set values
    positionX = x;
    positionY = y;
    positionZ = z;
    distance = dist;
    isReverbEnabled = reverbEnabled;
    roomSize = roomSizeVal;
    volumeValue_dB = volume;

    // Update displays
    positionXValue.textContent = `${x.toFixed(1)} m`;
    positionYValue.textContent = `${y.toFixed(1)} m`;
    positionZValue.textContent = `${z.toFixed(1)} m`;
    distanceValue.textContent = `${dist.toFixed(1)} m`;
    roomSizeValue.textContent = roomSizeVal.toFixed(1);
    volumeValue.textContent = `${volume.toFixed(1)} dB`;

    // Update knob positions
    updateKnob(positionXKnob, x, [-10, 10]);
    updateKnob(positionYKnob, y, [-10, 10]);
    updateKnob(positionZKnob, z, [-10, 10]);
    updateKnob(distanceKnob, dist, [0.1, 10]);
    updateKnob(roomSizeKnob, roomSizeVal, [0.1, 1]);
    updateKnob(volumeKnob, volume, [-12, 12]);

    // Update reverb switch
    reverbSwitch.checked = reverbEnabled;

    // Apply effects
    update3DPositionSettings();
    updateRoomSize();
    updateReverbState();
    updateMasterVolume();
  }

  // VU meter animation
  function updateVUMeter() {
    if (!isPlaying || !analyserAfter) return;

    const dataArray = new Uint8Array(analyserAfter.frequencyBinCount);
    analyserAfter.getByteTimeDomainData(dataArray);

    // Calculate signal level (RMS)
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const value = (dataArray[i] - 128) / 128;
      sum += value * value;
    }
    const rms = Math.sqrt(sum / dataArray.length);

    // Map to VU meter range (adjust as needed)
    let vuValue = Math.max(0, Math.min(100, rms * 200));

    // Get a smoothed rotation value (-45 to +45 degrees)
    const rotation = -45 + (vuValue * 0.9);
    vuNeedle.style.transform = `translateY(-50%) rotate(${rotation}deg)`;

    // Signal LED
    if (vuValue > 50) {
      signalLed.classList.add('on');
    } else {
      signalLed.classList.remove('on');
    }
  }

  // Draw frequency visualizations
  function drawVisualizations() {
    if (!isPlaying) return;

    // Update VU meter
    updateVUMeter();

    // Draw before spectrum
    drawSpectrum(analyserBefore, beforeCtx, beforeCanvas);

    // Draw after spectrum
    drawSpectrum(analyserAfter, afterCtx, afterCanvas);

    // Continue animation
    requestAnimationFrame(drawVisualizations);
  }

  function drawSpectrum(analyser, ctx, canvas) {
    const width = canvas.width;
    const height = canvas.height;

    // Get frequency data
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw spectrum
    const barWidth = width / (bufferLength / 4);
    let x = 0;

    for (let i = 0; i < bufferLength / 4; i++) {
      const barHeight = dataArray[i] / 255 * height;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, '#1a1a1a');
      gradient.addColorStop(0.7, '#66c0f4');
      gradient.addColorStop(1, '#b3e0ff');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);

      x += barWidth;
    }
  }

  // Export processed audio
  exportAudioBtn.addEventListener('click', async () => {
    if (!audioBuffer) return;
    
    // Show processing indicator
    exportAudioBtn.textContent = 'Processing...';
    exportAudioBtn.disabled = true;
    
    try {
      // Create an offline audio context to render the processed audio
      const offlineCtx = new OfflineAudioContext({
        numberOfChannels: 2,
        length: audioBuffer.length,
        sampleRate: audioBuffer.sampleRate
      });
      
      // Create audio nodes in the offline context
      const offlineSource = offlineCtx.createBufferSource();
      offlineSource.buffer = audioBuffer;
      
      // Create 3D panner with the same settings
      const offlinePanner = offlineCtx.createPanner();
      offlinePanner.panningModel = 'HRTF';
      offlinePanner.distanceModel = 'inverse';
      offlinePanner.refDistance = 10 - distance;
      offlinePanner.maxDistance = 10000;
      offlinePanner.rolloffFactor = 10 - distance;
      offlinePanner.coneInnerAngle = 360;
      offlinePanner.coneOuterAngle = 0;
      offlinePanner.coneOuterGain = 0;
      
      // If automation is active, we need to render the entire path
      if (isAutomating && automationPath !== 'none') {
        // Save original position values to restore after export
        const origX = positionX;
        const origY = positionY;
        const origZ = positionZ;
        
        // Calculate animation steps (1 step per ~5ms of audio)
        const totalSteps = Math.ceil(audioBuffer.duration * 200);
        const timeIncrement = 0.005 * parseFloat(pathSpeed.value);
        let currentTime = automationTime; // Start from current position in the automation
        
        // Set up automation using AudioParam scheduling
        for (let i = 0; i < totalSteps; i++) {
          const t = i / totalSteps * audioBuffer.duration;
          
          // Calculate position for this time step based on selected path
          let newX = 0, newY = 0, newZ = 0;
          
          switch (automationPath) {
            case 'circle':
              newX = 4 * Math.cos(currentTime);
              newY = 0;
              newZ = 4 * Math.sin(currentTime);
              break;
              
            case 'figure8':
              newX = 4 * Math.sin(currentTime);
              newY = Math.sin(currentTime * 2) * 2;
              newZ = 4 * Math.sin(currentTime * 2);
              break;
              
            case 'sine':
              newX = 4 * Math.sin(currentTime);
              newY = Math.cos(currentTime) * 2;
              newZ = currentTime % (Math.PI * 4) - Math.PI * 2;
              break;
              
            case 'random':
              // For random, we'll use a deterministic pattern in export
              newX = 4 * Math.sin(currentTime * 0.8);
              newY = 2 * Math.sin(currentTime * 1.2);
              newZ = 3 * Math.cos(currentTime * 0.6);
              break;
          }
          
          // Schedule position at exact time
          offlinePanner.positionX.setValueAtTime(newX, t);
          offlinePanner.positionY.setValueAtTime(newY, t);
          offlinePanner.positionZ.setValueAtTime(newZ, t);
          
          // Increment time for next position calculation
          currentTime += timeIncrement;
        }
        
        // Restore original position values
        positionX = origX;
        positionY = origY;
        positionZ = origZ;
      } else {
        // Static position
        offlinePanner.setPosition(positionX, positionY, positionZ);
      }
      
      // Create reverb if enabled
      let offlineConvolver = null;
      if (isReverbEnabled) {
        offlineConvolver = offlineCtx.createConvolver();
        
        // Create reverb impulse response
        const length = Math.max(1, Math.floor(offlineCtx.sampleRate * roomSize));
        const impulse = offlineCtx.createBuffer(2, length, offlineCtx.sampleRate);
        
        const leftChannel = impulse.getChannelData(0);
        const rightChannel = impulse.getChannelData(1);
        
        for (let i = 0; i < length; i++) {
          const n = ((i / length) ** 2) * 1.5;
          const t = i / offlineCtx.sampleRate;
          
          const value = ((Math.random() * 2 - 1) * Math.exp(-n * t));
          
          leftChannel[i] = value;
          rightChannel[i] = Math.random() < 0.5 ? value : value * 0.95;
        }
        
        offlineConvolver.buffer = impulse;
      }
      
      // Create gain node for volume
      const offlineGain = offlineCtx.createGain();
      const gain = Math.pow(10, volumeValue_dB / 20);
      offlineGain.gain.value = gain;
      
      // Connect the nodes
      offlineSource.connect(offlinePanner);
      
      if (isReverbEnabled) {
        offlinePanner.connect(offlineConvolver);
        offlineConvolver.connect(offlineGain);
      } else {
        offlinePanner.connect(offlineGain);
      }
      
      offlineGain.connect(offlineCtx.destination);
      
      // Start the source
      offlineSource.start(0);
      
      // Render the audio
      const renderedBuffer = await offlineCtx.startRendering();
      
      // Convert to WAV file
      const wavBlob = bufferToWav(renderedBuffer);
      
      // Create download link
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(wavBlob);
      downloadLink.download = '3DSense_processed_audio.wav';
      
      // Trigger download
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      
      // Reset button
      exportAudioBtn.textContent = 'Export 3D Audio';
      exportAudioBtn.disabled = false;
    } catch (err) {
      console.error('Error exporting audio:', err);
      exportAudioBtn.textContent = 'Export Failed';
      setTimeout(() => {
        exportAudioBtn.textContent = 'Export 3D Audio';
        exportAudioBtn.disabled = false;
      }, 2000);
    }
  });

  // Convert AudioBuffer to WAV format
  function bufferToWav(buffer) {
    const numOfChannels = buffer.numberOfChannels;
    const length = buffer.length * numOfChannels * 2; // 2 bytes per sample
    const sampleRate = buffer.sampleRate;
    
    // Create buffer with WAV header
    const wavBuffer = new ArrayBuffer(44 + length);
    const view = new DataView(wavBuffer);
    
    // Write WAV header
    // "RIFF" chunk descriptor
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + length, true);
    writeString(view, 8, 'WAVE');
    
    // "fmt " sub-chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true); // subchunk1 size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, numOfChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numOfChannels * 2, true); // byte rate
    view.setUint16(32, numOfChannels * 2, true); // block align
    view.setUint16(34, 16, true); // bits per sample
    
    // "data" sub-chunk
    writeString(view, 36, 'data');
    view.setUint32(40, length, true);
    
    // Write audio data
    const offset = 44;
    const bufferChannels = [];
    for (let i = 0; i < numOfChannels; i++) {
      bufferChannels.push(buffer.getChannelData(i));
    }
    
    // Interleave channels
    let position = 0;
    for (let i = 0; i < buffer.length; i++) {
      for (let channel = 0; channel < numOfChannels; channel++) {
        // Convert float32 to int16
        const sample = Math.max(-1, Math.min(1, bufferChannels[channel][i]));
        const int16Sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        view.setInt16(offset + position, int16Sample, true);
        position += 2;
      }
    }
    
    return new Blob([wavBuffer], { type: 'audio/wav' });
  }
  
  function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  // Toggle info box
  infoToggle.addEventListener('click', () => {
    infoContent.classList.toggle('open');
    infoToggle.style.transform = infoContent.classList.contains('open') ? 'rotate(45deg)' : 'rotate(0deg)';
  });
});