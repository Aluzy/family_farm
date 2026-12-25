// Les sièges (js/engine/sieges.js) : les mêmes, avec les mêmes places, dans les données et sur la carte ; un villageois
// passe la soirée assis chez lui.
import { readFileSync } from 'node:fs';
import {
  DATA,
  farmTerrain,
  journeeDuVillage,
  placesAssises,
  SIEGES,
  testMaisonVillageois,
} from '../../js/engine/index.js';
import { assert, assertEqual, partie, test } from './aide.mjs';

test('Sièges : la carte a les mêmes que les données, avec autant de places', () => {
  const config = readFileSync(new URL('../../js/carte/ferme/config.js', import.meta.url), 'utf8');
  const bloc = config.match(/\n {4}sieges: \{\n([\s\S]*?)\n {4}\},/)[1];
  const carte = Object.fromEntries([...bloc.matchAll(/(\w+): \{ places: (\d)/g)].map((m) => [m[1], Number(m[2])]));
  const donnees = Object.fromEntries([...SIEGES].map((s) => [s, placesAssises(s)]));
  assertEqual(JSON.stringify(Object.entries(carte).sort()), JSON.stringify(Object.entries(donnees).sort()));
  assertEqual(placesAssises('mur_bois'), 0);
});

test('Sièges : toutes les chaises, les tabourets, les fauteuils, les bancs et les canapés', () => {
  const noms = Object.entries(DATA.ATELIER.BLOCS).filter(([, b]) =>
    /chaise|tabouret|fauteuil|\bbancs?\b|canapé/i.test(b.nom),
  );
  assert(noms.length >= 17, `${noms.length} sièges`);
  for (const [s, b] of noms) assert(SIEGES.has(s), `${b.nom} (${s}) : on s'y assoit`);
});

test('Sièges : la soirée, un villageois est assis chez lui ; à deux, chacun sa place ; sans siège, debout', () => {
  const s = partie(7),
    m = testMaisonVillageois(s, 3),
    W = farmTerrain(s).LARGEUR;
  assert(m.ok, m.error);
  s.villageois = [0, 1, 2].map((k) => ({
    id: `vg-${k + 1}`,
    prenom: `P${k}`,
    genre: 'm',
    perso: 1,
    maison: m.boite,
    lit: m.lits[k],
  }));
  const soir = () => {
    const J = journeeDuVillage(s, 3);
    return s.villageois.map(
      (v) =>
        J.get(v.id)
          .filter((x) => x.etat === 'rentrer' && x.de >= 18)
          .pop()?.lieu,
    );
  };
  assert(
    soir().every((l) => l && l.genre === 'maison'),
    'sans siège : debout chez soi',
  );
  s.blocs = { ...s.blocs, [m.coin + 2 * W + 1]: 'meuble_chaise', [m.coin + 2 * W + 3]: 'meuble_fauteuil_maire' };
  const L = soir();
  const assis = L.filter((l) => l.genre === 'siege');
  assertEqual(assis.length, 2, JSON.stringify(L));
  assertEqual(new Set(assis.map((l) => l.case)).size, 2, 'chacun son siège');
  assert(
    assis.every((l) => l.dehors === false),
    'dedans',
  );
});
