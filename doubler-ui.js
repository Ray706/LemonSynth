// Setup doubler effect UI and event handlers with 3D spatial control and reverb
export function setupDoublerUI(effectsManager) {
  // Select the existing doubler effect tab button
  const doublerTab = document.querySelector('.effects-tab[data-effect="doubler"]');
  if (!doublerTab) {
    console.error("Doubler tab button not found in HTML.");
    return;
  }

  // Create doubler effect content dynamically
  const effectsContainer = document.querySelector('.effects-container');
  let doublerContent = document.getElementById('doubler-content');

  if (!doublerContent) {
    doublerContent = document.createElement('div');
    doublerContent.className = 'effect-content';
    doublerContent.id = 'doubler-content';
    effectsContainer.appendChild(doublerContent);
  }

  // Completely rewrite the content with new controls
  doublerContent.innerHTML = `
    <div class="effect-title">
      <h3 data-i18n-key="doublerEffectTitle">Doubler Effect</h3>
      <label>
        <input id="doubler-on" type="checkbox">
        <span data-i18n-key="enableEffect" class="enable-label">Enable</span>
      </label>
    </div>

    <div class="doubler-grid">
        <div class="effect-param">
          <label for="doubler-mix" data-i18n-key="doublerMix">Mix:</label>
          <input id="doubler-mix" type="range" min="0" max="1" step="0.01" value="0.5">
        </div>

        <div class="effect-param">
          <label for="doubler-detune" data-i18n-key="doublerDetune">Detune (cents):</label>
          <input id="doubler-detune" type="range" min="0" max="100" step="1" value="10">
          <span id="doubler-detune-display" class="param-display">10 cents</span>
        </div>

        <div class="effect-param">
          <label for="doubler-delay" data-i18n-key="doublerDelay">Delay (ms):</label>
          <input id="doubler-delay" type="range" min="0" max="100" step="1" value="20">
          <span id="doubler-delay-display" class="param-display">20 ms</span>
        </div>
        
        <div class="effect-param">
          <label for="doubler-width" data-i18n-key="doublerWidth">Stereo Width:</label>
          <input id="doubler-width" type="range" min="0" max="1.5" step="0.01" value="0.8">
          <span id="doubler-width-display" class="param-display">80%</span>
        </div>
        
        <div class="effect-param">
          <label for="doubler-voice-count" data-i18n-key="doublerVoiceCount">Voice Count:</label>
          <input id="doubler-voice-count" type="range" min="2" max="4" step="1" value="2">
          <span id="doubler-voice-count-display" class="param-display">2 voices</span>
        </div>
    </div>

    <div class="spatial-interactive-area">
      <div class="spatial-visualizer-container">
        <div id="doubler-spatial-visualizer" class="spatial-visualizer">
            <div class="visualizer-grid"></div>
            <div class="emitter-dot"></div>
        </div>
      </div>
      <div class="path-automation-controls">
        <div class="effect-param">
          <label for="doubler-path-selector">Motion Path:</label>
          <select id="doubler-path-selector">
              <option value="none">Manual</option>
              <option value="circle">Circle</option>
              <option value="figure8">Infinity Loop</option>
              <option value="random">Random Walk</option>
          </select>
        </div>
        <button id="doubler-start-automation" class="preset-btn" disabled>Start Path</button>
        <button id="doubler-stop-automation" class="preset-btn" disabled>Stop Path</button>
      </div>
    </div>

    <div class="doubler-section">
      <h4>Spatial Position</h4>
      <div class="doubler-knob-row">
        <div id="doubler-x-knob-container" class="knob-container"></div>
        <div id="doubler-y-knob-container" class="knob-container"></div>
        <div id="doubler-z-knob-container" class="knob-container"></div>
        <div id="doubler-distance-knob-container" class="knob-container"></div>
      </div>
    </div>

    <div class="doubler-section">
        <h4>Reverb</h4>
        <div class="reverb-controls">
            <label class="reverb-switch">
                <input type="checkbox" id="doubler-reverb-enable">
                <span>Enable Reverb</span>
            </label>
            <div class="doubler-knob-row">
              <div id="doubler-room-size-knob-container" class="knob-container"></div>
              <div id="doubler-reverb-mix-knob-container" class="knob-container"></div>
            </div>
        </div>
    </div>
  `;

  // Add new styles
  addDoublerStyles();

  // --- State management ---
  // Knob data and state
  const knobState = {
    x: 0, y: 0, z: 0, distance: 1, roomSize: 0.5, reverbMix: 0.5
  };

  // Path automation state
  let isAutomating = false;
  let automationPath = 'none';
  let automationTime = 0;
  let animationFrameId;

  const knobs = {};

  // Function to create and setup a knob
  function setupKnob(containerId, knobId, label, valueRange, initialValue, unit, callback) {
    const container = document.getElementById(containerId);
    container.innerHTML = `
        <label>${label}</label>
        <div class="knob">
            <div class="indicator"></div>
        </div>
        <span class="knob-value">${initialValue.toFixed(1)} ${unit}</span>
    `;
    const knobElement = container.querySelector('.knob');
    knobElement.dataset.knobId = knobId;
    const valueElement = container.querySelector('.knob-value');

    let isDragging = false;
    let startY, startValue = initialValue;
    
    function valueToRotation(value, range) {
      const [min, max] = range;
      return ((value - min) / (max - min)) * 270 - 135;
    }

    // Set initial rotation
    knobElement.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${valueToRotation(initialValue, valueRange)}deg)`;

    function handleDrag(e) {
        const clientY = e.clientY || e.touches[0].clientY;
        const deltaY = startY - clientY;
        const changePercent = deltaY / 150; // Drag sensitivity
        const [min, max] = valueRange;
        const valueChange = (max - min) * changePercent;
        let newValue = Math.max(min, Math.min(max, startValue + valueChange));

        knobElement.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${valueToRotation(newValue, valueRange)}deg)`;
        valueElement.textContent = `${newValue.toFixed(1)} ${unit}`;
        
        callback(newValue);
    }

    knobElement.addEventListener('mousedown', (e) => {
      isDragging = true;
      startY = e.clientY;
      document.body.style.cursor = 'grabbing';
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      e.preventDefault();
    });

    function handleMouseMove(e) { if(isDragging) handleDrag(e); }
    function handleMouseUp() {
        isDragging = false;
        startValue = callback(undefined, true); // Get current value to set as new startValue
        document.body.style.cursor = '';
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    }

    // Store update function for programmatic control
    knobs[knobId] = {
        update: (newValue) => {
            knobElement.querySelector('.indicator').style.transform = `translateX(-50%) rotate(${valueToRotation(newValue, valueRange)}deg)`;
            valueElement.textContent = `${newValue.toFixed(1)} ${unit}`;
            knobState[knobId] = newValue;
        }
    };
  }

  // Add event listeners for controls
  document.getElementById('doubler-on').addEventListener('change', (e) => {
    effectsManager.updateEffect('doubler', e.target.checked, getDoublerParams());
  });

  document.getElementById('doubler-mix').addEventListener('input', (e) => {
    effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { mix: parseFloat(e.target.value) });
  });

  document.getElementById('doubler-detune').addEventListener('input', (e) => {
    document.getElementById('doubler-detune-display').textContent = `${e.target.value} cents`;
    effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { detune: parseFloat(e.target.value) });
  });

  document.getElementById('doubler-delay').addEventListener('input', (e) => {
    document.getElementById('doubler-delay-display').textContent = `${e.target.value} ms`;
    effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { delay: parseFloat(e.target.value) / 1000 });
  });
  
  document.getElementById('doubler-width').addEventListener('input', (e) => {
    const widthValue = parseFloat(e.target.value);
    document.getElementById('doubler-width-display').textContent = `${Math.round(widthValue * 100)}%`;
    effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { width: widthValue });
  });

  document.getElementById('doubler-voice-count').addEventListener('input', (e) => {
    document.getElementById('doubler-voice-count-display').textContent = `${e.target.value} voices`;
    effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { voiceCount: parseInt(e.target.value, 10) });
  });

  // Setup knobs
  setupKnob('doubler-x-knob-container', 'x', 'X Pos', [-1, 1], knobState.x, 'm', (val, read) => { if(read) return knobState.x; knobState.x = val; effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { positionX: val }); updateVisualizer(); });
  setupKnob('doubler-y-knob-container', 'y', 'Y Pos', [-1, 1], knobState.y, 'm', (val, read) => { if(read) return knobState.y; knobState.y = val; effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { positionY: val }); updateVisualizer(); });
  setupKnob('doubler-z-knob-container', 'z', 'Z Pos', [-1, 1], knobState.z, 'm', (val, read) => { if(read) return knobState.z; knobState.z = val; effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { positionZ: val }); updateVisualizer(); });
  setupKnob('doubler-distance-knob-container', 'distance', 'Distance', [0.1, 10], knobState.distance, 'm', (val, read) => { if(read) return knobState.distance; knobState.distance = val; effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { distance: val }); updateVisualizer(); });

  // Reverb controls
  document.getElementById('doubler-reverb-enable').addEventListener('change', e => {
    effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { reverbEnabled: e.target.checked });
  });
  setupKnob('doubler-room-size-knob-container', 'roomSize', 'Room Size', [0, 1], knobState.roomSize, '', (val, read) => { if(read) return knobState.roomSize; knobState.roomSize = val; effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { roomSize: val }); });
  setupKnob('doubler-reverb-mix-knob-container', 'reverbMix', 'Reverb Mix', [0, 1], knobState.reverbMix, '', (val, read) => { if(read) return knobState.reverbMix; knobState.reverbMix = val; effectsManager.updateEffect('doubler', document.getElementById('doubler-on').checked, { reverbMix: val }); });

  // --- Path Automation Logic ---
  const pathSelector = document.getElementById('doubler-path-selector');
  const startBtn = document.getElementById('doubler-start-automation');
  const stopBtn = document.getElementById('doubler-stop-automation');

  pathSelector.addEventListener('change', () => {
      startBtn.disabled = pathSelector.value === 'none';
  });

  startBtn.addEventListener('click', () => {
      automationPath = pathSelector.value;
      if (automationPath === 'none' || isAutomating) return;
      isAutomating = true;
      automationTime = 0;
      startBtn.disabled = true;
      stopBtn.disabled = false;
      pathSelector.disabled = true;
      ['x', 'y', 'z'].forEach(id => {
          const knobEl = document.querySelector(`.knob[data-knob-id="${id}"]`);
          if(knobEl) knobEl.style.pointerEvents = 'none';
      });
      updatePathPosition();
  });

  stopBtn.addEventListener('click', () => {
      if (!isAutomating) return;
      isAutomating = false;
      startBtn.disabled = false;
      stopBtn.disabled = true;
      pathSelector.disabled = false;
      ['x', 'y', 'z'].forEach(id => {
          const knobEl = document.querySelector(`.knob[data-knob-id="${id}"]`);
          if(knobEl) knobEl.style.pointerEvents = 'auto';
      });
      if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
      }
  });

  function updatePathPosition() {
    if (!isAutomating) return;

    automationTime += 0.016; // ~60fps
    let newX=0, newY=0, newZ=0;
    const t = automationTime;

    switch(automationPath) {
        case 'circle': newX = Math.cos(t); newZ = Math.sin(t); newY = 0; break;
        case 'figure8': newX = Math.sin(t); newZ = Math.sin(2 * t) / 2; newY = Math.cos(t) * 0.4; break;
        case 'random': if (Math.random() < 0.02) { knobState.target = {x: Math.random()*2-1, y: Math.random()*2-1, z: Math.random()*2-1}; }
            if(knobState.target) {
                ['x','y','z'].forEach(axis => knobState[axis] += (knobState.target[axis] - knobState[axis]) * 0.02);
            } newX = knobState.x; newY = knobState.y; newZ = knobState.z; break;
    }

    ['x','y','z'].forEach(id => knobs[id]?.update(id === 'x' ? newX : (id === 'y' ? newY : newZ)));
    effectsManager.updateEffect('doubler', true, { positionX: newX, positionY: newY, positionZ: newZ });
    updateVisualizer();

    animationFrameId = requestAnimationFrame(updatePathPosition);
  }

  // Register tab click event for the existing tab
  doublerTab.addEventListener('click', () => {
    // Remove active class from all tabs and content
    document.querySelectorAll('.effects-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.effect-content').forEach(c => c.classList.remove('active'));

    // Add active class to current tab and corresponding content
    doublerTab.classList.add('active');
    const contentElement = document.getElementById('doubler-content');
    if (contentElement) {
      contentElement.classList.add('active');
    }
  });

  // Function to update the visualizer dot based on current knob values
  function updateVisualizer() {
    const dot = document.querySelector('#doubler-spatial-visualizer .emitter-dot');
    if (!dot) return;

    // Map X and Z knobs to the 2D visualizer plane
    const visualizerX = (knobState.x + 1) * 50; // Map -1 to 1 range to 0% to 100%
    const visualizerZ = (knobState.z + 1) * 50;

    dot.style.left = `${visualizerX}%`;
    dot.style.top = `${visualizerZ}%`; // We use top for Z-axis visualization

    // Map Y (height) and Distance to size and opacity for a 3D feel
    const scale = Math.max(0.5, Math.min(1.5, 1 + knobState.y / 2));
    const opacity = Math.max(0.3, Math.min(1, 1 - (knobState.distance - 0.1) / 9.9));

    dot.style.transform = `translate(-50%, -50%) scale(${scale})`;
    dot.style.opacity = opacity;
  }

  function getDoublerParams() {
    const params = {
      mix: parseFloat(document.getElementById('doubler-mix').value),
      detune: parseFloat(document.getElementById('doubler-detune').value),
      delay: parseFloat(document.getElementById('doubler-delay').value) / 1000,
      width: parseFloat(document.getElementById('doubler-width').value),
      positionX: knobState.x,
      positionY: knobState.y,
      positionZ: knobState.z,
      distance: knobState.distance,
      voiceCount: parseInt(document.getElementById('doubler-voice-count').value, 10),
      reverbEnabled: document.getElementById('doubler-reverb-enable').checked,
      roomSize: knobState.roomSize,
      reverbMix: knobState.reverbMix
    };
    return params;
  }

  // Initialize visualizer
  updateVisualizer();
}

