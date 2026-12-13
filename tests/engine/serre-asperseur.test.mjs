/* ==========================================================================
   Tests du moteur : l'asperseur dans la Serre (§ 4.3, § 5.2). Il se pose dehors, et aussi dans la
   Serre, sur une de ses cases rebouchée (pas dans le passage derrière ses portes) ; il y arrose les
   bacs autour de lui. Les autres pièces closes le refusent toujours.
   Lancer seul : node --test tests/engine/serre-asperseur.test.mjs (ou node tests/run-tests.mjs serre-asperseur).
   ========================================================================== */

import { addItem, awakeMsAtHour, blocsPoses, DATA, hoe, irrigate, majSerre, piecesCloses, plant, poseStatus, poserBloc, serrePlaces, testFarmMap, testFermeConstruite } from '../../js/engine/index.js';
import { assert, assertEqual, garden, test } from './aide.mjs';

function ferme() {
  const s = garden();
  testFarmMap(s, '42');
  testFermeConstruite(s);
  addItem(s, 'asperseur', 2);
  const B = blocsPoses(s);
  const serre = piecesCloses(s).find((q) => q.cases.some((t) => B[t] === 'bac_semis'));
  return { s, serre };
}

test('Serre : un asperseur se pose sur une case rebouchée et arrose les bacs autour', () => {
  const { s, serre } = ferme();
  const W = 300, places = serrePlaces(s);
  // une case de la Serre entourée de ses bacs (au milieu de la pièce)
  const t = places.find((c) => [c - 1, c + 1, c - W, c + W].every((j) => places.includes(j)));
  assert(Number.isInteger(t), 'une case au milieu de la Serre');
  assert(/rebouche/.test(poseStatus(s, 'asperseur', t).raison), 'sur un bac : à reboucher d\'abord');
  s.potager.houe = true;
  const r = hoe(s, t);
  assert(r.ok && r.action === 'reboucher', 'la houe rebouche le bac');
  assert(poseStatus(s, 'asperseur', t).ok, 'posable dans la Serre');
  assert(poserBloc(s, 'asperseur', t).ok);
  majSerre(s);
  assert(!serrePlaces(s).includes(t) && !s.serre.parcelles.some((p) => p.case === t), 'sa case n\'est plus un bac');
  const voisin = s.serre.parcelles.find((p) => p.case === t + 1);
  addItem(s, 'cacao', 1);
  assert(plant(s, voisin.id, 'cacao').ok);
  s.awakeMs = awakeMsAtHour(DATA.TEMPS.ARROSAGE_HEURE);
  const a = irrigate(s);
  assert(a && a.arrosees >= 1 && voisin.arrose, 'le bac voisin est arrosé');
  assert(s.irrigation.serre.includes(voisin.case), 'noté pour la carte (le jet s\'anime)');
  assert(serre.cases.includes(t));
});

test('Serre : pas d\'asperseur dans le passage derrière ses portes, ni dans une autre pièce close', () => {
  const { s, serre } = ferme();
  const B = blocsPoses(s), places = new Set(serrePlaces(s));
  const passage = serre.cases.find((t) => !B[t] && !places.has(t));
  assert(Number.isInteger(passage), 'un passage');
  assert(/porte de la Serre/.test(poseStatus(s, 'asperseur', passage).raison));
  const raisons = piecesCloses(s).filter((q) => q !== serre).flatMap((q) => q.cases).map((t) => poseStatus(s, 'asperseur', t)).filter((x) => !x.ok).map((x) => x.raison);
  assert(raisons.some((x) => /à poser dehors/.test(x)), 'refusé dans une autre pièce');
  for (const t of piecesCloses(s).filter((q) => q !== serre).flatMap((q) => q.cases)) assert(!poseStatus(s, 'asperseur', t).ok, `case ${t}`);
});
