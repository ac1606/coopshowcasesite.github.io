/* ─── Fade-in on scroll ─── */
(function () {
  const els = document.querySelectorAll('.fade-up');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
})();

/* ─── Board logic ─── */
document.addEventListener('DOMContentLoaded', () => {
  const container = document.querySelector('.board-container');
  const canvas = document.getElementById('fluid-bg');
  const ctx = canvas.getContext('2d');

  /* ─── 1. Atomic Particles & Vibrant Pulses ─── */
  let width, height;
  let particles = [];
  const particleCount = 100;
  const logoColors = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#ec4899', '#8b5cf6'];
  
  // Pulse properties (Vibrant & In-Your-Face)
  let pulses = [];
  class Pulse {
    constructor() {
      this.init();
    }
    init() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.r = Math.random() * 500 + 400; // Larger for more coverage
      this.color = logoColors[Math.floor(Math.random() * logoColors.length)];
      this.opacity = 0;
      this.targetOpacity = Math.random() * 0.4 + 0.3; // Much higher opacity
      this.speed = Math.random() * 0.008 + 0.004;
      this.growing = true;
    }
    update() {
      if (this.growing) {
        this.opacity += this.speed;
        if (this.opacity >= this.targetOpacity) this.growing = false;
      } else {
        this.opacity -= this.speed;
        if (this.opacity <= 0) this.init(); 
      }
    }
    draw() {
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r);
      grad.addColorStop(0, this.color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  const initPulses = () => {
    pulses = [];
    for (let i = 0; i < 12; i++) pulses.push(new Pulse()); // More pulses for "in-your-face" color
  };

  const resize = () => {
    width = canvas.width = container.offsetWidth;
    height = canvas.height = container.offsetHeight;
  };

  class Particle {
    constructor() {
      this.init();
    }
    init() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 3 + 1.5;
      this.vx = (Math.random() - 0.5) * 1.2;
      this.vy = (Math.random() - 0.5) * 1.2;
      this.opacity = Math.random();
      this.flickerSpeed = Math.random() * 0.04 + 0.01;
      this.color = logoColors[Math.floor(Math.random() * logoColors.length)];
    }
    update(mouseX, mouseY) {
      this.x += this.vx;
      this.y += this.vy;

      this.opacity += this.flickerSpeed;
      if (this.opacity > 1 || this.opacity < 0.3) this.flickerSpeed *= -1;

      const rect = container.getBoundingClientRect();
      const dx = (mouseX - rect.left) - this.x;
      const dy = (mouseY - rect.top) - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 200) {
        const force = (200 - dist) / 200;
        this.x -= dx * force * 0.15;
        this.y -= dy * force * 0.15;
      }

      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  const initParticles = () => {
    particles = [];
    for (let i = 0; i < particleCount; i++) particles.push(new Particle());
  };

  let mouseX = -1000, mouseY = -1000;
  let rafActive = false;
  
  const animate = () => {
    ctx.clearRect(0, 0, width, height);
    
    pulses.forEach(p => {
      p.update();
      p.draw();
    });

    // Optimized particle connections
    ctx.strokeStyle = 'rgba(59, 111, 212, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i += 2) {
      for (let j = i + 1; j < particles.length; j += 4) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        if (Math.abs(dx) < 100 && Math.abs(dy) < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.update(mouseX, mouseY);
      p.draw();
    });
    requestAnimationFrame(animate);
  };

  window.addEventListener('resize', resize);
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (!rafActive) {
      rafActive = true;
      requestAnimationFrame(() => {
        // 1. Board Tilt
        const xPos = (mouseX / window.innerWidth) - 0.5;
        const yPos = (mouseY / window.innerHeight) - 0.5;
        if (container) {
          container.style.transform = `rotateX(${-yPos * 8}deg) rotateY(${xPos * 8}deg)`;
        }

        // 2. Parallax Floating & Holographic Sheen
        const cards = document.querySelectorAll('.image-card');
        cards.forEach(card => {
          const rect = card.getBoundingClientRect();
          const cardX = (mouseX - rect.left) / rect.width - 0.5;
          const cardY = (mouseY - rect.top) / rect.height - 0.5;

          // Parallax: Shift the card slightly
          card.style.transform = `translateZ(20px) rotateX(${-cardY * 5}deg) rotateY(${cardX * 5}deg)`;

          // Sheen: Move the holographic reflection
          card.style.setProperty('--sheen-x', `${(cardX + 0.5) * 100}%`);
          card.style.setProperty('--sheen-y', `${(cardY + 0.5) * 100}%`);
        });
        rafActive = false;
      });
    }
  });

  resize();
  initPulses();
  initParticles();
  animate();
});


/* ─── Subtle scroll progress bar ─── */
(function () {
  const bar = document.createElement('div');
  bar.id = 'scroll-bar';
  Object.assign(bar.style, {
    position: 'fixed', top: '0', left: '0', height: '3px', width: '0%',
    background: 'linear-gradient(90deg, #3b6fd4, #5c8ef0)',
    zIndex: '9999', transition: 'width .1s linear',
  });
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const pct =
      (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = pct + '%';
  });
})();
