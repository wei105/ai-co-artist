/**
 * AI Co-Artist — Web Audio API Engine (32-Band Pre-Fader FFT + MP3 Player + Built-in Beat Synth)
 *
 * Audio Routing Graph:
 *   [MP3 BufferSource]  ─┐
 *                        ├──► [sourceBus Gain(1.0)] ──► [AnalyserNode (fftSize=64 => 32 bins)] ──► [masterGainNode] ──► [destination]
 *   [Built-in Beat Bus] ─┘
 *
 * Because AnalyserNode is placed BEFORE masterGainNode, lowering Master Volume or toggling Mute
 * silences speaker output while preserving 100% of the real-time FFT spectrum and u_audio beat reactivity.
 */
(function () {
  "use strict";

  window.AICoArtist = window.AICoArtist || {};

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.sourceBus = null;
      this.analyser = null;
      this.masterGain = null;
      this.noiseBuffer = null;

      // 32-band FFT storage (fftSize = 64 => frequencyBinCount = 32)
      this.freqBins = new Uint8Array(32);
      this.uAudio = 0.0;

      // Master volume & mute state (post-analyser)
      this.masterVolume = 0.75;
      this.isMuted = false;

      // Source mode: 'none' | 'beat' | 'mp3'
      this.activeMode = "none";

      // MP3 AudioBuffer playback state
      this.mp3Buffer = null;
      this.mp3SourceNode = null;
      this.mp3FileName = "";
      this.mp3IsPlaying = false;
      this.mp3StartTime = 0;
      this.mp3PauseOffset = 0;

      // Built-in Beat Synthesizer scheduler state (124 BPM 16-step pattern)
      this.beatIsPlaying = false;
      this.bpm = 124;
      this.currentStep = 0;
      this.nextNoteTime = 0;
      this.schedulerTimer = null;

      this.onStateChange = null;
    }

    /**
     * Lazily initializes AudioContext on user gesture to satisfy browser autoplay policy.
     */
    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        this.sourceBus = this.ctx.createGain();
        this.sourceBus.gain.value = 1.0;

        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64; // frequencyBinCount === 32 bands
        this.analyser.smoothingTimeConstant = 0.52;
        this.analyser.minDecibels = -88;
        this.analyser.maxDecibels = -14;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0.0 : this.masterVolume;

        // Pre-fader FFT wiring: sourceBus -> analyser -> masterGain -> destination
        this.sourceBus.connect(this.analyser);
        this.analyser.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.noiseBuffer = this._createNoiseBuffer();
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    _createNoiseBuffer() {
      const length = Math.floor(this.ctx.sampleRate * 0.4);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2.0 - 1.0;
      }
      return buffer;
    }

    /* =======================================================================
       Post-Analyser Master Volume & Mute Controls
       ======================================================================= */
    setMasterVolume(value) {
      this.masterVolume = Math.max(0.0, Math.min(1.0, Number(value) || 0));
      if (this.masterGain && this.ctx) {
        const target = this.isMuted ? 0.0 : this.masterVolume;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.015);
      }
      this._emitChange();
    }

    toggleMute() {
      this.setMuted(!this.isMuted);
      return this.isMuted;
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        const target = this.isMuted ? 0.0 : this.masterVolume;
        this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.015);
      }
      this._emitChange();
    }

    /* =======================================================================
       Source B: Built-in Electronic Beat Synthesizer (Web Audio Synthesis)
       ======================================================================= */
    toggleBuiltInBeat() {
      if (this.beatIsPlaying) {
        this.stopBuiltInBeat();
      } else {
        this.startBuiltInBeat();
      }
      return this.beatIsPlaying;
    }

    startBuiltInBeat() {
      this.ensureContext();

      // Pause MP3 if playing so audio sources never clash
      if (this.mp3IsPlaying) {
        this._stopMp3Source(true);
      }

      if (this.beatIsPlaying) return;

      this.beatIsPlaying = true;
      this.activeMode = "beat";
      this.currentStep = 0;
      this.nextNoteTime = this.ctx.currentTime + 0.04;

      const lookaheadMs = 25;
      const scheduleAheadSec = 0.12;

      this.schedulerTimer = window.setInterval(() => {
        if (!this.beatIsPlaying || !this.ctx) return;
        while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadSec) {
          this._scheduleBeatStep(this.currentStep, this.nextNoteTime);
          const secondsPer16th = 60.0 / this.bpm / 4.0;
          this.nextNoteTime += secondsPer16th;
          this.currentStep = (this.currentStep + 1) % 16;
        }
      }, lookaheadMs);

      this._emitChange();
    }

    stopBuiltInBeat() {
      this.beatIsPlaying = false;
      if (this.schedulerTimer !== null) {
        window.clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
      if (this.activeMode === "beat") {
        this.activeMode = "none";
      }
      this._emitChange();
    }

    _scheduleBeatStep(step, time) {
      // 4-on-the-floor punchy Kick (steps 0, 4, 8, 12 + syncopated ghost kick on 14)
      if (step % 4 === 0) {
        this._triggerKick(time, 1.0);
      } else if (step === 14) {
        this._triggerKick(time, 0.58);
      }

      // Crisp Clap/Snare on backbeats (steps 4, 12)
      if (step === 4 || step === 12) {
        this._triggerSnare(time, 0.72);
      }

      // 16th-note Hi-Hats (accented off-beats 2, 6, 10, 14)
      if (step % 4 === 2) {
        this._triggerHiHat(time, 0.36, 0.085);
      } else if (step % 2 === 1) {
        this._triggerHiHat(time, 0.16, 0.04);
      }

      // Syncopated Electro Bassline
      const bassNotes = [
        55.0, 0, 55.0, 65.41,
        0, 55.0, 73.42, 0,
        55.0, 0, 82.41, 73.42,
        0, 65.41, 0, 49.0
      ];
      const freq = bassNotes[step];
      if (freq > 0) {
        this._triggerBass(time, freq, 0.11);
      }
    }

    _triggerKick(time, velocity) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";

      osc.frequency.setValueAtTime(160, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.085);
      osc.frequency.exponentialRampToValueAtTime(30, time + 0.24);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.95 * velocity, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.26);

      osc.connect(gain);
      gain.connect(this.sourceBus);

      osc.start(time);
      osc.stop(time + 0.27);
    }

    _triggerSnare(time, velocity) {
      // Filtered noise burst
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1850, time);
      filter.Q.setValueAtTime(0.9, time);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.68 * velocity, time);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.sourceBus);

      noise.start(time);
      noise.stop(time + 0.17);

      // Body snap oscillator
      const snap = this.ctx.createOscillator();
      const snapGain = this.ctx.createGain();
      snap.type = "triangle";
      snap.frequency.setValueAtTime(220, time);
      snap.frequency.exponentialRampToValueAtTime(110, time + 0.06);

      snapGain.gain.setValueAtTime(0.42 * velocity, time);
      snapGain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);

      snap.connect(snapGain);
      snapGain.connect(this.sourceBus);
      snap.start(time);
      snap.stop(time + 0.08);
    }

    _triggerHiHat(time, velocity, duration) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(7200, time);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(velocity, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      noise.connect(hp);
      hp.connect(gain);
      gain.connect(this.sourceBus);

      noise.start(time);
      noise.stop(time + duration + 0.01);
    }

    _triggerBass(time, freq, duration) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, time);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(980, time);
      filter.frequency.exponentialRampToValueAtTime(220, time + duration);
      filter.Q.setValueAtTime(3.2, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.32, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration + 0.03);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sourceBus);

      osc.start(time);
      osc.stop(time + duration + 0.04);
    }

    /* =======================================================================
       Source A: Local MP3 / Audio File Upload & Playback (file:// safe)
       ======================================================================= */
    async loadAudioFile(file) {
      if (!file) return;
      this.ensureContext();

      // Stop built-in beat if active
      if (this.beatIsPlaying) {
        this.stopBuiltInBeat();
      }
      this._stopMp3Source(false);

      const arrayBuffer = await file.arrayBuffer();
      const decodedBuffer = await this.ctx.decodeAudioData(arrayBuffer);

      this.mp3Buffer = decodedBuffer;
      this.mp3FileName = file.name;
      this.mp3PauseOffset = 0;

      this.playMp3();
    }

    playMp3() {
      if (!this.mp3Buffer) return;
      this.ensureContext();

      if (this.beatIsPlaying) {
        this.stopBuiltInBeat();
      }
      this._stopMp3Source(true);

      const source = this.ctx.createBufferSource();
      source.buffer = this.mp3Buffer;
      source.loop = true;
      source.connect(this.sourceBus);

      const offset = this.mp3PauseOffset % this.mp3Buffer.duration;
      source.start(0, offset);

      this.mp3SourceNode = source;
      this.mp3StartTime = this.ctx.currentTime - offset;
      this.mp3IsPlaying = true;
      this.activeMode = "mp3";
      this._emitChange();
    }

    pauseMp3() {
      if (!this.mp3IsPlaying) return;
      this._stopMp3Source(true);
      if (this.activeMode === "mp3") {
        this.activeMode = "none";
      }
      this._emitChange();
    }

    toggleMp3Playback() {
      if (!this.mp3Buffer) return false;
      if (this.mp3IsPlaying) {
        this.pauseMp3();
      } else {
        this.playMp3();
      }
      return this.mp3IsPlaying;
    }

    _stopMp3Source(saveOffset) {
      if (this.mp3SourceNode) {
        if (saveOffset && this.mp3IsPlaying && this.mp3Buffer && this.ctx) {
          this.mp3PauseOffset = (this.ctx.currentTime - this.mp3StartTime) % this.mp3Buffer.duration;
        }
        try {
          this.mp3SourceNode.stop();
          this.mp3SourceNode.disconnect();
        } catch (_) {
          // Ignore if already stopped
        }
        this.mp3SourceNode = null;
      }
      this.mp3IsPlaying = false;
    }

    isPlaying() {
      return this.beatIsPlaying || this.mp3IsPlaying;
    }

    /* =======================================================================
       Real-Time 32-Band FFT Extraction & Normalization to u_audio [0.0, 1.0]
       ======================================================================= */
    update() {
      if (!this.analyser || !this.isPlaying()) {
        // Smooth decay to rest when no source is active
        this.uAudio *= 0.86;
        if (this.uAudio < 0.001) this.uAudio = 0.0;
        for (let i = 0; i < 32; i++) {
          this.freqBins[i] = Math.floor(this.freqBins[i] * 0.82);
        }
        return this.uAudio;
      }

      this.analyser.getByteFrequencyData(this.freqBins);

      // Compute weighted 32-band energy + low-end punch for crisp beat reactivity
      let weightedSum = 0.0;
      let weightTotal = 0.0;
      let bassPeak = 0.0;

      for (let i = 0; i < 32; i++) {
        const norm = this.freqBins[i] / 255.0;
        let w = 1.0;
        if (i < 6) {
          w = 1.65; // Sub & Kick punch bands
          if (norm > bassPeak) bassPeak = norm;
        } else if (i < 16) {
          w = 1.15; // Midrange musical body
        } else {
          w = 0.80; // High-frequency air & hats
        }
        weightedSum += norm * norm * w;
        weightTotal += w;
      }

      const rms = Math.sqrt(weightedSum / weightTotal);
      // Blend RMS energy with bass transient peak and shape dynamic curve
      const rawEnergy = rms * 0.62 + Math.pow(bassPeak, 1.55) * 0.58;
      const shaped = Math.min(1.0, Math.max(0.0, Math.pow(rawEnergy * 1.28, 1.32)));

      // Asymmetric envelope follower: fast attack on beats, musical decay between hits
      const smoothing = shaped > this.uAudio ? 0.54 : 0.17;
      this.uAudio += (shaped - this.uAudio) * smoothing;
      this.uAudio = Math.min(1.0, Math.max(0.0, this.uAudio));

      return this.uAudio;
    }

    /**
     * Renders the 32 FFT frequency bins onto the header spectrum canvas.
     */
    renderSpectrum(canvas) {
      if (!canvas) return;
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      const barCount = 32;
      const step = w / barCount;
      const barW = Math.max(1.5, step - 1.0);

      for (let i = 0; i < barCount; i++) {
        const val = this.freqBins[i] / 255.0;
        const barH = Math.max(1.5, val * (h - 3));
        const x = i * step + 0.5;
        const y = h - barH;

        // Gradient hue shift across the 32 bands (cyan -> violet -> amber)
        const t = i / (barCount - 1);
        const r = Math.round(34 + t * 205);
        const g = Math.round(211 - t * 95 + val * 30);
        const b = Math.round(238 - t * 140);

        ctx2d.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.38 + val * 0.62})`;
        ctx2d.fillRect(x, y, barW, barH);
      }
    }

    _emitChange() {
      if (typeof this.onStateChange === "function") {
        this.onStateChange({
          activeMode: this.activeMode,
          beatIsPlaying: this.beatIsPlaying,
          mp3IsPlaying: this.mp3IsPlaying,
          mp3FileName: this.mp3FileName,
          hasMp3: Boolean(this.mp3Buffer),
          masterVolume: this.masterVolume,
          isMuted: this.isMuted
        });
      }
    }
  }

  window.AICoArtist.AudioEngine = AudioEngine;
})();
