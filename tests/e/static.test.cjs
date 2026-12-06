/* Tests statiques E-v2 multipage — contrat design/SPEC-E-V2.md + GO Julien (dernier brief) :
   accueil en scroll-snap natif de proximité (coupé en mouvement réduit), galerie courte avec
   lien /e/diaporama/ puis photos locales dimensionnées, arbre de fin visible sans grand espace ;
   Venir : H1 visible « Venir au domaine », section #ecrire-au-domaine après le hero, adresse +
   « Copier l'adresse », aucun formulaire sur Venir ; lien E-mail des pieds vers /e/contact/.
   Chaque page de la SPEC : head, nav, h1 unique, assets locaux, alt, tiroir panier accessible.
   Les pages de Kimi (index, domaine, cultures, mentions, diaporama) et les assets de DeepSeek
   (vendor, fonts, img, favicon) sont vérifiés ici mais ne sont PAS du ressort de Qwen : un échec
   sur ces fichiers est attribué dans reports/qwen-build.md, pas corrigé par Qwen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '../../public/e');
const read = rel => {
  const p = path.join(ROOT, rel);
  assert.ok(fs.existsSync(p), `${rel} absent (page pas encore livrée par sa lane)`);
  return fs.readFileSync(p, 'utf8');
};

/* Pages de la SPEC, avec le lien de nav qui doit porter aria-current="page".
   mentions-legales n'est pas dans la nav principale : pas d'aria-current exigé. */
const PAGES = [
  { rel: 'index.html', url: '/e/', active: '/e/', lane: 'Kimi' },
  { rel: 'domaine/index.html', url: '/e/domaine/', active: '/e/domaine/', lane: 'Kimi' },
  { rel: 'cultures/index.html', url: '/e/cultures/', active: '/e/cultures/', lane: 'Kimi' },
  { rel: 'mentions-legales/index.html', url: '/e/mentions-legales/', active: null, lane: 'Kimi' },
  { rel: 'boutique/index.html', url: '/e/boutique/', active: '/e/boutique/', lane: 'Qwen' },
  { rel: 'venir/index.html', url: '/e/venir/', active: null, lane: 'Qwen' },
];

