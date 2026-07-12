const namePlaceholders = document.querySelectorAll('.sister-name-placeholder');
namePlaceholders.forEach(el => el.innerText = CONFIG.sisterName);

const nicknamePlaceholder = document.getElementById('gallery-nickname-placeholder');
if (nicknamePlaceholder) nicknamePlaceholder.innerText = CONFIG.sisterNickname;

const endingSalutation = document.getElementById('ending-salutation');
if (endingSalutation) endingSalutation.innerText = `Happy Birthday, ${CONFIG.sisterName}`;

const endingQuote = document.getElementById('ending-climax-quote');
if (endingQuote) endingQuote.innerText = `"${CONFIG.endingQuote}"`;

const musicController = document.getElementById('music-playback-orb');
if (musicController) {
  musicController.setAttribute('tabindex', '0');
  musicController.setAttribute('role', 'button');
  musicController.setAttribute('aria-label', "Toggle background music");
  musicController.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      audioSystem.togglePlay();
    }
  });
}

const scrollPrompt = document.getElementById('intro-scroll-prompt');
if (scrollPrompt) {
  scrollPrompt.setAttribute('tabindex', '0');
  scrollPrompt.setAttribute('role', 'button');
  scrollPrompt.setAttribute('aria-label', "Scroll down to starlight archive");
  scrollPrompt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollToSection('section-timeline');
    }
  });
}

const timelineHook = document.getElementById('timeline-nodes-hook');
if (timelineHook) {
  CONFIG.memories.forEach((mem, idx) => {
    const node = document.createElement('div');
    node.className = `timeline-node`;
    node.innerHTML = `
      <div class="timeline-dot" tabindex="0" role="button" aria-label="Milestone ${mem.date}: ${mem.title}">
        <div class="timeline-dot-inner"></div>
      </div>
      <div class="timeline-card">
        <div class="timeline-header">
          <span class="timeline-date">${mem.date}</span>
          <span class="timeline-title">${mem.title}</span>
        </div>
        <p class="timeline-desc">${mem.desc}</p>
      </div>
    `;
    
    const dot = node.querySelector('.timeline-dot');
    dot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        node.classList.add('revealed-active');
        audioSystem.synthPop();
      }
    });

    timelineHook.appendChild(node);
  });
}

const envelopesHook = document.getElementById('envelopes-wrapper-hook');
if (envelopesHook) {
  CONFIG.letters.forEach((letter) => {
    const envelope = document.createElement('div');
    envelope.className = 'envelope-box';
    envelope.setAttribute('tabindex', '0');
    envelope.setAttribute('role', 'button');
    envelope.setAttribute('aria-label', `Open letter: ${letter.title}`);
    
    envelope.innerHTML = `
      <div class="envelope">
        <div class="envelope-glow-line"></div>
        <div class="envelope-meta">
          <h4 class="envelope-title">${letter.title}</h4>
          <p class="envelope-excerpt">${letter.excerpt}</p>
        </div>
        <div class="envelope-icon">
          <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
        </div>
      </div>
    `;
    
    envelope.addEventListener('click', () => {
      openLetter(letter.title, letter.content);
    });
    
    envelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLetter(letter.title, letter.content);
      }
    });
    
    envelopesHook.appendChild(envelope);
  });
}

const entryOrb = document.getElementById('enter-orb-trigger');
const loadingText = document.getElementById('loader-percent-text');
const enterBtn = document.getElementById('entry-action-btn');

if (entryOrb) {
  entryOrb.setAttribute('tabindex', '0');
  entryOrb.setAttribute('role', 'button');
  entryOrb.setAttribute('aria-label', "Enter starlight universe");
  entryOrb.addEventListener('click', enterUniverse);
  entryOrb.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      enterUniverse();
    }
  });
}

if (enterBtn) {
  enterBtn.addEventListener('click', enterUniverse);
}

function animatePercentage() {
  if (!loadingText) return;
  
  if (prefersReducedMotion) {
    loadingText.innerText = "COSMOS ALIGNED";
    if (enterBtn) enterBtn.classList.add('show');
    return;
  }

  let percent = 0;
  const interval = setInterval(() => {
    percent += Math.floor(Math.random() * 8) + 2;
    if (percent >= 100) {
      percent = 100;
      clearInterval(interval);
      loadingText.innerText = "COSMOS ALIGNED";
      if (enterBtn) enterBtn.classList.add('show');
    } else {
      loadingText.innerText = `CONNECTING memories: ${percent}%`;
    }
  }, 50);
}

