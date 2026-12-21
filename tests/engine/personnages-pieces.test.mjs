/* ==========================================================================
   Tests des pièces de tenue (scripts/personnage/tenues.py → assets/personnages/couches.json « pieces » ;
   js/carte/planches.js ; docs/personnage-couches.md, § 16) :
   - les pièces proposées (DATA.FAMILLE.PROFIL.APPARENCE.PIECES) sont celles dessinées, chacune à sa place ;
   - une tenue avec des pièces est une apparence valide ; une pièce inconnue, ou à la mauvaise place, est refusée ;
     une tenue sans pièce reste écrite comme avant ;
   - chaque pièce s'assemble dans les 117 cases, pour un adulte et pour un enfant : ses couleurs y sont, rien ne sort
     de la case, la silhouette garde son contour ;
   - ce que la pose en sait : un short laisse le bas des jambes nu, une botte monte sur la jambe, un bouclier est caché
     dans les gestes, un balai passe derrière le corps de face, un heaume cache les cheveux, les moufles colorent les
     mains redessinées.
   Lancer seul : node --test tests/engine/personnages-pieces.test.mjs
   ========================================================================== */

import { readFileSync } from 'node:fs';
import { assert, assertEqual, test } from './aide.mjs';
import { DATA, validApparence } from '../../js/engine/index.js';

const lire = (f) => JSON.parse(readFileSync(new URL('../../' + f, import.meta.url), 'utf8'));
const fenetre = {};
new Function('window', readFileSync(new URL('../../js/carte/planches.js', import.meta.url), 'utf8'))(fenetre);
const CP = fenetre.CartePlanches;
const C = lire('assets/personnages/couches.json');
const K = lire('assets/personnages/catalogue.json');
const A = DATA.FAMILLE.PROFIL.APPARENCE;
const PLACE = {
  haut: 'haut',
  dessus: 'haut',
  bas: 'bas',
  chaussures: 'chaussures',
  couvre_chef: 'couvre_chef',
  accessoire: 'accessoire',
  mains: 'accessoire',
  derriere: 'accessoire',
};

const IDENTITE = { peau: 'claire', yeux: 'bleu', cheveux: 'roux', coupe: 'longs', pilosite: null, signes: [] };
const IDENTITE_ENFANT = { ...IDENTITE, coupe: 'long' };
// une tenue, ses clés dans l'ordre de validApparence (les chaussures après le bas, seulement si elles sont là)
const tenue = ({ haut = null, bas = null, chaussures = null, couvre_chef = null, accessoires = [] } = {}) => ({
  haut: { tissu: 'lilas', motif: null, ...(haut ? { piece: haut } : {}) },
  bas: { tissu: 'bleu', ...(bas ? { piece: bas } : {}) },
  ...(chaussures ? { chaussures } : {}),
  couvre_chef,
  accessoire: 'rouge',
  accessoires,
});
const base = () => tenue();
// une tenue avec la pièce `id` à sa place
function avec(id) {
  const place = PLACE[C.pieces[id].sorte];
  return tenue(place === 'accessoire' ? { accessoires: [id] } : { [place]: id });
}
const planche = (age, t, noms) => {
  const X = CP.apparence(C, K, age, age === 'enfant' ? IDENTITE_ENFANT : IDENTITE, t);
  return { X, p: CP.assembler(C, X.def, X.palette, noms) };
};
const couleursDe = (p) => {
  const n = new Set();
  for (let i = 0; i < p.data.length; i += 4) if (p.data[i + 3]) n.add(`${p.data[i]},${p.data[i + 1]},${p.data[i + 2]}`);
  return n;
};
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)).join();
// le pixel (x, y) de la case k d'une planche assemblée (8 cases par rangée)
const px = (p, k, x, y) => {
  const i = ((Math.floor(k / 8) * 32 + y) * p.largeur + (k % 8) * 16 + x) * 4;
  return p.data[i + 3] ? `${p.data[i]},${p.data[i + 1]},${p.data[i + 2]}` : null;
};

