// Audio context and resource management
let audioContext;
let activeNodes = new Set();

export function getAudioContext(sampleRate = 44100) {
  if (!audioContext || audioContext.state === 'closed' || audioContext.sampleRate !== sampleRate) {
    if (audioContext) {
      releaseAllNodes(); // Release all nodes before closing context
      try {
        audioContext.close().catch(err => console.error("Error closing audio context:", err));
      } catch (e) {
        console.error("Error closing audio context:", e);
      }
    }
    
    try {
      // For high sample rates, try to optimize buffer size
      let contextOptions = { sampleRate };
      if (sampleRate >= 88200) {
        // Add latencyHint for higher sample rates to improve stability
        contextOptions.latencyHint = 'balanced';
      }
      
      const ctx = new (window.AudioContext || window.webkitAudioContext)(contextOptions);
      if (ctx.sampleRate !== sampleRate) {
        console.warn(`Requested sample rate ${sampleRate}Hz but got ${ctx.sampleRate}Hz`);
      }
      audioContext = ctx;
      console.log(`Created new AudioContext with sample rate: ${audioContext.sampleRate}Hz`);
      activeNodes.clear(); // Clear any previously tracked nodes
      
      // For high sample rates, output a warning about performance
      if (audioContext.sampleRate >= 88200) {
        console.info("Running at high sample rate. Anti-aliasing is recommended for best audio quality.");
      }
    } catch (e) {
      console.error("Failed to create AudioContext with specified sample rate, falling back to default", e);
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  return audioContext;
}

export function trackNode(node) {
  if (node) {
    activeNodes.add(node);
  }
  return node;
}

export function releaseNode(node) {
  if (node && activeNodes.has(node)) {
    try {
      if (typeof node.stop === 'function') {
        node.stop(0);
      }
      if (node.disconnect) {
        node.disconnect();
      }
    } catch (e) {
      console.warn("Error releasing node:", e);
    }
    activeNodes.delete(node);
    return true;
  }
  return false;
}

export function releaseAllNodes() {
  const nodesToRelease = [...activeNodes]; // Create a copy to avoid modification during iteration
  
  for (const node of nodesToRelease) {
    try {
      if (node.disconnect) {
        node.disconnect();
      }
      if (typeof node.stop === 'function') {
        node.stop(0);
      }
    } catch (e) {
      console.warn("Error releasing node:", e);
    }
    activeNodes.delete(node);
  }
  console.log("Released all audio nodes, count now:", activeNodes.size);
}

export function getActiveNodeCount() {
  return activeNodes.size;
}