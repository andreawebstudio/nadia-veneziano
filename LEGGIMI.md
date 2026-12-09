# Sito Nadia Veneziano — note di consegna

Sito one-page statico: `index.html`, `styles.css`, `script.js`, nessuna build richiesta (deploy diretto su Vercel).

## Immagini
- `assets/nadia-veneziano.webp` — foto originale fornita, usata **solo** nella sezione Chi sono.
- `assets/pattern-botanico.webp` — fantasia botanica fornita, sfondo della sezione Approccio (overlay bianco).
- HERO, Approccio e card dei Servizi usano foto **Unsplash** (Unsplash License: uso commerciale gratuito, senza obbligo di attribuzione), senza volti, caricate dal CDN di Unsplash in formato ottimizzato:
  - HERO: `photo-1540555700478-4be289fbecef`
  - Approccio: `photo-1620916297397-a4a5402a3c6c`
  - Lifting VisO’key®: `photo-1573461160327-b450ce3d8e7f`
  - Gua Sha & Blade: `photo-1575248208233-c777219911e2`
  - Kobido: `photo-1592967833769-60d8693bbf91`
  - Auto-lifting: `photo-1600428877878-1a0fd85beda8`

## Da completare

| Cosa | Dove |
|---|---|
| **Link del calendario** per il pulsante "Consulta l’agenda e prenota" (Calendly, Google Calendar…). Finché manca porta al form. | `index.html` → `#booking-cta` |
| **Form**: collegare un servizio reale (es. Formspree). Finché è vuoto il modulo non invia e mostra telefono e Instagram. | `script.js` → `FORM_ENDPOINT` |
| **Indirizzo completo** dello studio (oggi "in arrivo"). | sezione Dove ricevo |
| **Dominio definitivo** (oggi segnaposto `nadiaveneziano.it`). | `index.html` (canonical, OG, JSON-LD), `sitemap.xml`, `robots.txt` |
| **Dati del feed**: verificare "5 anni" e "oltre 3.000 trattamenti". | sezione Chi sono |
| **Privacy Policy**: completare i campi tra [parentesi] e farla verificare. | `privacy-policy.html` |
| **Dati fiscali** nel footer (solo se forniti). | `.footer__fiscal` |
| **Font self-hosted** (consigliato per GDPR) e aggiornamento Cookie Policy. | `<head>` |
| **Testimonianze**: sezione nascosta finché non ci sono materiali autentici e autorizzati. | `#esperienze` |