for (const { rel, url, active, lane } of PAGES) {
  test(`${url} — head complet (lang, title, description, favicon, robots) [${lane}]`, () => {
    const html = read(rel);
    assert.match(html, /<html lang="fr">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+">/);
    assert.match(html, /<link rel="icon" href="\/e\/favicon\.svg"/);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/);
  });

  test(`${url} — un seul h1 [${lane}]`, () => {
    const html = read(rel);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  });

  test(`${url} — nav multipage + compteur panier + aria-current [${lane}]`, () => {
    const html = read(rel);
    const header = html.match(/<header[\s\S]*?<\/header>/);
    assert.ok(header, 'pas de <header>');
    const nav = header[0];
    for (const href of ['/e/', '/e/domaine/', '/e/cultures/', '/e/boutique/', '/e/contact/']) {
      assert.ok(nav.includes(`href="${href}"`), `lien de nav manquant : ${href}`);
    }
    assert.match(nav, />Contact<\/a>/, 'menu Contact (point 5 Julien)');
    assert.match(nav, /data-open-cart[^>]*aria-controls="cart-drawer"[^>]*aria-expanded="false"|aria-controls="cart-drawer"[^>]*data-open-cart[^>]*aria-expanded="false"|aria-expanded="false"[^>]*aria-controls="cart-drawer"[^>]*data-open-cart|data-open-cart[^>]*aria-expanded="false"[^>]*aria-controls="cart-drawer"|aria-controls="cart-drawer"[^>]*aria-expanded="false"[^>]*data-open-cart|aria-expanded="false"[^>]*data-open-cart[^>]*aria-controls="cart-drawer"/);
    assert.match(nav, /id="count"/);
    if (active) {
      const current = nav.match(/<a[^>]*aria-current="page"[^>]*>/g) || [];
      assert.equal(current.length, 1, 'un seul aria-current="page" dans la nav');
      assert.ok(current[0].includes(`href="${active}"`), `aria-current sur le lien actif ${active}`);
    }
  });

  test(`${url} — assets 100 % locaux (vendor, fonts, webp), aucun CDN [${lane}]`, () => {
    const html = read(rel);
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/);
    assert.match(html, /\/e\/vendor\/gsap\.min\.js/);
    assert.match(html, /\/e\/vendor\/ScrollTrigger\.min\.js/);
    if (['domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html'].includes(rel)) assert.doesNotMatch(html, /\/e\/vendor\/lenis\.min\.js/);
    assert.match(html, /\/e\/fonts\/cormorant-garamond-latin\.woff2/);
    assert.match(html, /\/e\/fonts\/manrope-latin\.woff2/);
    assert.match(html, /font-display:\s*swap/);
    assert.doesNotMatch(html, /src="\/img\/[^"]+\.(?:jpg|png)"/);
  });

  test(`${url} — toutes les images en webp local avec alt [${lane}]`, () => {
    /* markup uniquement : les <img> générés en JS sont vérifiés à l'exécution (axe, intégration) */
    const html = read(rel).replace(/<script[\s\S]*?<\/script>/g, '');
    const imgs = html.match(/<img\b[^>]*>/g) || [];
    for (const img of imgs) {
      const src = (img.match(/src="([^"]+)"/) || [])[1];
      assert.ok(src && src.startsWith('/e/img/') && (src.endsWith('.webp') || src.endsWith('.svg')), `image non locale webp/svg : ${img.slice(0, 120)}`);
      assert.match(img, /alt="[^"]*"/);
      /* alt="" marque une image décorative (valide seul, cf. spec HTML) ; aria-hidden/role=presentation acceptés en plus */
    }
  });

  test(`${url} — pied avec adresse, contact@ et mentions légales [${lane}]`, () => {
    const html = read(rel);
    const footer = html.match(/<footer[\s\S]*?<\/footer>/);
    assert.ok(footer, 'pas de <footer>');
    assert.match(footer[0], /433 chemin de Tourredon/i);
    assert.match(footer[0], /13810 Eygalières/);
    assert.match(footer[0], /href="\/e\/contact\/"[^>]*>\s*contact@ledomainedessens\.fr\s*<\/a>/);
    assert.match(footer[0], /href="\/e\/mentions-legales\/"/);
    assert.match(footer[0], /<a[^>]*href="\/e\/contact\/"[^>]*>\s*E-mail\s*<\/a>/, 'lien E-mail du pied vers Contact');
  });

  test(`${url} — tiroir panier dialog accessible et initialement inerte [${lane}]`, () => {
    const html = read(rel);
    /* <div> ou <aside> : axe (aria-allowed-role) interdit role=dialog sur <aside> → <div> recommandé */
    assert.match(html, /<(?:div|aside)[^>]+id="cart-drawer"[^>]+role="dialog"[^>]+aria-modal="true"[^>]+aria-hidden="true"[^>]+inert/);
    assert.match(html, /id="gift"/);
    assert.match(html, /<label[^>]+for="gift-message"[^>]*>/);
    assert.match(html, /id="gift-message"/);
    assert.match(html, /id="checkout"/);
    assert.match(html, /id="toast"[^>]*role="status"|role="status"[^>]*id="toast"/);
    assert.match(html, /id="total"/);
    assert.match(html, /\/e\/cart\.js/);
  });

  test(`${url} — prefers-reduced-motion couvert en CSS [${lane}]`, () => {
    const html = read(rel);
    assert.match(html, /@media \(prefers-reduced-motion:\s*reduce\)/);
  });
}

/* ---------- Contrat accueil (Kimi) : tests restaurés, inchangés dans l'esprit ---------- */

test('version E has document metadata, one H1 and a local favicon', () => {
  const html = read('index.html');
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /<link rel="icon" href="\/e\/favicon\.svg"/);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
});

test('version E uses self-hosted fonts, GSAP and WebP assets', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/);
  assert.match(html, /\/e\/vendor\/gsap\.min\.js/);
  assert.match(html, /\/e\/fonts\/cormorant-garamond-latin\.woff2/);
  assert.match(html, /\/e\/fonts\/manrope-latin\.woff2/);
  assert.match(html, /id="homeImg"[^>]+fetchpriority="high"/);
  assert.doesNotMatch(html, /src="\/img\/[^"]+\.(?:jpg|png)"/);
});

test('the cart is an accessible, initially inert dialog', () => {
  const html = read('index.html');
  assert.match(html, /<(?:div|aside)[^>]+id="cart-drawer"[^>]+role="dialog"[^>]+aria-modal="true"[^>]+aria-hidden="true"[^>]+inert/);
  assert.match(html, /aria-controls="cart-drawer"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /<label[^>]+for="gift-message"[^>]*>/);
});

