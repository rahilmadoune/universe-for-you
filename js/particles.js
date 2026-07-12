const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.getElementById('starfield-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let starfieldSpeed = 1.0; 
let maxParticlesCount = prefersReducedMotion ? 0 : 120;
let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

let lastFrameTime = performance.now();
let fpsHistory = [];
let isPerformanceReduced = false;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

class CosmicParticle {
  constructor(type = "dust") {
    this.type = type; 
    this.reset();
    this.y = Math.random() * height; 
  }

  reset() {
    this.x = Math.random() * width;
    this.y = -10;
    this.size = Math.random() * 3 + 1;
    this.speedX = Math.random() * 0.4 - 0.2;
    this.speedY = Math.random() * 0.8 + 0.2;
    this.opacity = Math.random() * 0.6 + 0.1;
    this.color = "#ffffff";
    this.angle = Math.random() * Math.PI * 2;
    this.spin = Math.random() * 0.02 - 0.01;
    this.glow = 0;
    this.flop = 0;

    if (this.type === "star") {
      this.y = Math.random() * height;
      this.speedX = Math.random() * 0.04 - 0.02;
      this.speedY = Math.random() * 0.06 + 0.02;
      this.size = Math.random() * 1.5 + 0.5;
      this.color = ["#e5c158", "#ffffff", "#bb86fc", "#f08ea7"][Math.floor(Math.random() * 4)];
    } else if (this.type === "heart") {
      this.size = Math.random() * 8 + 4;
      this.speedY = Math.random() * 0.5 + 0.3;
      this.color = ["#f08ea7", "#ff4d6d", "#ff85a1"][Math.floor(Math.random() * 3)];
    } else if (this.type === "petal") {
      this.size = Math.random() * 10 + 6;
      this.speedX = Math.random() * 0.3 - 0.1;
      this.speedY = Math.random() * 0.7 + 0.4;
      this.color = ["#ffccd5", "#ffb3c1", "#f08ea7"][Math.floor(Math.random() * 3)];
    } else if (this.type === "butterfly") {
      this.size = Math.random() * 8 + 4;
      this.speedX = Math.random() * 0.6 - 0.3;
      this.speedY = Math.random() * 0.6 + 0.4;
      this.color = "#bb86fc";
      this.spin = 0.05;
    }
  }

  update() {
    this.y += this.speedY * starfieldSpeed;
    this.x += this.speedX * starfieldSpeed;
    this.angle += this.spin;
    this.flop += 0.15;

    if (this.y > height + 20) {
      if (this.type === "celebration-spark") return false;
      this.reset();
    }
    if (this.x < -20 || this.x > width + 20) {
      this.x = Math.random() * width;
    }
    return true;
  }

  draw() {
    ctx.save();
    
    if (this.type === "star") {
      const reactiveFactor = audioSystem.getMusicEnergy() * 0.05;
      ctx.globalAlpha = Math.min(this.opacity + (reactiveFactor * 0.2), 1.0);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size + (reactiveFactor * 0.3), 0, Math.PI * 2);
      ctx.fill();
    } 
    else if (this.type === "dust") {
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
    else if (this.type === "heart") {
      drawHeartShape(this.x, this.y, this.size, this.opacity, this.color);
    }
    else if (this.type === "petal") {
      drawPetalShape(this.x, this.y, this.size, this.angle, this.opacity, this.color);
    }
    else if (this.type === "butterfly") {
      drawButterflyShape(this.x, this.y, this.size, this.flop, this.angle, this.opacity, this.color);
    }
    else if (this.type === "celebration-spark") {
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawHeartShape(x, y, size, opacity, color) {
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + size / 4);
  ctx.quadraticCurveTo(x, y, x + size / 2, y);
  ctx.quadraticCurveTo(x + size, y, x + size, y + size / 3);
  ctx.quadraticCurveTo(x + size, y + size * 2/3, x, y + size * 1.15);
  ctx.quadraticCurveTo(x - size, y + size * 2/3, x - size, y + size / 3);
  ctx.quadraticCurveTo(x - size, y, x - size / 2, y);
  ctx.quadraticCurveTo(x, y, x, y + size / 4);
  ctx.closePath();
  ctx.fill();
}

function drawPetalShape(x, y, size, angle, opacity, color) {
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  const endX = x + Math.cos(angle) * size;
  const endY = y + Math.sin(angle) * size;
  const cpX1 = x + Math.cos(angle - Math.PI / 4) * (size * 0.6);
  const cpY1 = y + Math.sin(angle - Math.PI / 4) * (size * 0.6);
  const cpX2 = x + Math.cos(angle + Math.PI / 4) * (size * 0.6);
  const cpY2 = y + Math.sin(angle + Math.PI / 4) * (size * 0.6);
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(cpX1, cpY1, endX, endY);
  ctx.quadraticCurveTo(cpX2, cpY2, x, y);
  ctx.closePath();
  ctx.fill();
}

function drawButterflyShape(x, y, size, flop, angle, opacity, color) {
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.rotate(angle);
  
  const wingW = size * (0.4 + 0.4 * Math.sin(flop));
  ctx.beginPath();
  ctx.ellipse(-wingW, -size / 2, wingW, size, -Math.PI / 6, 0, Math.PI * 2);
  ctx.ellipse(-wingW / 1.5, size / 2, wingW / 1.2, size / 1.5, Math.PI / 6, 0, Math.PI * 2);
  ctx.ellipse(wingW, -size / 2, wingW, size, Math.PI / 6, 0, Math.PI * 2);
  ctx.ellipse(wingW / 1.5, size / 2, wingW / 1.2, size / 1.5, -Math.PI / 6, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function initParticles() {
  if (prefersReducedMotion) return;
  particles = [];
  for (let i = 0; i < maxParticlesCount; i++) {
    const type = i < 40 ? "star" : (i < 80 ? "dust" : (i < 95 ? "heart" : "petal"));
    particles.push(new CosmicParticle(type));
  }
}

function spawnCelebrationBurst(x, y, count = 30) {
  audioSystem.synthChime(800);
  if (prefersReducedMotion) return;
  
  const types = ["heart", "petal", "butterfly", "celebration-spark"];
  const colors = ["#f08ea7", "#bb86fc", "#e5c158", "#ffffff"];
  
  for (let i = 0; i < count; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const p = new CosmicParticle(type);
    p.x = x;
    p.y = y;
    const speed = Math.random() * 4 + 1.5;
    const angle = Math.random() * Math.PI * 2;
    p.speedX = Math.cos(angle) * speed;
    p.speedY = Math.sin(angle) * speed;
    p.size = Math.random() * 8 + 4;
    p.color = colors[Math.floor(Math.random() * colors.length)];
    p.opacity = 1.0;
    particles.push(p);
  }
}

function animateCosmos(time) {
  if (prefersReducedMotion) {
    ctx.clearRect(0, 0, width, height);
    return;
  }

  const delta = time - lastFrameTime;
  lastFrameTime = time;
  
  fpsHistory.push(1000 / delta);
  if (fpsHistory.length > 60) {
    fpsHistory.shift();
    const avgFps = fpsHistory.reduce((a,b)=>a+b, 0) / fpsHistory.length;
    
    if (avgFps < 35 && !isPerformanceReduced) {
      isPerformanceReduced = true;
      maxParticlesCount = 60;
      particles = particles.slice(0, 60);
      document.body.style.setProperty('--scroll-blur', '0px'); 
    }
  }

  ctx.clearRect(0, 0, width, height);

  particles = particles.filter(p => {
    const keep = p.update();
    if (keep) p.draw();
    return keep;
  });

  while (particles.filter(p => p.type !== "celebration-spark").length < maxParticlesCount) {
    const type = Math.random() < 0.4 ? "star" : (Math.random() < 0.8 ? "dust" : "heart");
    particles.push(new CosmicParticle(type));
  }

  requestAnimationFrame(animateCosmos);
}

initParticles();
requestAnimationFrame(animateCosmos);

// Click Ripples System
const rippleCanvas = document.getElementById('ripple-canvas');
const rCtx = rippleCanvas.getContext('2d');
let ripples = [];

window.addEventListener('resize', () => {
  rippleCanvas.width = window.innerWidth;
  rippleCanvas.height = window.innerHeight;
});
rippleCanvas.width = window.innerWidth;
rippleCanvas.height = window.innerHeight;

class VisualRipple {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 2;
    this.maxRadius = Math.random() * 40 + 30;
    this.opacity = 0.5;
    this.speed = Math.random() * 2 + 2;
  }
  update() {
    this.radius += this.speed;
    this.opacity -= 0.015;
    return this.opacity > 0;
  }
  draw() {
    rCtx.save();
    rCtx.globalAlpha = this.opacity;
    rCtx.strokeStyle = "rgba(255, 142, 167, 0.8)";
    rCtx.lineWidth = 1.5;
    rCtx.beginPath();
    rCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    rCtx.stroke();
    rCtx.restore();
  }
}

window.addEventListener('click', (e) => {
  if (prefersReducedMotion) return;
  if (e.target.closest('button') || e.target.closest('a') || e.target.closest('[role="button"]')) return;
  ripples.push(new VisualRipple(e.clientX, e.clientY));
});

function drawRipples() {
  if (prefersReducedMotion) {
    rCtx.clearRect(0,0, rippleCanvas.width, rippleCanvas.height);
    return;
  }
  
  rCtx.clearRect(0,0, rippleCanvas.width, rippleCanvas.height);
  ripples = ripples.filter(r => {
    const keep = r.update();
    if (keep) r.draw();
    return keep;
  });
  requestAnimationFrame(drawRipples);
}
requestAnimationFrame(drawRipples);