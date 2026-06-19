/**
 * ================================================
 * CARPEBAR — script.js
 * Lógica JavaScript de la landing page
 *
 * Módulos:
 *  1. Configuración editable
 *  2. Header con efecto scroll
 *  3. Menú hamburguesa (navegación móvil)
 *  4. Botones de WhatsApp
 *  5. Lightbox de galería
 *  6. Año dinámico en el footer
 *  7. Animaciones de entrada al hacer scroll (IntersectionObserver)
 * ================================================
 */

/* ================================================
   1. CONFIGURACIÓN EDITABLE
   Modifica aquí el número de teléfono y el mensaje
   predeterminado de WhatsApp sin tocar el resto.
   ================================================ */
const CONFIG = {
  phoneNumber: '5358672995',                        // Número sin "+", sin espacios
  whatsappMessage: '¡Hola! Me gustaría saber más sobre Carpebar. Les escribo porque he visto su website. Estoy interesado/a!!!',  // Mensaje predeterminado
  instagramUrl: 'https://www.instagram.com/_carpe_bar_restaurante?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==',       // URL de Instagram
};

/* ================================================
   2. HEADER CON EFECTO SCROLL
   Añade la clase .scrolled cuando el usuario
   desplaza la página más de 60px.
   ================================================ */
(function initScrollHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const SCROLL_THRESHOLD = 60; // píxeles antes de activar el fondo

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  // Verificación inicial (por si la página se carga con scroll ya hecho)
  onScroll();

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ================================================
   3. MENÚ HAMBURGUESA (NAVEGACIÓN MÓVIL)
   Controla la apertura y cierre del menú en pantallas
   pequeñas. También cierra el menú al hacer clic en
   cualquier enlace interno.
   ================================================ */
(function initMobileMenu() {
  const toggle  = document.getElementById('navToggle');
  const menu    = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const header = document.getElementById('site-header');

  if (!toggle || !menu) return;

  // Abrir / cerrar menú al hacer clic en el botón hamburguesa
  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));

    // Bloquear el scroll del body cuando el menú está abierto
    document.body.style.overflow = isOpen ? 'hidden' : '';

  });

  // Cerrar menú al hacer clic en un enlace de navegación
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Cerrar menú al pulsar la tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle.focus();
    }
  });
})();

/* ================================================
   4. BOTONES DE WHATSAPP
   Genera la URL de WhatsApp con el número y el
   mensaje definidos en CONFIG, y la asigna a los
   botones de la sección de contacto y el footer.
   ================================================ */
(function initWhatsApp() {
  // Construir la URL de WhatsApp
  const encodedMsg = encodeURIComponent(CONFIG.whatsappMessage);
  const whatsappUrl = `https://wa.me/${CONFIG.phoneNumber}?text=${encodedMsg}`;

  // IDs de los botones de WhatsApp en el HTML
  const buttonIds = ['whatsappBtn', 'footerWhatsapp'];

  buttonIds.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.setAttribute('href', whatsappUrl);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');
    }
  });
})();

/* ================================================
   5. LIGHTBOX DE GALERÍA
   Permite ampliar las imágenes de la galería en un
   overlay de pantalla completa con navegación
   anterior / siguiente.
   ================================================ */
(function initLightbox() {
  const galleryItems = document.querySelectorAll('.gallery__item');
  const lightbox     = document.getElementById('lightbox');
  const lightboxImg  = document.getElementById('lightboxImg');
  const closeBtn     = document.getElementById('lightboxClose');
  const prevBtn      = document.getElementById('lightboxPrev');
  const nextBtn      = document.getElementById('lightboxNext');

  if (!lightbox || !lightboxImg) return;

  // Array de todas las imágenes de la galería
  const images = Array.from(galleryItems).map(item => {
    const img = item.querySelector('img');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
    };
  });

  let currentIndex = 0;

  /** Abre el lightbox mostrando la imagen en el índice dado */
  function openLightbox(index) {
    currentIndex = index;
    updateLightboxImage();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    closeBtn.focus(); // foco accesible
  }

  /** Cierra el lightbox */
  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  /** Actualiza la imagen visible en el lightbox */
  function updateLightboxImage() {
    const { src, alt } = images[currentIndex];
    lightboxImg.setAttribute('src', src);
    lightboxImg.setAttribute('alt', alt);
  }

  /** Avanza a la imagen siguiente (con wrap-around) */
  function showNext() {
    currentIndex = (currentIndex + 1) % images.length;
    updateLightboxImage();
  }

  /** Retrocede a la imagen anterior (con wrap-around) */
  function showPrev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateLightboxImage();
  }

  // Evento: clic en un ítem de la galería
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
    // Accesibilidad: abrir con teclado
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });
  });

  // Evento: cerrar al hacer clic en el botón de cierre
  closeBtn.addEventListener('click', closeLightbox);

  // Evento: cerrar al hacer clic en el fondo del lightbox
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Eventos de navegación
  nextBtn.addEventListener('click', showNext);
  prevBtn.addEventListener('click', showPrev);

  // Navegación con teclado
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;

    switch (e.key) {
      case 'Escape':     closeLightbox(); break;
      case 'ArrowRight': showNext();      break;
      case 'ArrowLeft':  showPrev();      break;
    }
  });
})();

/* ================================================
   6. AÑO DINÁMICO EN EL FOOTER
   Inserta el año actual para que nunca quede
   desactualizado.
   ================================================ */
(function initFooterYear() {
  const yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();

/* ================================================
   7. ANIMACIONES DE ENTRADA (IntersectionObserver)
   Los elementos con la clase .reveal se animan
   suavemente cuando entran en el viewport.
   El script añade la clase .reveal a los elementos
   objetivo y luego observa su visibilidad.
   ================================================ */
(function initScrollAnimations() {
  // Selectores de los elementos que deben animarse al hacer scroll
  const targets = document.querySelectorAll(
    '.service-card, .about__image, .about__text, .hours__text, .hours__schedule, .location__info, .location__map'
  );

  // Añadir clase base para la animación CSS
  targets.forEach(el => el.classList.add('reveal'));

  // Si el navegador no soporta IntersectionObserver, mostrar todo directamente
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // Desconectar tras la primera animación
        }
      });
    },
    {
      threshold: 0.12,        // El elemento debe estar al menos un 12% visible
      rootMargin: '0px 0px -40px 0px', // Activar un poco antes del borde inferior
    }
  );

  targets.forEach(el => observer.observe(el));
})();

/* ================================================
   ESTILOS DE ANIMACIÓN REVEAL
   (inyectados por JS para mantenerlos junto a la
   lógica que los controla, sin ensuciar style.css)
   ================================================ */
(function injectRevealStyles() {
  const style = document.createElement('style');
  style.textContent = `
    /* Estado inicial: invisible y desplazado hacia abajo */
    .reveal {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.65s cubic-bezier(0.4,0,0.2,1),
                  transform 0.65s cubic-bezier(0.4,0,0.2,1);
    }

    /* Estado final: visible en su posición natural */
    .reveal.revealed {
      opacity: 1;
      transform: translateY(0);
    }

    /* Reducir movimiento si el usuario lo prefiere */
    @media (prefers-reduced-motion: reduce) {
      .reveal { transition: opacity 0.3s ease; transform: none; }
    }
  `;
  document.head.appendChild(style);
})();