test('pièces : celles proposées sont celles dessinées, chacune à sa place', () => {
  const dessinees = Object.entries(C.pieces)
    .map(([id, p]) => `${PLACE[p.sorte]}:${id}`)
    .sort();
  const proposees = Object.entries(A.PIECES)
    .flatMap(([place, t]) => Object.keys(t).map((id) => `${place}:${id}`))
    .sort();
  assertEqual(proposees, dessinees);
  for (const [id, p] of Object.entries(C.pieces)) {
    assert(p.elements.length && p.elements.every((e) => C.elements[e]), `${id} : ses éléments`);
    for (const e of p.elements)
      for (const v of ['bas', 'haut', 'cote']) assert(v in C.elements[e], `${e} : la vue ${v}`);
    // (un nom de pièce ne prend pas la place d'un couvre-chef ou d'un accessoire existant)
    assert(!A.COUVRE_CHEF.adulte[id] && !A.COUVRE_CHEF.enfant[id] && !A.ACCESSOIRES[id], `${id} : un nom à lui`);
  }
  // chaque lettre d'une pièce a sa couleur fixe et sa famille
  const familles = new Set(Object.values(C.familles).flat());
  for (const e of Object.values(C.pieces).flatMap((p) => p.elements)) {
    for (const g of Object.values(C.elements[e])) {
      for (const L of CP.pixels(g).map((q) => q[2])) {
        assert(C.couleursFixes[L], `${e} : la couleur de ${L}`);
        assert(familles.has(L), `${e} : la famille de ${L}`);
      }
    }
  }
});

test('pièces : une tenue avec des pièces est une apparence valide ; une pièce inconnue est refusée', () => {
  const app = (t, enfant = false) => ({ identite: { ...(enfant ? IDENTITE_ENFANT : IDENTITE) }, tenue: t });
  for (const id of Object.keys(C.pieces)) {
    for (const enfant of [false, true])
      assertEqual(
        validApparence(app(avec(id), enfant), enfant),
        app(avec(id), enfant),
        `${id} (${enfant ? 'enfant' : 'adulte'})`,
      );
  }
  const complete = tenue({
    haut: 'robe_sorciere',
    bas: 'short',
    chaussures: 'bottines',
    couvre_chef: 'heaume',
    accessoires: ['lunettes', 'balai', 'moufles'],
  });
  assertEqual(validApparence(app(complete), false), app(complete), 'toutes les places à la fois');
  // une tenue sans pièce : écrite comme avant (pas de champ « piece » ni « chaussures »)
  assertEqual(
    validApparence(app({ ...base(), haut: { tissu: 'lilas', motif: null, piece: null }, chaussures: null }), false),
    app(base()),
  );
  for (const [quoi, t] of [
    ['un haut inconnu', { ...base(), haut: { tissu: 'lilas', motif: null, piece: 'toge' } }],
    ['un bas en haut', { ...base(), haut: { tissu: 'lilas', motif: null, piece: 'jean' } }],
    ['un haut en bas', { ...base(), bas: { tissu: 'bleu', piece: 'tshirt' } }],
    ['des chaussures inconnues', { ...base(), chaussures: 'sabots' }],
    ['un accessoire en couvre-chef', { ...base(), couvre_chef: 'echarpe' }],
    ['un couvre-chef en accessoire', { ...base(), accessoires: ['heaume'] }],
  ])
    assertEqual(validApparence(app(t), false), null, quoi);
});