animatePercentage();

let entered = false;
function enterUniverse() {
  if (entered) return;
  entered = true;
  
  audioSystem.togglePlay();
  
  const loader = document.getElementById('loader');
  if (loader) {
    loader.classList.add('fade-out');
  }
  
  const playbackOrb = document.getElementById('music-playback-orb');
  if (playbackOrb) {
    playbackOrb.classList.add('visible');
  }
  
  setTimeout(() => {
    if (loader) loader.style.display = 'none';
    runIntroTypewriter();
  }, prefersReducedMotion ? 0 : 1200);
}

const introPhrases = [
  "To the one who makes the world a little brighter just by existing...",
  `${CONFIG.sisterName}, today is a celebration of the day you came into this world.\n\nYou are my rock, my partner in crime, and my sister in every single universe.`,
  "Here is an archive of the memories we've gathered in the starlight.",
  `Scroll down, ${CONFIG.sisterNickname}, and remember...`
];

let phraseIdx = 0;
let charIdx = 0;
const typebox = document.getElementById('typewritten-box');
const pBarFill = document.getElementById('intro-scroll-lock-fill');
const introScrollPrompt = document.getElementById('intro-scroll-prompt');

const totalChars = introPhrases.reduce((acc, str) => acc + str.length, 0);
let charsTypedSoFar = 0;
let typewriterTimeout = null;

function runIntroTypewriter() {
  if (prefersReducedMotion) {
    if (typebox) typebox.innerHTML = introPhrases.join("\n\n");
    if (pBarFill) {
      pBarFill.style.width = "100%";
      pBarFill.classList.add('complete');
    }
    if (introScrollPrompt) introScrollPrompt.classList.add('visible');
    return;
  }

  if (phraseIdx < introPhrases.length) {
    if (typebox) typebox.innerHTML = "";
    charIdx = 0;
    typeNextChar();
  }
}

function typeNextChar() {
  const phrase = introPhrases[phraseIdx];
  if (charIdx < phrase.length) {
    if (typebox) typebox.innerHTML += phrase.charAt(charIdx);
    charIdx++;
    charsTypedSoFar++;
    
    const pct = Math.min((charsTypedSoFar / totalChars) * 100, 100);
    if (pBarFill) pBarFill.style.width = `${pct}%`;
    
    if (charIdx % 3 === 0) {
      audioSystem.synthPop();
    }
    
    typewriterTimeout = setTimeout(typeNextChar, 40);
  } else {
    phraseIdx++;
    if (phraseIdx < introPhrases.length) {
      typewriterTimeout = setTimeout(runIntroTypewriter, 2500);
    } else {
      if (pBarFill) pBarFill.classList.add('complete');
      if (introScrollPrompt) introScrollPrompt.classList.add('visible');
      audioSystem.synthChime(880);
    }
  }
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }
}

const sections = document.querySelectorAll('.section');
const moodGradients = [
  { color1: "#06040a", color2: "#0e0a1b", speed: 1.0 },
  { color1: "#0a0614", color2: "#190821", speed: 0.8 },
  { color1: "#190821", color2: "#2d0a21", speed: 0.8 }, 
  { color1: "#1a0621", color2: "#2a1506", speed: 1.2 }, 
  { color1: "#1e0b1c", color2: "#0d0317", speed: 0.8 }, 
  { color1: "#05020a", color2: "#0d041c", speed: 0.25 }, 
  { color1: "#010103", color2: "#030305", speed: 0.1 }  
];

const observerOptions = {
  root: null,
  threshold: prefersReducedMotion ? 0.1 : 0.35, 
  rootMargin: "0px"
};

let timelineAnimated = false;
function triggerTimelineNodeAnims() {
  if (timelineAnimated) return;
  timelineAnimated = true;
  
  const nodes = document.querySelectorAll('.timeline-node');
  nodes.forEach((n, i) => {
    setTimeout(() => {
      n.classList.add('active');
      n.classList.add('revealed-active');
    }, prefersReducedMotion ? 0 : i * 350);
  });
}

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const idx = Array.from(sections).indexOf(entry.target);
      entry.target.classList.add('active');
      
      document.body.style.setProperty('--bg-color-1', moodGradients[idx].color1);
      document.body.style.setProperty('--bg-color-2', moodGradients[idx].color2);
      starfieldSpeed = moodGradients[idx].speed;

      if (entry.target.id === 'section-gallery') {
        if (typeof triggerMemoryRecoveryAnim === 'function') {
          triggerMemoryRecoveryAnim();
        }
      }
      if (entry.target.id === 'section-timeline') {
        triggerTimelineNodeAnims();
      }
      if (entry.target.id === 'section-ending') {
        audioSystem.synthChime(520);
      }
    }
  });
}, observerOptions);

