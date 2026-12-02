/**
 * ============================================================================
 * 🎵 方案 E：《今天，猫替我值班》· 温暖居家声音引擎 (Web Audio + 真实音轨)
 * ============================================================================
 * - 零外部音频依赖：柔和居家钢琴/八音盒背景乐 + 纸张展开、轻柔猫叫、呼噜声、
 *   物件触碰声、桌布推卡片声、吹蜡烛声。
 * - 智能避让 (Audio Ducking)：播放实况视频或生日语音时轻柔压低背景乐；
 *   点开【荧光棒】时 1.2s 丝滑淡出室内背景乐，将空间彻底交给东安湖现场大合唱。
 */
(function () {
  "use strict";

  class HomeSoundEngine {
    constructor(config) {
      this.config = config || {};
      this.ctx = null;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;
      this.muted = false;
      this.unlocked = false;
      this.bgmRunning = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.customBgmAudio = null;
      this.targetBgmVol = (this.config.music && this.config.music.defaultVolume) || 0.42;
      this.duckedVol = (this.config.music && this.config.music.duckedVolume) || 0.08;
      this.inConcertMode = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        this.unlocked = true;
        return;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.targetBgmVol;
      this.bgmGain.connect(this.masterGain);

      // 柔和的木质客厅混响总线（让舒缓钢琴生日歌更有温度与空气感）
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.34;
      this.reverbNode = this._createRoomReverb(1.9, 2.6);
      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.bgmGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);

      this.unlocked = true;
    }

    _createRoomReverb(durationSec, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * durationSec);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env * 0.45;
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    startBgm() {
      this.init();
      if (this.bgmRunning) return;
      this.bgmRunning = true;

      const bgmUrl = this.config.music && this.config.music.bgmUrl;
      if (bgmUrl) {
        this.customBgmAudio = new Audio(bgmUrl);
        this.customBgmAudio.loop = true;
        this.customBgmAudio.volume = this.muted ? 0 : this.targetBgmVol;
        this.customBgmAudio.play().catch(() => {});
        return;
      }

      // 舒缓毛毡钢琴版《祝你生日快乐》（F 大调 3/4 慢板圆舞曲，约 66 BPM）
      // 完整四句主旋律 + 温暖左手分解和弦 + 两小节呼吸间奏，中音温柔与高八度晶莹交替循环
      const N = {
        F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, C3: 130.81, D3: 146.83, E3: 164.81,
        F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C4: 261.63, D4: 293.66, Eb4: 311.13,
        E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25
      };

      const beat = 0.90; // 舒缓慢板：每拍 0.90s (~66.7 BPM)

      const buildVerse = (octaveUp) => {
        const up = (name) => (octaveUp ? N[name] * 2 : N[name]);
        const melGain = octaveUp ? 0.054 : 0.072;
        const lhGain = octaveUp ? 0.036 : 0.044;

        return [
          // 第 1 句：祝你生日快乐 (C4-C4 | D4 C4 F4 | E4 -)
          [0.0,  up("C4"), 0.65, melGain * 0.85, false],
          [0.68, up("C4"), 0.35, melGain * 0.90, false],
          [1.0,  N.F2,     2.9,  lhGain * 0.95,  true],
          [1.05, N.C3,     2.6,  lhGain * 0.82,  true],
          [1.52, N.A3,     2.2,  lhGain * 0.72,  true],
          [2.05, N.E4,     1.6,  lhGain * 0.56,  true],
          [1.0,  up("D4"), 1.05, melGain,        false],
          [2.0,  up("C4"), 1.0,  melGain * 0.94, false],
          [3.0,  up("F4"), 1.05, melGain * 1.04, false],
          [4.0,  N.C3,     2.9,  lhGain * 0.95,  true],
          [4.06, N.G3,     2.5,  lhGain * 0.78,  true],
          [4.55, N.Bb3,    2.1,  lhGain * 0.68,  true],
          [5.10, N.E3,     1.7,  lhGain * 0.62,  true],
          [4.0,  up("E4"), 2.1,  melGain * 0.96, false],

          // 第 2 句：祝你生日快乐 (C4-C4 | D4 C4 G4 | F4 -)
          [6.05, up("C4"), 0.62, melGain * 0.84, false],
          [6.70, up("C4"), 0.35, melGain * 0.90, false],
          [7.0,  N.G2,     2.9,  lhGain * 0.92,  true],
          [7.06, N.D3,     2.5,  lhGain * 0.78,  true],
          [7.55, N.Bb3,    2.0,  lhGain * 0.68,  true],
          [8.10, N.G3,     1.8,  lhGain * 0.62,  true],
          [7.0,  up("D4"), 1.05, melGain,        false],
          [8.0,  up("C4"), 1.0,  melGain * 0.94, false],
          [9.0,  up("G4"), 1.08, melGain * 1.05, false],
          [10.0, N.F2,     2.9,  lhGain * 0.95,  true],
          [10.06,N.C3,     2.6,  lhGain * 0.80,  true],
          [10.55,N.G3,     2.2,  lhGain * 0.66,  true],
          [11.08,N.A3,     1.8,  lhGain * 0.66,  true],
          [10.0, up("F4"), 2.1,  melGain * 0.96, false],

          // 第 3 句：祝你生日快乐 (C4-C4 | C5 A4 F4 | E4 D4 -)
          [12.05,up("C4"), 0.62, melGain * 0.86, false],
          [12.70,up("C4"), 0.35, melGain * 0.94, false],
          [13.0, N.F2,     2.9,  lhGain * 0.96,  true],
          [13.06,N.C3,     2.6,  lhGain * 0.82,  true],
          [13.55,N.A3,     2.2,  lhGain * 0.74,  true],
          [14.55,N.Eb4,    1.5,  lhGain * 0.52,  true],
          [13.0, up("C5"), 1.12, melGain * 1.12, false],
          [14.0, up("A4"), 1.02, melGain * 1.02, false],
          [15.0, up("F4"), 1.02, melGain * 0.96, false],
          [16.0, N.Bb2,    2.9,  lhGain * 0.94,  true],
          [16.06,N.F3,     2.6,  lhGain * 0.80,  true],
          [16.55,N.A3,     2.2,  lhGain * 0.68,  true],
          [17.10,N.D4,     1.8,  lhGain * 0.56,  true],
          [16.0, up("E4"), 1.02, melGain * 0.96, false],
          [17.0, up("D4"), 2.15, melGain * 0.92, false],

          // 第 4 句：祝你生日快乐 (Bb4-Bb4 | A4 F4 G4 | F4 ---)
          [19.05,up("Bb4"),0.62, melGain * 0.92, false],
          [19.70,up("Bb4"),0.35, melGain * 0.98, false],
          [20.0, N.C3,     2.2,  lhGain * 0.92,  true],
          [20.06,N.F3,     2.0,  lhGain * 0.78,  true],
          [20.55,N.A3,     1.8,  lhGain * 0.68,  true],
          [22.0, N.C3,     1.5,  lhGain * 0.84,  true],
          [22.06,N.G3,     1.4,  lhGain * 0.72,  true],
          [22.32,N.Bb3,    1.2,  lhGain * 0.62,  true],
          [20.0, up("A4"), 1.05, melGain * 1.04, false],
          [21.0, up("F4"), 1.02, melGain * 0.96, false],
          [22.0, up("G4"), 1.08, melGain * 1.00, false],
          [23.0, N.F2,     3.6,  lhGain * 0.96,  true],
          [23.08,N.C3,     3.4,  lhGain * 0.82,  true],
          [23.35,N.G3,     3.1,  lhGain * 0.68,  true],
          [23.65,N.A3,     2.9,  lhGain * 0.68,  true],
          [24.05,N.C4,     2.6,  lhGain * 0.56,  true],
          [23.0, up("F4"), 3.2,  melGain * 1.02, false],

          // 温柔两小节呼吸间奏（Bbmaj7/F -> Fmaj9）
          [26.2, N.F2,     2.6,  lhGain * 0.76,  true],
          [26.32,N.D3,     2.4,  lhGain * 0.64,  true],
          [26.62,N.A3,     2.2,  lhGain * 0.58,  true],
          [27.05,N.C4,     2.0,  lhGain * 0.52,  true],
          [28.4, N.F2,     2.5,  lhGain * 0.74,  true],
          [28.52,N.C3,     2.3,  lhGain * 0.62,  true],
          [28.85,N.A3,     2.1,  lhGain * 0.56,  true]
        ];
      };

      const verseLow = buildVerse(false);
      const verseHigh = buildVerse(true);
      const verseBeats = 30.8;
      let verseCount = 0;

      const scheduleVerse = () => {
        if (!this.bgmRunning || !this.ctx) return;
        if (this.ctx.state !== "running") {
          this.bgmTimer = window.setTimeout(scheduleVerse, 500);
          return;
        }
        const now = this.ctx.currentTime + 0.08;
        const events = verseCount % 2 === 0 ? verseLow : verseHigh;
        verseCount++;

        events.forEach(([bOff, freq, durBeats, vol, isBass]) => {
          const humanJitter = isBass ? 0 : (Math.random() - 0.5) * 0.012;
          const t = now + bOff * beat + humanJitter;
          const durSec = Math.max(0.45, durBeats * beat * 1.28);
          this._playPianoNote(freq, t, durSec, vol, isBass);
        });

        this.bgmTimer = window.setTimeout(scheduleVerse, Math.round(verseBeats * beat * 1000));
      };

      scheduleVerse();
    }

    _playPianoNote(freq, startTime, duration, volume, isBass = false) {
      if (!this.ctx || !this.bgmGain) return;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();
      const osc2Gain = this.ctx.createGain();
      const harmGain = this.ctx.createGain();

      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 1.0008, startTime);
      osc2Gain.gain.value = 0.55;

      harm.type = "sine";
      harm.frequency.setValueAtTime(freq * 2, startTime);
      harmGain.gain.setValueAtTime(isBass ? 0.16 : 0.22, startTime);
      harmGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration * 0.55, 1.1));

      filter.type = "lowpass";
      const startCutoff = isBass ? 920 : Math.min(2200, freq * 3.8);
      const endCutoff = isBass ? 240 : 420;
      filter.frequency.setValueAtTime(startCutoff, startTime);
      filter.frequency.exponentialRampToValueAtTime(endCutoff, startTime + duration);
      filter.Q.value = 0.7;

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume, startTime + (isBass ? 0.028 : 0.018));
      env.gain.exponentialRampToValueAtTime(volume * 0.36, startTime + duration * 0.42);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      harm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(env);

      env.connect(this.bgmGain);
      if (this.reverbSend) env.connect(this.reverbSend);

      osc1.start(startTime);
      osc2.start(startTime);
      harm.start(startTime);
      osc1.stop(startTime + duration + 0.08);
      osc2.stop(startTime + duration + 0.08);
      harm.stop(startTime + duration + 0.08);
    }

    _playFeltNote(freq, startTime, duration, volume, dest) {
      if (!this.ctx || !dest) return;
      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);

      sub.type = "sine";
      sub.frequency.setValueAtTime(freq * 2, startTime);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1150, startTime);
      filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(volume, startTime + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.14;

      osc.connect(filter);
      sub.connect(subGain);
      subGain.connect(filter);
      filter.connect(env);
      env.connect(dest);

      osc.start(startTime);
      sub.start(startTime);
      osc.stop(startTime + duration + 0.05);
      sub.stop(startTime + duration + 0.05);
    }

    setMuted(flag) {
      this.muted = !!flag;
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.06);
      }
      if (this.customBgmAudio) {
        this.customBgmAudio.muted = this.muted;
      }
      return this.muted;
    }

    toggleMute() {
      this.init();
      return this.setMuted(!this.muted);
    }

    duckBgm(isDucked) {
      if (this.inConcertMode) return;
      const target = isDucked ? this.duckedVol : this.targetBgmVol;
      this._rampBgm(target, 0.45);
    }

    fadeOutForConcert() {
      this.inConcertMode = true;
      this._rampBgm(0.0001, 1.15);
    }

    restoreAfterConcert() {
      this.inConcertMode = false;
      this._rampBgm(this.targetBgmVol, 1.0);
    }

    _rampBgm(target, seconds) {
      if (this.bgmGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setValueAtTime(Math.max(0.0001, this.bgmGain.gain.value), now);
        this.bgmGain.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + seconds);
      }
      if (this.customBgmAudio) {
        this.customBgmAudio.volume = Math.max(0, Math.min(1, target));
      }
    }

    /* 纸张展开 / 翻动声 */
    playPaperRustle() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.24);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.42));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(1600, now);
      bandpass.frequency.linearRampToValueAtTime(900, now + 0.22);
      bandpass.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(this.sfxGain);
      noise.start(now);
    }

    /* 轻柔猫叫 chirp：black 偏俏皮清脆，grey 偏慵懒低柔 */
    playMeow(catType) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      const isGrey = catType === "grey";
      const startF = isGrey ? 460 : 620;
      const peakF = isGrey ? 560 : 780;
      const endF = isGrey ? 360 : 510;
      const dur = isGrey ? 0.34 : 0.27;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(peakF, now + dur * 0.35);
      osc.frequency.exponentialRampToValueAtTime(endF, now + dur);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(isGrey ? 850 : 1200, now);
      filter.Q.value = 2.0;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    /* 物件点击微声效 */
    playPropPop(propId) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      if (propId === "yogurt") {
        // 轻脆的小杯轻碰声
        this._playFeltNote(659.25, now, 0.28, 0.12, this.sfxGain);
        this._playFeltNote(880.0, now + 0.06, 0.32, 0.09, this.sfxGain);
      } else if (propId === "apron") {
        // 柔软布料展开 + 温暖中音
        this.playPaperRustle();
        this._playFeltNote(440.0, now + 0.03, 0.35, 0.09, this.sfxGain);
      } else if (propId === "glowstick") {
        // 荧光棒点亮的轻盈双音
        this._playFeltNote(587.33, now, 0.45, 0.1, this.sfxGain);
        this._playFeltNote(880.0, now + 0.09, 0.65, 0.12, this.sfxGain);
      } else {
        this._playFeltNote(523.25, now, 0.3, 0.09, this.sfxGain);
      }
    }

    /* 碎片掉落并收入画框的清脆星光音效 */
    playShardCollect(count) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const base = scale[Math.min(Math.max(0, (count || 1) - 1), scale.length - 1)];
      this._playFeltNote(base, now, 0.42, 0.13, this.sfxGain);
      this._playFeltNote(base * 1.25, now + 0.08, 0.52, 0.11, this.sfxGain);
    }

    /* 6 块碎片拼合成画时的清脆卡扣和弦 */
    playPuzzleSnap(stepIndex) {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      const f = notes[stepIndex % notes.length];
      this._playFeltNote(f, now, 0.36, 0.11, this.sfxGain);
    }

    /* 拼图完成融合瞬间温暖和弦 */
    playPaintingComplete() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [349.23, 440.0, 523.25, 659.25, 783.99].forEach((f, idx) => {
        this._playFeltNote(f, now + idx * 0.06, 1.4, 0.1, this.sfxGain);
      });
    }

    /* 小灰猫把卡片在桌布上扒出来的轻滑声 */
    playCardSlide() {
      this.init();
      if (!this.ctx || this.muted) return;
      this.playPaperRustle();
      const now = this.ctx.currentTime;
      this._playFeltNote(392.0, now + 0.12, 0.45, 0.08, this.sfxGain);
      this._playFeltNote(523.25, now + 0.24, 0.65, 0.1, this.sfxGain);
    }

    /* 温柔的“生日快乐”八音盒短句（作无录音时的伴奏或吹蜡烛庆祝） */
    playBirthdayChime() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [
        [392.0, 0.0, 0.32],   // G4
        [392.0, 0.28, 0.22],  // G4
        [440.0, 0.5, 0.45],   // A4
        [392.0, 0.96, 0.45],  // G4
        [523.25, 1.42, 0.48], // C5
        [493.88, 1.92, 0.9]   // B4
      ];
      notes.forEach(([freq, offset, dur]) => {
        this._playFeltNote(freq, now + offset, dur + 0.35, 0.13, this.sfxGain);
      });
    }

    /* 吹灭小蜡烛声 */
    playCandleBlow() {
      this.init();
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.38);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(620, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      noise.connect(lp);
      lp.connect(gain);
      gain.connect(this.sfxGain);
      noise.start(now);

      setTimeout(() => this.playBirthdayChime(), 260);
    }
  }

  window.HomeSoundEngine = HomeSoundEngine;
})();
