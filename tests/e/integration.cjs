/* Intégration E-v2 multipage — contrat design/SPEC-E-V2.md + GO Julien (dernier brief) :
   snap natif de proximité sur ordinateur, arrêts mobiles, mouvement réduit sans snap ni flash, arbre de fin
   visible sans grand espace, galerie courte + lien /e/diaporama/ (photos locales, dimensions,
   clavier) ; Venir : H1 visible « Venir au domaine », section #ecrire-au-domaine après le hero,
   adresse + « Copier l'adresse », lisible sans JS ; lien E-mail des pieds vers le formulaire
   /e/contact/ (sans envoi) ; premier paint Boutique sans flash
   (filmstrip mesurable, vendor retardé/bloqué). Header/caddie, parcours panier e-mail (mailto
   intercepté, rien envoyé), axe, mobile 320/390, sans JS et animation conservés.
   Le test lance TOUJOURS son propre serveur statique sur 127.0.0.1:4194 (jamais 4173).
   Captures : E_TEST_OUTPUT (défaut /tmp/dds-e-build). JAMAIS de déploiement. */
const { chromium } = require('playwright-core');
const axe = require('axe-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ORIGIN = 'http://127.0.0.1:4194';
const base = `${ORIGIN}/e/?nointro`;
const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const output = process.env.E_TEST_OUTPUT || '/tmp/dds-e-build';
const repoRoot = path.join(__dirname, '../..');
fs.mkdirSync(output, { recursive: true });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function swipe(session, x0, y0, x1, y1) {
  const dispatch = (type, x, y) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await dispatch('touchStart', x0, y0);
  for (let i = 1; i <= 8; i++) {
    await dispatch('touchMove', x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8);
    await wait(16);
  }
  await dispatch('touchEnd');
}

async function serverUp() {
  try { const r = await fetch(`${ORIGIN}/e/`, { method: 'HEAD' }); return r.ok; } catch { return false; }
}
async function ensureServer() {
  /* Port dédié : le test isolé lance toujours son propre serveur, lié à 127.0.0.1. */
  const child = spawn('python3', ['-m', 'http.server', '4194', '--bind', '127.0.0.1', '-d', 'public'], { cwd: repoRoot, stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { await wait(250); if (await serverUp()) return { spawned: child }; }
  child.kill();
  throw new Error('serveur de test injoignable sur 127.0.0.1:4194');
}

async function checkA11y(page, label) {
  const violations = await page.evaluate(async () => {
    const result = await axe.run(document, { resultTypes: ['violations'] });
    return result.violations.map(v => ({ id: v.id, impact: v.impact, targets: v.nodes.map(n => n.target), summaries: v.nodes.map(n => n.failureSummary) }));
  });
  assert.deepEqual(violations, [], `${label}: accessibility violations`);
}

async function clippedControls(page, selector, horizontalOnly = false) {
  return page.evaluate(({ sel, hOnly }) => {
    return [...document.querySelectorAll(sel)]
      .filter(el => {
        const style = getComputedStyle(el), rect = el.getBoundingClientRect();
        return !el.closest('[inert]') && style.display !== 'none' && style.visibility !== 'hidden' && +style.opacity !== 0 && rect.width && rect.height;
      })
      .map(el => {
        const r = el.getBoundingClientRect();
        return { text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80), left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      })
      .filter(r => hOnly ? (r.left < -1 || r.right > innerWidth + 1) : (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1));
  }, { sel: selector, hOnly: horizontalOnly });
}

async function openPage(context, url) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await wait(600);
  await page.addScriptTag({ content: axe.source });
  return { page, errors };
}

async function revealForCapture(page) {
  await page.evaluate(async () => {
    const root = document.scrollingElement, previous = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    const pause = () => new Promise(resolve => setTimeout(resolve, 120));
    const max = root.scrollHeight - innerHeight;
    for (let y = 0; y < max; y += Math.max(240, innerHeight * .75)) { scrollTo(0, y); await pause(); }
    scrollTo(0, max); await pause();
    scrollTo(0, 0); document.documentElement.style.scrollBehavior = previous;
  });
  await wait(1400);
  /* attendre la fin de l'entrée progressive (plus d'is-entering ni voile) avant audit/capture */
  await page.waitForFunction(() => !document.querySelector('.is-entering') && !document.querySelector('.entry-veil'), null, { timeout: 8000 }).catch(() => {});
  await page.waitForFunction(() => [...document.querySelectorAll('.rv,.rv-img,.a,.sp')].every(el => +getComputedStyle(el).opacity >= 0.99), null, { timeout: 8000 }).catch(() => {});
}

/* Capture les clics mailto sans lancer de client mail externe. */
async function trapMailto(page) {
  await page.evaluate(() => {
    window.__mailtos = [];
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
      if (a) { e.preventDefault(); window.__mailtos.push(a.href); }
    }, true);
  });
}

/* Mesure visuelle d'une capture : fraction de pixels « encre » (texte clair sur fond sombre)
   et luminance moyenne. Décodage PNG par le navigateur lui-même (rendu réel, pas de classe privée). */
async function frameStats(analyzer, buffer) {
  return analyzer.evaluate(async b64 => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let ink = 0, sum = 0;
    for (let i = 0; i < d.length; i += 4) {
      const lum = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2];
      sum += lum; if (lum > 80) ink++;
    }
    const n = d.length / 4;
    return { ink: ink / n, mean: sum / n };
  }, buffer.toString('base64'));
}

