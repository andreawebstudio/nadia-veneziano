/* Nadia Veneziano — interazioni essenziali */
(function () {
  'use strict';

  /* Le animazioni di ingresso si attivano solo se questo script è caricato:
     senza JS tutti i contenuti restano visibili. */
  document.documentElement.classList.add('js');

  /* ------------------------------------------------------------
     CONFIGURAZIONE FORM
     Inserire l'URL di un servizio reale di ricezione (es. Formspree:
     https://formspree.io/f/XXXXXXX). Finché è vuoto il form NON invia
     nulla e mostra i recapiti diretti: nessuna finta conferma.
     ------------------------------------------------------------ */
  var FORM_ENDPOINT = '';
  var PHONE = '+39 338 589 6990';

  /* Anno dinamico */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Header: ombra leggera allo scroll */
  var header = document.getElementById('site-header');
  var onScroll = function () {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var mq = window.matchMedia('(max-width: 1239px)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a') && mq.matches) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setMenu(false);
  });
  mq.addEventListener('change', function () { setMenu(false); });

  /* FAQ accordion */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.closest('.faq__item').classList.toggle('is-open', !open);
    });
  });

  /* Fade-up leggero all'ingresso in viewport */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Form contatti */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var submit = form.querySelector('.form__submit');

  function showStatus(msg, type) {
    status.className = 'form__status is-' + type;
    status.textContent = msg;
  }

  form.addEventListener('input', function (e) {
    if (e.target.hasAttribute('aria-invalid') && e.target.checkValidity()) {
      e.target.removeAttribute('aria-invalid');
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var invalid = Array.prototype.filter.call(form.elements, function (el) {
      return el.willValidate && !el.checkValidity();
    });
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (invalid.length) {
      invalid.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
      showStatus('Controlla i campi obbligatori evidenziati e la presa visione dell’informativa privacy.', 'error');
      invalid[0].focus();
      return;
    }

    if (!FORM_ENDPOINT) {
      showStatus('Il modulo online non è ancora attivo, quindi la richiesta non è stata inviata. Per richiedere una consulenza puoi chiamare il ' + PHONE + ' o scrivermi su Instagram @nadia_liftingsolomanuale.', 'info');
      return;
    }

    submit.disabled = true;
    showStatus('Invio in corso…', 'info');

    fetch(FORM_ENDPOINT, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.reset();
      showStatus('Grazie, la tua richiesta è stata inviata. Ti risponderò al più presto.', 'success');
    }).catch(function () {
      showStatus('Non è stato possibile inviare la richiesta. Riprova più tardi oppure chiama il ' + PHONE + '.', 'error');
    }).then(function () {
      submit.disabled = false;
    });
  });
})();
