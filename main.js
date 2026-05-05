import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// 1. Smooth Scroll
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// 2. Preloader & Initial Reveal
function initLoader() {
  const loader = document.querySelector('#loader');
  const percentage = document.querySelector('.loader-percentage');
  if (!loader) {
    initAnims();
    return;
  }

  let count = 0;
  const interval = setInterval(() => {
    count += Math.floor(Math.random() * 10) + 1;
    if (count >= 100) {
      count = 100;
      clearInterval(interval);
      hideLoader();
    }
    if (percentage) percentage.innerText = count + '%';
  }, 50);

  function hideLoader() {
    gsap.to(loader, {
      opacity: 0,
      duration: 1,
      ease: 'power2.inOut',
      onComplete: () => {
        loader.style.display = 'none';
        initAnims();
        ScrollTrigger.refresh();
      }
    });
  }
}

// 3. Header Logic
function initHeader() {
  const header = document.querySelector('header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 50) header.classList.add('scrolled');
    else header.classList.remove('scrolled');

    if (currentScroll > lastScroll && currentScroll > 200) header.classList.add('hidden');
    else header.classList.remove('hidden');
    lastScroll = currentScroll;
  });
}

// 4. Carousels (Swiper)
function initCarousels() {
  try {
    // Market Swiper - Classic 2-column big images
    new Swiper('.marketSwiper', {
      slidesPerView: 1,
      spaceBetween: 20,
      speed: 1000,
      navigation: {
        nextEl: '.market-next',
        prevEl: '.market-prev',
      },
      breakpoints: {
        768: { slidesPerView: 2, spaceBetween: 40 }
      }
    });

    // Video Swiper
    new Swiper('.videoSwiper', {
      slidesPerView: 1,
      effect: 'fade',
      speed: 1000,
      loop: true,
      navigation: {
        nextEl: '.carousel-next',
        prevEl: '.carousel-prev',
      }
    });
  } catch (e) {
    console.error("Swiper initialization failed:", e);
  }
}

// 5. Scroll Animations
function initAnims() {
  // Show all elements that might be hidden
  gsap.set('.reveal', { opacity: 0, y: 30 });
  
  // Fade Reveals
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Text Mask Reveals
  document.querySelectorAll('.text-mask').forEach(mask => {
    const inner = mask.querySelector('.mask-inner');
    if (inner) {
      gsap.to(inner, {
        y: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: mask,
          start: 'top 90%'
        }
      });
    }
  });

  // Hero Zoom
  gsap.to('.hero-visual-reveal img, .hero-visual-reveal video', {
    scale: 1.1,
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // Sensory Horizontal Scroll
  const wrapper = document.querySelector('.horizontal-scroll-wrapper');
  if (wrapper) {
    gsap.to(wrapper, {
      x: () => -(wrapper.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: '.horizontal-scroll-container',
        start: 'top top',
        end: () => `+=${wrapper.scrollWidth}`,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const prog = self.progress * 100;
          gsap.to('.horizontal-scroll-progress-bar', { width: prog + '%' });
        }
      }
    });
  }

  const standards = document.querySelectorAll('.standard-row');
  const floatingImg = document.querySelector('.floating-img');
  if (floatingImg) {
    gsap.set(floatingImg, { xPercent: -50, yPercent: -50 });
  }

  standards.forEach(row => {
    row.addEventListener('mouseenter', () => {
      const img = row.getAttribute('data-image');
      if (floatingImg && img) {
        floatingImg.querySelector('img').src = img;
        floatingImg.classList.add('is-active');
      }
    });
    row.addEventListener('mousemove', (e) => {
      gsap.to(floatingImg, { 
        x: e.clientX, 
        y: e.clientY, 
        duration: 0.6,
        ease: 'power3.out'
      });
    });
    row.addEventListener('mouseleave', () => floatingImg.classList.remove('is-active'));
  });

  function initAccordion() {
    const items = document.querySelectorAll('.accordion-item');
    items.forEach(item => {
      const header = item.querySelector('.accordion-header');
      header.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        items.forEach(i => i.classList.remove('active'));
        if (!isActive) item.classList.add('active');
        
        // Refresh ScrollTrigger as the page height might have changed
        setTimeout(() => ScrollTrigger.refresh(), 600);
      });
    });
  }

  function initScrollToTop() {
    const btn = document.querySelector('.scroll-to-top');
    const path = document.querySelector('.progress-bar');
    if (!btn || !path) return;

    const pathLength = path.getTotalLength();
    path.style.strokeDasharray = `${pathLength} ${pathLength}`;
    path.style.strokeDashoffset = pathLength;

    window.addEventListener('scroll', () => {
      const scroll = window.pageYOffset;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const progress = pathLength - (scroll * pathLength) / height;
      path.style.strokeDashoffset = progress;

      if (scroll > 400) btn.classList.add('is-visible');
      else btn.classList.remove('is-visible');
    });

    btn.addEventListener('click', () => {
      lenis.scrollTo(0);
    });
  }

  initScrollToTop();
  initAccordion();
  initCarousels();
}

// Initialize
initHeader();
initLoader();