(async () => {
  const server = await ensureServer();
  const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] });
  const report = { base, testedAt: new Date().toISOString(), server: 'spawné par le test (127.0.0.1:4194)', sections: [] };
  const run = async (name, fn) => {
    const checks = [];
    try { await fn(checks); report.sections.push({ name, status: 'pass', checks }); console.log(`PASS ${name}`); }
    catch (error) { report.sections.push({ name, status: 'fail', error: String(error && error.message || error), checks }); console.error(`FAIL ${name}: ${error && error.message || error}`); }
  };

  try {
    /* ---------- Accueil (Kimi) : FLUX NATUREL douceur, 4 sections + galerie ----------
       Contrat brief 12 : #huile/#domaine/#contact, évocation huile SANS configurateur + CTA boutique,
       galerie « Le domaine en images », défilement libre, plus de scènes verrouillées ni 01/06. */
    await run('accueil-desktop', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page, errors } = await openPage(context, base);
        assert.equal(await page.locator('h1').count(), 1);
        assert.equal(await page.locator('body').evaluate(el => el.classList.contains('intro-on')), false);
        checks.push('accueil : un seul H1, pas d\'intro bloquante en mode test');

        /* 4 sections en flux naturel : ancres nommées, pas de scène verrouillée */
        for (const id of ['huile', 'domaine', 'contact']) {
          assert.equal(await page.locator(`#${id}`).count(), 1, `section #${id} absente (flux naturel Kimi)`);
        }
        /* flux naturel : sections en position relative et visibles (pas de scène fixe masquée) */
        const flow = await page.locator('#huile').evaluate(el => { const s = getComputedStyle(el); return { position: s.position, visibility: s.visibility }; });
        assert.equal(flow.position, 'relative', 'section #huile en flux naturel (relative, pas fixed)');
        assert.equal(flow.visibility, 'visible', 'section #huile visible (pas de scène verrouillée)');
        const bodyText = await page.locator('body').textContent();
        assert.doesNotMatch(bodyText, /\b0[1-6]\s*\/\s*06\b/, 'plus de numéros 01/06');
        checks.push('4 sections #huile/#domaine/#contact, aucune scène verrouillée, aucun numéro 01/06');

        /* Sections #huile/#domaine à 100svh + Eygalières landing réduit (brief 15, Kimi) */
        const svh = await page.evaluate(() => ['huile', 'domaine'].map(id => parseFloat(getComputedStyle(document.getElementById(id)).minHeight) >= innerHeight * 0.98));
        assert.deepEqual(svh, [true, true], 'sections #huile/#domaine à 100svh');
        assert.ok(await page.locator('#contact').evaluate(el => (parseFloat(getComputedStyle(el).minHeight) || 0) < innerHeight), 'pas de hauteur forcée pour le contact');
        assert.equal(await page.locator('#contact').getByRole('link', { name: /^Découvrir (?:l['’]huile|la ville)$/i }).count(), 0, 'pas de liens de découverte dans #contact');
        assert.equal(await page.locator('#contact .come-row a[href="/e/contact/"]').count(), 1, 'lien vers Contact');
        assert.equal(await page.locator('#contact a[href^="https://maps.google.com/"]').count() >= 1, true, 'itinéraire en bas de landing');
        assert.match(await page.locator('#contact').textContent(), /433 chemin de Tourredon/, 'adresse en bas de landing');
        checks.push('sections 100svh, coordonnées en bas de landing sans liens de découverte');

        /* Huile = évocation SANS configurateur (brief 14) : photo + CTA dans le cadre glass unique */
        assert.equal(await page.locator('#huile .fmt, #huile #add, #huile #q').count(), 0, 'plus de configurateur dans #huile');
        assert.equal(await page.locator('#huile img').count() >= 1, true, 'évocation huile avec photo');
        assert.equal(await page.locator('#huile a[href="/e/boutique/"]').count() >= 1, true, 'CTA dans le cadre #huile vers /e/boutique/');
        assert.equal(await page.locator('#huile .glass').count(), 1, 'un seul cadre glass dans #huile');
        checks.push('huile = évocation photo + CTA dans le cadre glass unique, sans configurateur');

        /* Galerie COURTE « Le domaine en images » : lien /e/diaporama/ puis photos locales dimensionnées */
        const galleryHeading = page.locator('h2:has-text("Le domaine en images"), h3:has-text("Le domaine en images")');
        assert.equal(await galleryHeading.count() >= 1, true, 'galerie « Le domaine en images » présente');
        const gallery = page.locator('#galerie');
        const galleryHeight = await gallery.evaluate(el => ({ h: el.getBoundingClientRect().height, limit: innerHeight * 1.25 }));
        assert.ok(galleryHeight.h <= galleryHeight.limit, `galerie courte (≤ 1,25 écran, obtenu ${Math.round(galleryHeight.h)} px)`);
        assert.equal(await gallery.locator('a[href="/e/diaporama/"]').count() >= 1, true, 'lien vers /e/diaporama/ dans la galerie');
        const galleryImgs = gallery.locator('img');
        assert.equal(await galleryImgs.count() >= 3, true, 'galerie avec au moins 3 photos');
        await galleryImgs.last().scrollIntoViewIfNeeded();
        await page.waitForFunction(() => [...document.querySelectorAll('#galerie img')].every(i => i.complete && i.naturalWidth > 0));
        const gmeta = await galleryImgs.evaluateAll(els => els.map(e => ({ alt: e.getAttribute('alt'), src: e.getAttribute('src'), w: e.getAttribute('width'), h: e.getAttribute('height'), nw: e.naturalWidth, rh: e.getBoundingClientRect().height })));
        assert.ok(gmeta.every(m => m.alt && m.alt.trim().length > 0), 'alt fidèles sur les photos de la galerie');
        assert.ok(gmeta.every(m => m.src && m.src.startsWith('/e/img/') && m.src.endsWith('.webp')), 'photos locales webp');
        assert.ok(gmeta.every(m => m.w && m.h && m.nw > 0), 'dimensions intrinsèques déclarées (width/height, pas de saut de mise en page)');
        assert.ok(gmeta.every(m => m.rh >= 120), 'photos rendues à une taille lisible');
        checks.push('galerie courte : lien /e/diaporama/ + ≥3 photos locales dimensionnées');

        /* Arbre de fin animé (brief 13) : #endTree (logo DDS) révélé au scroll */
        assert.equal(await page.locator('#endTree').count(), 1, 'arbre de fin #endTree présent');
        checks.push('arbre de fin #endTree présent');

        /* Le panier reste accessible via le header (plus d'ajout depuis la landing) */
        await page.locator('.corners [data-open-cart]').click();
        await wait(700);
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false');
        await checkA11y(page, 'accueil panier ouvert');
        await page.screenshot({ path: path.join(output, 'desktop-cart.png') });
        await page.keyboard.press('Escape');
        await wait(600);
        checks.push('panier accessible via le header, tiroir + Escape fonctionnels');

        await revealForCapture(page);
        const treeBox = await page.locator('#endTree').evaluate(el => {
          const r = el.getBoundingClientRect(), block = el.closest('#contact');
          return { height: r.height, visible: getComputedStyle(el).opacity === '1', gap: block.querySelector('.contact-title').getBoundingClientRect().top - r.bottom };
        });
        assert.ok(treeBox.visible && treeBox.height >= 100, 'arbre de fin visible à sa taille');
        assert.match(await page.locator('#endTree img').evaluate(el => getComputedStyle(el).filter), /invert\(1\)/, 'arbre clair sur le fond sombre');
        assert.ok(treeBox.gap >= 0 && treeBox.gap <= 60, `pas de grand espace entre arbre et titre (écart ${Math.round(treeBox.gap)} px)`);
        await page.evaluate(() => scrollTo({ top: document.scrollingElement.scrollHeight, behavior: 'instant' }));
        assert.ok(await page.locator('footer .copy .foot-tree').evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.height >= 32 && box.top >= 0 && box.bottom <= innerHeight;
        }), 'l’arbre du pied reste visible tout en bas');
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await checkA11y(page, 'accueil flux naturel');
        await page.screenshot({ path: path.join(output, 'desktop-home.png'), fullPage: true });
        const resources = await page.evaluate(() => performance.getEntriesByType('resource').map(r => ({ name: r.name, transferSize: r.transferSize, encodedBodySize: r.encodedBodySize })));
        report.resources = resources;
        assert.equal(resources.some(r => /fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr/.test(r.name)), false);
        assert.equal(resources.some(r => /\/img\/.+\.(?:jpg|png)/.test(r.name)), false);
        assert.deepEqual(errors, []);
        checks.push('assets locaux, zéro erreur console/HTTP, axe clean');

        /* (brief 14 : le CTA huile est dans le cadre #huile — testé ci-dessous) */
        await page.locator('#huile a[href="/e/boutique/"]').first().click();
        await page.waitForURL('**/e/boutique/', { timeout: 8000 });
        assert.match(page.url(), /\/e\/boutique\/$/, 'le CTA huile navigue vers /e/boutique/');
        checks.push('CTA huile (cadre) → /e/boutique/');
      } finally { await context.close(); }
    });

    /* ---------- Intro logo ×2 : un geste ne doit jamais retenir ---------- */
    await run('intro-skip', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const page = await context.newPage();
        await page.goto(`${ORIGIN}/e/`, { waitUntil: 'domcontentloaded' });
        assert.equal(await page.locator('body').evaluate(el => el.classList.contains('intro-on')), true);
        const started = Date.now();
        await page.mouse.move(700, 420);
        await page.mouse.wheel(0, 400);
        await page.waitForFunction(() => !document.body.classList.contains('intro-on'), null, { timeout: 1500 });
        assert.equal(Date.now() - started < 1000, true, 'le wheel saute immédiatement l\'intro');
        await wait(400);
        const y = await page.evaluate(() => scrollY);
        await page.mouse.wheel(0, 400); await wait(300);
        assert.ok(await page.evaluate(() => scrollY) > y, 'après l\'intro, le défilement natif est libre');
        checks.push('wheel pendant l\'intro la saute immédiatement ; défilement natif ensuite');
      } finally { await context.close(); }
    });

    await run('intro-fondu-tactile', async checks => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      try {
        const page = await context.newPage();
        for (const mode of ['tap', 'automatique']) {
          await page.goto(`${ORIGIN}/e/`, { waitUntil: 'domcontentloaded' });
          await page.waitForFunction(() => document.querySelector('#homeLogo svg') && getComputedStyle(document.querySelector('#homeLogo')).opacity === '1' && document.body.classList.contains('intro-on'));
          await page.evaluate(() => {
            window.introFrames = [];
            const alpha = selector => +getComputedStyle(document.querySelector(selector)).opacity;
            const record = () => {
              window.introFrames.push({ logo: alpha('#homeLogo'), photo: alpha('#homeClip'), site: alpha('.home-content') });
              if (document.body.classList.contains('intro-on')) requestAnimationFrame(record);
            };
            requestAnimationFrame(record);
          });
          if (mode === 'tap') await page.touchscreen.tap(190, 350);
          await page.waitForFunction(() => !document.body.classList.contains('intro-on'), null, { timeout: mode === 'tap' ? 1200 : 8000 });
          const frames = await page.evaluate(() => window.introFrames);
          const between = n => n > .03 && n < .97;
          assert.ok(frames.some(f => between(f.logo) && between(f.photo) && between(f.site)), `${mode}: logo, photo et site fondent ensemble`);
          assert.equal(await page.locator('#homeLogo').evaluate(el => el.hidden), true);
          assert.ok(await page.locator('header .cart-btn').isVisible());
          checks.push(`${mode}: fondu tactile mesuré image par image`);
        }
      } finally { await context.close(); }
    });

    /* ---------- Scroll-snap natif de proximité (GO Julien) : rappel doux, molette libre ---------- */
    await run('accueil-snap', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page, errors } = await openPage(context, base);
        const snap = await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType);
        assert.match(snap, /\by\b/, 'scroll-snap vertical natif sur l’accueil');
        assert.doesNotMatch(snap, /mandatory/, 'snap de proximité (pas mandatory, pas de scène verrouillée)');
        const targets = await page.evaluate(() => {
          const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          return [...document.querySelectorAll('main section')]
            .filter(el => getComputedStyle(el).scrollSnapAlign !== 'none')
            .map(el => ({ id: el.id || '(sans id)', pos: el.getBoundingClientRect().top + scrollY - pad }));
        });
        assert.ok(targets.length >= 3, 'au moins 3 points de snap (sections de l’accueil)');
        /* à l'arrêt près d'une section, le snap natif rappelle la page sur le point de snap */
        for (const t of targets.slice(1, 3)) {
          await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), t.pos - 40);
          await wait(800);
          const y = await page.evaluate(() => scrollY);
          assert.ok(Math.abs(y - t.pos) <= 20, `snap de proximité : section ${t.id} rappelée à ${Math.round(t.pos)} (obtenu ${Math.round(y)})`);
        }
        /* la molette reste libre : rafale de petits deltas → défilement continu, pas de saut de scène */
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await wait(400);
        await page.mouse.move(700, 420);
        const positions = [];
        for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 12); await wait(16); positions.push(await page.evaluate(() => scrollY)); }
        assert.ok(positions.at(-1) > positions[0] + 100, 'une rafale de molette défile réellement la page');
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await wait(400);
        assert.ok(await page.evaluate(() => scrollY) < 5, 'retour haut libre');
        assert.deepEqual(errors, []);
        checks.push('scroll-snap y proximity natif : rappel près des sections, rafale molette continue, retour haut libre');
      } finally { await context.close(); }
    });

    /* ---------- Galerie clavier : lien /e/diaporama/ focusable, Enter navigue, photos locales ---------- */
    await run('galerie-clavier', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page, errors } = await openPage(context, base);
        const link = page.locator('#galerie a[href="/e/diaporama/"]').first();
        assert.equal(await link.count(), 1, 'lien diaporama dans la galerie');
        await link.focus();
        assert.equal(await link.evaluate(el => el === document.activeElement), true, 'lien diaporama focusable au clavier');
        await page.keyboard.press('Enter');
        await page.waitForURL(/\/e\/diaporama\/$/, { timeout: 8000 });
        await page.waitForLoadState('networkidle');
        assert.equal(await page.locator('h1').count(), 1, 'diaporama : un seul h1');
        const thumbs = page.locator('.shot-link img');
        await thumbs.last().scrollIntoViewIfNeeded();
        await page.waitForFunction(() => [...document.querySelectorAll('.shot-link img')].every(i => i.complete && i.naturalWidth > 0));
        assert.ok(await thumbs.count() >= 3, 'diaporama : photos locales chargées');
        assert.ok(await thumbs.evaluateAll(images => images.every(i => i.alt.trim() && i.src.startsWith(location.origin + '/e/img/'))), 'diaporama : photos locales et décrites');
        const firstPhoto = page.locator('.shot-link').first();
        await firstPhoto.press('Enter');
        await page.locator('#viewer[open]').waitFor();
        await page.keyboard.press('ArrowRight');
        assert.match(await page.locator('#v-count').innerText(), /^2\s*\//);
        await page.keyboard.press('Escape');
        assert.ok(await firstPhoto.evaluate(el => document.activeElement === el));
        await page.screenshot({ path: path.join(output, 'diaporama-desktop.png'), fullPage: true });
        assert.deepEqual(errors, []);
        checks.push('galerie : lien diaporama au clavier (focus + Enter), page /e/diaporama/ avec photos locales, Tab navigue');
      } finally { await context.close(); }
    });

    await run('mobile-gestes', async checks => {
      for (const [width, height] of [[320, 568], [390, 844]]) {
        const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
        try {
          const page = await context.newPage();
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          const touch = await context.newCDPSession(page);
          const at = (sel, top) => page.waitForFunction(([selector, y]) => Math.abs(document.querySelector(selector).getBoundingClientRect().top - y) < 4, [sel, top]);
          for (const { url, start, selectors, top } of [
            { url: base, start: '#accueil', selectors: ['#huile', '#domaine', '#galerie', '#contact'], top: 64 },
            { url: `${ORIGIN}/e/cultures/`, start: '.culture-start', selectors: ['#olive', '#vigne', '#amande'], top: 64 }
          ]) {
            await page.goto(url);
            assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'y mandatory');
            for (const selector of [start, ...selectors]) {
              assert.equal(await page.locator(selector).evaluate(el => getComputedStyle(el).scrollSnapStop), 'always');
            }
            await swipe(touch, width / 2, height * .83, width / 2, height * .19);
            await at(selectors[0], top);
            await wait(240);
            await at(selectors[0], top);
            if (start === '#accueil') {
              await page.locator('#galerie').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
              await at('#galerie', top);
              const inside = await page.locator('#galerie').evaluate(el => {
                const rect = el.getBoundingClientRect();
                const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
                return scrollY + rect.top - pad + (rect.height - (innerHeight - pad)) / 2;
              });
              await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), inside);
              assert.ok(Math.abs((await page.evaluate(() => scrollY)) - inside) < 4, 'galerie longue lisible entre les arrêts');
            } else {
              await page.locator('#olive.is-arriving').waitFor({ state: 'attached' });
              await page.locator('.culture-nav a[href="#vigne"]').evaluate(el => el.click());
              await at('#vigne', top);
              await page.locator('#vigne.is-arriving').waitFor({ state: 'attached' });
              await page.locator('#amande').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
              await at('#amande', top);
              await page.locator('#amande.is-arriving').waitFor({ state: 'attached' });
              await page.screenshot({ path: path.join(output, `cultures-arret-${width}.png`) });
            }
            await page.locator('.foot').evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
            await page.waitForFunction(() => Math.abs(scrollY + innerHeight - document.scrollingElement.scrollHeight) < 4);
            await page.emulateMedia({ reducedMotion: 'reduce' });
            assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'none');
            await page.emulateMedia({ reducedMotion: 'no-preference' });
          }
          await page.goto(`${ORIGIN}/e/diaporama/`);
          const first = page.locator('.shot-link').first();
          await first.locator('img').evaluate(img => img.decode());
          assert.ok(await first.evaluate(el => el.getBoundingClientRect().top + 44 < innerHeight), 'première photo utilisable dès le premier écran');
          await first.tap();
          const viewer = page.locator('#viewer[open]');
          await viewer.waitFor();
          assert.equal(await viewer.getByText('1 / 11', { exact: true }).count(), 1);
          const track = viewer.locator('#v-track');
          const stage = await track.boundingBox();
          const y = stage.y + stage.height / 2;
          const move = (type, x) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
          await move('touchStart', width * .86);
          for (const x of [.74, .62, .5, .38, .26, .14]) { await move('touchMove', width * x); await wait(16); }
          assert.ok(await track.evaluate(el => el.scrollLeft > 30 && el.scrollLeft < el.clientWidth), 'la photo suit le doigt avant qu’il soit levé');
          await move('touchEnd');
          const atSlide = (i) => page.waitForFunction(n => { const t = document.querySelector('#v-track'); return Math.abs(t.scrollLeft - n*t.clientWidth) < 3; }, i);
          await atSlide(1);
          await viewer.getByText('2 / 11', { exact: true }).waitFor();
          await swipe(touch, width * .14, y, width * .86, y);
          await atSlide(0);
          await viewer.getByText('1 / 11', { exact: true }).waitFor();
          await swipe(touch, width * .5, y - 70, width * .68, y + 70);
          await atSlide(0);
          await viewer.getByText('1 / 11', { exact: true }).waitFor();
          await track.locator('.v-slide[aria-hidden="false"] img').evaluate(img => img.decode());
          await page.screenshot({ path: path.join(output, `diaporama-tactile-${width}.png`) });
          await viewer.getByRole('button', { name: 'Fermer' }).tap();
          await viewer.waitFor({ state: 'hidden' });
          await page.locator('.shot-link').nth(3).tap();
          await atSlide(3);
          await viewer.getByText('4 / 11', { exact: true }).waitFor();
          await viewer.getByRole('button', { name: 'Fermer' }).tap();
          assert.deepEqual(errors, []);
          checks.push(`${width}px : arrêts natifs, pages longues, Cultures, ouverture en un tap et gestes horizontaux`);
        } finally { await context.close(); }
      }
    });

    /* ---------- Boutique (Qwen) : +/− par carte, ajouts sans ouverture auto, commande e-mail ---------- */
    await run('boutique-desktop', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page, errors } = await openPage(context, `${ORIGIN}/e/boutique/`);
        assert.equal(await page.locator('h1').count(), 1);
        assert.equal(await page.locator('header [aria-current="page"]').getAttribute('href'), '/e/boutique/');
        /* ordre croissant 25 → 50 → 2 L */
        const order = await page.locator('.card[data-format]').evaluateAll(els => els.map(e => e.dataset.format));
        assert.deepEqual(order, ['25', '50', '2'], 'ordre croissant 25/50/2 L');
        assert.equal(await page.locator('.config, #configurateur').count(), 0, 'plus de configurateur redondant');
        /* Habillage noir (brief 13) : fond --black #0c0b09 ; contraste axe AA vérifié par checkA11y */
        assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(12, 11, 9)', 'boutique fond noir #0c0b09');
        await revealForCapture(page);
        await checkA11y(page, 'boutique desktop');
        await page.screenshot({ path: path.join(output, 'boutique-desktop.png'), fullPage: true });
        checks.push('boutique : ordre 25/50/2 L, un h1, nav active, sans configurateur, axe clean');

        /* Point 6 : +/− par carte ; le 1er ajout (vide→rempli) OUVRE le tiroir, focus dedans */
        await trapMailto(page);
        const card25 = page.locator('.card[data-format="25"]');
        await card25.locator('.qp').click();
        await card25.locator('.qp').click();
        assert.equal(await card25.locator('.q').textContent(), '3');
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true', '+/− quantité : jamais d\'ouverture');
        await card25.locator('[data-add]').click();
        await wait(600);
        assert.equal(await page.locator('#count').textContent(), '3');
        assert.equal(await page.locator('#total').textContent(), '33 €');
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false', '1er ajout (vide→rempli) : tiroir OUVERT');
        assert.equal(await page.evaluate(() => !!document.activeElement.closest('#cart-drawer')), true, 'focus dans le tiroir');
        assert.match(await card25.locator('.confirm').textContent(), /3 × 25 cl ajoutées au panier/);
        checks.push('1er ajout (vide→rempli) ouvre le tiroir, focus dedans, confirmation + compteur 3');

        /* Échap ferme et rend le focus au bouton d'ajout */
        await page.keyboard.press('Escape');
        await wait(600);
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true');
        assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('.card[data-format="25"] [data-add]')), true, 'Échap rend le focus au bouton d\'ajout');
        checks.push('Échap ferme le tiroir et rend le focus au bouton d\'ajout');

        /* Ajout suivant (panier déjà rempli) : PAS de réouverture, confirmation + compteur */
        await page.locator('.card[data-format="50"] [data-add]').click();
        await wait(400);
        assert.equal(await page.locator('#count').textContent(), '4');
        assert.equal(await page.locator('#total').textContent(), '53 €');
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true', 'ajout suivant : tiroir reste fermé');
        assert.match(await page.locator('.card[data-format="50"] .confirm').textContent(), /1 × 50 cl ajoutées au panier/);
        checks.push('ajout suivant sans réouverture, confirmation près du bouton + compteur 4, total 53 €');

        /* « Voir le panier » ouvre le tiroir sur demande */
        await page.locator('.see-cart').click();
        await wait(700);
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false');
        assert.equal(await page.evaluate(() => !!document.activeElement.closest('#cart-drawer')), true);
        await page.locator('#gift').check();
        await page.locator('#gift-message').fill('Joyeux anniversaire');
        assert.equal(await page.locator('#gift-message').isVisible(), true);
        await checkA11y(page, 'boutique panier ouvert avec cadeau');
        await page.screenshot({ path: path.join(output, 'boutique-cart.png') });
        checks.push('« Voir le panier » ouvre le tiroir, focus dedans, cadeau + message');

        /* Commande par e-mail : « Préparer ma commande par e-mail » → mailto avec récapitulatif */
        await page.locator('#checkout').click();
        await wait(300);
        const mailtos = await page.evaluate(() => window.__mailtos);
        assert.ok(mailtos.length >= 1, 'un brouillon mailto doit être ouvert');
        const orderUrl = mailtos.find(u => /subject=Commande/.test(u));
        assert.ok(orderUrl, 'mailto de commande avec sujet Commande');
        const u = new URL(orderUrl);
        assert.ok(u.searchParams.get('subject').includes('Commande'));
        const body = u.searchParams.get('body');
        assert.match(body, /3 × Huile d'olive · 25 cl/);
        assert.match(body, /1 × Huile d'olive · 50 cl/);
        assert.match(body, /Total : 53 €/);
        assert.match(body, /Joyeux anniversaire/);
        assert.equal(await page.locator('#toast').evaluate(el => el.classList.contains('on')), true);
        assert.match(await page.locator('#toast').textContent(), /Brouillon d'e-mail ouvert/);
        checks.push('« Préparer ma commande par e-mail » ouvre un mailto avec récap (lignes, total, cadeau), toast confirmation');

        /* Escape restaure le focus ; quantités dans le tiroir */
        await page.keyboard.press('Escape');
        await wait(600);
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true');
        await page.locator('.see-cart').click();
        await wait(600);
        await page.locator('#lines [data-dec]').first().click();
        assert.equal(await page.locator('#count').textContent(), '3');
        checks.push('Escape restaure ; les quantités du tiroir modifient le compteur');

        /* persistance entre pages */
        await page.keyboard.press('Escape');
        await wait(300);
        await page.reload({ waitUntil: 'networkidle' });
        assert.equal(await page.locator('#count').textContent(), '3', 'persistance au rechargement');
        await page.goto(`${ORIGIN}/e/venir/`, { waitUntil: 'networkidle' });
        assert.equal(await page.locator('#count').textContent(), '3', 'le panier suit boutique → venir');
        await page.locator('.corners [data-open-cart]').click();
        await wait(500);
        assert.equal(await page.locator('#total').textContent(), '42 €', '2 × 25 cl + 1 × 50 cl après décrément');
        /* Point 6 : recharger avec panier non vide → l'ajout suivant N'OUVRE pas */
        await page.goto(`${ORIGIN}/e/boutique/`, { waitUntil: 'networkidle' });
        assert.equal(await page.locator('#count').textContent(), '3', 'panier non vide au rechargement');
        await page.locator('.card[data-format="2"] [data-add]').click();
        await wait(400);
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true', 'rechargé non vide : ajout suivant sans ouverture');
        checks.push('rechargement panier non vide : l\'ajout suivant n\'ouvre pas le tiroir');
        /* Vider le panier → le prochain ajout OUVRE à nouveau */
        await page.locator('.corners [data-open-cart]').click();
        await wait(500);
        for (let i = 0; i < 12; i++) { const dec = page.locator('#lines [data-dec]').first(); if (await dec.count() === 0) break; await dec.click(); await wait(120); }
        assert.equal(await page.locator('#count').textContent(), '0', 'panier vidé');
        await page.keyboard.press('Escape');
        await wait(400);
        await page.locator('.card[data-format="25"] [data-add]').click();
        await wait(500);
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false', 'panier vidé puis ajout : tiroir rouvre');
        checks.push('panier vidé → le prochain ajout ouvre à nouveau le tiroir');
        await page.keyboard.press('Escape');
        await wait(300);
        assert.deepEqual(errors, []);
        checks.push('panier persistant (reload + cross-page), zéro erreur console/HTTP');
      } finally { await context.close(); }
    });

    /* ---------- Séquence boutique (brief 15) : cartes une par une, jamais toutes simultanées ---------- */
    await run('boutique-sequence', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const page = await context.newPage();
        await page.goto(`${ORIGIN}/e/boutique/`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(1200);
        const ops = await page.locator('.card').evaluateAll(els => els.map(e => +getComputedStyle(e).opacity));
        assert.ok(ops[0] >= ops[2], 'cartes en stagger : la 1re plus avancée que la 3e');
        assert.ok(ops.some(o => o < 1), 'les cartes ne sont pas toutes apparues simultanément');
        await page.waitForTimeout(2800);
        const final = await page.locator('.card').evaluateAll(els => els.map(e => +getComputedStyle(e).opacity));
        assert.deepEqual(final, [1, 1, 1], 'toutes les cartes finissent visibles');
        checks.push('séquence boutique : voile → titre → cartes une par une (stagger), jamais toutes simultanées');
      } finally { await context.close(); }
    });

    /* ---------- Premier paint Boutique (GO Julien) : pas de flash, même vendor retardé ----------
       Filmstrip mesurable : captures réelles de la zone du titre pendant le chargement, vendor
       retardé 1,6 s. Le voile précède le titre ; une fois lisible, le titre ne disparaît plus.
       Aucune classe privée (.entry-veil, .is-entering) : observation visuelle du rendu. */
    await run('boutique-premier-paint', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      const analyzer = await browser.newPage();
      await analyzer.goto('about:blank');
      try {
        await context.route('**/e/vendor/**', async route => { await wait(1600); await route.continue(); });
        const page = await context.newPage();
        const t0 = Date.now();
        await page.goto(`${ORIGIN}/e/boutique/`, { waitUntil: 'commit' });
        await page.waitForSelector('h1', { state: 'attached' });
        const box = await page.locator('h1').boundingBox();
        assert.ok(box && box.width > 10 && box.height > 10, 'h1 mis en page dès le premier paint');
        const clip = {
          x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 24),
          width: Math.min(1440 - Math.max(0, box.x - 24), box.width + 48), height: box.height + 48
        };
        const dir = path.join(output, 'boutique-premier-paint');
        fs.mkdirSync(dir, { recursive: true });
        const frames = [];
        for (let i = 0; i < 40; i++) {
          const shot = await page.screenshot({ clip });
          fs.writeFileSync(path.join(dir, `frame-${String(i).padStart(2, '0')}.png`), shot);
          frames.push({ t: Date.now() - t0, ...await frameStats(analyzer, shot) });
          await wait(60);
        }
        fs.writeFileSync(path.join(dir, 'frames.json'), JSON.stringify(frames, null, 2));
        assert.ok(frames[0].ink < 0.005, 'au premier paint, le titre n’apparaît pas avant le voile');
        const titleFrame = frames.findIndex(f => f.ink > 0.01);
        assert.ok(titleFrame > 0, 'le titre devient lisible après le premier paint');
        const blank = frames.slice(titleFrame + 1).filter(f => f.ink < 0.005);
        assert.deepEqual(blank.map(f => f.t), [], 'le titre ne disparaît jamais une fois apparu');
        checks.push(`filmstrip ${frames.length} captures : voile puis titre lisible à ${frames[titleFrame].t} ms, sans disparition (vendor retardé 1,6 s)`);
        await page.close();

        /* Animation indisponible (vendor bloqué) : la page reste intégralement lisible. */
        const blocked = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
        try {
          await blocked.route('**/e/vendor/**', route => route.abort());
          const p2 = await blocked.newPage();
          await p2.goto(`${ORIGIN}/e/boutique/`, { waitUntil: 'networkidle' });
          const vis = await p2.evaluate(() => {
            const op = el => +getComputedStyle(el).opacity;
            const h1 = document.querySelector('h1');
            const cards = [...document.querySelectorAll('article[data-format]')];
            return { h1: op(h1) >= .99 && h1.getBoundingClientRect().height > 10, cards: cards.length === 3 && cards.every(c => op(c) >= .99) };
          });
          assert.equal(vis.h1, true, 'titre lisible si l’animation est indisponible');
          assert.equal(vis.cards, true, '3 cartes lisibles si l’animation est indisponible');
          await p2.screenshot({ path: path.join(output, 'boutique-sans-animation.png'), fullPage: true });
          checks.push('vendor bloqué : titre + 3 cartes lisibles (page utilisable sans animation)');
        } finally { await blocked.close(); }
      } finally { await analyzer.close(); await context.close(); }
    });

    /* ---------- Venir (GO Julien) : « Venir au domaine », #ecrire-au-domaine, Copier l'adresse ---------- */
    await run('venir-desktop', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: ORIGIN });
      try {
        const { page, errors } = await openPage(context, `${ORIGIN}/e/venir/`);
        assert.equal(await page.locator('h1').count(), 1);
        assert.match(await page.locator('h1').textContent(), /Venir au domaine/);
        const h1State = await page.locator('h1').evaluate(el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return { w: r.width, h: r.height, opacity: +s.opacity, visibility: s.visibility }; });
        assert.ok(h1State.w > 1 && h1State.h > 1 && h1State.opacity >= .99 && h1State.visibility === 'visible', 'H1 « Venir au domaine » visible (pas sr-only)');
        assert.equal(await page.locator('h1').evaluate(el => getComputedStyle(el, '::before').content), 'none', 'pas de voile derrière le titre');
        /* point 5 Julien : menu Contact → /e/contact/ ; Venir n'est plus dans le nav (pas d'aria-current ici) */
        assert.equal(await page.locator('header [aria-current="page"]').count(), 0, 'Venir hors nav : pas d\'aria-current');
        assert.equal(await page.locator('.main-nav a[href="/e/contact/"]').count(), 1, 'menu Contact vers /e/contact/');
        /* section écrire après le hero, aucun formulaire */
        const section = page.locator('#ecrire-au-domaine');
        assert.equal(await section.count(), 1, 'section #ecrire-au-domaine présente');
        assert.ok(await section.evaluate(el => el.querySelector('h2').getBoundingClientRect().top >= innerHeight), 'titre Écrire au domaine sous le premier écran');
        const afterHero = await page.evaluate(() => {
          const hero = document.querySelector('main section');
          const sec = document.getElementById('ecrire-au-domaine');
          return !!(hero && sec && hero !== sec && (hero.compareDocumentPosition(sec) & Node.DOCUMENT_POSITION_FOLLOWING));
        });
        assert.equal(afterHero, true, 'la section écrire suit le hero');
        assert.equal(await page.locator('main form').count(), 0, 'plus de formulaire sur Venir');
        assert.equal(await page.locator('main input, main textarea').count(), 0, 'plus de champs de contact');
        assert.match(await page.locator('main').textContent(), /433 chemin de Tourredon/i);
        assert.match(await page.locator('main').textContent(), /13810 Eygalières/);
        assert.match(await section.textContent(), /contact@ledomainedessens\.fr/);
        checks.push('H1 visible Venir au domaine, section #ecrire-au-domaine après le hero, adresse, aucun formulaire');

        /* Le lien direct existant vers la section d’adresse reste valable. */
        await page.goto(`${ORIGIN}/e/venir/#ecrire-au-domaine`);
        await wait(900);
        const inView = await section.evaluate(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > 0; });
        assert.equal(inView, true, 'le lien ancré amène la section écrire à l’écran');
        checks.push('lien ancré → section écrire visible à l’écran');

        /* « Copier l'adresse » : le presse-papiers reçoit l'adresse complète, rien n'est envoyé */
        await trapMailto(page);
        const copy = page.getByRole('button', { name: /Copier l['’]adresse/ });
        assert.equal(await copy.count(), 1, 'bouton Copier l’adresse');
        await copy.click();
        await wait(300);
        const copied = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
        assert.equal(copied.trim(), 'contact@ledomainedessens.fr', 'adresse e-mail copiée dans le presse-papiers');
        assert.equal(await page.evaluate(() => window.__mailtos.length), 0, 'copier l’adresse n’envoie rien');
        checks.push('« Copier l’adresse » copie l’adresse complète dans le presse-papiers, aucun envoi');

        const maps = page.locator('a[href^="https://maps.google.com/"]').first();
        assert.equal(await maps.getAttribute('rel'), 'noopener');
        await revealForCapture(page);
        await checkA11y(page, 'venir desktop');
        await page.screenshot({ path: path.join(output, 'venir-desktop.png'), fullPage: true });
        assert.deepEqual(errors, []);
        checks.push('itinéraire noopener, axe clean, zéro erreur console/HTTP');
      } finally { await context.close(); }
    });

    /* ---------- Sans JavaScript : contenu lisible, commande par e-mail directe ---------- */
    await run('sans-js', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      try {
        const page = await context.newPage();
        await page.goto(`${ORIGIN}/e/venir/`);
        assert.equal(await page.locator('main form').count(), 0, 'Venir : aucun formulaire');
        const section = page.locator('#ecrire-au-domaine');
        assert.equal(await section.count(), 1, 'Venir : section #ecrire-au-domaine présente sans JS');
        assert.equal(await section.isVisible(), true, 'Venir : section écrire lisible sans JS');
        assert.match(await section.textContent(), /contact@ledomainedessens\.fr/);
        const sectionOpacity = await section.evaluate(el => +getComputedStyle(el).opacity);
        assert.ok(sectionOpacity >= .99, 'Venir : section écrire non masquée sans JS');
        await page.goto(`${ORIGIN}/e/venir/#ecrire-au-domaine`);
        await wait(400);
        const anchored = await section.evaluate(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
        assert.equal(anchored, true, 'Venir : ancre #ecrire-au-domaine atteignable sans JS');
        assert.equal(await page.locator('noscript a[href="mailto:contact@ledomainedessens.fr"], a[href="mailto:contact@ledomainedessens.fr"]').count() >= 1, true);
        await page.goto(`${ORIGIN}/e/boutique/`);
        assert.equal(await page.locator('.card[data-format]').count(), 3, 'les 3 formats restent lisibles sans JS');
        assert.equal(await page.locator('#checkout').count(), 1, 'bouton Préparer un e-mail présent (phrase commande retirée de la grille, brief 14)');
        assert.equal(await page.locator('noscript a[href="mailto:contact@ledomainedessens.fr"]').count() >= 1, true);
        await page.goto(base);
        const h1 = await page.locator('h1').count();
        assert.equal(h1, 1, 'accueil : un h1 lisible sans JS');
        assert.equal(await page.locator('#huile img').count() >= 1, true, 'évocation huile lisible sans JS');
        assert.match(await page.locator('body').textContent(), /Le domaine en images/, 'galerie lisible sans JS');
        assert.equal(await page.locator('#galerie a[href="/e/diaporama/"]').count() >= 1, true, 'lien diaporama lisible sans JS');
        checks.push('sans JS : venir #ecrire-au-domaine lisible + ancre fonctionnelle, boutique 3 formats + bouton e-mail, accueil évocation + galerie + lien diaporama lisibles');
      } finally { await context.close(); }
    });

    /* ---------- Pages éditoriales (Kimi) : cohérence panier / commande e-mail ---------- */
    await run('pages-editoriales', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        for (const slug of ['domaine', 'cultures', 'mentions-legales']) {
          const { page, errors } = await openPage(context, `${ORIGIN}/e/${slug}/`);
          assert.equal(await page.locator('h1').count(), 1, `${slug}: un seul h1`);
          assert.equal(await page.locator('header nav a, header a').count() >= 5, true, `${slug}: nav complète`);
          await revealForCapture(page);
          await checkA11y(page, slug);
          assert.deepEqual(errors, [], `${slug}: aucune erreur HTTP/console (assets 404 ?)`);
          await page.screenshot({ path: path.join(output, `${slug}-desktop.png`), fullPage: true });
          /* tiroir : commande par e-mail cohérente */
          await trapMailto(page);
          await page.locator('.corners [data-open-cart]').click();
          await wait(500);
          assert.match(await page.locator('#dfoot').textContent(), /Votre panier est repris dans un brouillon/);
          assert.match(await page.locator('#checkout').textContent(), /Préparer ma commande par e-mail/);
          await page.locator('#checkout').click();
          await wait(300);
          const mailtos = await page.evaluate(() => window.__mailtos);
          assert.ok(mailtos.some(u => /subject=Commande/.test(u)), `${slug}: mailto de commande ouvert`);
          await page.keyboard.press('Tab');
          const mailLink = page.locator('#toast a[href^="mailto:contact@ledomainedessens.fr"]');
          assert.equal(await mailLink.evaluate(el => el === document.activeElement), true, `${slug}: lien mailto accessible au clavier`);
          await wait(2400);
          assert.equal(await page.locator('#toast').evaluate(el => el.classList.contains('on') && !el.hidden), true, `${slug}: toast maintenu pendant le focus`);
          await page.keyboard.press('Escape');
          await page.close();
          checks.push(`${slug}: h1, nav, axe, zéro 404, commande e-mail + focus mailto maintenu`);
        }
      } finally { await context.close(); }
    });

    /* ---------- Pieds de page : E-mail ouvre Contact, accueil et galerie compris ---------- */
    await run('footers-ecrire', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        for (const slug of ['', 'boutique/', 'venir/', 'domaine/', 'cultures/', 'mentions-legales/', 'diaporama/', 'contact/']) {
          const url = `${ORIGIN}/e/${slug}`;
          const { page, errors } = await openPage(context, url);
          assert.deepEqual(errors, [], `${url}: page joignable (zéro 404)`);
          const mail = page.locator('footer a').filter({ hasText: /^E-mail$/ }).first();
          assert.equal(await mail.count(), 1, `${url}: lien E-mail au pied`);
          assert.equal(await mail.getAttribute('href'), '/e/contact/', `${url}: E-mail pointe vers Contact`);
          if (slug === '') {
            await mail.click();
            await page.waitForURL(`${ORIGIN}/e/contact/`);
            assert.equal(await page.getByRole('heading', { name: 'Contact' }).count(), 1);
            await trapMailto(page);
            const form = page.locator('form');
            for (const field of ['Nom', 'E-mail', 'Objet', 'Message']) await form.getByLabel(field, { exact: true }).fill('test@example.com');
            assert.equal(await form.getByRole('button', { name: 'Ouvrir dans ma messagerie' }).isDisabled(), false);
            const requests = [];
            page.on('request', req => requests.push(req.method()));
            await form.getByLabel('Objet').press('Enter');
            assert.equal(page.url(), `${ORIGIN}/e/contact/`);
            assert.ok(!requests.includes('POST'), 'aucune soumission');
            await page.addScriptTag({ content: axe.source });
            await checkA11y(page, 'contact');
            await page.locator('.corners').getByRole('link', { name: 'Panier' }).click();
            await page.waitForURL(`${ORIGIN}/e/boutique/?panier=1`);
            await page.waitForFunction(() => document.querySelector('#cart-drawer').getAttribute('aria-hidden') === 'false');
          }
          await page.close();
          checks.push(`${url} : E-mail du pied → /e/contact/`);
        }
      } finally { await context.close(); }
    });

    /* ---------- Mobile 320 ---------- */
    await run('mobile-320', async checks => {
      const small = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
      try {
        /* accueil (Kimi) — flux naturel */
        const { page: mobile } = await openPage(small, base);
        await mobile.screenshot({ path: path.join(output, 'mobile-320-home.png') });
        const homeOverflow = await mobile.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1);
        assert.equal(homeOverflow, false, 'accueil : débordement horizontal à 320 px');
        await mobile.close();
        checks.push('accueil : 320 px sans débordement (flux naturel)');

        /* toutes les pages intérieures */
        for (const slug of ['boutique', 'venir', 'domaine', 'cultures', 'mentions-legales']) {
          const { page } = await openPage(small, `${ORIGIN}/e/${slug}/`);
          await revealForCapture(page);
          const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1);
          assert.equal(overflow, false, `${slug}: débordement horizontal à 320 px`);
          assert.deepEqual(await clippedControls(page, 'main button, main a, header button, header a, footer a', true), [], `${slug}: contrôles rognés horizontalement`);
          await checkA11y(page, `mobile 320 ${slug}`);
          await page.screenshot({ path: path.join(output, `mobile-320-${slug}.png`), fullPage: true });
          await page.locator('.corners [data-open-cart]').click();
          await wait(700);
          assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false');
          await checkA11y(page, `mobile 320 ${slug} cart open`);
          await page.screenshot({ path: path.join(output, `mobile-320-${slug}-cart.png`) });
          await page.close();
          checks.push(`${slug}: 320 px sans débordement, tiroir ouvert, axe clean`);
        }
      } finally { await small.close(); }
    });

    /* ---------- Mobile 390 (iPhone courant) ---------- */
    await run('mobile-390', async checks => {
      const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      try {
        const { page: home } = await openPage(phone, base);
        const homeOverflow = await home.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1);
        assert.equal(homeOverflow, false, 'accueil : débordement horizontal à 390 px');
        await home.screenshot({ path: path.join(output, 'mobile-390-home.png') });
        await home.close();
        checks.push('accueil : 390 px sans débordement');
        for (const slug of ['boutique', 'venir', 'domaine', 'cultures', 'mentions-legales']) {
          const { page } = await openPage(phone, `${ORIGIN}/e/${slug}/`);
          await revealForCapture(page);
          const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1);
          assert.equal(overflow, false, `${slug}: débordement horizontal à 390 px`);
          assert.deepEqual(await clippedControls(page, 'main button, main a, header button, header a, footer a', true), [], `${slug}: contrôles rognés horizontalement`);
          await checkA11y(page, `mobile 390 ${slug}`);
          await page.screenshot({ path: path.join(output, `mobile-390-${slug}.png`), fullPage: true });
          await page.locator('.corners [data-open-cart]').click();
          await wait(700);
          assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false');
          await checkA11y(page, `mobile 390 ${slug} cart open`);
          await page.screenshot({ path: path.join(output, `mobile-390-${slug}-cart.png`) });
          await page.close();
          checks.push(`${slug}: 390 px sans débordement, tiroir ouvert, axe clean`);
        }
      } finally { await phone.close(); }
    });

    /* ---------- Reduced motion ---------- */
    await run('reduced-motion', async checks => {
      const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      try {
        /* accueil (Kimi) — flux naturel, molette native non interceptée */
        const { page: rp } = await openPage(reduced, base);
        await rp.evaluate(() => { window.__wheelPrevented = null; document.addEventListener('wheel', e => { window.__wheelPrevented = e.defaultPrevented; }, { passive: true }); });
        await rp.mouse.move(700, 420);
        await rp.mouse.wheel(0, 400);
        await wait(400);
        assert.equal(await rp.evaluate(() => window.__wheelPrevented), false, 'reduced-motion laisse la molette native non interceptée');
        assert.equal(await rp.evaluate(() => scrollY > 0), true, 'reduced-motion conserve le défilement natif');
        const runningInfinite = await rp.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getTiming?.().iterations === Infinity).length);
        assert.equal(runningInfinite, 0);
        /* mouvement réduit : aucun snap, aucun flash d'intro (titre visible d'emblée) */
        const reducedSnap = await rp.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType);
        assert.equal(reducedSnap, 'none', 'mouvement réduit : scroll-snap désactivé');
        const reducedH1 = await rp.locator('h1').evaluate(el => +getComputedStyle(el).opacity);
        assert.ok(reducedH1 >= .99, 'mouvement réduit : titre visible d’emblée, sans flash');
        const noSnap = await rp.evaluate(async () => {
          const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          const el = document.getElementById('huile');
          const pos = el.getBoundingClientRect().top + scrollY - pad;
          scrollTo({ top: pos - 40, behavior: 'instant' });
          await new Promise(resolve => setTimeout(resolve, 600));
          return Math.abs(scrollY - (pos - 40)) < 5;
        });
        assert.equal(noSnap, true, 'mouvement réduit : aucun rappel de snap près d’une section');
        await rp.screenshot({ path: path.join(output, 'reduced-motion.png') });
        await rp.close();
        checks.push('accueil : défilement natif, molette non interceptée, aucune animation infinie, sans snap ni flash');

        /* pages intérieures : reduced-motion lisible, panier fonctionnel */
        for (const slug of ['boutique', 'venir', 'domaine', 'cultures', 'mentions-legales']) {
          const { page } = await openPage(reduced, `${ORIGIN}/e/${slug}/`);
          const state = await page.evaluate(() => ({
            infinite: document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getTiming?.().iterations === Infinity).length,
            hiddenReveals: [...document.querySelectorAll('.rv')].filter(el => +getComputedStyle(el).opacity === 0).length,
            scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
          }));
          assert.equal(state.infinite, 0, `${slug}: animation infinie en reduced-motion`);
          assert.equal(state.hiddenReveals, 0, `${slug}: contenu caché en reduced-motion`);
          assert.notEqual(state.scrollBehavior, 'smooth', `${slug}: scroll smooth en reduced-motion`);
          await page.locator('.corners [data-open-cart]').click();
          await wait(200);
          assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false');
          await page.screenshot({ path: path.join(output, `reduced-motion-${slug}.png`) });
          await page.close();
          checks.push(`${slug}: reduced-motion lisible, panier fonctionnel`);
        }
      } finally { await reduced.close(); }
    });

    /* ---------- Accueil : seuls les décors peuvent dépasser de la barre vitrée ---------- */
    await run('accueil-header-fin', async checks => {
      for (const [width, height] of [[1440, 900], [320, 568], [390, 844]]) {
        const mobile = width < 500;
        const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, locale: 'fr-FR' });
        try {
          const { page, errors } = await openPage(context, base);
          const checkBar = async (light) => {
            if (light) {
              // Un pied plus court que la fenêtre ne peut pas remonter sous la barre.
              const footHeight = await page.locator('.foot').evaluate(el => el.getBoundingClientRect().height);
              if (footHeight < height - 64) await page.setViewportSize({ width, height: Math.floor(footHeight) + 32 });
            }
            await page.evaluate(light => {
              if (light) document.querySelector('.foot').scrollIntoView({ block: 'end', behavior: 'instant' });
              else document.querySelector('#huile').scrollIntoView({ block: 'start', behavior: 'instant' });
            }, light);
            await page.waitForFunction(light => document.body.classList.contains('header-solid') && document.body.classList.contains('on-light') === light, light, { timeout: 5000 });
            const layout = await page.evaluate(() => {
              const header = document.querySelector('header');
              const bar = header.getBoundingClientRect();
              const logo = header.querySelector('.brand-mark').getBoundingClientRect();
              const controls = [...header.querySelectorAll('.site-nav a, .cart-btn')].map(el => {
                const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
                const hit = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
                return { label: el.textContent.trim(), top, bottom, width, height, clickable: el.contains(hit) };
              });
              return { top: bar.top, bottom: bar.bottom, height: bar.height, logoBottom: logo.bottom, logoHeight: logo.height,
                controls, blur: getComputedStyle(header).backdropFilter, overflow: document.scrollingElement.scrollWidth > innerWidth + 1 };
            });
            assert.equal(layout.height, 64, `${width}: barre fine`);
            assert.match(layout.blur, /blur/, `${width}: effet verre conservé`);
            assert.equal(layout.logoHeight, mobile ? 56 : 76, `${width}: taille de l’arbre conservée`);
            assert.ok(layout.logoBottom > layout.bottom, `${width}: l’arbre dépasse de la barre`);
            assert.equal(layout.overflow, false, `${width}: pas de débordement horizontal`);
            assert.deepEqual(layout.controls.map(c => c.label), ['Domaine', 'Cultures', 'Boutique', 'Contact', 'Panier 0']);
            assert.deepEqual(layout.controls.filter(c => c.width <= 0 || c.height <= 0 || !c.clickable || c.top < layout.top || c.bottom > layout.bottom), [], `${width}: liens du menu et panier visibles et accessibles dans la barre`);
            await wait(400);
            await page.screenshot({ path: path.join(output, `accueil-header-${width}x${page.viewportSize().height}-${light ? 'clair' : 'photo'}.png`) });
          };
          await checkBar(false);
          await checkBar(true);
          await page.setViewportSize({ width, height });
          await page.locator('header .cart-btn').press('Enter');
          assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'false');
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('header .cart-btn').evaluate(el => el === document.activeElement), true, `${width}: Échap rend le focus au panier`);
          if (mobile) {
            assert.equal(await page.locator('header').getByRole('button', { name: 'Menu', exact: true }).count(), 0);
            await page.screenshot({ path: path.join(output, `accueil-header-${width}x${height}-menu.png`) });
            await page.locator('header nav a[href="/e/boutique/"]').tap();
            await page.waitForURL(`${ORIGIN}/e/boutique/`);
          }
          assert.deepEqual(errors, []);
          checks.push(`${width}: barre 64 px sur photo et pied clair, arbre apparent, navigation et panier utilisables`);
        } finally { await context.close(); }
      }
    });

    await run('domaine-cultures-bureau', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      try {
        const page = await context.newPage();
        await page.goto(base);
        for (const [label, slug] of [['Domaine', 'domaine'], ['Cultures', 'cultures']]) {
          await page.locator('.corners').getByRole('link', { name: label, exact: true }).click();
          await page.waitForURL(`${ORIGIN}/e/${slug}/`);
          await page.locator('.entry-veil').waitFor({ state: 'hidden' });
          assert.ok(await page.locator('h1').evaluate(el => {
            const bar = document.querySelector('.corners').getBoundingClientRect();
            const title = el.getBoundingClientRect();
            return bar.height === 64 && title.top >= bar.bottom && title.bottom <= innerHeight;
          }), `${label}: titre sous la barre de 64 px`);
          await page.screenshot({ path: path.join(output, `bureau-${slug}-titre.png`) });
        }
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'y mandatory');
        const aligned = async id => {
          await wait(350); // Laisser le geste et la mise en place native se terminer.
          await page.waitForFunction(selector => Math.abs(document.querySelector(selector).getBoundingClientRect().top - 64) < 4, id, { timeout: 5000 });
        };
        await page.mouse.move(900, 600);
        await page.mouse.wheel(0, 1000);
        await aligned('#olive');
        for (const id of ['vigne', 'amande']) {
          await page.locator(`.culture-nav a[href="#${id}"]`).evaluate(link => link.click());
          await aligned(`#${id}`);
        }
        await page.locator('.foot').evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
        await page.waitForFunction(() => Math.abs(scrollY + innerHeight - document.scrollingElement.scrollHeight) < 4);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'none');
        checks.push('navigation réelle : bandeaux fins, premier arrêt à la molette, ancres sous le guide, pied et mouvement réduit');
      } finally { await context.close(); }
    });

    await run('bandeaux-interieurs', async checks => {
      for (const [width, height] of [[320, 568], [390, 844], [1440, 900]]) {
        const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'reduce' });
        try {
          const page = await context.newPage();
          for (const slug of ['domaine', 'cultures', 'boutique', 'venir', 'mentions-legales', 'diaporama', 'contact']) {
            await page.goto(`${ORIGIN}/e/${slug}/`, { waitUntil: 'domcontentloaded' });
            await page.evaluate(() => document.fonts.ready);
            const layout = await page.locator('.corners').evaluate(bar => {
              const { height, bottom } = bar.getBoundingClientRect();
              const controls = [...bar.querySelectorAll('nav a,.cart-btn')].map(e => {
                const r = e.getBoundingClientRect();
                return r.height >= 44 && r.top >= 0 && r.bottom <= bottom && r.left >= 0 && r.right <= innerWidth && e.contains(document.elementFromPoint((r.left+r.right)/2, (r.top+r.bottom)/2));
              });
              return [height, controls, document.querySelector('h1').getBoundingClientRect().top >= bottom];
            });
            assert.deepEqual(layout, [64, [true, true, true, true, true], true], `${width}px / ${slug} : bandeau fin et titre dégagé`);
            if (slug === 'contact' || slug === 'venir' || slug === 'boutique') await page.screenshot({ path: path.join(output, `fin-${slug}-${width}.png`) });
          }
          checks.push(`${width}px : sept pages intérieures, barre de 64 px et commandes accessibles`);
        } finally { await context.close(); }
      }
    });

    /* ---------- Header liquid glass au scroll (brief 16) : axe AA clair + sombre ---------- */
    await run('header-glass', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        for (const slug of ['boutique', 'venir', 'domaine', 'cultures', 'mentions-legales']) {
          const { page } = await openPage(context, `${ORIGIN}/e/${slug}/`);
          await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 500); });
          await wait(600);
          await page.waitForFunction(() => !document.querySelector('.is-entering') && !document.querySelector('.entry-veil'), null, { timeout: 8000 }).catch(() => {});
          const glass = await page.locator('.corners').evaluate(el => { const s = getComputedStyle(el); return { scrolled: el.classList.contains('scrolled'), blur: s.backdropFilter || s.webkitBackdropFilter || '' }; });
          assert.equal(glass.scrolled, true, `${slug}: header scrolled`);
          assert.match(glass.blur, /blur/, `${slug}: header liquid glass (blur)`);
          await checkA11y(page, `${slug} header glass`);
          await page.close();
          checks.push(`${slug}: header liquid glass au scroll, contraste axe AA`);
        }
      } finally { await context.close(); }
    });

    /* ---------- Entrée progressive uniforme (brief 16) : voile → titre → contenu stagger ---------- */
    await run('entree-progressive', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const sel = { boutique: '.card', venir: '.come-row .rv', domaine: '.event-copy', cultures: '.culture-copy', 'mentions-legales': '.legal-body section' };
        for (const slug of Object.keys(sel)) {
          const page = await context.newPage();
          await page.goto(`${ORIGIN}/e/${slug}/`, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(1100);
          const ops = await page.locator(sel[slug]).evaluateAll(els => els.map(e => +getComputedStyle(e).opacity));
          assert.ok(ops.some(o => o < 1), `${slug}: entrée progressive (contenu non simultané à 1,1 s)`);
          await page.waitForTimeout(3600);
          const fin = await page.locator(sel[slug]).evaluateAll(els => els.map(e => +getComputedStyle(e).opacity));
          assert.ok(fin.every(o => o >= 0.99), `${slug}: contenu fini visible`);
          await page.close();
          checks.push(`${slug}: entrée progressive voile → titre → contenu stagger ~1,5 s`);
        }
      } finally { await context.close(); }
    });

    /* ---------- Cultures point 4 (Julien) : premier écran illustré + ancres douces ---------- */
    await run('cultures-ancres', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page } = await openPage(context, `${ORIGIN}/e/cultures/`);
        await page.waitForFunction(() => !document.querySelector('.entry-veil') && !document.querySelector('.is-entering'), null, { timeout: 8000 }).catch(() => {});
        assert.equal(await page.evaluate(() => scrollY), 0);
        const firstScreen = await page.evaluate(() => {
          const inView = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.width > 0; };
          const links = [...document.querySelectorAll('.culture-nav a')];
          return { img: inView(document.querySelector('.culture-start .bg img')), h1: inView(document.querySelector('.page-intro h1')), links: links.length === 3 && links.every(inView) };
        });
        assert.deepEqual(firstScreen, { img: true, h1: true, links: true }, 'premier écran : image + titre + 3 accès sans défiler');
        await page.screenshot({ path: path.join(output, 'cultures-premier-ecran.png') });
        checks.push('premier écran illustré : image + Les cultures + 3 accès visibles sans défiler');
        for (const id of ['olive', 'vigne', 'amande']) {
          await page.evaluate(() => scrollTo(0, 0)); await wait(400);
          await page.locator(`.culture-nav a[href="#${id}"]`).click();
          await wait(2000);
          const state = await page.evaluate(secId => {
            const sec = document.getElementById(secId);
            const r = sec.getBoundingClientRect();
            const copy = sec.querySelector('.culture-copy');
            return { top: Math.round(r.top), copyOpacity: +getComputedStyle(copy).opacity, vh: innerHeight };
          }, id);
          assert.ok(state.top >= -5 && state.top < state.vh * 0.5, `#${id} amenée en vue (top ${state.top})`);
          assert.ok(state.copyOpacity >= 0.99, `#${id} texte explicatif révélé (opacité ${state.copyOpacity})`);
          await page.screenshot({ path: path.join(output, `cultures-apres-${id}.png`) });
          checks.push(`clic #${id} : déplacement doux ~1,2 s, texte + illustration révélés`);
        }
        /* PREUVE de défilement progressif (Sol) : positions intermédiaires pendant le glissé, pas un saut.
           Échantillonnage réessayable (reset snap neutre) pour éviter les flakes de timing. */
        const glideSamples = async pg => {
          let arr = [];
          for (let attempt = 0; attempt < 3; attempt++) {
            await pg.evaluate(() => { const r = document.documentElement; r.style.scrollSnapType = 'none'; r.style.scrollBehavior = 'auto'; scrollTo(0, 0); });
            await wait(600);
            arr = await pg.evaluate(() => new Promise(resolve => {
              const a = []; const t0 = performance.now();
              const tick = () => { a.push(Math.round(scrollY)); if (performance.now() - t0 < 1150) requestAnimationFrame(tick); else resolve(a); };
              document.querySelector('.culture-nav a[href="#amande"]').click();
              requestAnimationFrame(tick);
            }));
            if (new Set(arr).size >= 6) break;
          }
          return arr;
        };
        const samples = await glideSamples(page);
        const distinct = [...new Set(samples)];
        const increasing = samples.filter((v, i) => i > 0 && v > samples[i - 1]).length;
        assert.ok(distinct.length >= 6, `défilement progressif : ${distinct.length} positions distinctes (pas un saut)`);
        assert.ok(increasing >= 6, 'positions croissantes progressives pendant ~1,2 s');
        assert.ok(samples.at(-1) > 1000, 'le glissé atteint la section amande');
        report.culturesGlideSamples = samples;
        checks.push(`PREUVE glissé progressif desktop : ${distinct.length} positions intermédiaires (0 → ${samples.at(-1)} px), pas un saut`);
        const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const mp = await mctx.newPage();
        await mp.goto(`${ORIGIN}/e/cultures/`, { waitUntil: 'networkidle' }); await wait(1200);
        const msamples = await glideSamples(mp);
        const mdistinct = [...new Set(msamples)];
        assert.ok(mdistinct.length >= 6, `mobile : défilement progressif (${mdistinct.length} positions)`);
        report.culturesGlideMobile = msamples;
        await mp.close(); await mctx.close();
        checks.push(`PREUVE mobile : glissé progressif (${mdistinct.length} positions intermédiaires)`);
        await page.close();
        /* reduced-motion : saut immédiat */
        const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
        const rp = await rctx.newPage();
        await rp.goto(`${ORIGIN}/e/cultures/`, { waitUntil: 'networkidle' });
        await rp.locator('.culture-nav a[href="#vigne"]').click();
        await wait(200);
        assert.ok(await rp.evaluate(() => scrollY) > 100, 'reduced-motion : ancre immédiate');
        await rp.close(); await rctx.close();
        checks.push('reduced-motion : ancre immédiate, vraies ancres conservées');
      } finally { await context.close(); }
    });

    /* ---------- Point 5 Julien : menu Contact → /e/contact/, formulaire mailto visible ---------- */
    await run('contact-menu', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page } = await openPage(context, `${ORIGIN}/e/boutique/`);
        await trapMailto(page);
        await page.locator('.main-nav a[href="/e/contact/"]').click();
        await page.waitForURL('**/e/contact/', { timeout: 8000 });
        assert.match(page.url(), /\/e\/contact\/$/, 'menu Contact mène à /e/contact/');
        await trapMailto(page);
        assert.equal(await page.locator('h1').textContent(), 'Contact');
        assert.equal(await page.locator('#contact-form').isVisible(), true, 'formulaire visible au clic sur Contact');
        for (const id of ['nom', 'email', 'objet', 'message']) assert.equal(await page.locator(`#${id}`).isVisible(), true, `champ ${id} visible`);
        await page.locator('#nom').fill('Julien Test');
        await page.locator('#email').fill('julien@example.com');
        await page.locator('#objet').fill('Visite du domaine');
        await page.locator('#message').fill('Bonjour, je souhaite visiter.');
        await page.locator('#contact-form button[type="submit"]').click();
        await wait(300);
        const mailtos = await page.evaluate(() => window.__mailtos);
        assert.ok(mailtos.length >= 1, 'mailto ouvert');
        const u = new URL(mailtos[0]);
        assert.ok(u.searchParams.get('subject').includes('Visite du domaine'));
        const body = u.searchParams.get('body');
        assert.match(body, /Julien Test/); assert.match(body, /julien@example\.com/); assert.match(body, /je souhaite visiter/);
        await page.screenshot({ path: path.join(output, 'contact-formulaire.png') });
        checks.push('menu Contact → /e/contact/, formulaire visible + mailto prérempli fonctionnel');
        await page.goto(`${ORIGIN}/e/venir/`, { waitUntil: 'networkidle' });
        assert.match(await page.locator('h1').textContent(), /Venir au domaine/);
        assert.match(await page.locator('main').textContent(), /433 chemin de Tourredon/i);
        checks.push('/e/venir/ toujours fonctionnel (adresse, itinéraire)');
        await page.close();
        const small = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const sp = await small.newPage();
        await sp.goto(`${ORIGIN}/e/contact/`, { waitUntil: 'networkidle' });
        assert.equal(await sp.locator('#contact-form').isVisible(), true, 'formulaire visible à 320 px');
        assert.equal(await sp.evaluate(() => document.scrollingElement.scrollWidth > innerWidth + 1), false, 'pas de débordement 320 px');
        /* Fix Sol : header mobile absolute → défile avec le contenu, l'arbre ne masque aucun champ */
        const pos = await sp.evaluate(() => getComputedStyle(document.querySelector('.corners')).position);
        assert.equal(pos, 'absolute', 'header mobile absolute (défile avec le contenu)');
        await sp.locator('#email').scrollIntoViewIfNeeded();
        await sp.waitForTimeout(300);
        const overlap = await sp.evaluate(() => {
          const tree = document.querySelector('.brand-tree').getBoundingClientRect();
          const field = document.getElementById('email').getBoundingClientRect();
          return !(field.right < tree.left || field.left > tree.right || field.bottom < tree.top || field.top > tree.bottom);
        });
        assert.equal(overlap, false, 'champ e-mail non masqué par l\'arbre au défilement');
        await sp.screenshot({ path: path.join(output, 'contact-320-scroll.png') });
        await sp.close(); await small.close();
        checks.push('contact : formulaire visible à 320 px sans débordement, reduced-motion statique');
      } finally { await context.close(); }
    });

    /* ---------- Diaporama desktop (point 8 Julien) : clic moitiés, clavier, boucle, pas de flèches ---------- */
    await run('diaporama-desktop', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page } = await openPage(context, `${ORIGIN}/e/diaporama/`);
        await page.locator('.shot-link').first().click();
        await page.locator('#viewer[open]').waitFor();
        await page.waitForFunction(() => document.getElementById('v-img').complete && document.getElementById('v-img').naturalWidth > 0);
        assert.equal(await page.locator('#v-prev').isVisible(), false, 'flèche précédente masquée en desktop');
        assert.equal(await page.locator('#v-next').isVisible(), false, 'flèche suivante masquée en desktop');
        assert.equal(await page.locator('#v-count').textContent(), '1 / 11');
        const stage = page.locator('.v-stage');
        const box = await stage.boundingBox();
        await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2);
        await wait(200);
        assert.equal(await page.locator('#v-count').textContent(), '2 / 11', 'clic moitié droite → suivante');
        await page.mouse.click(box.x + box.width * 0.2, box.y + box.height / 2);
        await wait(200);
        assert.equal(await page.locator('#v-count').textContent(), '1 / 11', 'clic moitié gauche → précédente');
        await page.keyboard.press('ArrowRight'); await wait(150);
        assert.equal(await page.locator('#v-count').textContent(), '2 / 11', 'clavier →');
        await page.keyboard.press('End'); await wait(150);
        assert.equal(await page.locator('#v-count').textContent(), '11 / 11');
        await page.keyboard.press('ArrowRight'); await wait(150);
        assert.equal(await page.locator('#v-count').textContent(), '1 / 11', 'boucle 11 → 1');
        await page.keyboard.press('ArrowLeft'); await wait(150);
        assert.equal(await page.locator('#v-count').textContent(), '11 / 11', 'boucle 1 → 11');
        await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
        assert.equal(await stage.evaluate(el => el.style.cursor), 'w-resize', 'curseur gauche w-resize');
        await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
        assert.equal(await stage.evaluate(el => el.style.cursor), 'e-resize', 'curseur droite e-resize');
        await page.screenshot({ path: path.join(output, 'diaporama-desktop-click.png') });
        await page.keyboard.press('Escape'); await wait(300);
        assert.equal(await page.locator('#viewer[open]').count(), 0, 'Échap ferme la visionneuse');
        checks.push('desktop : clic moitiés gauche/droite dans le bon sens, clavier, boucle 11↔1, compteur n/11, curseur w/e-resize, flèches masquées, Échap');
      } finally { await context.close(); }
    });

    fs.writeFileSync(path.join(output, 'integration-report.json'), JSON.stringify(report, null, 2));
    const passed = report.sections.filter(s => s.status === 'pass').length;
    const failed = report.sections.filter(s => s.status === 'fail');
    console.log(`\n${passed}/${report.sections.length} sections passed. Artifacts: ${output}`);
    for (const f of failed) console.log(`  FAIL ${f.name}: ${f.error.split('\n')[0]}`);
    if (failed.length) process.exitCode = 1;
  } finally {
    await browser.close();
    if (server.spawned) server.spawned.kill();
  }
})();
