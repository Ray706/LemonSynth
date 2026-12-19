import { trackNode, releaseNode } from './audio-manager.js';
import config from './config.js';
import { createCompressor, updateCompressorSettings } from './compressor.js';
import { createDoubler } from './doubler.js';
import { createLFO } from './lfo.js';

export function createEffects(audioContext, sourceNode, destination) {
  const effects = {
    delay: createDelayEffect(audioContext),
    sweep: createSweepEffect(audioContext),
    tremolo: createTremoloEffect(audioContext),
    flange: createFlangeEffect(audioContext),
    reverb: createReverbEffect(audioContext),
    chorus: createChorusEffect(audioContext),
    airPresence: createAirPresenceEffect(audioContext),
    compressor: createCompressorEffect(audioContext),
    doubler: createDoublerEffect(audioContext)
  };

  sourceNode.connect(effects.delay.input);
  sourceNode.connect(effects.sweep.input);
  sourceNode.connect(effects.tremolo.input);
  sourceNode.connect(effects.flange.input);
  sourceNode.connect(effects.reverb.input);
  sourceNode.connect(effects.chorus.input);
  sourceNode.connect(effects.airPresence.input);
  sourceNode.connect(effects.compressor.input);
  sourceNode.connect(effects.doubler.input);

  const dryGain = trackNode(audioContext.createGain());
  dryGain.gain.value = 1.0;
  sourceNode.connect(dryGain);

  const summing = trackNode(audioContext.createGain());
  summing.gain.value = 1.0;

  effects.delay.output.connect(summing);
  effects.sweep.output.connect(summing);
  effects.tremolo.output.connect(summing);
  effects.flange.output.connect(summing);
  effects.reverb.output.connect(summing);
  effects.chorus.output.connect(summing);
  effects.airPresence.output.connect(summing);
  effects.compressor.output.connect(summing);
  effects.doubler.output.connect(summing);

  dryGain.connect(destination);
  summing.connect(destination);

  return {
    effects,
    updateEffect: (name, enabled, options = {}) => {
      if (effects[name]) {
        const now = audioContext.currentTime;
        effects[name].bypass.gain.cancelScheduledValues(now);
        // Use linearRampToValueAtTime for smooth enable/disable transition
        effects[name].bypass.gain.linearRampToValueAtTime(enabled ? 1.0 : 0.0, now + 0.01);

        if (effects[name].update) {
          const antiAlias = window.antiAliasEnabled ?? false;
          const fullOptions = { ...options, antiAlias };
          effects[name].update(fullOptions);
        }
      }
    },
    cleanup: () => {
      Object.values(effects).forEach(effect => {
        if (effect.cleanup) {
          effect.cleanup();
        }
        if (effect.lfo && effect.lfo.disconnect) effect.lfo.disconnect();
        if (effect.lfo1 && effect.lfo1.disconnect) effect.lfo1.disconnect();
        if (effect.lfo2 && effect.lfo2.disconnect) effect.lfo2.disconnect();
      });
      console.log("Cleaned up effects");
    }
  };
}

function createDelayEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const delay = trackNode(audioContext.createDelay(2.0));
  delay.delayTime.value = 0.3;

  const feedback = trackNode(audioContext.createGain());
  feedback.gain.value = 0.4;

  const wetGain = trackNode(audioContext.createGain());
  wetGain.gain.value = 0.5;

  inputNode.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);

  const limiter = trackNode(audioContext.createDynamicsCompressor());
  limiter.threshold.setValueAtTime(-1, audioContext.currentTime);
  limiter.knee.setValueAtTime(0, audioContext.currentTime);
  limiter.ratio.setValueAtTime(20, audioContext.currentTime);
  limiter.attack.setValueAtTime(0.001, audioContext.currentTime);
  limiter.release.setValueAtTime(0.01, audioContext.currentTime);

  feedback.connect(limiter);
  limiter.connect(delay);

  delay.connect(wetGain);
  wetGain.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    update: (options) => {
      if (options.time !== undefined) delay.delayTime.value = options.time;
      if (options.feedback !== undefined) feedback.gain.value = options.feedback;
      if (options.mix !== undefined) wetGain.gain.value = options.mix;
    }
  };
}

function createSweepEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const filter = trackNode(audioContext.createBiquadFilter());
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  filter.Q.value = 5;

  let sweepParams = {
    startFreq: 500,
    endFreq: 5000,
    duration: 2.0
  };

  let sweepTimeoutId = null;

  inputNode.connect(filter);
  filter.connect(bypassNode);
  bypassNode.connect(outputNode);

  const envelopeFollower = trackNode(audioContext.createGain());
  inputNode.connect(envelopeFollower);

  const analyzer = trackNode(audioContext.createAnalyser());
  analyzer.fftSize = 32;
  envelopeFollower.connect(analyzer);

  const dataArray = new Uint8Array(analyzer.frequencyBinCount);
  let lastLevel = 0;
  let noteOnThreshold = 15;
  let checkIntervalId = null;

  function checkInputLevel() {
    if (!bypassNode.gain.value) return;

    analyzer.getByteFrequencyData(dataArray);
    let sum = dataArray.reduce((a, b) => a + b, 0);
    const currentLevel = sum / dataArray.length;

    if (currentLevel > noteOnThreshold && lastLevel <= noteOnThreshold) {
      if (!sweepTimeoutId) {
        startSweep();
      }
    }
    lastLevel = currentLevel;
  }

  function startSweep() {
    if (sweepTimeoutId) {
      clearTimeout(sweepTimeoutId);
      sweepTimeoutId = null;
    }

    const now = audioContext.currentTime;
    filter.frequency.cancelScheduledValues(now);
    filter.frequency.setValueAtTime(sweepParams.startFreq, now);
    filter.frequency.linearRampToValueAtTime(sweepParams.endFreq, now + sweepParams.duration);

    sweepTimeoutId = setTimeout(() => {
      sweepTimeoutId = null;
    }, sweepParams.duration * 1000 + 50);
  }

  function startChecking() {
    if (!checkIntervalId) {
      checkIntervalId = setInterval(checkInputLevel, 50);
    }
  }

  function stopChecking() {
    if (checkIntervalId) {
      clearInterval(checkIntervalId);
      checkIntervalId = null;
    }
  }

  startChecking();

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    update: (options) => {
      let needsSweepReset = false;
      if (options.startFreq !== undefined && options.startFreq !== sweepParams.startFreq) {
        sweepParams.startFreq = options.startFreq;
        needsSweepReset = true;
      }
      if (options.endFreq !== undefined && options.endFreq !== sweepParams.endFreq) {
        sweepParams.endFreq = options.endFreq;
        needsSweepReset = true;
      }
      if (options.duration !== undefined && options.duration !== sweepParams.duration) {
        sweepParams.duration = options.duration;
        needsSweepReset = true;
      }
      if (options.resonance !== undefined) filter.Q.value = options.resonance;

      if ((needsSweepReset || options.forceReset) && bypassNode.gain.value > 0) {
        startSweep();
      }

      if (bypassNode.gain.value > 0) {
        startChecking();
      } else {
        stopChecking();
        if (sweepTimeoutId) {
          clearTimeout(sweepTimeoutId);
          sweepTimeoutId = null;
          filter.frequency.cancelScheduledValues(audioContext.currentTime);
        }
      }
    },
    startSweep: startSweep,
    cleanup: () => {
      stopChecking();
      if (sweepTimeoutId) clearTimeout(sweepTimeoutId);
    }
  };
}

function createTremoloEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const tremoloGain = trackNode(audioContext.createGain());
  inputNode.connect(tremoloGain);
  tremoloGain.connect(bypassNode);
  bypassNode.connect(outputNode);

  const lfo = createLFO(audioContext, {
    frequency: config.effects.tremolo.rate,
    depth: config.effects.tremolo.depth,
    waveform: config.effects.tremolo.waveform,
    antiAlias: window.antiAliasEnabled ?? false
  });

  const depthGain = trackNode(audioContext.createGain());
  depthGain.gain.value = 0.5;
  lfo.output.connect(depthGain);
  depthGain.connect(tremoloGain.gain);

  const oneConstant = audioContext.createConstantSource();
  oneConstant.offset.value = 1;
  oneConstant.connect(tremoloGain.gain);
  oneConstant.start();

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    lfo: lfo,
    update: (options) => {
      lfo.update({
        frequency: options.rate,
        depth: options.depth,
        waveform: options.waveform,
        antiAlias: options.antiAlias
      });
    }
  };
}

function createFlangeEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const delay = trackNode(audioContext.createDelay(0.02));
  delay.delayTime.value = config.effects.flange.delay;

  const feedback = trackNode(audioContext.createGain());
  feedback.gain.value = config.effects.flange.feedback;

  const lfo = createLFO(audioContext, {
    frequency: config.effects.flange.rate,
    depth: config.effects.flange.depth,
    waveform: config.effects.flange.waveform,
    antiAlias: window.antiAliasEnabled ?? false
  });

  lfo.output.connect(delay.delayTime);

  inputNode.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(bypassNode);

  const dryGain = trackNode(audioContext.createGain());
  dryGain.gain.value = 1.0;
  inputNode.connect(dryGain);
  dryGain.connect(bypassNode);

  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    lfo: lfo,
    update: (options) => {
      if (options.delay !== undefined) delay.delayTime.value = options.delay;
      if (options.feedback !== undefined) feedback.gain.value = options.feedback;

      lfo.update({
        frequency: options.rate,
        depth: options.depth,
        waveform: options.waveform,
        antiAlias: options.antiAlias
      });
    }
  };
}

function createReverbEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const reverb = trackNode(audioContext.createConvolver());
  const wetGain = trackNode(audioContext.createGain());
  wetGain.gain.value = config.effects.reverb.mix;

  let impulseBuffer = null;

  function generateImpulse(decayTime) {
    const impulseLength = Math.max(1, Math.min(10, decayTime)) * audioContext.sampleRate;
    const impulse = audioContext.createBuffer(2, impulseLength, audioContext.sampleRate);
    const leftData = impulse.getChannelData(0);
    const rightData = impulse.getChannelData(1);

    for (let i = 0; i < impulseLength; i++) {
      const envelope = Math.pow(1 - i / impulseLength, decayTime * 1.5);
      leftData[i] = (Math.random() * 2 - 1) * envelope;
      rightData[i] = (Math.random() * 2 - 1) * envelope * 0.98;
    }
    impulseBuffer = impulse;
    reverb.buffer = impulseBuffer;
  }

  generateImpulse(config.effects.reverb.decay);

  inputNode.connect(reverb);
  reverb.connect(wetGain);
  wetGain.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    update: (options) => {
      if (options.mix !== undefined) wetGain.gain.value = options.mix;
      if (options.decay !== undefined) {
        generateImpulse(options.decay);
      }
    }
  };
}

function createChorusEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const delay1 = trackNode(audioContext.createDelay(0.1));
  delay1.delayTime.value = 0.025;
  const delay2 = trackNode(audioContext.createDelay(0.1));
  delay2.delayTime.value = 0.035;

  const lfo1 = createLFO(audioContext, {
    frequency: config.effects.chorus.rate1,
    depth: config.effects.chorus.depth,
    waveform: config.effects.chorus.waveform,
    antiAlias: window.antiAliasEnabled ?? false
  });
  const lfo2 = createLFO(audioContext, {
    frequency: config.effects.chorus.rate2,
    depth: config.effects.chorus.depth,
    waveform: config.effects.chorus.waveform,
    antiAlias: window.antiAliasEnabled ?? false
  });

  lfo1.output.connect(delay1.delayTime);
  lfo2.output.connect(delay2.delayTime);

  const wetGain = trackNode(audioContext.createGain());
  wetGain.gain.value = config.effects.chorus.mix;

  inputNode.connect(delay1);
  inputNode.connect(delay2);
  delay1.connect(wetGain);
  delay2.connect(wetGain);

  const dryGain = trackNode(audioContext.createGain());
  dryGain.gain.value = 1.0;
  inputNode.connect(dryGain);
  dryGain.connect(bypassNode);

  wetGain.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    lfo1: lfo1,
    lfo2: lfo2,
    update: (options) => {
      const antiAlias = options.antiAlias ?? window.antiAliasEnabled ?? false;
      lfo1.update({
        frequency: options.rate1,
        depth: options.depth,
        waveform: options.waveform,
        antiAlias: antiAlias
      });
      lfo2.update({
        frequency: options.rate2,
        depth: options.depth,
        waveform: options.waveform,
        antiAlias: antiAlias
      });

      if (options.mix !== undefined) wetGain.gain.value = options.mix;
    }
  };
}

function createAirPresenceEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const airFilter = trackNode(audioContext.createBiquadFilter());
  airFilter.type = 'highshelf';
  airFilter.frequency.value = config.effects.airPresence.airFrequency;
  airFilter.gain.value = config.effects.airPresence.airAmount;
  airFilter.Q.value = config.effects.airPresence.airQ;

  const presenceFilter = trackNode(audioContext.createBiquadFilter());
  presenceFilter.type = 'peaking';
  presenceFilter.frequency.value = config.effects.airPresence.presenceFrequency;
  presenceFilter.gain.value = config.effects.airPresence.presenceAmount;
  presenceFilter.Q.value = 1;

  inputNode.connect(presenceFilter);
  presenceFilter.connect(airFilter);
  airFilter.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    update: (options) => {
      if (options.airAmount !== undefined) airFilter.gain.value = options.airAmount;
      if (options.presenceAmount !== undefined) presenceFilter.gain.value = options.presenceAmount;
      if (options.airFrequency !== undefined) airFilter.frequency.value = options.airFrequency;
      if (options.presenceFrequency !== undefined) presenceFilter.frequency.value = options.presenceFrequency;
      if (options.airQ !== undefined) airFilter.Q.value = options.airQ;
    }
  };
}

function createCompressorEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const compressor = createCompressor(audioContext);

  inputNode.connect(compressor);
  compressor.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    compressorNode: compressor,
    update: (options) => {
      updateCompressorSettings(compressor, options);
    }
  };
}

function createDoublerEffect(audioContext) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const doubler = createDoubler(audioContext);
  
  let params = {
    detune: 10,
    delay: 0.02,
    width: 0.8,
    mix: 0.5,
    positionX: 0,
    positionY: 0,
    motionPath: 'manual',
    motionSpeed: 1.0,
    voiceCount: 2
  };

  inputNode.connect(doubler.input);
  doubler.output.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    update: (options) => {
      if (options.detune !== undefined) params.detune = options.detune;
      if (options.delay !== undefined) params.delay = options.delay;
      if (options.width !== undefined) params.width = options.width;
      if (options.mix !== undefined) params.mix = options.mix;
      if (options.positionX !== undefined) params.positionX = options.positionX;
      if (options.positionY !== undefined) params.positionY = options.positionY;
      if (options.motionPath !== undefined) params.motionPath = options.motionPath;
      if (options.motionSpeed !== undefined) params.motionSpeed = options.motionSpeed;
      if (options.voiceCount !== undefined) params.voiceCount = parseInt(options.voiceCount, 10);

      doubler.update({
        detune: params.detune,
        delay: params.delay,
        width: params.width,
        mix: params.mix,
        positionX: params.positionX,
        positionY: params.positionY,
        voiceCount: params.voiceCount
      });
    },
    getParams: () => params
  };
}

function createVoice(audioContext, pan) {
  const inputNode = trackNode(audioContext.createGain());
  const outputNode = trackNode(audioContext.createGain());
  const bypassNode = trackNode(audioContext.createGain());
  bypassNode.gain.value = 0;

  const delay = trackNode(audioContext.createDelay(0.02));
  delay.delayTime.value = 0.02;

  const detune = 0;
  const panNode = trackNode(audioContext.createPanner());
  panNode.panningModel = 'HRTF';
  panNode.distanceModel = 'inverse';
  panNode.refDistance = 1;
  panNode.maxDistance = 10000;
  panNode.rolloffFactor = 1;
  panNode.coneInnerAngle = 360;
  panNode.coneOuterAngle = 0;
  panNode.coneOuterGain = 0;
  panNode.orientationX.value = 0;
  panNode.orientationY.value = 0;
  panNode.orientationZ.value = 0;
  panNode.positionX.value = pan;
  panNode.positionY.value = 0;
  panNode.positionZ.value = 0;

  inputNode.connect(delay);
  delay.connect(panNode);
  panNode.connect(bypassNode);
  bypassNode.connect(outputNode);

  return {
    input: inputNode,
    output: outputNode,
    bypass: bypassNode,
    delay: delay,
    detune: detune,
    panNode: panNode
  };
}

function updatePositions(leftVoice, rightVoice, params) {
  leftVoice.panNode.positionX.value = params.positionX * params.width;
  rightVoice.panNode.positionX.value = -params.positionX * params.width;
}