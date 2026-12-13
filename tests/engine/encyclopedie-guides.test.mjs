/* ==========================================================================
   Tests : les pages « Comment… » de l'encyclopédie (la refonte de l'encyclopédie, lot 2 ;
   scripts/encyclopedie/guides.mjs) suivent les données.
   - chaque commerce et chaque projet du village a sa page, en tête du livre, découverte dès le départ ;
   - la page d'un commerce dit sa tâche, ses jours, son établi et son enseigne avec leur recette de l'Atelier, et
     toutes les pièces qu'il fabrique ;
   - la page d'un projet dit son prix et ses blocs ; celle du port, le prix de chaque niveau.
   Lancer seul : node --test tests/engine/encyclopedie-guides.test.mjs.
   ========================================================================== */

import { DATA } from '../../js/engine/index.js';
import { ENCYCLOPEDIE } from '../../js/encyclopedie.generated.js';
import { assert, assertEqual, test } from './aide.mjs';

const guides = ENCYCLOPEDIE.categories[0];
const page = (id) => guides.entrees.find((e) => e.id === id);
const texte = (e) => [e.description, ...e.etapes.flat(), ...(e.tableau ? e.tableau.lignes.flat() : [])].join(' ');
const nombre = (n) =>
  Number(n)
    .toLocaleString('fr-FR')
    .replace(/\u202f/g, ' ');

test('la catégorie « Comment faire » est en tête du livre ; ses pages se lisent dès le départ', () => {
  assertEqual(guides.id, 'guides');
  for (const e of guides.entrees) {
    assertEqual(e.decouverte, ['depart'], e.id);
    assert(e.etapes.length >= 3, `${e.id} : des étapes`);
  }
  assert(page('guide_villageois'), 'faire venir des villageois');
});

test('chaque commerce a sa page : la tâche, les jours, le local et ses recettes, toutes ses pièces', () => {
  const A = DATA.ARTISANS;
  for (const [id, c] of Object.entries(A.COMMERCES)) {
    const e = page(`guide_${id}`);
    assert(e, `pas de page pour ${id}`);
    const t = texte(e);
    assert(t.includes(DATA.TACHES.LISTE[c.tache].nom), `${id} : sa tâche`);
    assert(t.includes(`${A.JOURS} jours`), `${id} : les jours de l'envie`);
    for (const b of [c.etabli, c.enseigne, A.COMPTOIR]) {
      const r = DATA.ATELIER.RECETTES[b];
      for (const [o, n] of Object.entries(r.entrees))
        assert(t.includes(`${n} ${DATA.OBJETS[o].nom.toLowerCase()}`), `${id} : ${b} demande ${n} ${o}`);
    }
    const pieces = new Set(Object.values(c.RECETTES || {}).flatMap((r) => Object.keys(r.sortie)));
    for (const r of Object.values(DATA.VILLAGE.PRIX.ARTISANS))
      if (r.commerce === id) for (const o of Object.keys(r.sortie)) pieces.add(o);
    for (const o of Array.isArray(c.TOUJOURS) ? c.TOUJOURS : []) pieces.add(o);
    const lignes = e.tableau.lignes.map((l) => l[0]).join(' ');
    for (const o of pieces) assert(lignes.includes(DATA.OBJETS[o].nom), `${id} : la pièce ${o} manque au tableau`);
  }
});

test('chaque projet a sa page : son prix, ses blocs ; le port, le prix de chaque niveau', () => {
  for (const [id, p] of Object.entries(DATA.ILE.PROJETS)) {
    const e = page(`guide_projet_${id}`);
    assert(e, `pas de page pour le projet ${id}`);
    const t = texte(e);
    if (id === 'port') {
      for (const n of DATA.PORT.NIVEAUX)
        if (n.prix && n.prix.pieces) assert(t.includes(nombre(n.prix.pieces)), `port : ${n.prix.pieces}`);
      continue;
    }
    assert(t.includes(`${nombre(p.prix)} pièces`), `${id} : son prix`);
    for (const [b, n] of Object.entries(p.blocs))
      assert(t.includes(`${n} ${DATA.OBJETS[b].nom.toLowerCase()}`), `${id} : ${n} ${b}`);
  }
});
