import { 
    normalizeWaveform, 
    smoothWaveform, 
    getStandardWaveformData 
} from './wavetable-utils.js';

/**
 * wavetable-editor.js
 * Provides a UI and logic for the Custom Waveform Maker.
 */

export function createWavetableEditor(onSave) {
    // UI state
    let waveformData = getStandardWaveformData('sine');
    let isDrawing = false;
    let lastX, lastY;

    // Create Modal
    const modal = document.createElement('div');
    modal.id = 'wavetable-editor-modal';
    modal.className = 'modal-overlay';
    
    const content = document.createElement('div');
    content.className = 'modal-content wavetable-editor-content';
    
    content.innerHTML = `
        <span class="modal-close">&times;</span>
        <h2 data-i18n-key="waveformMaker">Waveform Maker</h2>
        
        <div class="waveform-canvas-container">
            <canvas id="waveform-canvas" width="512" height="256"></canvas>
            <div class="canvas-grid"></div>
        </div>
        
        <div class="waveform-tools">
            <div class="tool-group">
                <button class="tool-btn" data-action="sine">Sine</button>
                <button class="tool-btn" data-action="square">Square</button>
                <button class="tool-btn" data-action="saw">Saw</button>
                <button class="tool-btn" data-action="tri">Tri</button>
            </div>
            <div class="tool-group">
                <button class="tool-btn" data-action="smooth">Smooth</button>
                <button class="tool-btn" data-action="normalize">Normalize</button>
                <button class="tool-btn" data-action="clear">Clear</button>
                <button class="tool-btn" data-action="invert">Invert</button>
            </div>
        </div>

        <div class="waveform-actions">
            <button id="wavetable-import-btn" class="preset-btn">Import JSON</button>
            <button id="wavetable-export-btn" class="preset-btn">Export JSON</button>
            <div style="flex-grow: 1"></div>
            <button id="wavetable-cancel-btn" class="preset-btn">Cancel</button>
            <button id="wavetable-save-btn" class="preset-btn save-btn">Apply to Oscillator</button>
        </div>
        <input type="file" id="wavetable-import-input" accept=".json" style="display:none">
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    const canvas = content.querySelector('#waveform-canvas');
    const ctx = canvas.getContext('2d');

    // Drawing logic
    function drawWaveform() {
        const w = canvas.width;
        const h = canvas.height;
        const midY = h / 2;

        ctx.clearRect(0, 0, w, h);
        
        // Draw baseline
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.moveTo(0, midY);
        ctx.lineTo(w, midY);
        ctx.stroke();

        // Draw waveform
        ctx.strokeStyle = '#f0c040';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.beginPath();

        for (let i = 0; i < waveformData.length; i++) {
            const x = (i / (waveformData.length - 1)) * w;
            const y = midY - (waveformData[i] * (h / 2 * 0.9));
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }

    function updateWaveFromMouse(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (e.clientX || e.touches[0].clientX - rect.left) * scaleX;
        const y = (e.clientY || e.touches[0].clientY - rect.top) * scaleY;

        const dataIdx = Math.floor((x / canvas.width) * waveformData.length);
        const value = -((y - canvas.height / 2) / (canvas.height / 2 * 0.9));

        if (dataIdx >= 0 && dataIdx < waveformData.length) {
            waveformData[dataIdx] = Math.max(-1, Math.min(1, value));
            
            // Interpolate between last point to prevent gaps when moving mouse fast
            if (lastX !== undefined) {
                const startIdx = Math.min(lastX, dataIdx);
                const endIdx = Math.max(lastX, dataIdx);
                for (let i = startIdx + 1; i < endIdx; i++) {
                    const t = (i - startIdx) / (endIdx - startIdx);
                    const val = waveformData[startIdx] * (1 - t) + waveformData[endIdx] * t;
                    waveformData[i] = val;
                }
            }
            lastX = dataIdx;
            drawWaveform();
        }
    }

    canvas.addEventListener('mousedown', (e) => { isDrawing = true; lastX = undefined; updateWaveFromMouse(e); });
    window.addEventListener('mousemove', (e) => { if (isDrawing) updateWaveFromMouse(e); });
    window.addEventListener('mouseup', () => { isDrawing = false; });
    
    // Touch support
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); isDrawing = true; lastX = undefined; updateWaveFromMouse(e); });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); if (isDrawing) updateWaveFromMouse(e); });
    canvas.addEventListener('touchend', () => { isDrawing = false; });

    // Tool listeners
    content.querySelectorAll('.tool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            switch(action) {
                case 'sine': waveformData = getStandardWaveformData('sine'); break;
                case 'square': waveformData = getStandardWaveformData('square'); break;
                case 'saw': waveformData = getStandardWaveformData('sawtooth'); break;
                case 'tri': waveformData = getStandardWaveformData('triangle'); break;
                case 'smooth': waveformData = smoothWaveform(waveformData); break;
                case 'normalize': waveformData = normalizeWaveform(waveformData); break;
                case 'clear': waveformData.fill(0); break;
                case 'invert': for(let i=0; i<waveformData.length; i++) waveformData[i] *= -1; break;
            }
            drawWaveform();
        });
    });

    // Save/Cancel
    const close = () => { modal.classList.remove('active'); };
    content.querySelector('.modal-close').onclick = close;
    content.querySelector('#wavetable-cancel-btn').onclick = close;
    
    content.querySelector('#wavetable-save-btn').onclick = () => {
        if (onSave) onSave(Array.from(waveformData));
        close();
    };

    // Export
    content.querySelector('#wavetable-export-btn').onclick = () => {
        const data = JSON.stringify({ version: "1.0", waveform: Array.from(waveformData) });
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `waveform-${Date.now()}.json`;
        a.click();
    };

    // Import
    const importInput = content.querySelector('#wavetable-import-input');
    content.querySelector('#wavetable-import-btn').onclick = () => importInput.click();
    importInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (re) => {
            try {
                const json = JSON.parse(re.target.result);
                if (json.waveform && Array.isArray(json.waveform)) {
                    waveformData = new Float32Array(json.waveform);
                    drawWaveform();
                }
            } catch (err) { alert("Invalid waveform file."); }
        };
        reader.readAsText(file);
    };

    // Add Styles
    const style = document.createElement('style');
    style.textContent = `
        .wavetable-editor-content { max-width: 600px; }
        .waveform-canvas-container { position: relative; background: #000; border: 2px solid #444; border-radius: 4px; margin-bottom: 15px; cursor: crosshair; }
        #waveform-canvas { display: block; width: 100%; height: auto; }
        .waveform-tools { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
        .tool-group { display: flex; gap: 5px; border: 1px solid #ddd; padding: 5px; border-radius: 4px; background: rgba(0,0,0,0.03); }
        .tool-btn { padding: 5px 10px; font-size: 12px; cursor: pointer; background: #fff; border: 1px solid #ccc; border-radius: 3px; }
        .tool-btn:hover { background: #f0f0f0; }
        .waveform-actions { display: flex; gap: 10px; }
        .waveform-actions .save-btn { background: #4CAF50; }
    `;
    document.head.appendChild(style);

    return {
        open: (currentData) => {
            if (currentData && Array.isArray(currentData)) {
                waveformData = new Float32Array(currentData);
            }
            modal.classList.add('active');
            setTimeout(drawWaveform, 50);
        }
    };
}