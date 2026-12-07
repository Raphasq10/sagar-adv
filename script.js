document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');
  const yearEl = document.getElementById('currentYear');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 1. Sticky Header State + Active Section Highlight
  const sections = Array.from(document.querySelectorAll('section[id]'));

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Toggle
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // 4. Animated Progress Bars (Section 02)
  const progressList = document.getElementById('progressList');
  if (progressList) {
    const progressObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            progressList.querySelectorAll('.progress-fill').forEach((bar) => {
              const target = bar.getAttribute('data-target') || '0';
              bar.style.width = `${target}%`;
            });
            progressObserver.unobserve(progressList);
          }
        });
      },
      { threshold: 0.25 }
    );
    progressObserver.observe(progressList);
  }

  // 5. Reviews Carousel (Section 03)
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('prevReview');
  const nextBtn = document.getElementById('nextReview');

  if (track && prevBtn && nextBtn) {
    const cards = Array.from(track.children);
    let currentIndex = 0;

    const getVisibleCount = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 960) return 2;
      return 3;
    };

    const updateSlider = () => {
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, cards.length - visible);
      if (currentIndex > maxIndex) currentIndex = 0;
      if (currentIndex < 0) currentIndex = maxIndex;

      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = 24;
      track.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`;
    };

    nextBtn.addEventListener('click', () => {
      currentIndex += 1;
      updateSlider();
    });

    prevBtn.addEventListener('click', () => {
      currentIndex -= 1;
      updateSlider();
    });

    window.addEventListener('resize', updateSlider);
  }

  // 6. Interactive Grayscale Map (Leaflet + CartoDB Positron)
  const mapEl = document.getElementById('salgarMap');
  if (mapEl && typeof L !== 'undefined') {
    const coords = [-25.5427, -54.5738]; // Rua Bartolomeu de Gusmão, 2033 - Maracanã, Foz do Iguaçu - PR
    const map = L.map(mapEl, {
      center: coords,
      zoom: 16,
      scrollWheelZoom: false,
      zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    const brandPin = L.divIcon({
      className: 'salgar-marker-wrap',
      html: '<div class="salgar-marker-pin">S</div>',
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });

    L.marker(coords, { icon: brandPin })
      .addTo(map)
      .bindPopup('<strong>Salgar Advocacia</strong><br>Rua Bartolomeu de Gusmão, 2033 – Sl 01<br>Maracanã, Foz do Iguaçu – PR');
  }

  // 7. Quick Contact Form -> WhatsApp Handoff
  const quickForm = document.getElementById('quickForm');
  if (quickForm) {
    quickForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nome = document.getElementById('nome').value.trim();
      const assunto = document.getElementById('assunto').value;
      const mensagem = document.getElementById('mensagem').value.trim();

      const text = `Olá, Dr. Marco Salgar! Meu nome é ${nome}.\nAssunto: ${assunto}.\n\n${mensagem}`;
      const url = `https://api.whatsapp.com/send?phone=5545999497624&text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
});
