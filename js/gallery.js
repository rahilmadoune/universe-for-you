const herGalleryHook = document.getElementById('gallery-her-cards-hook');
if (herGalleryHook) {
  CONFIG.galleryHer.forEach((pic, idx) => {
    const card = createPolaroidCard(pic, `her-${idx}`);
    herGalleryHook.appendChild(card);
  });
}

const usGalleryHook = document.getElementById('gallery-us-cards-hook');
if (usGalleryHook) {
  CONFIG.galleryUs.forEach((pic, idx) => {
    const card = createPolaroidCard(pic, `us-${idx}`);
    usGalleryHook.appendChild(card);
  });
}

function createPolaroidCard(pic, uniqueId) {
  const card = document.createElement('div');
  card.className = 'polaroid-card';
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View photo: ${pic.caption}`);
  
  let imgTag = '';
  if (pic.src) {
    imgTag = `<img src="${pic.src}" alt="${pic.caption}" class="polaroid-image">`;
  } else {
    imgTag = `
      <div class="img-placeholder">
        <svg viewBox="0 0 24 24">
          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54-1.96-2.36L6.5 17h11l-3.54-4.71z"/>
        </svg>
        <span>[Photo Placeholder]</span>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="scrapbook-tape"></div>
    <div class="polaroid-img-box">
      <div class="memory-reveal-overlay" id="reveal-overlay-${uniqueId}">
        <div class="reveal-loader"></div>
        <div class="reveal-text">memory recovering...</div>
      </div>
      ${imgTag}
    </div>
    <div class="polaroid-caption">${pic.caption}</div>
    <div class="polaroid-card-date">${pic.date}</div>
  `;
  
  card.addEventListener('click', () => {
    openLightbox(pic.src, pic.caption);
  });

  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox(pic.src, pic.caption);
    }
  });

  return card;
}

const polaroidCards = document.querySelectorAll('.polaroid-card');

polaroidCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    if (window.innerWidth <= 480 || prefersReducedMotion) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    
    const angleX = -(y - yc) / 10;
    const angleY = (x - xc) / 10;
    
    card.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg) scale(1.06)`;
  });

  card.addEventListener('mouseleave', () => {
    if (prefersReducedMotion) return;
    card.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
  });
});

let gyroGranted = false;
function requestGyroPermission() {
  if (prefersReducedMotion) return;
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission()
      .then(response => {
        if (response === 'granted') {
          gyroGranted = true;
          window.addEventListener('deviceorientation', handleGyro);
        }
      }).catch(console.error);
  } else {
    window.addEventListener('deviceorientation', handleGyro);
  }
}

function handleGyro(e) {
  if (!e.gamma || !e.beta || prefersReducedMotion) return;
  const rotationY = Math.min(Math.max(e.gamma, -25), 25) / 2;
  const rotationX = Math.min(Math.max(e.beta - 45, -25), 25) / 2;
  
  polaroidCards.forEach(card => {
    card.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
  });
}

const entryBtn = document.getElementById('entry-action-btn');
if (entryBtn) {
  entryBtn.addEventListener('click', requestGyroPermission);
}

let galleryAnimated = false;
function triggerMemoryRecoveryAnim() {
  if (galleryAnimated) return;
  galleryAnimated = true;

  CONFIG.galleryHer.forEach((_, idx) => {
    recoverCard(`her-${idx}`, idx * 450);
  });
  CONFIG.galleryUs.forEach((_, idx) => {
    recoverCard(`us-${idx}`, (idx + 4) * 450);
  });
}

function recoverCard(id, delay) {
  const overlay = document.getElementById(`reveal-overlay-${id}`);
  if (!overlay) return;
  
  setTimeout(() => {
    overlay.classList.add('fade-out');
    const img = overlay.nextElementSibling;
    if (img && img.tagName === 'IMG') {
      img.classList.add('recovered');
    }
    audioSystem.synthPop();
  }, delay);
}

const lightbox = document.getElementById('lightbox-image-viewer');
const lightboxImg = document.getElementById('lightbox-zoom-img');
const lightboxCaption = document.getElementById('lightbox-zoom-caption');

function openLightbox(src, caption) {
  audioSystem.init();
  audioSystem.synthPop();
  
  if (src) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Memory Image";
    lightboxImg.style.display = 'block';
  } else {
    lightboxImg.style.display = 'none';
  }

  lightboxCaption.innerText = caption;
  lightbox.classList.add('open');
  
  const closeBtn = lightbox.querySelector('.lightbox-close-btn');
  if (closeBtn) {
    setTimeout(() => closeBtn.focus(), 100);
  }
}

function closeLightbox() {
  audioSystem.synthPop();
  lightbox.classList.remove('open');
}

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.closest('.lightbox-close-btn')) {
    closeLightbox();
  }
});
