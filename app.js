document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initThemeToggle();
  initMobileMenu();
  initScrollReveal();
  initMagneticButtons();
  init3DSphere();
});

/* ==========================================
   1. NAVBAR SCROLL EFFECT
   ========================================== */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  // Initial check
  handleScroll();
}

/* ==========================================
   2. LIGHT/DARK THEME TOGGLE
   ========================================== */
function initThemeToggle() {
  const themeToggle = document.querySelector('.theme-toggle-btn');
  if (!themeToggle) return;

  const themeIcon = themeToggle.querySelector('.material-symbols-outlined');
  const root = document.documentElement;

  // Check saved preference or default to dark
  const savedTheme = localStorage.getItem('theme') || 'dark';
  
  if (savedTheme === 'light') {
    root.classList.add('light');
    if (themeIcon) {
      themeIcon.textContent = 'dark_mode';
    }
  } else {
    root.classList.remove('light');
    if (themeIcon) {
      themeIcon.textContent = 'light_mode';
    }
  }

  themeToggle.addEventListener('click', () => {
    root.classList.toggle('light');
    const isLight = root.classList.contains('light');
    
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    
    if (themeIcon) {
      themeIcon.textContent = isLight ? 'dark_mode' : 'light_mode';
    }

    // Force redraw for the canvas theme change
    window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme: isLight ? 'light' : 'dark' } }));
  });
}

/* ==========================================
   3. MOBILE NAVIGATION MENU
   ========================================== */
function initMobileMenu() {
  const mobileToggle = document.querySelector('.mobile-toggle-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!mobileToggle || !mobileNav) return;

  const toggleIcon = mobileToggle.querySelector('.material-symbols-outlined');

  mobileToggle.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    const isOpen = mobileNav.classList.contains('open');
    
    if (toggleIcon) {
      toggleIcon.textContent = isOpen ? 'close' : 'menu';
    }

    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu when clicking links
  const links = mobileNav.querySelectorAll('.mobile-nav-link');
  links.forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      if (toggleIcon) toggleIcon.textContent = 'menu';
      document.body.style.overflow = '';
    });
  });
}

/* ==========================================
   4. SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================== */
function initScrollReveal() {
  // Check if reduced motion is preferred
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    // Instantly show all reveal elements
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
    return;
  }

  const revealElements = document.querySelectorAll('.reveal');
  
  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Reveal only once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

/* ==========================================
   5. MAGNETIC BUTTONS EFFECT
   ========================================== */
