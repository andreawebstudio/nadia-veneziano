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

  /* ------------------------------------------------------------
     CONFIGURAZIONE MINI-AGENDA
     ORARI DI ESEMPIO: sostituirli con le disponibilità reali di Nadia.
     Chiavi = giorno della settimana (1 lunedì … 6 sabato, 0 domenica).
     giorniChiusi: date senza disponibilità, formato 'AAAA-MM-GG'.
     ------------------------------------------------------------ */
  var AGENDA = {
    orari: {
      2: ['10:00', '11:30', '15:00', '16:30'],
      3: ['10:00', '11:30', '15:00', '16:30', '18:00'],
      4: ['10:00', '11:30', '15:00', '16:30'],
      5: ['10:00', '11:30', '15:00', '16:30', '18:00'],
      6: ['10:00', '11:30']
    },
    giorniChiusi: ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-06'],
    settimaneAvanti: 6,   // quante settimane si possono consultare
    anticipoOre: 24       // preavviso minimo
  };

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
      document.getElementById('f-appuntamento').value = '';
      showStatus('Grazie, la tua richiesta è stata inviata. Ti risponderò al più presto.', 'success');
    }).catch(function () {
      showStatus('Non è stato possibile inviare la richiesta. Riprova più tardi oppure chiama il ' + PHONE + '.', 'error');
    }).then(function () {
      submit.disabled = false;
    });
  });

  /* ------------------------------------------------------------
     MINI-AGENDA (Dove ricevo)
     ------------------------------------------------------------ */
  var dialog = document.getElementById('agenda');
  var openBtn = document.getElementById('booking-cta');
  if (dialog && openBtn && typeof dialog.showModal === 'function') {
    var daysEl = document.getElementById('agenda-days');
    var slotsEl = document.getElementById('agenda-slots');
    var rangeEl = document.getElementById('agenda-range');
    var confirmBtn = document.getElementById('agenda-confirm');
    var prevBtn = dialog.querySelector('[data-week="-1"]');
    var nextBtn = dialog.querySelector('[data-week="1"]');
    var weekOffset = 0, selDay = null, selTime = null;

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var startOfWeek = function (d) {
      var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
      return x;
    };
    var fmt = function (d, opts) { return d.toLocaleDateString('it-IT', opts); };
    var minTime = function () { return Date.now() + AGENDA.anticipoOre * 3600 * 1000; };

    function slotsFor(day) {
      if (AGENDA.giorniChiusi.indexOf(iso(day)) !== -1) return [];
      var list = AGENDA.orari[day.getDay()] || [];
      var limit = minTime();
      return list.filter(function (t) {
        var p = t.split(':');
        return new Date(day.getFullYear(), day.getMonth(), day.getDate(), +p[0], +p[1]).getTime() >= limit;
      });
    }

    function renderSlots() {
      slotsEl.innerHTML = '';
      confirmBtn.disabled = !(selDay && selTime);
      if (!selDay) {
        slotsEl.innerHTML = '<p class="agenda__empty">Seleziona un giorno per vedere gli orari.</p>';
        return;
      }
      slotsFor(selDay).forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'agenda__slot';
        b.textContent = t;
        b.setAttribute('aria-pressed', String(t === selTime));
        b.addEventListener('click', function () { selTime = t; renderSlots(); });
        slotsEl.appendChild(b);
      });
    }

    function renderWeek() {
      var start = startOfWeek(new Date());
      start.setDate(start.getDate() + weekOffset * 7);
      var end = new Date(start); end.setDate(end.getDate() + 6);
      rangeEl.textContent = fmt(start, { day: 'numeric', month: 'long' }) + ' – ' + fmt(end, { day: 'numeric', month: 'long', year: 'numeric' });
      prevBtn.disabled = weekOffset <= 0;
      nextBtn.disabled = weekOffset >= AGENDA.settimaneAvanti - 1;

      daysEl.innerHTML = '';
      for (var i = 0; i < 7; i++) {
        var d = new Date(start); d.setDate(start.getDate() + i);
        var free = slotsFor(d).length > 0;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'agenda__day';
        b.disabled = !free;
        b.setAttribute('aria-pressed', String(!!selDay && iso(selDay) === iso(d)));
        b.setAttribute('aria-label', fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }) + (free ? '' : ', nessuna disponibilità'));
        b.innerHTML = '<span class="agenda__dow">' + fmt(d, { weekday: 'short' }).replace('.', '') + '</span>' +
                      '<span class="agenda__num">' + d.getDate() + '</span>' +
                      '<span class="agenda__mon">' + fmt(d, { month: 'short' }).replace('.', '') + '</span>';
        (function (day) {
          b.addEventListener('click', function () { selDay = day; selTime = null; renderWeek(); });
        })(d);
        daysEl.appendChild(b);
      }
      renderSlots();
    }

    openBtn.addEventListener('click', function () {
      renderWeek();
      dialog.showModal();
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-agenda-close]')) dialog.close();
      var w = e.target.closest('[data-week]');
      if (w && !w.disabled) {
        weekOffset += +w.getAttribute('data-week');
        selDay = null; selTime = null;
        renderWeek();
      }
    });

    confirmBtn.addEventListener('click', function () {
      if (!selDay || !selTime) return;
      var label = fmt(selDay, { weekday: 'long', day: 'numeric', month: 'long' }) + ' alle ' + selTime;
      document.getElementById('f-appuntamento').value = iso(selDay) + ' ' + selTime;
      var msg = document.getElementById('f-msg');
      var line = 'Vorrei richiedere un appuntamento per ' + label + '.';
      msg.value = msg.value.replace(/^Vorrei richiedere un appuntamento per .*\.\n?\n?/, '');
      msg.value = line + (msg.value ? '\n\n' + msg.value : '');
      dialog.close();
      showStatus('Hai scelto ' + label + '. Completa i tuoi dati e invia la richiesta: l’appuntamento sarà confermato personalmente da Nadia.', 'info');
      document.getElementById('contatti').scrollIntoView({ behavior: 'smooth' });
      setTimeout(function () { document.getElementById('f-nome').focus({ preventScroll: true }); }, 600);
    });
  }
})();
