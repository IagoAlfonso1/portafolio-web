// ==========================================================================
// Iago Alfonso — Portfolio — main.js
// Navbar hamburguesa, scroll animations, footer dinámico y formulario
// de contacto (EmailJS) con validación client-side + honeypot antispam.
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initFooterYear();
  initContactForm();
  initCopyEmail();
});

/* ---------- Navbar: menú hamburguesa (mobile) ---------- */
function initNavbar() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (!toggle || !menu) return;

  // Solo aplica inert/aria-hidden cuando el menú está colapsado a un panel
  // off-canvas (mobile). En desktop (≥768px) el menú es siempre visible
  // e inline, así que nunca debe quedar inert ahí.
  const isMobileLayout = () => window.matchMedia('(max-width: 767px)').matches;

  const syncMenuState = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    if (isMobileLayout() && !isOpen) {
      menu.setAttribute('aria-hidden', 'true');
      menu.setAttribute('inert', '');
    } else {
      menu.removeAttribute('aria-hidden');
      menu.removeAttribute('inert');
    }
  };

  const closeMenu = () => {
    menu.classList.remove('is-open');
    syncMenuState(false);
  };

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    syncMenuState(isOpen);
  });

  // Si la ventana cruza el breakpoint mobile/desktop, resincronizar
  // inert/aria-hidden con el estado visual actual.
  window.addEventListener('resize', () => {
    syncMenuState(menu.classList.contains('is-open'));
  });

  syncMenuState(menu.classList.contains('is-open'));

  // Cerrar el menú al elegir un link (mobile) o al presionar Escape
  menu.querySelectorAll('.navbar__link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ---------- Animaciones sutiles al hacer scroll ---------- */
function initScrollAnimations() {
  const targets = document.querySelectorAll(
    '.section__title, .skill-card, .project-card, .cert-card, .service-card, .timeline-item'
  );

  if (!('IntersectionObserver' in window) || targets.length === 0) return;

  targets.forEach((el) => el.classList.add('fade-in-up'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------- Footer: año dinámico ---------- */
function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- Toast: popup chico de aviso, fijo arriba de la página ---------- */
let toastTimeoutId = null;

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

/* ---------- Contacto: copiar email al portapapeles ---------- */
function initCopyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  if (!btn) return;

  const email = btn.dataset.email;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Fallback para navegadores sin Clipboard API (ej. contexto no seguro)
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    btn.dataset.copied = 'true';
    showToast('¡Email copiado!');

    setTimeout(() => {
      btn.dataset.copied = 'false';
    }, 2000);
  });
}

/* ---------- Formulario de contacto: EmailJS + validación + honeypot ---------- */

const EMAILJS_SERVICE_ID = 'service_70l1y1h';
const EMAILJS_TEMPLATE_ID = 'template_7flqbyr';
const EMAILJS_PUBLIC_KEY = '78ogmffxHRBmkM09A';

// Casilla real de Iago — destinatario de los mensajes del formulario y
// dirección que copia el botón "Copiar email" de la sección Contacto.
const CONTACT_EMAIL = 'iago.alfonso79@gmail.com';

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  if (window.emailjs && EMAILJS_PUBLIC_KEY !== 'TU_PUBLIC_KEY') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const titleInput = document.getElementById('title');
  const messageInput = document.getElementById('message');
  const honeypot = document.getElementById('website');
  const statusEl = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    statusEl.textContent = '';
    statusEl.removeAttribute('data-state');

    // Honeypot: si el campo oculto viene completo, es un bot. Se descarta
    // el envío silenciosamente (sin avisar al bot que fue detectado).
    if (honeypot && honeypot.value.trim() !== '') {
      return;
    }

    const isValid = validateForm(nameInput, emailInput, titleInput, messageInput);
    if (!isValid) return;

    if (!window.emailjs || EMAILJS_SERVICE_ID === 'TU_SERVICE_ID') {
      statusEl.textContent =
        'Formulario listo, pero faltan configurar las claves de EmailJS (ver PENDIENTES.md).';
      statusEl.dataset.state = 'error';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    emailjs
      .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        // Se mandan ambos nombres de variable (name/email y from_name/
        // from_email) porque el template de EmailJS puede usar cualquiera
        // de los dos según cómo se haya armado en el dashboard — así el
        // dato aparece sin depender de cuál eligió el template.
        name: nameInput.value.trim(),
        from_name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        from_email: emailInput.value.trim(),
        title: titleInput.value.trim(),
        message: messageInput.value.trim(),
        to_email: CONTACT_EMAIL,
      })
      .then(() => {
        statusEl.textContent = '¡Mensaje enviado! Te voy a responder a la brevedad.';
        statusEl.dataset.state = 'success';
        form.reset();
      })
      .catch(() => {
        statusEl.textContent = 'Hubo un error al enviar el mensaje. Probá de nuevo más tarde.';
        statusEl.dataset.state = 'error';
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar mensaje';
      });
  });

  // Validación en vivo al perder foco
  [nameInput, emailInput, titleInput, messageInput].forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
  });
}

function validateForm(nameInput, emailInput, titleInput, messageInput) {
  const validName = validateField(nameInput);
  const validEmail = validateField(emailInput);
  const validTitle = validateField(titleInput);
  const validMessage = validateField(messageInput);
  return validName && validEmail && validTitle && validMessage;
}

function validateField(input) {
  const errorEl = document.getElementById(`${input.id}Error`);
  let message = '';

  if (input.validity.valueMissing) {
    message = 'Este campo es obligatorio.';
  } else if (input.type === 'email' && input.validity.typeMismatch) {
    message = 'Ingresá un email válido.';
  }

  const isValid = message === '';
  input.setAttribute('aria-invalid', String(!isValid));
  if (errorEl) errorEl.textContent = message;

  return isValid;
}
