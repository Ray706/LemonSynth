// Preset Editor Modal for Lemon Synth
import { 
  getAllPresets, 
  loadUserPresets, 
  saveUserPresets, 
  defaultPresets 
} from './presets.js';

export function initPresetEditor(audioChain, oscillatorManager, effectsManager) {
  // Create modal elements if they don't exist
  if (!document.getElementById('preset-editor-modal')) {
    createPresetEditorModal();
  }
  
  const modal = document.getElementById('preset-editor-modal');
  const closeButton = document.getElementById('preset-editor-close');
  const presetList = document.getElementById('preset-list');
  const resetButton = document.getElementById('reset-presets-btn');
  
  // Open modal when clicking the edit presets button
  document.getElementById('edit-presets-btn').addEventListener('click', () => {
    updatePresetList();
    modal.classList.add('active');
  });
  
  // Close modal when clicking close button or outside
  closeButton.addEventListener('click', () => {
    modal.classList.remove('active');
  });
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
  
  // Reset presets button
  resetButton.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all user presets? This cannot be undone.')) {
      // Clear all user presets
      saveUserPresets([]);
      
      // Update UI
      updatePresetList();
      
      // Refresh preset select in main UI
      refreshPresetSelect(audioChain, oscillatorManager, effectsManager);
      
      alert('All user presets have been removed');
    }
  });
  
  function updatePresetList() {
    const presets = getAllPresets();
    presetList.innerHTML = '';
    
    presets.forEach((preset, index) => {
      const presetItem = document.createElement('div');
      presetItem.className = 'preset-item';
      if (index < defaultPresets.length) {
        presetItem.classList.add('default-preset');
      }
      
      // Preset name
      const nameSpan = document.createElement('span');
      nameSpan.textContent = preset.name;
      nameSpan.className = 'preset-name';
      
      // Controls container
      const controlsDiv = document.createElement('div');
      controlsDiv.className = 'preset-controls';
      
      // Move up button
      if (index > defaultPresets.length) {
        // Only user presets after the default ones can be moved up
        const moveUpBtn = document.createElement('button');
        moveUpBtn.innerHTML = '&uarr;';
        moveUpBtn.className = 'preset-move-btn';
        moveUpBtn.title = 'Move Up';
        moveUpBtn.addEventListener('click', () => {
          movePreset(index, index - 1);
          updatePresetList();
          refreshPresetSelect(audioChain, oscillatorManager, effectsManager);
        });
        controlsDiv.appendChild(moveUpBtn);
      }
      
      // Move down button
      if (index > defaultPresets.length - 1 && index < presets.length - 1) {
        // Only user presets can be moved down (if not the last one)
        const moveDownBtn = document.createElement('button');
        moveDownBtn.innerHTML = '&darr;';
        moveDownBtn.className = 'preset-move-btn';
        moveDownBtn.title = 'Move Down';
        moveDownBtn.addEventListener('click', () => {
          movePreset(index, index + 1);
          updatePresetList();
          refreshPresetSelect(audioChain, oscillatorManager, effectsManager);
        });
        controlsDiv.appendChild(moveDownBtn);
      }
      
      // Delete button (only for user presets)
      if (index >= defaultPresets.length) {
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'preset-delete-btn';
        deleteBtn.addEventListener('click', () => {
          if (confirm(`Are you sure you want to delete the preset "${preset.name}"?`)) {
            deletePreset(index);
            updatePresetList();
            refreshPresetSelect(audioChain, oscillatorManager, effectsManager);
          }
        });
        controlsDiv.appendChild(deleteBtn);
      } else {
        // Add "Default" label for default presets
        const defaultLabel = document.createElement('span');
        defaultLabel.textContent = 'Default';
        defaultLabel.className = 'default-label';
        controlsDiv.appendChild(defaultLabel);
      }
      
      presetItem.appendChild(nameSpan);
      presetItem.appendChild(controlsDiv);
      presetList.appendChild(presetItem);
    });
  }
  
  function deletePreset(index) {
    const presets = getAllPresets();
    if (index < defaultPresets.length) {
      alert('Default presets cannot be deleted');
      return;
    }
    
    // Calculate the user preset index
    const userPresetIndex = index - defaultPresets.length;
    
    // Get user presets and remove the one at the calculated index
    const userPresets = loadUserPresets();
    userPresets.splice(userPresetIndex, 1);
    
    // Save updated user presets
    saveUserPresets(userPresets);
  }
  
  function movePreset(fromIndex, toIndex) {
    // Only user presets can be reordered
    if (fromIndex < defaultPresets.length) {
      alert('Default presets cannot be reordered');
      return;
    }
    
    // Calculate indexes relative to user presets array
    const userFromIndex = fromIndex - defaultPresets.length;
    const userToIndex = toIndex - defaultPresets.length;
    
    // Get user presets
    const userPresets = loadUserPresets();
    
    // Move the preset
    const [movedPreset] = userPresets.splice(userFromIndex, 1);
    userPresets.splice(userToIndex, 0, movedPreset);
    
    // Save updated user presets
    saveUserPresets(userPresets);
  }
}