sections.forEach(sec => sectionObserver.observe(sec));

const vnPlayback = document.getElementById('vn-vinyl-playback');
const vnIcon = document.getElementById('vn-vinyl-label-icon');
const waveformCanvas = document.getElementById('waveform-canvas');
let waveCtx = null;
if (waveformCanvas) {
  waveCtx = waveformCanvas.getContext('2d');
  
  const vinylCover = vnPlayback.querySelector('.vinyl-label img');
  if (vinylCover) {
    vinylCover.src = "assets/comfort-cover.png";
    vinylCover.alt = `Comfort memory cover featuring a cozy vinyl aesthetic`;
  }
}

let waveAnimFrame = null;
let voiceProgress = 0;

const playIconSvg = `<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:#000;"><path d="M8 5v14l11-7z"/></svg>`;
const pauseIconSvg = `<svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:#000;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;

if (vnIcon) vnIcon.innerHTML = playIconSvg;

if (vnPlayback) {
  vnPlayback.setAttribute('tabindex', '0');
  vnPlayback.setAttribute('role', 'button');
  vnPlayback.setAttribute('aria-label', "Play comfort recording voice note");
  
  vnPlayback.addEventListener('click', toggleVoiceNote);
  vnPlayback.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleVoiceNote();
    }
  });
}

function toggleVoiceNote() {
  audioSystem.init();
  
  if (!audioSystem.isVoicePlaying) {
    audioSystem.isVoicePlaying = true;
    vnPlayback.classList.add('playing');
    vnIcon.innerHTML = pauseIconSvg;
    
    if (audioSystem.music) {
      audioSystem.music.volume = 0.15;
    }

    drawWaveform();

    if (CONFIG.voiceNoteUrl && audioSystem.voiceAudio) {
      audioSystem.voiceAudio.play().then(() => {
        audioSystem.voiceAudio.addEventListener('timeupdate', updateVoiceTimer);
        audioSystem.voiceAudio.addEventListener('ended', stopVoicePlayback);
      }).catch(err => {
        console.warn("Local audio voice note file could not play, starting fallback synth tone:", err);
        showSystemToast("Audio play blocked or file not found. Playing starlight synthesis 🌟");
        audioSystem.synthesizeMockVoiceNote(
          (prog) => {
            voiceProgress = prog;
            document.getElementById('vn-duration-display').innerText = `Comfort Tone: ${Math.round(prog*100)}%`;
          },
          () => {
            stopVoicePlayback();
          }
        );
      });
    } else {
      audioSystem.synthesizeMockVoiceNote(
        (prog) => {
          voiceProgress = prog;
          document.getElementById('vn-duration-display').innerText = `Comfort Tone: ${Math.round(prog*100)}%`;
        },
        () => {
          stopVoicePlayback();
        }
      );
    }
  } else {
    stopVoicePlayback();
  }
}

function updateVoiceTimer() {
  if (!audioSystem.voiceAudio) return;
  const curr = formatTime(audioSystem.voiceAudio.currentTime);
  const total = formatTime(audioSystem.voiceAudio.duration || 0);
  document.getElementById('vn-duration-display').innerText = `${curr} / ${total}`;
}

function formatTime(sec) {
  if (isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function stopVoicePlayback() {
  audioSystem.isVoicePlaying = false;
  if (vnPlayback) vnPlayback.classList.remove('playing');
  if (vnIcon) vnIcon.innerHTML = playIconSvg;
  
  if (audioSystem.music) {
    audioSystem.music.volume = 1.0;
  }
  
  if (waveAnimFrame) cancelAnimationFrame(waveAnimFrame);
  if (waveCtx && waveformCanvas) {
    waveCtx.clearRect(0,0, waveformCanvas.width, waveformCanvas.height);
  }
  const durationDisplay = document.getElementById('vn-duration-display');
  if (durationDisplay) durationDisplay.innerText = "0:00 / 0:00";
  
  if (audioSystem.voiceAudio) {
    audioSystem.voiceAudio.pause();
    audioSystem.voiceAudio.currentTime = 0;
  } else {
    audioSystem.stopMockVoiceNote();
  }
}

function drawWaveform() {
  if (!audioSystem.isVoicePlaying) return;
  waveAnimFrame = requestAnimationFrame(drawWaveform);

  if (!waveformCanvas || !waveCtx) return;

  const w = waveformCanvas.width = waveformCanvas.offsetWidth;
  const h = waveformCanvas.height = waveformCanvas.offsetHeight;
  waveCtx.clearRect(0, 0, w, h);

  const barWidth = 3;
  const gap = 2;
  const barCount = Math.floor(w / (barWidth + gap));
  
  waveCtx.fillStyle = "rgba(187, 134, 252, 0.6)";

  if (CONFIG.voiceNoteUrl && audioSystem.voiceAnalyser && audioSystem.hasVoiceAnalyserConnection) {
    const bufferLength = audioSystem.voiceAnalyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    audioSystem.voiceAnalyser.getByteFrequencyData(dataArray);

    for (let i = 0; i < barCount; i++) {
      const valIdx = Math.floor((i / barCount) * bufferLength);
      const val = dataArray[valIdx] || 0;
      const barHeight = (val / 255) * h * 0.8;
      
      waveCtx.fillRect(i * (barWidth + gap), (h - barHeight) / 2, barWidth, barHeight);
    }
  } else {
    const now = Date.now() * 0.01;
    for (let i = 0; i < barCount; i++) {
      const waveVal = Math.sin(i * 0.15 + now) * Math.cos(i * 0.05 + now * 0.5);
      const barHeight = Math.abs(waveVal) * h * 0.6 + 3;
      waveCtx.fillRect(i * (barWidth + gap), (h - barHeight) / 2, barWidth, barHeight);
    }
  }
}

let candlesBlownCount = 0;
let celebrationLoop = null; 
let grandTimeout1 = null;
let grandTimeout2 = null;

const cakeBanners = [
  "Make a wish, then blow the candles...",
  "One candle gone... make it count",
  "Two candles down... feel the magic",
  `HAPPY BIRTHDAY ${CONFIG.sisterName.toUpperCase()} 🎉`
];

document.querySelectorAll('.candle').forEach(candle => {
  candle.setAttribute('tabindex', '0');
  candle.setAttribute('role', 'button');
  candle.setAttribute('aria-label', `Birthday cake candle ${parseInt(candle.dataset.index) + 1}`);
  candle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      blowCandle(candle);
    }
  });
});

function blowCandle(elem) {
  if (elem.classList.contains('blown-out')) return;
  
  elem.classList.add('blown-out');
  candlesBlownCount++;
  
  audioSystem.init();
  audioSystem.synthBlowOut();
  
  const rect = elem.getBoundingClientRect();
  if (typeof spawnCelebrationBurst === 'function') {
    spawnCelebrationBurst(rect.left + 5, rect.top, 25);
  }
  
  const banner = document.getElementById('cake-instruction-banner');
  if (banner) {
    banner.innerText = cakeBanners[candlesBlownCount];
  }
  
  if (candlesBlownCount === 3) {
    triggerGrandCelebration();
  }
}

function triggerGrandCelebration() {
  const widthQuarter = window.innerWidth / 4;
  const heightHalf = window.innerHeight / 2;
  
  
  clearCelebrationTimers();

  grandTimeout1 = setTimeout(() => {
    if (typeof spawnCelebrationBurst === 'function') {
      spawnCelebrationBurst(widthQuarter, heightHalf, 40);
    }
    audioSystem.synthChime(880);
  }, 100);
  
  grandTimeout2 = setTimeout(() => {
    if (typeof spawnCelebrationBurst === 'function') {
      spawnCelebrationBurst(widthQuarter * 3, heightHalf, 40);
    }
    audioSystem.synthChime(1000);
  }, 400);

  celebrationLoop = setInterval(() => {
    if (starfieldSpeed > 0.5 && !prefersReducedMotion) {
      if (typeof spawnCelebrationBurst === 'function') {
        spawnCelebrationBurst(Math.random() * window.innerWidth, Math.random() * window.innerHeight, 10);
      }
    } else {
      clearInterval(celebrationLoop);
      celebrationLoop = null;
    }
  }, 2000);
  
  setTimeout(() => {
    if (celebrationLoop) {
      clearInterval(celebrationLoop);
      celebrationLoop = null;
    }
  }, 10000);
  
  showSystemToast(`HAPPY BIRTHDAY ${CONFIG.sisterName} 🎉💖`);
}

function clearCelebrationTimers() {
  if (celebrationLoop) {
    clearInterval(celebrationLoop);
    celebrationLoop = null;
  }
  if (grandTimeout1) {
    clearTimeout(grandTimeout1);
    grandTimeout1 = null;
  }
  if (grandTimeout2) {
    clearTimeout(grandTimeout2);
    grandTimeout2 = null;
  }
}

const letterModal = document.getElementById('letter-details-modal');
const modalTitle = document.getElementById('modal-letter-title');
const modalBody = document.getElementById('modal-letter-body');

function openLetter(title, content) {
  audioSystem.init();
  audioSystem.synthPop();
  if (modalTitle) modalTitle.innerText = title;
  if (modalBody) modalBody.innerText = content;
  if (letterModal) {
    letterModal.classList.add('open');
    // Shift focus to the close button inside modal for accessibility
    const closeBtn = letterModal.querySelector('.letter-close-btn');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 100);
    }
  }
}

function closeLetter() {
  audioSystem.synthPop();
  if (letterModal) letterModal.classList.remove('open');
}

if (letterModal) {
  letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) closeLetter();
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (letterModal && letterModal.classList.contains('open')) {
      closeLetter();
    }
    if (lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  }
});

let keyStrokeHistory = "";
window.addEventListener('keydown', (e) => {
  keyStrokeHistory += e.key.toUpperCase();
  if (keyStrokeHistory.length > 20) {
    keyStrokeHistory = keyStrokeHistory.slice(-20);
  }
  
  if (keyStrokeHistory.includes(CONFIG.sisterName.toUpperCase())) {
    keyStrokeHistory = ""; 
    showSystemToast("Universe Secret Triggered: Sparkle storm activated! ✨");
    if (typeof spawnCelebrationBurst === 'function') {
      spawnCelebrationBurst(window.innerWidth / 2, window.innerHeight / 2, 70);
    }
  }
});

let touchTimer;
window.addEventListener('touchstart', (e) => {
  if (e.target.closest('.content-box') || e.target.closest('button') || e.target.closest('.polaroid-card') || e.target.closest('[role="button"]')) return;
  
  touchTimer = setTimeout(() => {
    const touch = e.touches[0];
    if (typeof spawnCelebrationBurst === 'function') {
      spawnCelebrationBurst(touch.clientX, touch.clientY, 15);
    }
    showSystemToast(`Easter egg: '${CONFIG.sisterName} is the brightest star in this timeline!' 🌟`);
  }, 1000); 
});

window.addEventListener('touchend', () => {
  clearTimeout(touchTimer);
});

let headerTapCount = 0;
const storyHeader = document.getElementById('story-header');
if (storyHeader) {
  storyHeader.addEventListener('click', () => {
    headerTapCount++;
    audioSystem.synthPop();
    if (headerTapCount === 5) {
      headerTapCount = 0; 
      if (typeof spawnCelebrationBurst === 'function') {
        spawnCelebrationBurst(window.innerWidth / 2, 100, 30);
      }
      showSystemToast(`Starlight Archive Unlocked: ${CONFIG.sisterName} is my favorite human! 💖`);
    }
  });
}

function showSystemToast(msg) {
  const toast = document.getElementById('system-toast-panel');
  if (toast) {
    toast.innerText = msg;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }
}

const replayButton = document.getElementById('replay-experience-action');
if (replayButton) {
  replayButton.addEventListener('click', () => {
    audioSystem.synthChime(900);
    
    stopVoicePlayback();
    clearCelebrationTimers();

    candlesBlownCount = 0;
    document.querySelectorAll('.candle').forEach(c => c.classList.remove('blown-out'));
    
    const banner = document.getElementById('cake-instruction-banner');
    if (banner) {
      banner.innerText = cakeBanners[0];
    }
    
    if (typewriterTimeout) {
      clearTimeout(typewriterTimeout);
      typewriterTimeout = null;
    }

    phraseIdx = 0;
    charIdx = 0;
    charsTypedSoFar = 0;
    if (typebox) typebox.innerHTML = "";
    if (introScrollPrompt) introScrollPrompt.classList.remove('visible');
    if (pBarFill) {
      pBarFill.classList.remove('complete');
      pBarFill.style.width = "0%";
    }
    
    const introSection = document.getElementById('section-intro');
    if (introSection) {
      introSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    setTimeout(runIntroTypewriter, 1000);
  });
}
