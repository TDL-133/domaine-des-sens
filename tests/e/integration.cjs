/* Intégration E-v2 multipage — contrat design/SPEC-E-V2.md (écart flux naturel acté, GO Julien 03/12).
   Serveur statique spawné par le test si absent (python3 -m http.server 4173 -d public).
   Sections isolées : un échec sur l'accueil de Kimi (flux naturel pas encore livré) ou les assets
   de DeepSeek n'empêche pas de vérifier le périmètre Qwen (boutique, venir, cart, commande e-mail).
   L'accueil est testé pour le FLUX NATUREL : 4 sections (#huile, #domaine, #contact), défilement
   natif libre, configurateur 50 cl présélectionné ordre 25/50/2 L, plus de numéros 01/06.
   Captures : E_TEST_OUTPUT (défaut /tmp/dds-e-build). JAMAIS de déploiement. */
const { chromium } = require('playwright-core');
const axe = require('axe-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ORIGIN = process.env.E_ORIGIN || 'http://127.0.0.1:4173';
const base = process.env.E_BASE_URL || `${ORIGIN}/e/?nointro`;
const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const output = process.env.E_TEST_OUTPUT || '/tmp/dds-e-build';
const repoRoot = path.join(__dirname, '../..');
fs.mkdirSync(output, { recursive: true });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function serverUp() {
  try { const r = await fetch(`${ORIGIN}/e/`, { method: 'HEAD' }); return r.ok; } catch { return false; }
}
async function ensureServer() {
  if (await serverUp()) return { spawned: null, already: true };
  const child = spawn('python3', ['-m', 'http.server', '4173', '-d', 'public'], { cwd: repoRoot, stdio: 'ignore' });
  for (let i = 0; i < 40; i++) { await wait(250); if (await serverUp()) return { spawned: child, already: false }; }
  child.kill();
  throw new Error('serveur de test injoignable sur 4173');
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

(async () => {
  const server = await ensureServer();
  const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] });
  const report = { base, testedAt: new Date().toISOString(), server: server.already ? 'existant' : 'spawné par le test', sections: [] };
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
        const landingGiant = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('contact')).minHeight) >= innerHeight * 0.98);
        assert.equal(landingGiant, true, '#contact 100svh');
        assert.equal(await page.locator('#contact a[href="/e/boutique/"]').count() >= 1, true, 'CTA Découvrir l\'huile dans #contact');
        assert.equal(await page.locator('#contact a[href^="mailto:contact@ledomainedessens.fr"]').count() >= 1, true, 'mailto en bas de landing');
        assert.equal(await page.locator('#contact a[href^="https://maps.google.com/"]').count() >= 1, true, 'itinéraire en bas de landing');
        assert.match(await page.locator('#contact').textContent(), /433 chemin de Tourredon/, 'adresse en bas de landing');
        checks.push('sections 100svh, #contact CTA boutique, coordonnées en bas de landing');

        /* Défilement natif libre : plusieurs wheel déplacent réellement la page, dans les deux sens */
        await page.mouse.move(700, 420);
        const y0 = await page.evaluate(() => scrollY);
        for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 400); await wait(120); }
        const yDown = await page.evaluate(() => scrollY);
        assert.ok(yDown > y0 + 200, `le défilement natif descend (y0=${y0}, yDown=${yDown})`);
        for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -400); await wait(120); }
        const yUp = await page.evaluate(() => scrollY);
        assert.ok(yUp < yDown - 200, 'le défilement natif remonte librement');
        checks.push('wheel bas/haut successifs déplacent la page sans verrou de scène');

        /* Huile = évocation SANS configurateur (brief 14) : photo + CTA dans le cadre glass unique */
        assert.equal(await page.locator('#huile .fmt, #huile #add, #huile #q').count(), 0, 'plus de configurateur dans #huile');
        assert.equal(await page.locator('#huile img').count() >= 1, true, 'évocation huile avec photo');
        assert.equal(await page.locator('#huile a[href="/e/boutique/"]').count() >= 1, true, 'CTA dans le cadre #huile vers /e/boutique/');
        assert.equal(await page.locator('#huile .glass').count(), 1, 'un seul cadre glass dans #huile');
        checks.push('huile = évocation photo + CTA dans le cadre glass unique, sans configurateur');

        /* Galerie sobre « Le domaine en images » : au moins 3 photos avec alt fidèles */
        const galleryHeading = page.locator('h2:has-text("Le domaine en images"), h3:has-text("Le domaine en images")');
        assert.equal(await galleryHeading.count() >= 1, true, 'galerie « Le domaine en images » présente');
        const galleryImgs = galleryHeading.first().locator('xpath=ancestor::section[1]').locator('img');
        assert.equal(await galleryImgs.count() >= 3, true, 'galerie avec au moins 3 photos');
        const alts = await galleryImgs.evaluateAll(els => els.map(e => e.getAttribute('alt')));
        assert.ok(alts.every(a => a && a.trim().length > 0), 'alt fidèles sur les photos de la galerie');
        /* Images pleine page : grandes photos (pas des vignettes) — complément Julien */
        const gallerySizes = await galleryImgs.evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, vw: window.innerWidth }; }));
        assert.ok(gallerySizes.every(s => s.w >= s.vw * 0.4 && s.h >= 200), 'photos de la galerie pleine page (grandes)');
        checks.push('galerie « Le domaine en images » : ≥3 photos pleine page, alt renseignés');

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
        /* l'arbre de fin s'est révélé au scroll (opacité 0→1, brief 13) */
        assert.equal(await page.locator('#endTree').evaluate(el => getComputedStyle(el).opacity), '1', 'arbre de fin animé (révélé au scroll)');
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

    /* ---------- Défilement natif réel (régression Julien : plus de diaporama) ---------- */
    await run('scroll-natif', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page, errors } = await openPage(context, `${ORIGIN}/e/`);
        await page.waitForFunction(() => !document.body.classList.contains('intro-on'), null, { timeout: 15000 });
        await page.mouse.move(700, 420);
        /* rafale de petits deltas + inertie : la page doit défiler en continu, pas sauter de scène */
        const positions = [];
        for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 12); await wait(16); positions.push(await page.evaluate(() => scrollY)); }
        assert.ok(positions.at(-1) > positions[0] + 100, 'une rafale de molette défile réellement la page');
        const flow = await page.locator('#domaine').evaluate(el => { const s = getComputedStyle(el); return { position: s.position, visibility: s.visibility }; });
        assert.equal(flow.position, 'relative', 'section #domaine en flux naturel');
        assert.equal(flow.visibility, 'visible', 'aucune scène masquée pendant le défilement');
        /* retour haut libre */
        await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); });
        await page.waitForFunction(() => scrollY < 5, null, { timeout: 5000 });
        assert.ok(await page.evaluate(() => scrollY) < 5, 'retour haut libre');
        assert.deepEqual(errors, []);
        checks.push('rafale molette → défilement continu, retour haut libre, aucune scène verrouillée');
      } finally { await context.close(); }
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

        /* +/− par carte : 3 × 25 cl, ajout SANS ouvrir le tiroir, confirmation annoncée */
        await trapMailto(page);
        const card25 = page.locator('.card[data-format="25"]');
        await card25.locator('.qp').click();
        await card25.locator('.qp').click();
        assert.equal(await card25.locator('.q').textContent(), '3');
        await card25.locator('[data-add]').click();
        await wait(500);
        assert.equal(await page.locator('#count').textContent(), '3');
        assert.equal(await page.locator('#total').textContent(), '33 €');
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true', 'le tiroir NE s\'ouvre PAS sur ajout');
        assert.equal(await page.locator('body').evaluate(el => el.classList.contains('cart-open')), false);
        assert.match(await card25.locator('.confirm').textContent(), /3 × 25 cl ajoutées au panier/);
        assert.equal(await page.evaluate(() => !!document.activeElement.closest('.card[data-format="25"]')), true, 'le focus reste sur la carte');
        checks.push('3 × 25 cl ajoutées sans ouverture auto, confirmation aria-live, compteur 3, focus conservé');

        /* ajout successif d'un autre format : le panier reste fermé, total cumulé */
        await page.locator('.card[data-format="50"] [data-add]').click();
        await wait(400);
        assert.equal(await page.locator('#count').textContent(), '4');
        assert.equal(await page.locator('#total').textContent(), '53 €');
        assert.equal(await page.locator('#cart-drawer').getAttribute('aria-hidden'), 'true');
        checks.push('ajouts successifs multi-cartes sans ouverture auto, total cumulé 53 €');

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

        /* Commande par e-mail : « Préparer un e-mail » → mailto avec récapitulatif */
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
        checks.push('« Préparer un e-mail » ouvre un mailto avec récap (lignes, total, cadeau), toast confirmation');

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

    /* ---------- Venir (Qwen) : Contact et accès, formulaire mailto, tiroir e-mail ---------- */
    await run('venir-desktop', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'fr-FR' });
      try {
        const { page, errors } = await openPage(context, `${ORIGIN}/e/venir/`);
        assert.equal(await page.locator('h1').count(), 1);
        assert.match(await page.locator('h1').textContent(), /Contact et accès/);
        /* hero épuré (ajout Julien brief 16) : h1 sr-only non visible, photo seule */
        const h1Visible = await page.locator('h1').evaluate(el => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; });
        assert.equal(h1Visible, false, 'h1 sr-only non visible');
        assert.equal(await page.locator('.hero .bg img').count(), 1, 'hero photo présent');
        assert.equal(await page.locator('.hero .giant, .hero .place').count(), 0, 'plus de titre géant ni sous-ligne');
        assert.equal(await page.locator('header [aria-current="page"]').getAttribute('href'), '/e/venir/');
        assert.match(await page.locator('main').textContent(), /433 chemin de Tourredon/i);
        const maps = page.locator('a[href^="https://maps.google.com/"]');
        assert.equal(await maps.getAttribute('rel'), 'noopener');
        await revealForCapture(page);
        await checkA11y(page, 'venir desktop');
        await page.screenshot({ path: path.join(output, 'venir-desktop.png'), fullPage: true });
        checks.push('venir : h1 Contact et accès, adresse, maps noopener, axe clean');

        await trapMailto(page);
        await page.locator('#contact-form button[type="submit"]').click();
        await wait(300);
        assert.equal(await page.evaluate(() => window.__mailtos.length), 0);
        assert.equal(await page.locator('#contact-form :invalid').count() > 0, true);
        checks.push('formulaire vide bloqué par la validation native');

        await page.locator('#contact-name').fill('Julien Test');
        await page.locator('#contact-email').fill('julien@example.com');
        await page.locator('#contact-message').fill('Bonjour, je souhaite visiter le domaine.');
        await page.locator('#contact-form button[type="submit"]').click();
        await wait(300);
        const mailtos = await page.evaluate(() => window.__mailtos);
        assert.equal(mailtos.length, 1);
        assert.ok(mailtos[0].startsWith('mailto:contact@ledomainedessens.fr?'), mailtos[0]);
        const url = new URL(mailtos[0]);
        assert.ok(url.searchParams.get('subject'));
        const body = url.searchParams.get('body');
        assert.match(body, /Julien Test/);
        assert.match(body, /julien@example\.com/);
        assert.match(body, /je souhaite visiter le domaine/);
        checks.push('formulaire → mailto prérempli (sujet + corps), lien direct mis à jour');
        assert.deepEqual(errors, []);
        checks.push('zéro erreur console/HTTP');
      } finally { await context.close(); }
    });

    /* ---------- Sans JavaScript : contenu lisible, commande par e-mail directe ---------- */
    await run('sans-js', async checks => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      try {
        const page = await context.newPage();
        await page.goto(`${ORIGIN}/e/venir/`);
        assert.equal(await page.locator('#contact-form').isVisible(), false, 'le formulaire doit être caché sans JS');
        assert.equal(await page.locator('noscript a[href="mailto:contact@ledomainedessens.fr"]').count() >= 1, true);
        await page.goto(`${ORIGIN}/e/boutique/`);
        assert.equal(await page.locator('.card[data-format]').count(), 3, 'les 3 formats restent lisibles sans JS');
        assert.equal(await page.locator('#checkout').count(), 1, 'bouton Préparer un e-mail présent (phrase commande retirée de la grille, brief 14)');
        assert.equal(await page.locator('noscript a[href="mailto:contact@ledomainedessens.fr"]').count() >= 1, true);
        await page.goto(base);
        const h1 = await page.locator('h1').count();
        assert.equal(h1, 1, 'accueil : un h1 lisible sans JS');
        assert.equal(await page.locator('#huile img').count() >= 1, true, 'évocation huile lisible sans JS');
        assert.match(await page.locator('body').textContent(), /Le domaine en images/, 'galerie lisible sans JS');
        checks.push('sans JS : venir formulaire caché + mailto direct, boutique 3 formats + bouton e-mail, accueil évocation + galerie lisibles');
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
          assert.match(await page.locator('#dfoot').textContent(), /Commande par e-mail uniquement/);
          assert.match(await page.locator('#checkout').textContent(), /Préparer un e-mail/);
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
        await rp.screenshot({ path: path.join(output, 'reduced-motion.png') });
        await rp.close();
        checks.push('accueil : défilement natif, molette non interceptée, aucune animation infinie');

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
              window.scrollTo({ top: light ? document.scrollingElement.scrollHeight : 320, behavior: 'instant' });
            }, light);
            await page.waitForFunction(light => document.body.classList.contains('header-solid') && document.body.classList.contains('on-light') === light, light, { timeout: 5000 });
            const layout = await page.evaluate(mobile => {
              const header = document.querySelector('header');
              const bar = header.getBoundingClientRect();
              const logo = header.querySelector('.brand-mark').getBoundingClientRect();
              const selector = mobile ? '.menu-toggle, .cart-btn' : '.site-nav a, .cart-btn';
              const controls = [...header.querySelectorAll(selector)].map(el => {
                const { top, bottom } = el.getBoundingClientRect();
                return { label: el.textContent.trim(), top, bottom };
              });
              return { top: bar.top, bottom: bar.bottom, height: bar.height, logoBottom: logo.bottom, logoHeight: logo.height,
                controls, blur: getComputedStyle(header).backdropFilter, overflow: document.scrollingElement.scrollWidth > innerWidth + 1 };
            }, mobile);
            assert.equal(layout.height, 64, `${width}: barre fine`);
            assert.match(layout.blur, /blur/, `${width}: effet verre conservé`);
            assert.equal(layout.logoHeight, mobile ? 56 : 76, `${width}: taille de l’arbre conservée`);
            assert.ok(layout.logoBottom > layout.bottom, `${width}: l’arbre dépasse de la barre`);
            assert.equal(layout.overflow, false, `${width}: pas de débordement horizontal`);
            assert.equal(layout.controls.length, mobile ? 2 : 5);
            assert.deepEqual(layout.controls.filter(c => c.top < layout.top || c.bottom > layout.bottom), [], `${width}: menu et panier dans la barre`);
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
            await page.locator('header .menu-toggle').tap();
            assert.equal(await page.locator('header .menu-toggle').getAttribute('aria-expanded'), 'true');
            await page.screenshot({ path: path.join(output, `accueil-header-${width}x${height}-menu.png`) });
            await page.locator('header nav a[href="/e/boutique/"]').tap();
            await page.waitForURL(`${ORIGIN}/e/boutique/`);
          }
          assert.deepEqual(errors, []);
          checks.push(`${width}: barre 64 px sur photo et pied clair, arbre apparent, navigation et panier utilisables`);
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