function addDoublerStyles() {
  if (!document.getElementById('doubler-control-styles')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'doubler-control-styles';
    styleSheet.textContent = `
      #doubler-content .doubler-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 15px;
        margin-bottom: 20px;
      }
      #doubler-content .doubler-section {
        grid-column: 1 / -1;
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid rgba(0,0,0,0.1);
      }
      #doubler-content .doubler-section h4 {
        margin: 0 0 15px 0;
        text-align: center;
        color: #b38b00;
      }
      #doubler-content .doubler-knob-row {
        display: flex;
        justify-content: space-around;
        gap: 15px;
        flex-wrap: wrap;
      }
      #doubler-content .knob-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 80px;
      }
      #doubler-content .knob-container label {
        font-size: 11px;
        font-weight: 600;
        color: #555;
        margin-bottom: 5px;
      }
      #doubler-content .knob {
        width: 50px;
        height: 50px;
        background-color: #e0e0e0;
        border-radius: 50%;
        border: 2px solid #bdbdbd;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        position: relative;
        cursor: ns-resize;
      }
      #doubler-content .knob .indicator {
        position: absolute;
        width: 4px;
        height: 12px;
        background-color: #333;
        top: 8px;
        left: 50%;
        transform: translateX(-50%);
        transform-origin: 50% 17px;
        border-radius: 2px;
      }
      #doubler-content .knob-value {
        font-size: 12px;
        margin-top: 5px;
        color: #333;
      }
      #doubler-content .spatial-interactive-area {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          gap: 20px;
          margin-top: 15px;
      }
      #doubler-content .path-automation-controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
        align-items: center;
        flex-basis: 180px;
      }
      #doubler-content .spatial-visualizer-container {
        display: flex;
        justify-content: center;
        margin-top: 15px;
      }
      #doubler-content .spatial-visualizer {
        position: relative;
        width: 150px;
        height: 150px;
        background-color: rgba(255, 255, 255, 0.6);
        border: 1px solid #ddd;
        border-radius: 6px;
        box-shadow: inset 0 0 10px rgba(0,0,0,0.1);
      }
      #doubler-content .visualizer-grid {
        position: absolute;
        top: 50%; left: 50%;
        width: 90%; height: 90%;
        transform: translate(-50%, -50%);
        background-image: linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px);
        background-size: 25% 25%;
      }
      #doubler-content .emitter-dot {
        position: absolute;
        width: 20px;
        height: 20px;
        background-color: #e6b800;
        border: 2px solid #fff;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        box-shadow: 0 0 10px rgba(240, 192, 64, 0.8);
        transition: all 0.05s linear;
      }
      #doubler-content .reverb-controls {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 15px;
      }
      #doubler-content .reverb-switch {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      #doubler-content .reverb-switch input {
        accent-color: #f0c040;
      }
      .param-display {
        min-width: 50px;
        display: inline-block;
        text-align: right;
        font-size: 12px;
        color: #555;
        padding-left: 5px;
      }
    `;
    document.head.appendChild(styleSheet);
  }
}

export function updateWidthIndicator(value) {
  // This function is no longer needed as the UI has changed.
  // Kept here to prevent errors from other scripts that might still call it.
}

// Expose animation functions globally for preset handling
window.startDoublerPathAnimation = function(mode) {
  // Path animation is deprecated in favor of manual knobs
};

window.stopDoublerPathAnimation = function() {
  // Path animation is deprecated
};

window.updateDoublerPathAnimationSpeed = function(speed) {
  // Path animation is deprecated
};