function initMagneticButtons() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const magneticBtns = document.querySelectorAll('.btn');

  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const bound = btn.getBoundingClientRect();
      // Mouse position relative to button center
      const mouseX = e.clientX - bound.left - bound.width / 2;
      const mouseY = e.clientY - bound.top - bound.height / 2;
      
      // Pull strength coefficient
      const pull = 0.35;
      
      // Translate the button
      btn.style.transform = `translate(${mouseX * pull}px, ${mouseY * pull}px) scale(1.02)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ==========================================
   6. INTERACTIVE 3D DATA SPHERE (CANVAS)
   ========================================== */
function init3DSphere() {
  const canvas = document.getElementById('sphereCanvas');
  const container = document.querySelector('.sphere-canvas-container');
  if (!canvas || !container) return;

  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;
  
  let centerX = width / 2;
  let centerY = height / 2;
  
  // Adaptive sphere size based on container size
  let sphereRadius = Math.min(width, height) * 0.32;
  
  let mouse = { x: null, y: null, active: false };
  
  // Track system preference for reduced motion
  let prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // Listen for changes in media query
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
    prefersReduced = e.matches;
  });

  // Track colors dynamically based on CSS Variables
  let primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
  let onSurfaceColor = getComputedStyle(document.documentElement).getPropertyValue('--on-surface').trim();
  
  window.addEventListener('themechanged', () => {
    primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
    onSurfaceColor = getComputedStyle(document.documentElement).getPropertyValue('--on-surface').trim();
  });

  // Setup Particles
  const PARTICLE_COUNT = 150;
  const particles = [];
  
  class Particle {
    constructor(index) {
      // Golden Spiral distribution on sphere surface (Fibonacci Sphere)
      const phi = Math.acos(-1 + (2 * index) / PARTICLE_COUNT);
      const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi;
      
      this.x = sphereRadius * Math.sin(phi) * Math.cos(theta);
      this.y = sphereRadius * Math.sin(phi) * Math.sin(theta);
      this.z = sphereRadius * Math.cos(phi);
      
      this.baseX = this.x;
      this.baseY = this.y;
      this.baseZ = this.z;
      
      this.radius = 1.5 + Math.random() * 2;
      this.connections = [];
    }
    
    rotate(angleX, angleY, angleZ) {
      // Rotate Y
      let cosY = Math.cos(angleY);
      let sinY = Math.sin(angleY);
      let x1 = this.x * cosY - this.z * sinY;
      let z1 = this.z * cosY + this.x * sinY;
      
      // Rotate X
      let cosX = Math.cos(angleX);
      let sinX = Math.sin(angleX);
      let y1 = this.y * cosX - z1 * sinX;
      let z2 = z1 * cosX + this.y * sinX;
      
      // Rotate Z
      let cosZ = Math.cos(angleZ);
      let sinZ = Math.sin(angleZ);
      this.x = x1 * cosZ - y1 * sinZ;
      this.y = y1 * cosZ + x1 * sinZ;
      this.z = z2;
    }
  }

  // Initialize Particles
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle(i));
  }

  // Camera Settings
  const focalLength = 320;
  const cameraDistance = 350;

  // Rotation speeds
  let baseRotationX = 0.0015;
  let baseRotationY = 0.002;
  let baseRotationZ = 0.0008;

  // Interactive offsets (smooth transitions)
  let rotXOffset = 0;
  let rotYOffset = 0;
  let targetRotXOffset = 0;
  let targetRotYOffset = 0;

  // Track Mouse Event
  container.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
    
    // Set custom CSS properties for hover glow backdrops
    container.style.setProperty('--mouse-x', `${(mouse.x / width) * 100}%`);
    container.style.setProperty('--mouse-y', `${(mouse.y / height) * 100}%`);
    
    // Rotate sphere towards mouse
    if (!prefersReduced) {
      targetRotYOffset = ((mouse.x - centerX) / centerX) * 0.015;
      targetRotXOffset = -((mouse.y - centerY) / centerY) * 0.015;
    }
  });

  container.addEventListener('mouseleave', () => {
    mouse.active = false;
    targetRotXOffset = 0;
    targetRotYOffset = 0;
  });

  // Handle Resize
  window.addEventListener('resize', () => {
    width = canvas.width = container.clientWidth;
    height = canvas.height = container.clientHeight;
    centerX = width / 2;
    centerY = height / 2;
    sphereRadius = Math.min(width, height) * 0.32;
    
    // Reset base positions of particles
    particles.forEach((p, index) => {
      const phi = Math.acos(-1 + (2 * index) / PARTICLE_COUNT);
      const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi;
      p.x = p.baseX = sphereRadius * Math.sin(phi) * Math.cos(theta);
      p.y = p.baseY = sphereRadius * Math.sin(phi) * Math.sin(theta);
      p.z = p.baseZ = sphereRadius * Math.cos(phi);
    });
  });

  // Animation Loop
  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    // Easing for rotation offset based on mouse
    rotXOffset += (targetRotXOffset - rotXOffset) * 0.08;
    rotYOffset += (targetRotYOffset - rotYOffset) * 0.08;
    
    // Determine dynamic speed
    const stepX = prefersReduced ? 0.0003 : (baseRotationX + rotXOffset);
    const stepY = prefersReduced ? 0.0004 : (baseRotationY + rotYOffset);
    const stepZ = prefersReduced ? 0.0001 : baseRotationZ;

    // Projection & Rotation step
    const projectedParticles = [];

    particles.forEach(p => {
      p.rotate(stepX, stepY, stepZ);

      const scale = focalLength / (cameraDistance + p.z);
      const projX = centerX + p.x * scale;
      const projY = centerY + p.y * scale;

      projectedParticles.push({
        x: projX,
        y: projY,
        z: p.z,
        scale: scale,
        particle: p
      });
    });

    // Draw Constellation Lines (skip or reduce if prefers-reduced-motion to keep interface smooth)
    const lineThreshold = prefersReduced ? 55 : 75;

    for (let i = 0; i < projectedParticles.length; i++) {
      const p1 = projectedParticles[i];
      let linesDrawn = 0;

      for (let j = i + 1; j < projectedParticles.length; j++) {
        // Only draw up to 4 lines per particle to keep drawing fast and clean
        if (linesDrawn > 3) break;

        const p2 = projectedParticles[j];
        
        // Calculate 3D distance between nodes
        const dx = p1.particle.x - p2.particle.x;
        const dy = p1.particle.y - p2.particle.y;
        const dz = p1.particle.z - p2.particle.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        if (dist < lineThreshold) {
          linesDrawn++;
          // Fade based on z-depth and 3D distance
          const depthAlpha = (p1.z + p2.z) / (2 * sphereRadius); // -1 to 1
          const normalizedDepth = (depthAlpha + 1) / 2; // 0 to 1
          const distFade = 1 - (dist / lineThreshold);
          
          const alpha = normalizedDepth * distFade * (prefersReduced ? 0.08 : 0.15);
          
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 0.5 * p1.scale;
          ctx.globalAlpha = alpha;
          ctx.stroke();
        }
      }
    }

    // Reset global alpha
    ctx.globalAlpha = 1.0;

    // Draw Nodes and Mouse Interaction
    projectedParticles.forEach(p => {
      let nodeX = p.x;
      let nodeY = p.y;

      // Mouse gravity ripple
      if (mouse.active && !prefersReduced) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        if (dist < 100) {
          const force = (100 - dist) / 100;
          // Magnet effect: pull node slightly towards cursor
          nodeX += dx * force * 0.18;
          nodeY += dy * force * 0.18;

          // Draw connection to cursor
          ctx.beginPath();
          ctx.moveTo(nodeX, nodeY);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 0.5;
          ctx.globalAlpha = force * 0.2;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }
      }

      // Draw particle dot
      const depthAlpha = (p.z + sphereRadius) / (2 * sphereRadius);
      const alpha = 0.15 + depthAlpha * 0.85;

      ctx.beginPath();
      ctx.arc(nodeX, nodeY, p.particle.radius * p.scale, 0, Math.PI * 2);
      ctx.fillStyle = alpha > 0.5 ? primaryColor : onSurfaceColor;
      ctx.globalAlpha = alpha;
      ctx.fill();
      ctx.globalAlpha = 1.0;
    });

    requestAnimationFrame(animate);
  }

  // Start loop
  animate();
}
