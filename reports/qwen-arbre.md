# Rapport Qwen — arbre partout + cultures animées (brief 11)

Fait : arbre seul `/e/img/arbre.svg` (~38 px, `aria-label="Le Domaine des Sens"`) au header des 5 pages intérieures + petit arbre au pied, couleur adaptée au fond (noir sur clair, blanc sur sombre, blanc→noir au scroll pour domaine/venir) ; cultures = gravures dévoilées au masque `clip-path` + fondu 900 ms, textes décalés 150 ms ; autres pages reveals harmonisés 800 ms stagger léger, une seule apparition (`once`) ; reduced-motion = tout visible sans animation. `index.html` non touché (Kimi).
Tests : 68/68 unitaires + 9/9 intégration ; captures cultures desktop + mobile 320 dans `/tmp/dds-e-v2/` ; vérifié à l'œil (cultures, venir, boutique). Commit `e-v2` poussé.