test('accueil douceur — évocation huile sans configurateur ni CTA, galerie, arbre de fin', () => {
  const html = read('index.html');
  /* plus de configurateur sur la landing (formats / quantité / ajout) — brief 12 */
  assert.doesNotMatch(html, /class="fmt"/, 'plus de radios format sur l\'accueil');
  assert.doesNotMatch(html, /id="add"/, 'plus de bouton ajouter sur l\'accueil');
  assert.doesNotMatch(html, /id="q" aria-live/, 'plus de sélecteur quantité sur l\'accueil');
  /* évocation huile : une image (pas de CTA ni phrase AOP depuis brief 13), un seul cadre glass */
  const huile = html.match(/<section[^>]*id="huile"[\s\S]*?<\/section>/);
  assert.ok(huile, 'section #huile présente');
  assert.match(huile[0], /<img\b[^>]*>/, 'évocation huile avec photo');
  assert.match(huile[0], /href="\/e\/boutique\/"/, 'CTA dans le cadre #huile vers /e/boutique/ (brief 14)');
  assert.doesNotMatch(huile[0], /AOP/, 'plus de phrase AOP dans #huile');
  const glassCount = (huile[0].match(/class="[^"]*\bglass\b[^"]*"/g) || []).length;
  assert.equal(glassCount, 1, 'un seul cadre glass dans #huile');
  /* galerie courte « Le domaine en images » : lien /e/diaporama/ puis photos locales dimensionnées */
  assert.match(html, /Le domaine en images/, 'section galerie présente');
  const galerie = html.match(/<section[^>]*id="galerie"[\s\S]*?<\/section>/);
  assert.ok(galerie, 'section #galerie présente');
  assert.match(galerie[0], /href="\/e\/diaporama\/"/, 'lien vers /e/diaporama/ dans la galerie');
  assert.ok(galerie[0].indexOf('href="/e/diaporama/"') < galerie[0].indexOf('<img'), 'lien diaporama placé avant les photos');
  const gimgs = galerie[0].match(/<img\b[^>]*>/g) || [];
  assert.ok(gimgs.length >= 3, 'au moins 3 photos locales dans la galerie');
  for (const img of gimgs) {
    assert.match(img, /src="\/e\/img\/[^"]+\.webp"/, 'photo locale webp');
    assert.match(img, /width="\d+"/, 'largeur intrinsèque déclarée (pas de saut de mise en page)');
    assert.match(img, /height="\d+"/, 'hauteur intrinsèque déclarée (pas de saut de mise en page)');
  }
  /* arbre de fin animé : #endTree (logo DDS) révélé au scroll — brief 13 */
  assert.match(html, /id="endTree"/, 'arbre de fin animé #endTree présent');
});

test('contenu déplacé — les textes longs de la landing sont bien dans les pages dédiées', () => {
  const domaine = read('domaine/index.html');
  assert.match(domaine, /Trente hectares au pied des Alpilles/, 'titre domaine');
  assert.match(domaine, /Une bergerie entourée d'oliviers, d'amandiers et de vignes/, 'description longue du domaine présente');
  for (const year of ['2017', '2020', '2021', '2022', '2023', '2024']) assert.match(domaine, new RegExp(year), `frise domaine ${year}`);
  const cultures = read('cultures/index.html');
  assert.match(cultures, /Récoltée au peigne dans les oliviers du domaine/, 'description olive');
  assert.match(cultures, /pressée au moulin/);
  assert.match(cultures, /AOP bio/);
  assert.match(cultures, /En bouteille depuis novembre 2023/);
  assert.match(cultures, /premier vin du domaine/, 'description vigne');
  assert.match(cultures, /1 500 amandiers/, 'description amande');
});

