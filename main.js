import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// 1. Smooth Scroll (Lenis)
const lenis = new Lenis({
  duration: 1.5,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});

// Sync Lenis with GSAP Ticker for buttery smooth animations
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// 2. Preloader & Logo Animation
function initLoader() {
  const percentage = document.querySelector('.loader-percentage');
  let count = 0;

  const countInterval = setInterval(() => {
    count++;
    percentage.textContent = `${count}%`;
    if (count >= 100) clearInterval(countInterval);
  }, 15);

  // Animate Logo
  gsap.to('.loader-logo', {
    opacity: 1,
    scale: 1,
    duration: 1,
    ease: 'expo.out'
  });

  // Add a subtle breathing effect to logo
  const logoTl = gsap.timeline({ repeat: -1, yoyo: true });
  logoTl.to('.loader-logo', {
    scale: 1.05,
    duration: 1.5,
    ease: 'sine.inOut'
  });

  // Outro
  gsap.to('#loader', {
    yPercent: -100,
    duration: 1.5,
    delay: 2.2,
    ease: 'expo.inOut',
    onComplete: () => {
      initHero();
      logoTl.kill();
      ScrollTrigger.refresh();
    }
  });
}

if (document.readyState === 'complete') {
  initLoader();
} else {
  window.addEventListener('load', initLoader);
}

// 3. Hero Animation
function initHero() {
  const tl = gsap.timeline();
  tl.from('.hero-title .line span', {
    yPercent: 100,
    stagger: 0.15,
    duration: 1.5,
    ease: 'expo.out'
  })
  .from('.award-badge', {
    opacity: 0,
    y: 20,
    duration: 1
  }, '-=1.2')
  .from('.hero-visual-reveal img', {
    scale: 1.3, // Zoom OUT from 130%
    duration: 2.5,
    ease: 'expo.inOut'
  }, '-=1.5')
  .from('.hero-stats-overlay', {
    x: -50,
    opacity: 0,
    duration: 1,
    ease: 'expo.out'
  }, '-=1.5')
  .from('.hero-sub', {
    y: 30,
    opacity: 0,
    duration: 1.2,
    ease: 'expo.out'
  }, '-=1.2');
}

// 3b. Hero Full Width Scroll
gsap.to('.hero-visual-reveal-wrapper', {
  paddingLeft: 0,
  paddingRight: 0,
  maxWidth: '100vw',
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero-visual-reveal-wrapper',
    start: 'top 80%',
    end: 'top 20%',
    scrub: true
  }
});
gsap.to('.hero-visual-reveal', {
  borderRadius: 0,
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero-visual-reveal-wrapper',
    start: 'top 80%',
    end: 'top 20%',
    scrub: true
  }
});

// 4. Horizontal Scroll
const horizontalWrapper = document.querySelector('.horizontal-scroll-wrapper');
if (horizontalWrapper) {
  gsap.to(horizontalWrapper, {
    x: () => -(horizontalWrapper.scrollWidth - window.innerWidth),
    ease: 'none',
    scrollTrigger: {
      trigger: '.horizontal-scroll-container',
      start: 'top top',
      end: () => `+=${horizontalWrapper.scrollWidth}`,
      scrub: 1,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true
    }
  });

  // Inner Image Parallax (Horizontal)
  const sensoryImages = gsap.utils.toArray('.sensory-img-wrapper img');
  sensoryImages.forEach((img) => {
    gsap.to(img, {
      xPercent: 20, 
      ease: 'none',
      scrollTrigger: {
        trigger: '.horizontal-scroll-container',
        start: 'top top',
        end: () => `+=${horizontalWrapper.scrollWidth}`,
        scrub: 1,
        invalidateOnRefresh: true
      }
    });
  });

  // Progress Bar
  gsap.to('.horizontal-scroll-progress-bar', {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: '.horizontal-scroll-container',
      start: 'top top',
      end: () => `+=${horizontalWrapper.scrollWidth}`,
      scrub: 1,
      invalidateOnRefresh: true
    }
  });
}

// 5. Scroll Reveals (Staggered & Creative)
const reveals = gsap.utils.toArray('.reveal');
reveals.forEach((el) => {
  gsap.fromTo(el, 
    { opacity: 0, y: 100 },
    {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
      },
      opacity: 1,
      y: 0,
      duration: 1.8,
      ease: 'power3.out'
    }
  );
});

// 5b. Text Mask Reveals
const textMasks = document.querySelectorAll('.text-mask');
textMasks.forEach((el) => {
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    onEnter: () => el.classList.add('is-revealed')
  });
});

