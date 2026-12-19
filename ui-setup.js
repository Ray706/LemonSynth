// New file: ui-setup.js
// Contains setup logic for built-in effect UI listeners, moved from main.js

export function setupEffectUIListeners(effectsManager) {
    const setupListener = (elementId, eventType, handler) => {
        const element = document.getElementById(elementId);
        if (element) {
            // Remove previous listener if attached
            if (element.eventHandler) {
                element.removeEventListener(eventType, element.eventHandler);
            }
            element.addEventListener(eventType, handler);
            element.eventHandler = handler; // Store handler reference for removal
        } else {
            console.warn(`UI Element not found: ${elementId}`);
        }
    };

    // --- Delay ---
    setupListener('delay-on', 'change', (e) => {
        effectsManager.updateEffect('delay', e.target.checked, {
            time: parseFloat(document.getElementById('delay-time').value),
            feedback: parseFloat(document.getElementById('delay-feedback').value),
            mix: parseFloat(document.getElementById('delay-mix').value)
        });
    });
    setupListener('delay-time', 'input', (e) => {
        if (document.getElementById('delay-on').checked) {
            effectsManager.updateEffect('delay', true, { time: parseFloat(e.target.value) });
        }
    });
    setupListener('delay-feedback', 'input', (e) => {
        if (document.getElementById('delay-on').checked) {
            effectsManager.updateEffect('delay', true, { feedback: parseFloat(e.target.value) });
        }
    });
    setupListener('delay-mix', 'input', (e) => {
        if (document.getElementById('delay-on').checked) {
            effectsManager.updateEffect('delay', true, { mix: parseFloat(e.target.value) });
        }
    });

    // --- Sweep ---
    setupListener('sweep-on', 'change', (e) => {
        effectsManager.updateEffect('sweep', e.target.checked, {
            startFreq: parseFloat(document.getElementById('sweep-start').value),
            endFreq: parseFloat(document.getElementById('sweep-end').value),
            duration: parseFloat(document.getElementById('sweep-duration').value),
            resonance: parseFloat(document.getElementById('sweep-resonance').value)
        });
    });
     setupListener('sweep-start', 'input', (e) => {
        if (document.getElementById('sweep-on').checked) {
            effectsManager.updateEffect('sweep', true, { startFreq: parseFloat(e.target.value) });
        }
    });
    setupListener('sweep-end', 'input', (e) => {
        if (document.getElementById('sweep-on').checked) {
            effectsManager.updateEffect('sweep', true, { endFreq: parseFloat(e.target.value) });
        }
    });
    setupListener('sweep-duration', 'input', (e) => {
        if (document.getElementById('sweep-on').checked) {
            effectsManager.updateEffect('sweep', true, { duration: parseFloat(e.target.value) });
        }
    });
    setupListener('sweep-resonance', 'input', (e) => {
        if (document.getElementById('sweep-on').checked) {
            effectsManager.updateEffect('sweep', true, { resonance: parseFloat(e.target.value) });
        }
    });

    // --- Tremolo ---
     setupListener('tremolo-on', 'change', (e) => {
        effectsManager.updateEffect('tremolo', e.target.checked, {
            rate: parseFloat(document.getElementById('tremolo-rate').value),
            depth: parseFloat(document.getElementById('tremolo-depth').value),
            waveform: document.getElementById('tremolo-wave').value
        });
    });
    setupListener('tremolo-rate', 'input', (e) => {
        if (document.getElementById('tremolo-on').checked) {
            effectsManager.updateEffect('tremolo', true, { rate: parseFloat(e.target.value) });
        }
    });
    setupListener('tremolo-depth', 'input', (e) => {
        if (document.getElementById('tremolo-on').checked) {
            effectsManager.updateEffect('tremolo', true, { depth: parseFloat(e.target.value) });
        }
    });
    setupListener('tremolo-wave', 'change', (e) => {
        if (document.getElementById('tremolo-on').checked) {
            effectsManager.updateEffect('tremolo', true, { waveform: e.target.value });
        }
    });

    // --- Flange ---
    setupListener('flange-on', 'change', (e) => {
        effectsManager.updateEffect('flange', e.target.checked, {
            delay: parseFloat(document.getElementById('flange-delay').value),
            feedback: parseFloat(document.getElementById('flange-feedback').value),
            rate: parseFloat(document.getElementById('flange-rate').value),
            depth: parseFloat(document.getElementById('flange-depth').value),
            waveform: document.getElementById('flange-wave').value
        });
    });
    setupListener('flange-delay', 'input', (e) => {
        if (document.getElementById('flange-on').checked) {
            effectsManager.updateEffect('flange', true, { delay: parseFloat(e.target.value) });
        }
    });
    setupListener('flange-feedback', 'input', (e) => {
        if (document.getElementById('flange-on').checked) {
            effectsManager.updateEffect('flange', true, { feedback: parseFloat(e.target.value) });
        }
    });
    setupListener('flange-rate', 'input', (e) => {
        if (document.getElementById('flange-on').checked) {
            effectsManager.updateEffect('flange', true, { rate: parseFloat(e.target.value) });
        }
    });
    setupListener('flange-depth', 'input', (e) => {
        if (document.getElementById('flange-on').checked) {
            effectsManager.updateEffect('flange', true, { depth: parseFloat(e.target.value) });
        }
    });
    setupListener('flange-wave', 'change', (e) => {
        if (document.getElementById('flange-on').checked) {
            effectsManager.updateEffect('flange', true, { waveform: e.target.value });
        }
    });

    // --- Reverb ---
    setupListener('reverb-on', 'change', (e) => {
        effectsManager.updateEffect('reverb', e.target.checked, {
            mix: parseFloat(document.getElementById('reverb-mix').value),
            decay: parseFloat(document.getElementById('reverb-decay').value)
        });
    });
    setupListener('reverb-mix', 'input', (e) => {
        if (document.getElementById('reverb-on').checked) {
            effectsManager.updateEffect('reverb', true, { mix: parseFloat(e.target.value) });
        }
    });
     setupListener('reverb-decay', 'input', (e) => {
        if (document.getElementById('reverb-on').checked) {
            effectsManager.updateEffect('reverb', true, { decay: parseFloat(e.target.value) });
        }
    });

    // --- Chorus ---
    setupListener('chorus-on', 'change', (e) => {
        effectsManager.updateEffect('chorus', e.target.checked, {
            rate1: parseFloat(document.getElementById('chorus-rate1').value),
            rate2: parseFloat(document.getElementById('chorus-rate2').value),
            depth: parseFloat(document.getElementById('chorus-depth').value),
            mix: parseFloat(document.getElementById('chorus-mix').value),
            waveform: document.getElementById('chorus-wave').value
        });
    });
    setupListener('chorus-rate1', 'input', (e) => {
        if (document.getElementById('chorus-on').checked) {
            effectsManager.updateEffect('chorus', true, { rate1: parseFloat(e.target.value) });
        }
    });
    setupListener('chorus-rate2', 'input', (e) => {
        if (document.getElementById('chorus-on').checked) {
            effectsManager.updateEffect('chorus', true, { rate2: parseFloat(e.target.value) });
        }
    });
    setupListener('chorus-depth', 'input', (e) => {
        if (document.getElementById('chorus-on').checked) {
            effectsManager.updateEffect('chorus', true, { depth: parseFloat(e.target.value) });
        }
    });
    setupListener('chorus-mix', 'input', (e) => {
        if (document.getElementById('chorus-on').checked) {
            effectsManager.updateEffect('chorus', true, { mix: parseFloat(e.target.value) });
        }
    });
    setupListener('chorus-wave', 'change', (e) => {
        if (document.getElementById('chorus-on').checked) {
            effectsManager.updateEffect('chorus', true, { waveform: e.target.value });
        }
    });

    // --- Air & Presence ---
    setupListener('air-presence-on', 'change', (e) => {
        effectsManager.updateEffect('airPresence', e.target.checked, {
            airAmount: parseFloat(document.getElementById('air-amount').value),
            presenceAmount: parseFloat(document.getElementById('presence-amount').value),
            airFrequency: parseFloat(document.getElementById('air-frequency').value),
            presenceFrequency: parseFloat(document.getElementById('presence-frequency').value),
            airQ: parseFloat(document.getElementById('air-q').value)
        });
    });
     setupListener('air-amount', 'input', (e) => {
        if (document.getElementById('air-presence-on').checked) {
            effectsManager.updateEffect('airPresence', true, { airAmount: parseFloat(e.target.value) });
        }
    });
    setupListener('presence-amount', 'input', (e) => {
        if (document.getElementById('air-presence-on').checked) {
            effectsManager.updateEffect('airPresence', true, { presenceAmount: parseFloat(e.target.value) });
        }
    });
    setupListener('air-frequency', 'input', (e) => {
        if (document.getElementById('air-presence-on').checked) {
            effectsManager.updateEffect('airPresence', true, { airFrequency: parseFloat(e.target.value) });
        }
    });
    setupListener('presence-frequency', 'input', (e) => {
        if (document.getElementById('air-presence-on').checked) {
            effectsManager.updateEffect('airPresence', true, { presenceFrequency: parseFloat(e.target.value) });
        }
    });
     setupListener('air-q', 'input', (e) => {
        if (document.getElementById('air-presence-on').checked) {
            effectsManager.updateEffect('airPresence', true, { airQ: parseFloat(e.target.value) });
        }
    });
}