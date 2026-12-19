// Setup compressor effect UI and event handlers
export function setupCompressorUI(effectsManager) {
  // Select the existing compressor effect tab button
  const compressorTab = document.querySelector('.effects-tab[data-effect="compressor"]');
  if (!compressorTab) {
    console.error("Compressor tab button not found in HTML.");
    return;
  }
  
  // Create compressor effect content dynamically
  const effectsContainer = document.querySelector('.effects-container');
  let compressorContent = document.getElementById('compressor-content');
  
  if (!compressorContent) {
    compressorContent = document.createElement('div');
    compressorContent.className = 'effect-content';
    compressorContent.id = 'compressor-content';
    effectsContainer.appendChild(compressorContent);
  }
  
  compressorContent.innerHTML = `
    <div class="effect-title">
      <h3 data-i18n-key="compressorEffectTitle">Compressor Effect</h3>
      <label>
        <input id="compressor-on" type="checkbox">
        <span data-i18n-key="enableEffect">Enable</span>
      </label>
    </div>
    <div class="effect-param">
      <label for="compressor-threshold" data-i18n-key="compressorThreshold">Threshold:</label>
      <input id="compressor-threshold" type="range" min="-60" max="0" step="1" value="-24">
    </div>
    <div class="effect-param">
      <label for="compressor-knee" data-i18n-key="compressorKnee">Knee:</label>
      <input id="compressor-knee" type="range" min="0" max="40" step="1" value="30">
    </div>
    <div class="effect-param">
      <label for="compressor-ratio" data-i18n-key="compressorRatio">Ratio:</label>
      <input id="compressor-ratio" type="range" min="1" max="20" step="0.5" value="12">
    </div>
    <div class="effect-param">
      <label for="compressor-attack" data-i18n-key="compressorAttack">Attack:</label>
      <input id="compressor-attack" type="range" min="0.001" max="1" step="0.001" value="0.003">
    </div>
    <div class="effect-param">
      <label for="compressor-release" data-i18n-key="compressorRelease">Release:</label>
      <input id="compressor-release" type="range" min="0.01" max="1" step="0.01" value="0.25">
    </div>
  `;
  
  // Add event listeners
  document.getElementById('compressor-on').addEventListener('change', (e) => {
    effectsManager.updateEffect('compressor', e.target.checked, {
      threshold: parseFloat(document.getElementById('compressor-threshold').value),
      knee: parseFloat(document.getElementById('compressor-knee').value),
      ratio: parseFloat(document.getElementById('compressor-ratio').value),
      attack: parseFloat(document.getElementById('compressor-attack').value),
      release: parseFloat(document.getElementById('compressor-release').value)
    });
  });
  
  const setupParamListener = (paramId, paramName) => {
    document.getElementById(paramId).addEventListener('input', (e) => {
      if (document.getElementById('compressor-on').checked) {
        effectsManager.updateEffect('compressor', true, { [paramName]: parseFloat(e.target.value) });
      }
    });
  };

  setupParamListener('compressor-threshold', 'threshold');
  setupParamListener('compressor-knee', 'knee');
  setupParamListener('compressor-ratio', 'ratio');
  setupParamListener('compressor-attack', 'attack');
  setupParamListener('compressor-release', 'release');
  
  // Register tab click event for the existing tab
  compressorTab.addEventListener('click', () => {
    // Remove active class from all tabs
    document.querySelectorAll('.effects-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.effect-content').forEach(c => c.classList.remove('active'));
    
    // Add active class to current tab
    compressorTab.classList.add('active');
    const contentElement = document.getElementById('compressor-content');
    if (contentElement) {
        contentElement.classList.add('active');
    }
  });
}