// 5c. Advanced Data-Speed Parallax
gsap.utils.toArray('[data-speed]').forEach(el => {
  const speed = el.getAttribute('data-speed');
  gsap.to(el, {
    y: () => (1 - parseFloat(speed)) * (ScrollTrigger.maxScroll(window) - (ScrollTrigger.maxScroll(window) / 2)),
    ease: 'none',
    scrollTrigger: {
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
});

// 6. Header Scroll Effect
ScrollTrigger.create({
  start: 'top top',
  onUpdate: (self) => {
    const header = document.getElementById('header');
    
    // Hide header on scroll down, show on scroll up
    if (self.direction === 1 && self.scroll() > 100) {
      header.classList.add('hidden');
    } else {
      header.classList.remove('hidden');
    }
    
    // Add glassmorphism background when not at top
    if (self.scroll() > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
});

// 7. FAQ Accordion
document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', () => {
    const item = header.parentElement;
    item.classList.toggle('active');
    
    const icon = header.querySelector('.icon');
    if (icon) icon.textContent = item.classList.contains('active') ? '-' : '+';
  });
});

// 8. Parallax & Magnetic Effects
gsap.utils.toArray('.parallax-img').forEach(img => {
  // Prevent gaps by scaling up and shifting initial position
  gsap.set(img, { yPercent: -15, scale: 1.15 });
  
  gsap.to(img, {
    yPercent: 15,
    ease: 'none',
    scrollTrigger: {
      trigger: img.parentElement,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
});

// Magnetic Buttons
const magnets = document.querySelectorAll('.magnetic');
magnets.forEach((btn) => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(btn, {
      x: x * 0.3,
      y: y * 0.3,
      duration: 0.3,
      ease: 'power2.out'
    });
  });
  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, {
      x: 0,
      y: 0,
      duration: 0.3,
      ease: 'power2.out'
    });
  });
});

// Footer Massive Text Parallax
gsap.to('.footer-massive-text', {
  xPercent: -20,
  ease: 'none',
  scrollTrigger: {
    trigger: 'footer',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true
  }
});

// 9. Interactive Scroll To Top
const scrollTopBtn = document.querySelector('.scroll-to-top');
if (scrollTopBtn) {
  const progressBar = scrollTopBtn.querySelector('.progress-bar');
  const pathLength = progressBar.getTotalLength();
  
  progressBar.style.strokeDasharray = pathLength;
  progressBar.style.strokeDashoffset = pathLength;

  lenis.on('scroll', (e) => {
    // Calculate progress smoothly handling bounds
    const limit = e.limit || (document.documentElement.scrollHeight - window.innerHeight);
    const scrollPos = e.scroll || window.scrollY;
    const progress = limit > 0 ? scrollPos / limit : 0;
    
    progressBar.style.strokeDashoffset = pathLength - (progress * pathLength);

    if (scrollPos > 300) {
      scrollTopBtn.classList.add('is-visible');
    } else {
      scrollTopBtn.classList.remove('is-visible');
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    lenis.scrollTo(0, { 
      duration: 1.5, 
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) 
    });
  });
}

// 10. Smooth Anchor Links Navigation
document.querySelectorAll('header a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      lenis.scrollTo(targetElement, { 
        offset: -100, 
        duration: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
      });
    }
  });
});

// 12. Floating Image Hover for Standards
const standardRows = document.querySelectorAll('.standard-row');
const floatingImgWrapper = document.querySelector('.floating-img');
const floatingImg = floatingImgWrapper?.querySelector('img');

if (standardRows.length && floatingImgWrapper) {
  // Set initial centering and scale so it doesn't jump
  gsap.set(floatingImgWrapper, { xPercent: -50, yPercent: -50, scale: 0.8 });

  window.addEventListener('mousemove', (e) => {
    gsap.to(floatingImgWrapper, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.6,
      ease: 'power3.out'
    });
  });

  standardRows.forEach(row => {
    row.addEventListener('mouseenter', () => {
      const imgSrc = row.getAttribute('data-image');
      if (imgSrc) {
        floatingImg.src = imgSrc;
        floatingImgWrapper.classList.add('is-active');
        gsap.to(floatingImgWrapper, { scale: 1, duration: 0.4, ease: 'back.out(1.5)' });
      }
    });

    row.addEventListener('mouseleave', () => {
      floatingImgWrapper.classList.remove('is-active');
      gsap.to(floatingImgWrapper, { scale: 0.8, duration: 0.4, ease: 'power3.out' });
    });
  });
}

// 11. Counter Animations
const counters = document.querySelectorAll('.stat-num, .hero-stats-overlay strong');
counters.forEach(counterEl => {
  const text = counterEl.innerText.trim();
  const match = text.match(/^([\d\.]+)(.*)$/);
  
  if (match) {
    const target = parseFloat(match[1]);
    const suffix = match[2];

    counterEl.innerText = '0' + suffix;

    ScrollTrigger.create({
      trigger: counterEl,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 2.5,
          ease: 'power3.out',
          onUpdate: () => {
            const val = Number.isInteger(target) ? Math.floor(obj.val) : obj.val.toFixed(1);
            counterEl.innerText = val + suffix;
          }
        });
      }
    });
  }
});
