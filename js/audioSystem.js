class CosmicAudioEngine {
  constructor() {
    this.ctx = null;
    this.music = null;
    this.musicSource = null;
    this.analyser = null;
    this.isMuted = true;
    
    this.vinylNode = null;
    this.humNode = null;
    
    this.voiceAudio = null;
    this.voiceAnalyser = null;
    this.isVoicePlaying = false;
    this.hasAnalyserConnection = false;
    this.hasVoiceAnalyserConnection = false;
  }

  init() {
    if (this.ctx) return;
    
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    
    this.music = new Audio();
    this.music.src = CONFIG.musicUrl;
    this.music.loop = true;
    
    this.music.onerror = () => {
      console.warn("Failed to load background music from:", CONFIG.musicUrl);
      if (typeof showSystemToast === 'function') {
        showSystemToast("Background music file not found. Synthesizer mode activated! 🌟");
      }
    };
    
    if (CONFIG.musicUrl.startsWith('http://') || CONFIG.musicUrl.startsWith('https://')) {
      this.music.crossOrigin = "anonymous";
    }

    try {
      this.musicSource = this.ctx.createMediaElementSource(this.music);
      this.musicSource.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.hasAnalyserConnection = true;
    } catch (e) {
      console.warn("Web Audio context routing failed for music (common in local file:// browser restrictions). Falling back to direct audio rendering.");
      this.hasAnalyserConnection = false;
    }

    if (CONFIG.voiceNoteUrl) {
      this.voiceAudio = new Audio();
      this.voiceAudio.src = CONFIG.voiceNoteUrl;
      
      this.voiceAudio.onerror = () => {
        console.warn("Failed to load voice note audio from:", CONFIG.voiceNoteUrl);
      };

      if (CONFIG.voiceNoteUrl.startsWith('http://') || CONFIG.voiceNoteUrl.startsWith('https://')) {
        this.voiceAudio.crossOrigin = "anonymous";
      }
      
      try {
        this.voiceAnalyser = this.ctx.createAnalyser();
        this.voiceAnalyser.fftSize = 128;
        const voiceSource = this.ctx.createMediaElementSource(this.voiceAudio);
        voiceSource.connect(this.voiceAnalyser);
        this.voiceAnalyser.connect(this.ctx.destination);
        this.hasVoiceAnalyserConnection = true;
      } catch(e) {
        console.warn("Web Audio context routing failed for voice note (common in local file:// browser restrictions).");
        this.hasVoiceAnalyserConnection = false;
      }
    }
  }

  togglePlay() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isMuted) {
      this.music.play()
        .then(() => {
          this.startAmbientLoom();
          this.isMuted = false;
          document.getElementById('music-tag').innerText = "MUSIC ON";
          toggleBars(true);
        })
        .catch(err => {
          console.warn("Music play blocked or file not found. Starting synthesis loop:", err);
          this.startAmbientLoom();
          this.isMuted = false;
          document.getElementById('music-tag').innerText = "SYNTH MODE";
          toggleBars(true);
          if (typeof showSystemToast === 'function') {
            showSystemToast("Audio play blocked or file missing. Playing starlight synth! 🌟");
          }
        });
    } else {
      this.music.pause();
      this.stopAmbientLoom();
      this.isMuted = true;
      document.getElementById('music-tag').innerText = "MUSIC OFF";
      toggleBars(false);
    }
    this.synthChime(600);
  }

  synthChime(freq = 880) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 1.5, now);
    
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.5);
    osc2.stop(now + 1.5);
  }

  synthPop() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.08);
    
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.08);
  }

  synthBlowOut() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 1.2);
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    noise.start(now);
    noise.stop(now + 1.2);
  }

  startAmbientLoom() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    this.humNode = this.ctx.createOscillator();
    this.humNode.type = "triangle";
    this.humNode.frequency.setValueAtTime(55, now);
    
    const humGain = this.ctx.createGain();
    humGain.gain.setValueAtTime(0.015, now);
    
    this.humNode.connect(humGain);
    humGain.connect(this.ctx.destination);
    this.humNode.start(now);
    
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      if (Math.random() < 0.0001) {
        data[i] = Math.random() * 0.3 - 0.15;
      } else {
        data[i] = 0;
      }
    }
    
    this.vinylNode = this.ctx.createBufferSource();
    this.vinylNode.buffer = buffer;
    this.vinylNode.loop = true;
    
    const vinylFilter = this.ctx.createBiquadFilter();
    vinylFilter.type = "bandpass";
    vinylFilter.frequency.setValueAtTime(1000, now);
    
    const vinylGain = this.ctx.createGain();
    vinylGain.gain.setValueAtTime(0.03, now);
    
    this.vinylNode.connect(vinylFilter);
    vinylFilter.connect(vinylGain);
    vinylGain.connect(this.ctx.destination);
    
    this.vinylNode.start(now);
  }

  stopAmbientLoom() {
    if (this.humNode) {
      try { this.humNode.stop(); } catch(e){}
      this.humNode = null;
    }
    if (this.vinylNode) {
      try { this.vinylNode.stop(); } catch(e){}
      this.vinylNode = null;
    }
  }

  synthesizeMockVoiceNote(onProgress, onDone) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const chords = [
      [220, 277, 329, 440], 
      [246, 293, 369, 493], 
      [196, 246, 293, 392], 
      [220, 277, 329, 440]  
    ];
    
    const duration = 12; 
    let elapsed = 0;
    
    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.0, now);
    gainNode.gain.linearRampToValueAtTime(0.04, now + 1.5);
    gainNode.gain.setValueAtTime(0.04, now + duration - 2);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    gainNode.connect(this.ctx.destination);
    
    const oscillators = [];
    
    chords.forEach((chord, chordIdx) => {
      const chordTime = now + (chordIdx * 3);
      chord.forEach(freq => {
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, chordTime);
        osc.detune.setValueAtTime(Math.random() * 10 - 5, chordTime);
        
        const oscGain = this.ctx.createGain();
        oscGain.gain.setValueAtTime(0.0, chordTime);
        oscGain.gain.linearRampToValueAtTime(0.15, chordTime + 0.5);
        oscGain.gain.setValueAtTime(0.15, chordTime + 2.5);
        oscGain.gain.linearRampToValueAtTime(0.0, chordTime + 3);
        
        osc.connect(oscGain);
        oscGain.connect(gainNode);
        osc.start(chordTime);
        osc.stop(chordTime + 3.1);
        oscillators.push(osc);
      });
    });
    
    const interval = setInterval(() => {
      elapsed += 0.2;
      if (elapsed >= duration) {
        clearInterval(interval);
        onDone();
      } else {
        onProgress(elapsed / duration);
      }
    }, 200);

    this.mockOscillators = oscillators;
    this.mockInterval = interval;
  }

  stopMockVoiceNote() {
    if (this.mockOscillators) {
      this.mockOscillators.forEach(osc => {
        try { osc.stop(); } catch(oscErr){}
      });
      this.mockOscillators = null;
    }
    if (this.mockInterval) {
      clearInterval(this.mockInterval);
      this.mockInterval = null;
    }
  }

  getMusicEnergy() {
    if (this.isMuted) return 0;
    
    if (this.analyser && this.hasAnalyserConnection) {
      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      this.analyser.getByteFrequencyData(dataArray);
      
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const avg = sum / bufferLength;
      if (avg > 0.1) return avg;
    }
    
    return Math.abs(Math.sin(Date.now() * 0.005)) * 12 + 2;
  }
}

const audioSystem = new CosmicAudioEngine();

function toggleBars(play) {
  document.querySelectorAll('.v-bar').forEach(b => {
    if (play) b.classList.add('animate');
    else b.classList.remove('animate');
  });
}
