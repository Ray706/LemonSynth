// UI controls for Octave Doubler
export function setupOctaveDoublerUI(octaveDoubler) {
  // Language helper
  let lang = localStorage.getItem('lemonSynthLanguage') || 'en';
  let tr = (key) =>
    (window.translations && window.translations[lang] && window.translations[lang][key]) ||
    (window.translations && window.translations['en'] && window.translations['en'][key]) || key;

  // Create the octave doubler container
  const container = document.createElement('div');
  container.className = 'octave-doubler-container';
  container.innerHTML = `
    <h3 data-i18n-key="octaveDoublerTitle">${tr('octaveDoublerTitle')}</h3>
    <div class="octave-doubler-controls">
      <div class="doubler-control">
        <label for="octave-doubler-enable">
          <input type="checkbox" id="octave-doubler-enable">
          <span data-i18n-key="enableOctaveDoubler">${tr('enableOctaveDoubler')}</span>
        </label>
      </div>
      
      <div class="doubler-control">
        <label for="octave-doubler-up" data-i18n-key="octavesUp">${tr('octavesUp')}</label>
        <select id="octave-doubler-up">
          <option value="0" data-i18n-key="octaveNone">${tr('octaveNone')}</option>
          <option value="1" selected>+1</option>
          <option value="2">+2</option>
          <option value="3">+3</option>
        </select>
      </div>
      
      <div class="doubler-control">
        <label for="octave-doubler-down" data-i18n-key="octavesDown">${tr('octavesDown')}</label>
        <select id="octave-doubler-down">
          <option value="0" selected data-i18n-key="octaveNone">${tr('octaveNone')}</option>
          <option value="1">-1</option>
          <option value="2">-2</option>
        </select>
      </div>
      
      <div class="doubler-control">
        <label for="octave-doubler-up-vol" data-i18n-key="octaveUpVol">${tr('octaveUpVol')}</label>
        <input type="range" id="octave-doubler-up-vol" min="0" max="1" step="0.01" value="0.7">
      </div>
      
      <div class="doubler-control">
        <label for="octave-doubler-down-vol" data-i18n-key="octaveDownVol">${tr('octaveDownVol')}</label>
        <input type="range" id="octave-doubler-down-vol" min="0" max="1" step="0.01" value="0.6">
      </div>
    </div>
  `;
  
  // Get parent container and insert doubler UI after equalizer
  const placeholder = document.getElementById('octave-doubler-container-placeholder');
  if (placeholder) {
    placeholder.parentNode.replaceChild(container, placeholder);
  } else {
    // Fallback: insert after equalizer container
    const eqContainer = document.querySelector('.eq-container');
    if (eqContainer) {
      eqContainer.parentNode.insertBefore(container, eqContainer.nextSibling);
    } else {
      const keyboardControls = document.getElementById('keyboard-controls');
      keyboardControls.insertBefore(container, keyboardControls.lastElementChild);
    }
  }
  
  // Add some styles
  const style = document.createElement('style');
  style.textContent = `
    .octave-doubler-container {
      display: flex;
      flex-direction: column;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 20px;
    }
    
    .octave-doubler-container h3 {
      margin: 0 0 15px 0;
      font-size: 18px;
      color: #555;
      text-align: center;
    }
    
    .octave-doubler-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      justify-content: center;
    }
    
    .doubler-control {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: rgba(255, 255, 255, 0.7);
      border-radius: 6px;
      padding: 10px;
      min-width: 120px;
      transition: all 0.2s;
    }
    
    .doubler-control:hover {
      background: rgba(255, 255, 255, 0.9);
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.05);
    }
    
    .doubler-control label {
      font-size: 12px;
      color: #555;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    
    .doubler-control select, 
    .doubler-control input[type="range"] {
      width: 100px;
    }
    
    .doubler-control input[type="checkbox"] {
      margin-right: 5px;
      width: 18px;
      height: 18px;
      accent-color: #f0c040;
    }
    
    @media (max-width: 768px) {
      .octave-doubler-container {
        font-size: 12px;
      }
      
      .doubler-control {
        min-width: 100px;
        padding: 8px;
      }
      
      .doubler-control select, 
      .doubler-control input[type="range"] {
        width: 80px;
      }
    }
  `;
  document.head.appendChild(style);
  
  // Add event listeners
  document.getElementById('octave-doubler-enable').addEventListener('change', e => {
    octaveDoubler.updateSettings({ enabled: e.target.checked });
  });
  
  document.getElementById('octave-doubler-up').addEventListener('change', e => {
    octaveDoubler.updateSettings({ octavesUp: parseInt(e.target.value) });
  });
  
  document.getElementById('octave-doubler-down').addEventListener('change', e => {
    octaveDoubler.updateSettings({ octavesDown: parseInt(e.target.value) });
  });
  
  document.getElementById('octave-doubler-up-vol').addEventListener('input', e => {
    octaveDoubler.updateSettings({ upVolume: parseFloat(e.target.value) });
  });
  
  document.getElementById('octave-doubler-down-vol').addEventListener('input', e => {
    octaveDoubler.updateSettings({ downVolume: parseFloat(e.target.value) });
  });
  
  // Function to update UI from settings
  function updateUI(settings) {
    document.getElementById('octave-doubler-enable').checked = settings.enabled;
    document.getElementById('octave-doubler-up').value = settings.octavesUp;
    document.getElementById('octave-doubler-down').value = settings.octavesDown;
    document.getElementById('octave-doubler-up-vol').value = settings.upVolume;
    document.getElementById('octave-doubler-down-vol').value = settings.downVolume;
  }
  
  // Initialize UI with current settings
  updateUI(octaveDoubler.getSettings());

  // --- Translation: live update function for when language changes ---
  if (!window._octaveDoublerTranslateHandlerAdded) {
    window._octaveDoublerTranslateHandlerAdded = true;
    window.addEventListener('lemonSynthLanguageChanged', () => {
      lang = localStorage.getItem('lemonSynthLanguage') || 'en';
      // Translate static labels
      const labelMap = {
        'octaveDoublerTitle': '.octave-doubler-container h3',
        'enableOctaveDoubler': '#octave-doubler-enable + span',
        'octavesUp': 'label[for="octave-doubler-up"]',
        'octavesDown': 'label[for="octave-doubler-down"]',
        'octaveUpVol': 'label[for="octave-doubler-up-vol"]',
        'octaveDownVol': 'label[for="octave-doubler-down-vol"]',
      };
      Object.entries(labelMap).forEach(([key, selector]) => {
        const el = container.querySelector(selector);
        if (el) el.textContent = tr(key);
      });
      // Translate select options for Up/Down octaves
      const upSel = container.querySelector('#octave-doubler-up');
      const downSel = container.querySelector('#octave-doubler-down');
      if (upSel) {
        upSel.querySelectorAll('option[value="0"]').forEach(opt => { opt.textContent = tr('octaveNone'); });
      }
      if (downSel) {
        downSel.querySelectorAll('option[value="0"]').forEach(opt => { opt.textContent = tr('octaveNone'); });
      }
    });
  }
  
  return {
    updateUI
  };
}