test("pièces : chacune s'assemble dans toutes les cases, adulte et enfant", () => {
  for (const age of ['adulte', 'enfant']) {
    const nu = planche(age, base());
    for (const id of Object.keys(C.pieces)) {
      const { X, p } = planche(age, avec(id));
      assertEqual([p.largeur, p.hauteur], [nu.p.largeur, nu.p.hauteur], `${id} : la taille de la planche`);
      // ses couleurs y sont (au moins trois, ou toutes ; un bas, des chaussures : les couleurs qu'ils donnent aux
      // jambes et aux pieds, leurs pixels ne servant qu'à les lire)
      const n = couleursDe(p);
      const P = C.pieces[id];
      const siennes =
        P.sorte === 'bas' || P.sorte === 'chaussures'
          ? new Set(Object.values(P.palette).map(rgb))
          : new Set(
              P.elements.flatMap((e) =>
                Object.values(C.elements[e]).flatMap((g) => CP.pixels(g).map(([, , L]) => rgb(X.palette[L]))),
              ),
            );
      const vues = [...siennes].filter((c) => n.has(c)).length;
      assert(
        vues >= Math.min(3, siennes.size),
        `${id} (${age}) : ${vues} de ses ${siennes.size} couleurs dans la planche`,
      );
      assert(
        Object.values(X.palette).every((h) => /^#[0-9a-f]{6}$/.test(h)),
        `${id} : une palette complète`,
      );
    }
  }
});

test('pièces : ce que la pose en sait (short, bottes, bouclier, balai, heaume, moufles)', () => {
  const cases = C.cases,
    k = (n) => cases.indexOf(n);
  const peau = rgb(CP.apparence(C, K, 'adulte', IDENTITE, base()).palette.k);
  // un short : le bas des jambes debout (rangée 28 de la case) a la couleur de la peau ; avec le jean, non
  const short = planche('adulte', avec('short')).p,
    jean = planche('adulte', avec('jean')).p;
  assertEqual(px(short, k('idle_bas_0'), 5, 28), peau, 'le short : la jambe nue');
  assert(px(jean, k('idle_bas_0'), 5, 28) !== peau, 'le jean : la jambe couverte');
  // des bottes : la jambe au-dessus du pied (rangée 28) a la couleur des bottes
  const b = planche('adulte', avec('bottes_caoutchouc'));
  assertEqual(
    px(b.p, k('idle_bas_0'), 5, 28),
    rgb(C.pieces.bottes_caoutchouc.palette.w),
    'les bottes montent sur la jambe',
  );
  // le bouclier : dans la marche, pas dans un geste de la houe
  const bouclier = new Set(
    Object.values(C.elements['accessoire:bouclier']).flatMap((g) =>
      CP.pixels(g).map(([, , L]) => rgb(C.couleursFixes[L])),
    ),
  );
  const nCase = (p, n) => {
    let c = 0;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) if (bouclier.has(px(p, k(n), x, y))) c++;
    return c;
  };
  const bp = planche('adulte', avec('bouclier')).p,
    sans = planche('adulte', base()).p;
  assert(nCase(bp, 'marche_bas_1') > nCase(sans, 'marche_bas_1') + 10, 'le bouclier dans la marche');
  assertEqual(nCase(bp, 'houe_bas_1'), nCase(sans, 'houe_bas_1'), 'le bouclier caché dans un geste');
  // le balai : derrière le corps de face (le visage reste), par-dessus de dos
  const balai = planche('adulte', avec('balai')).p;
  for (const n of ['idle_bas_0', 'marche_bas_1'])
    for (let y = 10; y < 20; y++)
      for (let x = 4; x < 12; x++)
        assertEqual(px(balai, k(n), x, y), px(sans, k(n), x, y), `${n} : le visage devant le balai`);
  assert(C.elements['accessoire:balai'].haut && !C.elements['accessoire:balai'].bas, 'de dos seulement par-dessus');
  // le heaume : aucun cheveu (les cheveux roux ne sont nulle part dans la case de dos)
  const cheveux = new Set(
    ['B', 'C', 'E', 'D'].map((L) => rgb(CP.apparence(C, K, 'adulte', IDENTITE, base()).palette[L])),
  );
  const heaume = planche('adulte', avec('heaume')).p;
  let roux = 0;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) if (cheveux.has(px(heaume, k('idle_haut_0'), x, y))) roux++;
  assertEqual(roux, 0, 'pas de cheveux sous le heaume');
  // les moufles : la main redessinée dans un geste prend leur couleur
  const m = planche('adulte', avec('moufles'));
  assertEqual(m.X.palette.Mk, C.pieces.moufles.palette.Mk, 'la couleur des mains');
  assertEqual(
    planche('adulte', base()).X.palette.Mk,
    CP.apparence(C, K, 'adulte', IDENTITE, base()).palette.k,
    'sans moufles : la peau',
  );
});

test("pièces : une apparence sans pièce s'assemble comme avant (les mêmes éléments, la même palette)", () => {
  // les éléments et la palette d'une tenue ordinaire ne dépendent pas des pièces (personnages-apparence.test.mjs les
  // compare à Python) : ici, la tenue sans pièce et la même avec des champs de pièce vides
  const a = CP.apparence(C, K, 'adulte', IDENTITE, base());
  const b = CP.apparence(C, K, 'adulte', IDENTITE, {
    ...base(),
    haut: { tissu: 'lilas', motif: null, piece: null },
    chaussures: null,
  });
  assertEqual(b.def, a.def);
  assertEqual(b.palette, a.palette);
});
