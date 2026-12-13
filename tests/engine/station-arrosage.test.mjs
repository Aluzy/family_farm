/* ==========================================================================
   Tests de la station d'arrosage (docs/jeu.md § 16 ; js/engine/ile/station-arrosage.js).
   - un bloc unique de l'Atelier (cuivre et fer), de la catégorie Énergie, qui ouvre la fenêtre « arrosage » ;
   - on y charge l'engrais du sac (au plus ARROSAGE.MAX_ENGRAIS doses) ; sans station posée, rien ;
   - au matin, chaque asperseur qui arrose une culture à engraisser prend une dose : ses cultures gagnent un cycle
     (state.irrigation.arc, l'arrosage arc-en-ciel de la carte) ; sans dose, l'arrosage reste ordinaire.
   Lancer seul : node tests/run-tests.mjs station-arrosage.
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { addItem, chargerStation, countItem, DATA, dosesStation, executerCommande, farmTerrain, findPlot, plant, plotAtTile } from '../../js/engine/index.js';
import { asperseur, assert, assertEqual, garden, matin, test } from './aide.mjs';

const A = DATA.ARROSAGE;

// Une partie du potager : `ids` plantées en carottes, couvertes par des asperseurs ; la station posée (`station`) sur
// une tuile libre loin d'elles.
function potager(ids, { station = true } = {}) {
  const s = garden();
  for (const id of ids) assert(plant(s, id, 'carotte').ok, `semer ${id}`);
  asperseur(s, ...ids);
  if (station) {
    const T = farmTerrain(s);
    for (let t = T.LARGEUR * 3; t < T.LARGEUR * T.HAUTEUR; t++) {
      if (s.blocs[t] || plotAtTile(s, t) || T.LIGNES[Math.floor(t / T.LARGEUR)][t % T.LARGEUR] !== '#') continue;
      s.blocs[t] = A.BLOC;
      break;
    }
  }
  return s;
}

test('la station : une recette de l\'Atelier, un bloc unique d\'Énergie ; un appui ouvre sa fenêtre', () => {
  const r = DATA.ATELIER.RECETTES[A.BLOC], b = DATA.ATELIER.BLOCS[A.BLOC];
  assert(r && r.sortie[A.BLOC] === 1 && r.entrees.lingot_cuivre > 0, 'la recette, en cuivre');
  assert(b && b.unique && b.objet === A.BLOC && b.meuble === A.BLOC, 'le bloc, unique, dessiné');
  assert(DATA.ATELIER.CATEGORIES.energie.blocs.includes(A.BLOC), 'dans Énergie');
  const src = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  assert(/station_arrosage: 'arrosage'/.test(src), 'fenetres : station_arrosage → arrosage');
});

test('charger l\'engrais : il quitte le sac, jusqu\'au plein ; sans station posée, rien', () => {
  const sans = potager(['potager-1'], { station: false });
  addItem(sans, 'engrais', 5);
  assert(!chargerStation(sans, 1).ok, 'pas de station');
  const s = potager(['potager-1']);
  assert(!chargerStation(s, 1).ok, 'pas d\'engrais dans le sac');
  addItem(s, 'engrais', A.MAX_ENGRAIS + 5);
  const r = executerCommande(s, { id: 'a1', type: 'arrosage.charger', args: { quantite: 3 } });
  assert(r.ok, r.error);
  assertEqual(dosesStation(s), 3);
  assertEqual(countItem(s, 'engrais'), A.MAX_ENGRAIS + 2);
  assertEqual(chargerStation(s, 999).mis, A.MAX_ENGRAIS - 3, 'jusqu\'au plein');
  assertEqual(dosesStation(s), A.MAX_ENGRAIS);
  assert(!chargerStation(s, 1).ok, 'pleine');
});

test('au matin : un asperseur prend une dose, ses cultures gagnent un cycle (l\'arc-en-ciel)', () => {
  const s = potager(['potager-1']);
  addItem(s, 'engrais', 2);
  assert(chargerStation(s, 2).ok);
  const p = findPlot(s, 'potager-1');
  const r = matin(s);
  assert(r && r.arrosees >= 1, 'arrosée');
  assert(p.arrose && p.stade === 1 && p.engrais, `un cycle gagné (stade ${p.stade})`);
  assertEqual(dosesStation(s), 2 - A.PAR_ASPERSEUR, 'une dose prise');
  assertEqual(s.irrigation.arc.length, 1, 'un asperseur arc-en-ciel');
  assertEqual(r.engraissees, 1);
});

test('sans dose, l\'arrosage reste ordinaire ; une culture déjà engraissée ne prend pas de dose', () => {
  const s = potager(['potager-1']);
  const p = findPlot(s, 'potager-1');
  matin(s);
  assert(p.arrose && p.stade === 0 && !p.engrais, 'arrosée, sans cycle de plus');
  assertEqual(s.irrigation.arc, []);
  const t = potager(['potager-1']);
  addItem(t, 'engrais', 1);
  assert(chargerStation(t, 1).ok);
  const q = findPlot(t, 'potager-1');
  q.arrose = true;                          // (déjà arrosée : les asperseurs n'y passent pas)
  matin(t);
  assertEqual(dosesStation(t), 1, 'la dose reste dans la station');
});