function refreshPresetSelect(audioChain, oscillatorManager, effectsManager) {
  // Re-initialize the preset select dropdown
  // This function should be imported from presets.js, but we're calling it directly here
  if (typeof window.refreshPresetUICallback === 'function') {
    window.refreshPresetUICallback(audioChain, oscillatorManager, effectsManager);
  }
}

function createPresetEditorModal() {
  const modal = document.createElement('div');
  modal.id = 'preset-editor-modal';
  modal.className = 'modal-overlay';
  
  const modalContent = document.createElement('div');
  modalContent.className = 'modal-content preset-editor-content';
  
  modalContent.innerHTML = `
    <span id="preset-editor-close" class="modal-close">&times;</span>
    <h2>Preset Editor</h2>
    <p class="preset-editor-instructions">Manage your presets. Default presets cannot be modified or deleted.</p>
    
    <div id="preset-list" class="preset-list">
      <!-- Preset items will be dynamically generated here -->
    </div>
    
    <div class="preset-editor-actions">
      <button id="reset-presets-btn" class="reset-presets-btn">Reset Presets</button>
    </div>
  `;
  
  modal.appendChild(modalContent);
  document.body.appendChild(modal);
  
  // Add styles for the preset editor
  const style = document.createElement('style');
  style.textContent = `
    .preset-editor-content {
      max-width: 500px;
    }
    
    .preset-editor-instructions {
      margin-bottom: 20px;
      color: #555;
    }
    
    .preset-list {
      max-height: 400px;
      overflow-y: auto;
      margin-bottom: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 10px;
    }
    
    .preset-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      margin-bottom: 8px;
      background-color: rgba(255, 255, 255, 0.7);
      border-radius: 6px;
      transition: all 0.2s;
    }
    
    .preset-item:hover {
      background-color: rgba(255, 255, 255, 0.9);
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.05);
    }
    
    .default-preset {
      background-color: rgba(240, 240, 210, 0.7);
    }
    
    .preset-name {
      font-weight: bold;
      flex: 1;
    }
    
    .preset-controls {
      display: flex;
      gap: 8px;
    }
    
    .preset-move-btn {
      background: #e6b800;
      border: none;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      color: white;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .preset-move-btn:hover {
      background: #f0c040;
      transform: scale(1.1);
    }
    
    .preset-delete-btn {
      background: #ff6b6b;
      border: none;
      padding: 6px 12px;
      border-radius: 4px;
      color: white;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .preset-delete-btn:hover {
      background: #ff5252;
    }
    
    .default-label {
      font-size: 12px;
      background: #f0c040;
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
    }
    
    .reset-presets-btn {
      background: #ff6b6b;
      border: none;
      border-radius: 4px;
      padding: 8px 16px;
      color: white;
      font-weight: bold;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .reset-presets-btn:hover {
      background: #ff5252;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    
    .preset-editor-actions {
      display: flex;
      justify-content: flex-end;
    }
  `;
  
  document.head.appendChild(style);
}