// Keyboard Mapping Configuration for Lemon Synth
(function() {
    // Default keyboard mapping
    const defaultKeyMap = {
        // Lower row - white keys
        'z': 'C4',
        'x': 'D4',
        'c': 'E4',
        'v': 'F4',
        'b': 'G4',
        'n': 'A4',
        'm': 'B4',
        // Upper row - white keys
        'q': 'C5',
        'w': 'D5',
        'e': 'E5',
        'r': 'F5',
        't': 'G5',
        'y': 'A5',
        'u': 'B5',
        // Lower row - black keys
        's': 'C#4',
        'd': 'D#4',
        'g': 'F#4',
        'h': 'G#4',
        'j': 'A#4',
        // Upper row - black keys
        '2': 'C#5',
        '3': 'D#5',
        '5': 'F#5',
        '6': 'G#5',
        '7': 'A#5'
    };

    // Current active mapping
    let currentKeyMap = { ...defaultKeyMap };
    
    // Keep track of whether we have unsaved changes
    let hasUnsavedChanges = false;
    
    // Keep track of the selected key for remapping
    let selectedKeyElement = null;
    
    // Note to define how keys are organized in UI
    const keyboardLayout = {
        row1: ['q', 'w', 'e', 'r', 't', 'y', 'u'],
        row1Black: ['2', '3', '5', '6', '7'],
        row2: ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
        row2Black: ['s', 'd', 'g', 'h', 'j']
    };
    
    // Function to open the mapping modal window
    function openMappingModal() {
        const modal = document.getElementById('keyboard-mapping-modal');
        if (modal) {
            modal.classList.add('active');
            
            // Ensure the mapping grid is up-to-date
            renderMappingGrid();
            
            // Clear any previous selection
            if (selectedKeyElement) {
                selectedKeyElement.classList.remove('selected');
                selectedKeyElement = null;
            }
            
            // Clear any status message
            const statusElement = document.getElementById('mapping-status');
            if (statusElement) {
                statusElement.textContent = '';
                statusElement.className = 'mapping-status';
            }
        }
    }
    
    // Function to close the mapping modal
    function closeMappingModal() {
        const modal = document.getElementById('keyboard-mapping-modal');
        if (modal) {
            modal.classList.remove('active');
            
            // Prompt to save if there are unsaved changes
            if (hasUnsavedChanges) {
                if (confirm('You have unsaved changes. Save before closing?')) {
                    saveMapping();
                } else {
                    // Revert changes
                    currentKeyMap = JSON.parse(localStorage.getItem('lemonSynthKeyboardMapping')) || { ...defaultKeyMap };
                    hasUnsavedChanges = false;
                }
            }
        }
    }
    
    // Function to load saved mapping from localStorage
    function loadSavedMapping() {
        try {
            const savedMapping = localStorage.getItem('lemonSynthKeyboardMapping');
            if (savedMapping) {
                const parsed = JSON.parse(savedMapping);
                
                // Validate the saved mapping - make sure it includes all the necessary keys
                if (parsed && typeof parsed === 'object') {
                    // Merge with default map to ensure we have all necessary keys
                    currentKeyMap = { ...defaultKeyMap, ...parsed };
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.error('Error loading keyboard mapping:', error);
            return false;
        }
    }
    
    // Function to save mapping to localStorage
    function saveMapping() {
        try {
            localStorage.setItem('lemonSynthKeyboardMapping', JSON.stringify(currentKeyMap));
            showStatusMessage('Keyboard mapping saved successfully!', 'success');
            hasUnsavedChanges = false;
            
            // Update global window.keyMap to apply changes immediately
            Object.assign(window.keyMap, currentKeyMap);
            
            return true;
        } catch (error) {
            console.error('Error saving keyboard mapping:', error);
            showStatusMessage('Error saving mapping. Storage may be full or unavailable.', 'error');
            return false;
        }
    }
    
    // Reset mapping to defaults
    function resetToDefaults() {
        if (confirm('Are you sure you want to reset keyboard mapping to defaults?')) {
            currentKeyMap = { ...defaultKeyMap };
            renderMappingGrid();
            
            // Update global window.keyMap immediately
            Object.assign(window.keyMap, currentKeyMap);
            
            // Save to localStorage
            saveMapping();
            
            showStatusMessage('Keyboard mapping reset to defaults.', 'info');
            hasUnsavedChanges = false;
        }
    }
    
    // Initialize the keyboard mapping UI
    function initKeyboardMapping() {
        // Load saved mapping if available
        const hasSavedMapping = loadSavedMapping();
        
        // Load the mapping to the UI
        renderMappingGrid();
        
        // Set up event listeners
        document.querySelector('.keyboard-mapping-icon').addEventListener('click', openMappingModal);
        document.getElementById('keyboard-mapping-close').addEventListener('click', closeMappingModal);
        document.getElementById('keyboard-mapping-modal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeMappingModal();
            }
        });
        
        document.getElementById('reset-mappings').addEventListener('click', resetToDefaults);
        document.getElementById('save-mappings').addEventListener('click', saveMapping);
        
        // Listen for key presses while modal is open
        document.addEventListener('keydown', handleKeyDown);
        
        // If we have a saved mapping, update the global window.keyMap
        if (hasSavedMapping) {
            Object.assign(window.keyMap, currentKeyMap);
        }
    }
    
    // Handle key press for remapping
    function handleKeyDown(event) {
        // Only handle key press if a key is selected for remapping and the modal is open
        if (selectedKeyElement && document.getElementById('keyboard-mapping-modal').classList.contains('active')) {
            // Ignore modifier keys or special keys
            if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Alt' || 
                event.key === 'Meta' || event.key === 'Tab' || event.key === 'Escape') {
                return;
            }
            
            event.preventDefault();
            
            const newKey = event.key.toLowerCase();
            const selectedKey = selectedKeyElement.dataset.key;
            const selectedNote = currentKeyMap[selectedKey];
            
            // Check if newKey is already mapped
            if (currentKeyMap[newKey]) {
                // Swap the mappings
                const conflictNote = currentKeyMap[newKey];
                currentKeyMap[newKey] = selectedNote;
                
                // Only reassign the original key if different from the new key
                if (newKey !== selectedKey) {
                    currentKeyMap[selectedKey] = conflictNote;
                    showStatusMessage(`Swapped mappings: ${newKey} and ${selectedKey}`, 'info');
                } else {
                    showStatusMessage(`Key ${newKey} is already assigned to ${selectedNote}`, 'info');
                }
            } else {
                // Simple reassignment
                currentKeyMap[newKey] = selectedNote;
                
                // Remove the old mapping if it's a new key
                if (newKey !== selectedKey) {
                    delete currentKeyMap[selectedKey];
                    showStatusMessage(`Remapped ${selectedKey} to ${newKey} for note ${selectedNote}`, 'info');
                } else {
                    showStatusMessage(`Kept mapping ${newKey} for note ${selectedNote}`, 'info');
                }
            }
            
            // Mark as having unsaved changes
            hasUnsavedChanges = true;
            
            // Update the display
            renderMappingGrid();
            
            // Clear selection
            selectedKeyElement = null;
        }
    }
    
    // Render the mapping grid in the UI
    function renderMappingGrid() {
        const grid = document.querySelector('.keyboard-mapping-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        // Helper function to create a key element
        const createKeyElement = (key, isHeader) => {
            const note = currentKeyMap[key];
            if (!note && !isHeader) return null;
            
            const element = document.createElement('div');
            element.className = 'key-mapping-item';
            element.dataset.key = key;
            
            if (isHeader) {
                element.style.backgroundColor = 'rgba(240, 240, 240, 0.9)';
                element.style.fontWeight = 'bold';
                element.textContent = key.toUpperCase();
                return element;
            }
            
            // Determine if this is a white or black key
            const isBlackKey = note.includes('#');
            element.classList.add(isBlackKey ? 'black-key' : 'white-key');
            
            // Format the note display with superscript octave
            const noteName = note.slice(0, -1);
            const octave = note.slice(-1);
            
            const noteDiv = document.createElement('div');
            noteDiv.className = 'key-mapping-note';
            noteDiv.innerHTML = `${noteName}<span class="key-mapping-octave">${octave}</span>`;
            
            const keyDiv = document.createElement('div');
            keyDiv.className = 'key-mapping-physical';
            keyDiv.textContent = key;
            
            element.appendChild(noteDiv);
            element.appendChild(keyDiv);
            
            // Add click handler for selecting
            element.addEventListener('click', () => {
                // Deselect any currently selected key
                if (selectedKeyElement) {
                    selectedKeyElement.classList.remove('selected');
                }
                
                // Select this key
                element.classList.add('selected');
                selectedKeyElement = element;
                
                showStatusMessage(`Press a key to remap ${note} (currently ${key})`, 'info');
            });
            
            return element;
        };
        
        // Create section for row 1 (upper row)
        const row1Header = document.createElement('div');
        row1Header.className = 'key-mapping-header';
        row1Header.style.gridColumn = '1 / -1';
        row1Header.textContent = 'Upper Row (White Keys)';
        grid.appendChild(row1Header);
        
        for (const key of keyboardLayout.row1) {
            const element = createKeyElement(key);
            if (element) grid.appendChild(element);
        }
        
        // Create section for row 1 black keys
        const row1BlackHeader = document.createElement('div');
        row1BlackHeader.className = 'key-mapping-header';
        row1BlackHeader.style.gridColumn = '1 / -1';
        row1BlackHeader.textContent = 'Upper Row (Black Keys)';
        grid.appendChild(row1BlackHeader);
        
        for (const key of keyboardLayout.row1Black) {
            const element = createKeyElement(key);
            if (element) grid.appendChild(element);
        }
        
        // Create section for row 2 (lower row)
        const row2Header = document.createElement('div');
        row2Header.className = 'key-mapping-header';
        row2Header.style.gridColumn = '1 / -1';
        row2Header.textContent = 'Lower Row (White Keys)';
        grid.appendChild(row2Header);
        
        for (const key of keyboardLayout.row2) {
            const element = createKeyElement(key);
            if (element) grid.appendChild(element);
        }
        
        // Create section for row 2 black keys
        const row2BlackHeader = document.createElement('div');
        row2BlackHeader.className = 'key-mapping-header';
        row2BlackHeader.style.gridColumn = '1 / -1';
        row2BlackHeader.textContent = 'Lower Row (Black Keys)';
        grid.appendChild(row2BlackHeader);
        
        for (const key of keyboardLayout.row2Black) {
            const element = createKeyElement(key);
            if (element) grid.appendChild(element);
        }
        
        // Create section for any additional mappings not in standard layout
        let hasOtherKeys = false;
        const otherKeys = Object.keys(currentKeyMap).filter(
            key => !keyboardLayout.row1.includes(key) && 
                  !keyboardLayout.row1Black.includes(key) && 
                  !keyboardLayout.row2.includes(key) && 
                  !keyboardLayout.row2Black.includes(key)
        );
        
        if (otherKeys.length > 0) {
            hasOtherKeys = true;
            const otherKeysHeader = document.createElement('div');
            otherKeysHeader.className = 'key-mapping-header';
            otherKeysHeader.style.gridColumn = '1 / -1';
            otherKeysHeader.textContent = 'Custom Mappings';
            grid.appendChild(otherKeysHeader);
            
            for (const key of otherKeys) {
                const element = createKeyElement(key);
                if (element) grid.appendChild(element);
            }
        }
    }
    
    // Show status message
    function showStatusMessage(message, type = 'info') {
        const statusElement = document.getElementById('mapping-status');
        if (!statusElement) return;
        
        statusElement.textContent = message;
        statusElement.className = 'mapping-status ' + type;
        
        // Clear the status message after 3 seconds
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.className = 'mapping-status';
        }, 3000);
    }
    
    // Initialize when the page loads
    document.addEventListener('DOMContentLoaded', initKeyboardMapping);
    
    // If DOM is already loaded, initialize
    if (document.readyState !== 'loading') {
        initKeyboardMapping();
    }
    
    // Make certain functions available globally
    window.keyboardMapping = {
        openMappingModal,
        resetToDefaults,
        saveMapping
    };
})();