/*
   L'îlot d'herbe (js/engine/crops.js badBorders, scripts/carte/terre_ilot.py) : une tuile d'herbe entourée de terre
   se dessine ; on rebouche le milieu d'un carré labouré de 3 × 3, et on y pose un asperseur qui arrose les 8 autour.
*/
import { addItem, casesDeLAsperseur, farmTerrain, hoe, hoeStatus, plotAtTile, poserBloc, poseStatus, soilLayoutOk } from '../../js/engine/index.js';
import { ileDeLaPartie } from '../../js/engine/ile/jeu.js';
import { degagerCase } from '../../js/engine/ile/vie.js';
import { assert, assertEqual, champ, garden, test, tireless } from './aide.mjs';

test('le milieu d\'un carré labouré de 3 × 3 se rebouche ; un asperseur s\'y pose et couvre les 8 parcelles', () => {
  const s = tireless(garden());
  s.potager.houe = true;
  const W = farmTerrain(s).LARGEUR, centre = champ(2, 2);
  const carre = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) carre.push(centre + dr * W + dc);
  // (la terre libre : ce qui y pousse arraché)
  for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) degagerCase(ileDeLaPartie(s), centre + dr * W + dc);
  for (const t of carre) { const r = hoe(s, t); assert(r.ok, `labour de ${t} : ${r.error || ''}`); }
  // le milieu, entouré de 8 terres : la houe le rebouche (l'herbe y devient un îlot)
  assertEqual(hoeStatus(s, centre).action, 'reboucher');
  assert(soilLayoutOk(s, centre, false), 'le dessin de l\'îlot est possible');
  const r = hoe(s, centre);
  assert(r.ok, r.error);
  assertEqual(plotAtTile(s, centre), null, 'de l\'herbe au milieu');
  // et on peut le relabourer
  assertEqual(hoeStatus(s, centre).action, 'labourer');
  // un asperseur au milieu : les 8 parcelles autour
  addItem(s, 'asperseur', 1);
  const p = poseStatus(s, 'asperseur', centre);
  assert(p.ok, p.raison || p.error);
  assert(poserBloc(s, 'asperseur', centre).ok, 'posé');
  const couvertes = casesDeLAsperseur(s, centre).filter((t) => plotAtTile(s, t));
  assertEqual(couvertes.length, 8, 'les 8 parcelles autour');
});