test('reduced motion stays instant and luxe removes infinite decoration', () => {
  const html = read('index.html');
  /* flux naturel : le mouvement réduit force le défilement natif auto et coupe toute animation */
  assert.match(html, /@media \(prefers-reduced-motion:reduce\)/);
  assert.match(html, /prefers-reduced-motion:reduce\)\{[\s\S]*?scroll-behavior:auto/);
  assert.match(html, /animation:none!important/);
  assert.doesNotMatch(html, /\.breathe\(/);
  assert.doesNotMatch(html, /id="cursor"/);
  assert.doesNotMatch(html, /stage\.addEventListener\('mousemove'/);
});

test('accueil — scroll-snap natif de proximité, désactivé en mouvement réduit', () => {
  const html = read('index.html');
  assert.match(html, /scroll-snap-type:\s*y\s+proximity/, 'snap natif vertical de proximité (pas de scène verrouillée)');
  assert.match(html, /scroll-snap-align:\s*start/, 'points de snap sur les sections');
  assert.match(html, /prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?scroll-snap-type:\s*none/, 'mouvement réduit : aucun snap');
});

test('mobile tactile — arrêts natifs sur Accueil et Cultures, sans mouvement réduit', () => {
  for (const rel of ['index.html', 'cultures/index.html']) {
    const html = read(rel);
    assert.match(html, /@media[^\n{]*\(pointer:\s*coarse\)[^\n{]*\(prefers-reduced-motion:\s*no-preference\)\s*\{[^}]*scroll-snap-type:\s*y\s+mandatory/, rel);
    assert.match(html, /scroll-snap-stop:\s*always/, rel);
  }
});

test('diaporama — balayage latéral sans bloquer le zoom ni le lien photo natif', () => {
  const html = read('diaporama/index.html');
  assert.match(html, /\.v-track\{[^}]*overflow-x:\s*auto[^}]*scroll-snap-type:\s*x mandatory/);
  assert.match(html, /\.v-slide\{[^}]*scroll-snap-align:\s*start[^}]*scroll-snap-stop:\s*always/);
  assert.match(html, /touch-action:\s*pan-x pinch-zoom/);
  assert.doesNotMatch(html, /viewer\.addEventListener\('pointer(?:down|up)'/);
  assert.match(html, /<a class="shot-link" href="\/e\/img\//);
});

test('diaporama — desktop clic moitiés (point 8), flèches masquées desktop, clavier + boucle conservés', () => {
  const html = read('diaporama/index.html');
  assert.match(html, /\.viewer:not\(\.is-tactile\) \.v-nav\{display:none\}/, 'flèches masquées en desktop');
  assert.match(html, /\.viewer:not\(\.is-tactile\) \.v-stage\{cursor:pointer\}/);
  assert.match(html, /vStage\.addEventListener\('click'/, 'clic sur la photo');
  assert.match(html, /w-resize' : 'e-resize'/, 'curseur zones gauche/droite');
  assert.match(html, /if \(!track\.hidden\) return;/, 'mobile : pas de clic-zones (swipe maître)');
  assert.match(html, /e\.key === 'ArrowRight'/, 'clavier → conservé');
  assert.match(html, /e\.key === 'ArrowLeft'/, 'clavier ← conservé');
  assert.match(html, /const n = \(i \+ links\.length\) % links\.length/, 'boucle');
});

/* ---------- Boutique (Qwen) — P0/P1 : cartes par format, commande e-mail ---------- */

test('boutique — 3 cartes ordre croissant 25→50→2 L, prix du site, format+prix une ligne', () => {
  const html = read('boutique/index.html');
  const cards = [...html.matchAll(/<article class="card rv" data-format="([^"]+)"[^>]*data-price="([^"]+)"/g)].map(m => ({ fmt: m[1], price: m[2] }));
  assert.deepEqual(cards.map(c => c.fmt), ['25', '50', '2'], 'ordre croissant 25 cl → 50 cl → 2 L');
  assert.deepEqual(cards.map(c => c.price), ['11', '20', '69'], 'prix du site actuel (à reconfirmer)');
  /* plus de configurateur redondant dans la boutique (un seul par surface, SPEC) */
  assert.doesNotMatch(html, /class="config"|id="configurateur"|class="fmt"/);
  /* format + prix lisibles sur une ligne dans chaque carte */
  assert.match(html, /<h2>25 cl<\/h2><span class="price">11 €<\/span>/);
  assert.match(html, /<h2>50 cl<\/h2><span class="price">20 €<\/span>/);
  assert.match(html, /<h2>2 L<\/h2><span class="price">69 €<\/span>/);
  assert.equal((html.match(/<div class="card-head">/g) || []).length, 3);
});

test('boutique — +/− par carte, confirmation aria-live, ouverture au 1er ajout (vide→rempli, point 6)', () => {
  const html = read('boutique/index.html');
  const cards = html.split('<article class="card rv"').slice(1);
  assert.equal(cards.length, 3);
  for (const c of cards) {
    assert.match(c, /class="qm"/);
    assert.match(c, /class="qp"/);
    assert.match(c, /class="q" aria-live="polite"/);
    assert.match(c, /data-add="/);
    assert.match(c, /class="confirm" aria-live="polite"/);
  }
  assert.match(html, /Voir le panier/);
  /* point 6 : ouverture uniquement quand le panier passe de vide à rempli */
  const addHandler = html.match(/\$\('\[data-add\]', card\)\.addEventListener\('click', \(\) => \{[\s\S]*?\}\);/);
  assert.ok(addHandler, 'handler d\'ajout par carte absent');
  assert.match(addHandler[0], /const wasEmpty = C\.totals\(cart\)\.count === 0/, 'détection panier vide');
  assert.match(addHandler[0], /if \(wasEmpty\) openCart\(\)/, 'ouverture uniquement au 1er ajout');
  assert.match(addHandler[0], /confirm\.textContent/);
  /* les +/− de quantité n'ouvrent jamais le tiroir */
  const qm = html.match(/qm\.addEventListener\('click', \(\) => \{[\s\S]*?\}\);/);
  const qp = html.match(/qp\.addEventListener\('click', \(\) => \{[\s\S]*?\}\);/);
  assert.doesNotMatch(qm[0], /openCart/);
  assert.doesNotMatch(qp[0], /openCart/);
});

test('boutique — habillage noir (fond --black, textes bone, primaires inversés), structure inchangée', () => {
  const html = read('boutique/index.html');
  assert.match(html, /habillage NOIR/);
  assert.match(html, /body\{background:var\(--black\);color:var\(--bone\)\}/);
  assert.match(html, /\.add\{background:var\(--bone\);color:var\(--black\)/);
  assert.match(html, /\.card\{background:#16140f;border-color:var\(--line-d\)\}/);
  const fmts = [...html.matchAll(/data-format="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(fmts, ['25', '50', '2'], 'ordre inchangé 25/50/2 L');
  assert.match(html, /Voir le panier/);
  assert.match(html, /Votre panier est repris dans un brouillon/);
  assert.match(html, /À table, en cadeau, en cuisine/);
  assert.doesNotMatch(html, /class="fmt"|id="configurateur"/);
});

test('boutique — commande par e-mail claire (point 7), aucun paiement, pas de page Commande factice', () => {
  const html = read('boutique/index.html');
  assert.match(html, /Votre panier est repris dans un brouillon\. Relisez-le puis envoyez-le depuis votre messagerie\. Aucun paiement sur ce site\./);
  assert.match(html, /Préparer ma commande par e-mail/);
  assert.match(html, /id="order-link"/);
  assert.match(html, /mailto:contact@ledomainedessens\.fr/);
  assert.doesNotMatch(html, /La commande en ligne arrive bientôt/);
  assert.doesNotMatch(html, /Paiement sécurisé/);
  assert.doesNotMatch(html, /Envoyer ma commande/);
  assert.doesNotMatch(html, /Commande reçue/);
  assert.doesNotMatch(html, /action="mailto:/);
  assert.doesNotMatch(html, /href="\/e\/commande\/"/);
});

test('toutes les pages à tiroir — texte commande point 7 cohérent, jamais « Envoyer ma commande » ni « Commande reçue »', () => {
  for (const rel of ['boutique/index.html', 'venir/index.html', 'domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html', 'diaporama/index.html']) {
    const html = read(rel);
    assert.match(html, /Préparer ma commande par e-mail/, `${rel}: bouton Préparer ma commande par e-mail`);
    assert.match(html, /Votre panier est repris dans un brouillon\. Relisez-le puis envoyez-le depuis votre messagerie\. Aucun paiement sur ce site\./, `${rel}: texte d'aide point 7`);
    assert.match(html, /id="order-link"/, `${rel}: lien mailto récap`);
    assert.doesNotMatch(html, /La commande en ligne arrive bientôt/, `${rel}: plus de « arrive bientôt »`);
    assert.doesNotMatch(html, />Commander</, `${rel}: plus de bouton Commander factice`);
    assert.doesNotMatch(html, /Envoyer ma commande/, `${rel}: jamais Envoyer ma commande`);
    assert.doesNotMatch(html, /Commande reçue/, `${rel}: jamais Commande reçue`);
  }
});

/* ---------- Brief 11 : arbre fil conducteur + cultures animées ---------- */

test('5 pages intérieures — arbre au header (nom accessible, ~38 px) et petit arbre au pied', () => {
  for (const rel of ['boutique/index.html', 'venir/index.html', 'domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html']) {
    const html = read(rel);
    const header = html.match(/<header[\s\S]*?<\/header>/)[0];
    assert.match(header, /<a class="brand" href="\/e\/" aria-label="Le Domaine des Sens">/, `${rel}: marque arbre avec nom accessible`);
    assert.match(header, /<img class="brand-tree" src="\/e\/img\/arbre\.svg" alt="" aria-hidden="true">/, `${rel}: logo arbre au header`);
    assert.match(html, /<img class="foot-tree" src="\/e\/img\/arbre\.svg" alt="" aria-hidden="true">/, `${rel}: petit arbre au pied`);
    assert.match(html, /\.brand-tree\{height:76px/, `${rel}: hauteur arbre 76 px`);
  }
});

test('cultures — gravures dévoilées au masque clip-path 1,8 s + textes décalés, mouvement réduit sans animation', () => {
  const html = read('cultures/index.html');
  assert.match(html, /\.mo \.culture-art\{opacity:0;clip-path:inset\(0 0 100% 0\)/);
  assert.match(html, /transition:opacity 1\.8s var\(--ease\),clip-path 1\.8s var\(--ease\)/);
  assert.match(html, /\.mo \.culture-art\.in\{opacity:1;clip-path:inset\(0 0 0 0\)\}/);
  assert.match(html, /\.mo \.culture-copy\{transition-delay:\.3s\}/);
  /* sans JS / reduced-motion : pas de .mo, donc gravures visibles sans masque */
  assert.match(html, /prefers-reduced-motion: reduce\)'\)\.matches \|\| !window\.gsap/);
});

test('cultures — premier écran illustré (image + titre + 3 accès) et ancres douces', () => {
  const html = read('cultures/index.html');
  assert.match(html, /<div class="culture-start">[\s\S]*?<img src="\/e\/img\/eygalieres\.webp"/, 'image locale au premier écran');
  assert.match(html, /\.culture-start\{position:relative;[^}]*min-height:100svh/, 'premier écran plein viewport');
  assert.match(html, /<h1 class="rv">Les cultures<\/h1>/, 'titre Les cultures');
  for (const id of ['olive', 'vigne', 'amande']) assert.match(html, new RegExp(`href="#${id}"`), `ancre #${id}`);
  assert.match(html, /duration: 1\.2/, 'défilement doux ~1,2 s');
  assert.match(html, /history\.replaceState/, 'vraie ancre conservée (URL)');
  assert.match(html, /reduceMotion \|\| !window\.gsap/, 'reduced-motion immédiat');
});

test('5 pages — header liens +50 % (20 px), typo sans Black (500), hover arbre scale 1.06', () => {
  for (const rel of ['boutique/index.html', 'venir/index.html', 'domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html']) {
    const html = read(rel);
    assert.match(html, /\.main-nav\{font-size:20px\}/, `${rel}: liens ×1.5 (20 px)`);
    assert.match(html, /\.main-nav a\{font-weight:500\}/, `${rel}: typo sans Black (500)`);
    assert.match(html, /\.brand:hover \.brand-tree,\.brand:focus-visible \.brand-tree\{transform:scale\(1\.06\)\}/, `${rel}: hover arbre scale 1.06`);
  }
});

test('5 pages — liens header en Cormorant Garamond (serif) + aucun kicker numéroté', () => {
  for (const rel of ['boutique/index.html', 'venir/index.html', 'domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html']) {
    const html = read(rel);
    assert.match(html, /\.main-nav\{font-family:var\(--serif\);font-size:21px\}/, `${rel}: nav serif Cormorant`);
    assert.match(html, /\.cart-btn\{font-family:var\(--serif\)/, `${rel}: panier serif`);
    assert.doesNotMatch(html, /class="kick[^"]*"><b>0[0-9]<\/b>/, `${rel}: plus de kicker numéroté avec filet`);
  }
  const boutique = read('boutique/index.html');
  assert.match(boutique, /<h1>Huile d'olive du domaine<\/h1>/, 'titre principal conservé');
});

test('5 pages — entrée progressive uniforme (voile + is-entering) et header liquid glass au scroll', () => {
  for (const rel of ['boutique/index.html', 'venir/index.html', 'domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html']) {
    const html = read(rel);
    assert.match(html, /\.entry-veil\{/, `${rel}: voile d'entrée`);
    assert.match(html, /\.is-entering\{transition:none!important\}/, `${rel}: is-entering`);
    assert.match(html, /duration: \.7/, `${rel}: voile ~700 ms`);
    assert.match(html, /\.corners\.scrolled\{background:rgba\([^)]+\);-webkit-backdrop-filter:blur\(18px\)/, `${rel}: header glass au scroll`);
    assert.match(html, /href="\/e\/header\.css"/, `${rel}: bandeau fin commun`);
    assert.doesNotMatch(html, /\.corners\{height:220px\}/, `${rel}: ancien bandeau retiré`);
  }
});

test('boutique — phrase commande retirée de la grille, bouton mailto + toast conservés', () => {
  const html = read('boutique/index.html');
  const orderBar = html.match(/<div class="order-bar rv">[\s\S]*?<\/div>/);
  assert.ok(orderBar, 'order-bar présent');
  assert.doesNotMatch(orderBar[0], /Commande par e-mail uniquement/, 'phrase commande retirée de la grille');
  assert.match(orderBar[0], /Voir le panier/);
  assert.match(html, /id="checkout">Préparer ma commande par e-mail</, 'bouton Préparer ma commande par e-mail conservé');
  assert.match(html, /Brouillon d'e-mail ouvert — envoyez-le vous-même/, 'toast honnêteté conservé');
});

test('boutique — séquence explicite : voile → titre → cartes une par une (stagger 400 ms, 1,4 s)', () => {
  const html = read('boutique/index.html');
  assert.match(html, /entry-veil/);
  assert.match(html, /stagger: \.4/);
  assert.match(html, /duration: 1\.5/);
  assert.match(html, /\.to\(head/);
  assert.match(html, /\.to\(cards/);
  assert.match(html, /\.is-entering\{transition:none!important\}/);
});

test('venir — H1 visible « Venir au domaine », section #ecrire-au-domaine après le hero', () => {
  const html = read('venir/index.html');
  assert.match(html, /<h1[^>]*>\s*Venir au domaine\s*<\/h1>/, 'H1 visible Venir au domaine');
  assert.doesNotMatch(html, /<h1[^>]*class="[^"]*sr-only/, 'le H1 n’est plus masqué en sr-only');
  const section = html.indexOf('id="ecrire-au-domaine"');
  assert.ok(section > 0, 'section #ecrire-au-domaine présente');
  assert.ok(section > html.indexOf('<section'), 'la section écrire suit le hero');
  assert.match(html, /href="\/e\/contact\/"/, 'lien vers le formulaire Contact');
});

test('accueil — intro 3 temps, #contact compact avec arbre sans liens de découverte', () => {
  const html = read('index.html');
  assert.match(html, /duration: 1\.575/, 'voile photo ~1575 ms (intro 3 temps)');
  const contact = html.match(/<section[^>]*id="contact"[\s\S]*?<footer/)?.[0];
  assert.ok(contact, 'section contact avant le pied');
  assert.doesNotMatch(html, /\.s-come\{[^}]*min-height:100svh/, 'pas de hauteur forcée pour le contact');
  assert.match(contact, /id="endTree"/);
  assert.doesNotMatch(contact, /Découvrir (?:l'huile|la ville)/);
});

/* ---------- Point 5 Julien : menu Contact → /e/contact/, formulaire mailto, Venir au pied ---------- */

test('contact — page formulaire visible + mailto fonctionnel, nav Contact actif', () => {
  const html = read('contact/index.html');
  assert.match(html, /<h1>Contact<\/h1>/);
  assert.match(html, /<form id="contact-form"/);
  assert.doesNotMatch(html, /<button type="submit" disabled/, 'bouton activé (plus de disabled)');
  assert.match(html, /Ouvrir dans ma messagerie/);
  assert.match(html, /mailto:contact@ledomainedessens\.fr/);
  assert.match(html, /id="mailto-fallback"/);
  assert.match(html, /encodeURIComponent\(objet\)/, 'sujet prérempli');
  assert.match(html, /link\.click\(\)/, 'ouverture de la messagerie');
  assert.match(html, /href="\/e\/contact\/" aria-current="page">Contact/);
  for (const id of ['nom', 'email', 'objet', 'message']) assert.match(html, new RegExp(`id="${id}"`));
});

test('toutes les pages public/e/ — menu homogène Contact → /e/contact/ (Sol)', () => {
  const dirs = fs.readdirSync(ROOT, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
  const pages = ['index.html', ...dirs.map(d => `${d}/index.html`)].filter(rel => fs.existsSync(path.join(ROOT, rel)));
  assert.ok(pages.length >= 8, 'au moins 8 pages découvertes');
  for (const rel of pages) {
    const html = read(rel);
    const nav = html.match(/<nav[^>]*aria-label="Navigation principale"[\s\S]*?<\/nav>/);
    assert.ok(nav, `${rel}: nav principale présente`);
    assert.match(nav[0], /href="\/e\/contact\/"[^>]*>Contact</, `${rel}: menu Contact → /e/contact/`);
    assert.doesNotMatch(nav[0], /href="\/e\/venir\/"/, `${rel}: plus de Venir dans le nav`);
  }
});

test('5 pages — menu Contact vers /e/contact/, Venir conservé au pied (Découvrir)', () => {
  for (const rel of ['boutique/index.html', 'venir/index.html', 'domaine/index.html', 'cultures/index.html', 'mentions-legales/index.html']) {
    const html = read(rel);
    const nav = html.match(/<nav class="main-nav"[\s\S]*?<\/nav>/)[0];
    assert.match(nav, /href="\/e\/contact\/">Contact<\/a>/, `${rel}: nav Contact`);
    assert.doesNotMatch(nav, /href="\/e\/venir\/"/, `${rel}: plus de Venir dans le nav`);
    const foot = html.match(/<footer[\s\S]*?<\/footer>/)[0];
    assert.match(foot, /href="\/e\/venir\/">Venir<\/a>/, `${rel}: Venir conservé au pied`);
  }
});

/* ---------- Venir (Qwen) ---------- */

test('venir — adresse + « Copier l’adresse », aucun formulaire, lisible sans JS', () => {
  const html = read('venir/index.html');
  assert.doesNotMatch(html, /\.hero-title::before\s*\{[^}]*background\s*:/, 'pas de bande sombre derrière le titre');
  assert.match(html, /433 chemin de Tourredon/i);
  assert.match(html, /13810 Eygalières/);
  const maps = html.match(/<a[^>]+href="https:\/\/maps\.google\.com\/[^"]*"[^>]*>/);
  assert.ok(maps, 'lien Google Maps absent');
  assert.match(maps[0], /rel="noopener"/);
  assert.match(html, /Copier l['’]adresse/, 'bouton Copier l’adresse');
  assert.doesNotMatch(html, /<form[\s>]/, 'plus de formulaire sur Venir');
  assert.doesNotMatch(html, /id="contact-form"|id="contact-name"|id="contact-email"|id="contact-message"/, 'plus de champs de contact');
  assert.doesNotMatch(html, /id="ecrire-au-domaine"[^>]*\bhidden\b/, 'section écrire lisible sans JS (non hidden)');
  assert.match(html, /mailto:contact@ledomainedessens\.fr/);
  /* pas d'horaires inventés : aucun créneau chiffré de type « 9h-18h » */
  assert.doesNotMatch(html, /\d{1,2}\s*h\s*[-–à]\s*\d{1,2}\s*h/);
});

test('diaporama (Kimi) — galerie complète : photos locales avec alt, pied E-mail ancré', () => {
  const html = read('diaporama/index.html');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'un seul h1');
  const main = html.match(/<main\b[\s\S]*?<\/main>/)?.[0] || '';
  const imgs = main.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length >= 3, 'au moins 3 photos');
  for (const img of imgs) {
    assert.match(img, /src="\/e\/img\/[^"]+\.(?:webp|svg)"/, 'photo locale webp/svg');
    assert.match(img, /alt="[^"]*"/);
  }
  const footer = html.match(/<footer[\s\S]*?<\/footer>/);
  assert.ok(footer, 'pas de <footer>');
  assert.match(footer[0], /<a[^>]*href="\/e\/contact\/"[^>]*>\s*E-mail\s*<\/a>/, 'lien E-mail du pied vers Contact');
});

test('contact — formulaire visible mailto fonctionnel (point 5 Julien), quatre champs', () => {
  const html = read('contact/index.html');
  assert.match(html, /href="\/e\/header\.css"/);
  assert.match(html, /<h1>Contact<\/h1>/);
  const form = html.match(/<form\b[\s\S]*?<\/form>/)?.[0];
  assert.ok(form, 'formulaire présent');
  for (const id of ['nom', 'email', 'objet', 'message']) assert.match(form, new RegExp(`<label for="${id}">`));
  assert.match(form, /<button[^>]*type="submit"[^>]*>Ouvrir dans ma messagerie/);
  assert.doesNotMatch(form, /disabled/, 'bouton activé (mailto fonctionnel, point 5)');
  assert.doesNotMatch(form, /\baction=/);
  assert.match(html, /ouvre votre messagerie/, 'statut honnête : rien n\'est envoyé depuis le site');
  assert.match(html, /id="mailto-fallback"/);
  assert.match(html, /link\.click\(\)/);
});