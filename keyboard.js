const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function keyToFrequency(key) {
    const octave = parseInt(key.slice(-1));
    const note = key.slice(0, -1);
    const noteIndex = notes.indexOf(note);
    return 440 * Math.pow(2, (octave - 4) + (noteIndex - 9) / 12);
}

export function createKeyboard(keyboardElement, onKeyDown, onKeyUp) {
    const numKeys = 24; 
    const startOctave = parseInt(document.getElementById('octave').value);

    for (let i = 0; i < numKeys; i++) {
        const octave = startOctave + Math.floor(i / 12); 
        const noteIndex = (i) % 12;

        const key = document.createElement('div');
        key.classList.add('key');
        const isBlackKey = [1, 3, 6, 8, 10].includes(noteIndex)
        if (isBlackKey) {
            key.classList.add('black');
        } else {
          key.classList.add('white');
        }
        const note = notes[noteIndex] + octave;
        key.dataset.note = note;

        key.addEventListener('mousedown', async (event) => {
            const frequency = keyToFrequency(note);
            if (!key.release) {
                if (/iPad|iPhone|iPod/.test(navigator.userAgent) && window.currentAudioChain?.masterGainNode?.context) {
                    window.currentAudioChain.masterGainNode.context.resume().catch(e => console.warn("Error resuming context:", e));
                }
                
                const releaseFn = onKeyDown ? await onKeyDown(note, frequency) : null;
                key.classList.add('active');
                key.release = releaseFn; 
                
                if (typeof window.recordNote === 'function') {
                    window.recordNote(note, true);
                } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                    window.noteHistoryRecorder.recordNote(note, true);
                }
            }
        });

        key.addEventListener('touchstart', async (event) => {
            event.preventDefault(); 
            const frequency = keyToFrequency(note);
            if (!key.release) {
                // Explicitly resume AudioContext for iOS
                if (/iPad|iPhone|iPod/.test(navigator.userAgent) && window.currentAudioChain?.masterGainNode?.context) {
                    window.currentAudioChain.masterGainNode.context.resume()
                        .then(async () => {
                            console.log("iOS AudioContext resumed successfully");
                            
                            // Small delay to ensure context is ready
                            setTimeout(async () => {
                                const releaseFn = onKeyDown ? await onKeyDown(note, frequency) : null;
                                key.classList.add('active');
                                key.release = releaseFn;
                                
                                if (typeof window.recordNote === 'function') {
                                    window.recordNote(note, true);
                                } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                                    window.noteHistoryRecorder.recordNote(note, true);
                                }
                            }, 20);
                        })
                        .catch(async (e) => {
                            console.warn("Error resuming iOS context, trying directly:", e);
                            // Try direct playback anyway
                            const releaseFn = onKeyDown ? await onKeyDown(note, frequency) : null;
                            key.classList.add('active');
                            key.release = releaseFn;
                            
                            if (typeof window.recordNote === 'function') {
                                window.recordNote(note, true);
                            } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                                window.noteHistoryRecorder.recordNote(note, true);
                            }
                        });
                } else {
                    // Non-iOS playback remains the same
                    const releaseFn = onKeyDown ? await onKeyDown(note, frequency) : null;
                    key.classList.add('active');
                    key.release = releaseFn;
                    
                    if (typeof window.recordNote === 'function') {
                        window.recordNote(note, true);
                    } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                        window.noteHistoryRecorder.recordNote(note, true);
                    }
                }
            }
        }, { passive: false });

        key.addEventListener('mouseup', () => {
          if(key.release) {
             key.release(); 
             key.classList.remove('active');
             
             if (typeof window.recordNote === 'function') {
                window.recordNote(note, false);
            } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                window.noteHistoryRecorder.recordNote(note, false);
            }
             delete key.release;
          }
        });

        key.addEventListener('mouseleave', () => {
            if (key.release) {
                key.release(); 
                key.classList.remove('active');
                
                if (typeof window.recordNote === 'function') {
                    window.recordNote(note, false);
                } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                    window.noteHistoryRecorder.recordNote(note, false);
                }
                delete key.release;
            }
        });

        key.addEventListener('touchend', (event) => {
            event.preventDefault();
            if(key.release){
                key.release();
                key.classList.remove('active');
                
                if (typeof window.recordNote === 'function') {
                    window.recordNote(note, false);
                } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                    window.noteHistoryRecorder.recordNote(note, false);
                }
                
                delete key.release;
            }
        }, {passive: false});
        
        key.addEventListener('touchcancel', (event) => {
            event.preventDefault();
            if(key.release){
                key.release();
                key.classList.remove('active');
                
                if (typeof window.recordNote === 'function') {
                    window.recordNote(note, false);
                } else if (window.noteHistoryRecorder && typeof window.noteHistoryRecorder.recordNote === 'function') {
                    window.noteHistoryRecorder.recordNote(note, false);
                }
                
                delete key.release;
            }
        }, {passive: false});
        
        keyboardElement.appendChild(key);
    }
}