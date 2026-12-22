// Les fiches de l'encyclopédie tirées des données du jeu (la refonte de l'encyclopédie, lot 1).
//
// La prose de encyclopedie_ferme_familiale.json dit les notions ; ce qui est une donnée (d'où vient un objet, sa
// recette, à quoi il sert, son effet, son prix, le niveau qui le débloque) est écrit ici, depuis data/*.json et le
// catalogue des espèces de l'île (js/engine/ile/catalogue.js) : la fiche suit le jeu sans être réécrite.
//   - ficheObjet(o)       : { objet, nom, icone, lignes: [[intitulé, texte]] } ;
//   - entreesGenerees()   : les entrées que le JSON n'a pas (les objets sans page, le catalogue de l'Atelier, les
//                           tableaux des effets) : { categorie, entree } ;
//   - objetsDesEntrees(e) : les objets qu'une entrée décrit (ses conditions de découverte).
// Lu par scripts/build-encyclopedie.mjs et tests/engine/encyclopedie-fiches.test.mjs.

import { DATA, ingredientOptions, prixIle } from '../../js/engine/catalog.js';
import { catalogue } from '../../js/engine/ile/catalogue.js';
import { texteEffet } from '../../js/engine/ile/effets-plats.js';
import { semenceDe } from '../../js/engine/ile/graines.js';
import { categorieBloc } from '../../js/engine/blocs.js';
import { dishHappiness } from '../../js/engine/bonheur.js';

// Le nom des espèces de l'île (les fiches du catalogue n'en ont pas) ; une espèce sans nom est une erreur du test.
export const NOMS_ESPECES = {
  feuillu: 'un feuillu',
  bouleau: 'un bouleau',
  sapin: 'un sapin',
  saule: 'un saule',
  pin_tordu: 'un pin tordu',
  sapin_nain: 'un sapin nain',
  arbre_pre: 'un arbre des prés',
  ronces: 'un roncier',
  souche: 'une souche',
  tronc_couche: 'un tronc couché',
  ajonc: 'un ajonc',
  genet: 'un genêt',
  rhododendron: 'un rhododendron',
  roseaux: 'des roseaux',
  massette: 'une massette',
  fougere: 'une fougère',
  champignons: 'des champignons',
  touffe_foret: 'une touffe des bois',
  bruyere: 'de la bruyère',
  herbe_seche: "de l'herbe sèche",
  jonc: 'un jonc',
  nenuphar: 'un nénuphar',
  oyat: 'un oyat',
  chardon: 'un chardon',
  bois_flotte: 'du bois flotté',
  touffe_mont: 'une touffe de la lande',
  fleurs: 'des fleurs',
  touffe_pre: 'une touffe des prés',
  coquelicot: 'un coquelicot',
  pavot_californie: 'un pavot de Californie',
  myosotis: 'un myosotis',
  lavande: 'de la lavande',
  lupin: 'un lupin',
  chataignier: 'un châtaignier',
  champignons_lumineux: 'des champignons lumineux',
  fleur_rouge: 'une fleur rouge',
  fleur_mauve: 'une fleur mauve',
  pierre: 'une pierre',
  champignon_blanc: 'un champignon blanc',
  champignon_jaune: 'un champignon jaune',
  champignon_bleu: 'un champignon bleu',
  ail_ours_sauvage: "de l'ail des ours",
  salicorne_sauvage: 'de la salicorne',
  arbre_clair: 'un arbre de clairière',
  pin_clair: 'un pin de clairière',
  rocher: 'un rocher',
  bloc: 'un gros bloc',
  rocher_moussu: 'un rocher moussu',
  galets: 'des galets',
  pierres: 'des pierres',
  pierres_moussues: 'des pierres moussues',
  coquillages: 'des coquillages',
  etoile_mer: 'une étoile de mer',
  algues: 'des algues',
  gisement_fer: 'un gisement de fer',
  gisement_cuivre: 'un gisement de cuivre',
  gisement_or: "un gisement d'or",
  gisement_platine: 'un gisement de platine',
  cristaux_quartz: 'des cristaux de quartz',
  cristaux_amethyste: "des cristaux d'améthyste",
};
const BIOMES = {
  mer: 'la mer',
  plage: 'la plage',
  prairie: 'la prairie',
  foret: 'la forêt',
  lande: 'la lande',
  lac: 'les lacs',
};
const GESTES = {
  couper: 'la hache',
  piocher: 'la pioche',
  casser: 'la pioche',
  faucher: 'la faux',
  ramasser: 'à la main',
  cueillir: 'à la main',
};
const STATIONS = {
  cuisine: 'Cuisinière',
  four: 'Four',
  moulin: 'Moulin',
  mortier: 'Mortier',
  chaine: 'Chaîne de production',
};
const PLACES = { tete: 'tête', corps: 'corps', mains: 'mains', pieds: 'pieds' };
const OUTILS = {
  houe: 'la houe',
  arrosoir: "l'arrosoir",
  hache: 'la hache',
  pioche: 'la pioche',
  faux: 'la faux',
  canne: 'la canne',
  cueillette: 'la cueillette',
  cuisine: 'la cuisine',
};
const LIMITE = 14; // (au-delà, « et N autres »)

const O = () => DATA.OBJETS;
export const nomObjet = (o) =>
  O()[o] ? O()[o].nom : DATA.ATELIER.RECETTES[o] && DATA.ATELIER.RECETTES[o].outil ? nomOutil(o) : o;
const nomOutil = (o) => o.charAt(0).toUpperCase() + o.slice(1);
const bas = (o) => nomObjet(o).toLowerCase();
const nombre = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const quantites = (entrees) =>
  Object.entries(entrees)
    .map(([o, n]) => `${n} ${bas(o)}`)
    .join(', ');
const liste = (l) =>
  l.length > LIMITE ? `${l.slice(0, LIMITE).join(', ')} et ${l.length - LIMITE} autres` : l.join(', ');
const unique = (l) => [...new Set(l)];
const fourchette = ([a, b]) => (a === b ? `${a}` : `${a} à ${b}`);

// Le bloc de l'Atelier dont `o` est l'objet, ou null.
function blocDe(o) {
  for (const [id, b] of Object.entries(DATA.ATELIER.BLOCS)) if (b.objet === o) return { id, ...b };
  return null;
}

// Les recettes des commerces : [{ commerce, sortie, qte, entrees }] (celles du commerce, ARTISANS.COMMERCES[].RECETTES,
// et celles de VILLAGE.PRIX.ARTISANS qui disent leur commerce).
function recettesCommerces() {
  const out = [],
    vu = new Set();
  const ajoute = (c, r) => {
    for (const [sortie, qte] of Object.entries(r.sortie || {})) {
      const cle = `${c.nom}:${sortie}`;
      if (vu.has(cle)) continue;
      vu.add(cle);
      out.push({ commerce: c, sortie, qte, entrees: r.entrees || {}, palier: r.palier });
    }
  };
  for (const c of Object.values(DATA.ARTISANS.COMMERCES)) for (const r of Object.values(c.RECETTES || {})) ajoute(c, r);
  for (const r of Object.values(DATA.VILLAGE.PRIX.ARTISANS))
    if (r && r.commerce && DATA.ARTISANS.COMMERCES[r.commerce]) ajoute(DATA.ARTISANS.COMMERCES[r.commerce], r);
  return out;
}

// Le nom d'une espèce de l'île : le sien, sinon celui de sa culture ou de son fruitier (« un pommier sauvage »).
function nomEspece(f) {
  if (NOMS_ESPECES[f.id]) return NOMS_ESPECES[f.id];
  const s = f.source || {};
  const t =
    s.table === 'CULTURES' ? DATA.CULTURES[s.cle] : s.table === 'VERGER.ARBRES' ? DATA.VERGER.ARBRES[s.cle] : null;
  return t ? `${t.nom.toLowerCase()} sauvage` : null;
}

// Ce qu'une espèce de l'île rend : [{ objet, comment ('fin' | 'coup' | 'chance'), q }].
function rendDe(f) {
  const r = f.recolte || {};
  const out = [];
  for (const [o, q] of Object.entries(r.fin || {})) out.push({ objet: o, comment: 'fin', q });
  for (const [o, q] of Object.entries(r.coup || {})) out.push({ objet: o, comment: 'coup', q });
  for (const [o, p] of Object.entries(r.chance || {})) out.push({ objet: o, comment: 'chance', q: p });
  // (ce qu'elle porte et qui se cueille sans l'abattre : les mûres d'un roncier, les châtaignes)
  for (const [o, q] of Object.entries((r.aussi && r.aussi.fin) || {}))
    out.push({ objet: o, comment: 'fin', q, geste: r.aussi.geste });
  return out;
}

// Les cultures : la plante, ses graines, la faux.
function sourcesCultures(o, out) {
  const C = DATA.CULTURES[o];
  if (C)
    out.push(
      `Culture ${C.lieux.map((l) => (l === 'serre' ? 'de la Serre' : 'de plein air')).join(' ou ')} : ${C.stades} stades (un arrosage chacun)`,
    );
  for (const [id, c] of Object.entries(DATA.CULTURES)) {
    if (c.graines && c.graines.item === o && id !== o && Number.isFinite(c.graines.min))
      out.push(`La récolte de ${bas(id)} : ${fourchette([c.graines.min, c.graines.max])} à chaque fois`);
  }
  for (const [id, c] of Object.entries(DATA.CULTURES)) {
    if (c.faux && c.faux[o])
      out.push(`La faux sur ${bas(id) === 'tournesol' ? 'un tournesol' : bas(id)} mûr : ${fourchette(c.faux[o])}`);
  }
}

// La cave, le tonnelet, les buissons, la botteleuse, les projets, le frigo, la boutique, le compost.
function sourcesTransformees(o, out) {
  for (const [id, r] of Object.entries(DATA.RECETTES)) {
    if (r.cave === o)
      out.push(
        `${STATIONS[r.station] || r.station}, avant le tonnelet : ${r.ingredients.map((i) => `${i.qte} ${ingredientOptions(i).map(bas).join(' ou ')}`).join(', ')}`,
      );
    void id;
  }
  const T = DATA.TONNELET;
  for (const [entree, sortie] of Object.entries((T && T.AFFINE) || {}))
    if (sortie === o) out.push(`Le tonnelet : ${bas(entree)}, ${T.NUITS} nuits`);
  const RB = DATA.ATELIER.RAMASSAGE && DATA.ATELIER.RAMASSAGE[o];
  if (RB && RB.buissons)
    out.push(
      `Les buissons, à la main : ${RB.parTaille.petit} sur un petit, ${RB.parTaille.grand} sur un grand, chaque matin`,
    );
  if (DATA.BOTTELEUSE && o === 'paille')
    out.push(`La botteleuse : ${DATA.BOTTELEUSE.FIBRES} fibres font ${DATA.BOTTELEUSE.PAILLE} paille`);
  for (const p of Object.values(DATA.ILE.PROJETS))
    if (p.blocs && p.blocs[o] && p.cle === o)
      out.push(`Le village le donne pour le projet « ${p.nom} » (son meuble clé)`);
  // (les projets de la place : ce qu'ils donnent, finis ; les pavés, les trottoirs)
  const PV = (((DATA.VOCATIONS || {}).village || {}).PROJETS || {}).SORTES || {};
  for (const p of Object.values(PV))
    if (p.donne && p.donne[o]) out.push(`Le projet de la place « ${p.nom} » en donne ${nombre(p.donne[o])}, fini`);
  const blocProjet = blocDe(o);
  if (blocProjet && blocProjet.projetVillage)
    out.push('Un projet de la place, que les villageois bâtissent (le village convivial)');
  if (DATA.FRIGO && o === 'refrigerateur')
    out.push(`S'achète ${nombre(DATA.FRIGO.PRIX_CONSTRUCTION)} pièces, dès le niveau ${niveauDe('frigo')}`);
  if (O()[o] && O()[o].boutique) out.push('La boutique du jeu en ligne (💎)');
  if (DATA.COMPOST && DATA.COMPOST.ENGRAIS === o)
    out.push(`Le bac à compost : ${DATA.COMPOST.PAR_ENGRAIS} engrais par aliment qu'on y jette`);
}

// Les recettes : les stations, l'Atelier, les commerces, l'épicerie.
function sourcesRecettes(o, out) {
  for (const [id, r] of Object.entries(DATA.RECETTES)) {
    if ((r.sortie || id) !== o) continue;
    const ings = r.ingredients.map((i) => `${i.qte} ${ingredientOptions(i).map(bas).join(' ou ')}`).join(', ');
    out.push(
      `${STATIONS[r.station] || r.station} : ${ings}${r.eau ? ", l'eau du puits" : ''}${(r.qteSortie || 1) > 1 ? ` (→ ${r.qteSortie})` : ''}`,
    );
  }
  for (const [id, r] of Object.entries(DATA.ATELIER.RECETTES)) {
    const n = r.sortie ? r.sortie[o] : r.outil === o ? 1 : 0;
    if (!n || id.match(/_\d+$/)) continue;
    const palier = id !== o && id.startsWith(`${o}_`) ? ` (en ${id.slice(o.length + 1)}, sur l'outil d'avant)` : '';
    out.push(`Atelier${palier} : ${quantites(r.entrees || {})}${n > 1 ? ` (→ ${n})` : ''}`);
  }
  for (const r of recettesCommerces()) {
    if (r.sortie === o)
      out.push(
        `${r.commerce.nom} (le ${r.commerce.metier}) : ${quantites(r.entrees)}${r.qte > 1 ? ` (→ ${r.qte})` : ''}`,
      );
  }
  const E = DATA.ARTISANS.COMMERCES.epicerie;
  if (E && E.TOUJOURS && (Array.isArray(E.TOUJOURS) ? E.TOUJOURS : Object.keys(E.TOUJOURS)).includes(o))
    out.push("L'étal de l'épicerie, toujours");
}

// L'île : ce que rendent ses espèces, et leurs graines.
function sourcesIle(o, out) {
  for (const f of catalogue().fiches) {
    for (const r of rendDe(f)) {
      if (r.objet !== o) continue;
      const ou = unique((f.ou || []).map((x) => BIOMES[x.biome]).filter(Boolean));
      const nom = nomEspece(f) || f.id;
      const geste = GESTES[r.geste || (f.recolte || {}).geste] || '';
      const combien =
        r.comment === 'chance' ? `parfois (${r.q} %)` : r.comment === 'coup' ? 'à chaque coup' : fourchette(r.q);
      out.push(`Sur l'île : ${nom}${geste ? `, ${geste}` : ''}, ${combien}${ou.length ? ` (${ou.join(', ')})` : ''}`);
    }
  }
  // Les graines de l'île (js/engine/ile/graines.js) : une plante coupée, une fois sur CHANCE.
  const plantes = unique(
    catalogue()
      .fiches.filter((f) => f.famille !== 'culture' && semenceDe(f) === o && !rendDe(f).some((r) => r.objet === o))
      .map((f) => nomEspece(f) || f.id),
  );
  if (o === DATA.ILE.GRAINES.FAMILLES.herbe.objet) plantes.push("l'herbe haute");
  if (plantes.length) {
    const fois = DATA.ILE.GRAINES.CHANCE === 50 ? 'une fois sur deux' : `${DATA.ILE.GRAINES.CHANCE} % du temps`;
    const enumeree =
      plantes.length > 4 ? `${plantes.slice(0, 4).join(', ')}… (${plantes.length} plantes)` : plantes.join(', ');
    out.push(`Sur l'île : ${enumeree}, coupé, ramassé ou fauché, ${fois}`);
  }
}

// Les animaux, la ruche, le verger, la pêche.
function sourcesElevage(o, out) {
  for (const [id, a] of Object.entries(DATA.ANIMAUX)) {
    for (const k of ['produit', 'laine', 'lait', 'laitAlpage'])
      if (a[k] === o) out.push(`${a.nom}${k === 'laitAlpage' ? ', nourrie aux herbes' : ''}`);
    void id;
  }
  if (DATA.RUCHE && DATA.RUCHE.PRODUIT === o)
    out.push(`La ruche : ${DATA.RUCHE.MIEL} pots toutes les ${DATA.RUCHE.NUITS} nuits`);
  for (const a of Object.values(DATA.VERGER.ARBRES))
    if (a.fruit === o)
      out.push(
        `Le ${a.nom.toLowerCase()} planté : ${DATA.VERGER.FRUITS} fruits toutes les ${DATA.VERGER.PERIODE} nuits`,
      );
  const niv = DATA.CANNE.POISSONS[o];
  if (niv) {
    const eaux = Object.entries(DATA.CANNE.PRISES)
      .filter(([, t]) => t[o])
      .map(([e]) => (e === 'lac' ? 'les lacs' : 'la mer'));
    const canne = (DATA.CANNE.NIVEAUX[niv - 1] && DATA.CANNE.NIVEAUX[niv - 1].nom) || `niveau ${niv}`;
    out.push(`La pêche : ${eaux.join(' et ')}, ${canne.toLowerCase()} au moins`);
  }
}

// D'où vient `o` : des phrases courtes.
export function sources(o) {
  const out = [];
  for (const f of [sourcesCultures, sourcesTransformees, sourcesRecettes, sourcesIle, sourcesElevage]) f(o, out);
  return unique(out);
}

// À quoi sert `o` : les noms de ce qu'il fait.
export function usages(o) {
  const out = [];
  for (const [id, r] of Object.entries(DATA.RECETTES)) {
    if (r.ingredients.some((i) => ingredientOptions(i).includes(o))) out.push(nomObjet(r.sortie || id));
  }
  for (const [id, r] of Object.entries(DATA.ATELIER.RECETTES)) {
    if (!(r.entrees && r.entrees[o])) continue;
    const s = r.sortie ? Object.keys(r.sortie)[0] : r.outil;
    out.push(
      r.nom && !s
        ? r.nom
        : id.match(/_\d+$/)
          ? r.nom || `${nomObjet(s)} (niveau ${id.match(/_(\d+)$/)[1]})`
          : s !== id && r.outil
            ? `${nomObjet(s)} (en ${id.slice(s.length + 1)})`
            : nomObjet(s),
    );
  }
  for (const r of recettesCommerces())
    if (r.entrees[o]) out.push(`${nomObjet(r.sortie)} (${r.commerce.nom.toLowerCase()})`);
  for (const a of Object.values(DATA.ANIMAUX)) {
    if (o === 'ble' && a.poulesParBle) out.push(`nourrir les poules (1 pour ${a.poulesParBle})`);
    if (o === 'paille' && a.pailleParNuit)
      out.push(`nourrir ${a.nom === 'Mouton' ? 'un mouton' : 'une vache'} (${a.pailleParNuit} par nuit)`);
    if (o === 'herbes_montagne' && a.herbesParNuit)
      out.push(`le lait d'alpage d'une vache (${a.herbesParNuit} par nuit)`);
  }
  if (DATA.COMPOST && o === DATA.COMPOST.ENGRAIS)
    out.push(
      'une culture arrosée (elle gagne un stade tout de suite)',
      "la station d'arrosage (l'arrosage arc-en-ciel)",
    );
  return unique(out);
}

// L'effet d'une pièce d'équipement, en mots.
export function texteEquipement(o) {
  const p = DATA.EQUIPEMENT.PIECES[o];
  if (!p) return '';
  const l = [];
  if (p.gestes) {
    const parN = {};
    for (const [outil, n] of Object.entries(p.gestes)) (parN[n] = parN[n] || []).push(OUTILS[outil] || outil);
    for (const [n, outils] of Object.entries(parN)) l.push(`+${n} geste par jour à ${outils.join(', ')}`);
  }
  if (p.tous)
    l.push(
      `+${p.tous} geste par jour à chaque outil${p.horsFerme ? `, à plus de ${DATA.EQUIPEMENT.LOIN} cases de son lit` : ''}`,
    );
  if (p.soleil) l[0] = `${l[0]}, de ${p.soleil[0]} h à ${p.soleil[1]} h`;
  if (p.pied)
    l.push(
      `marche plus vite : ${Object.entries(p.pied)
        .map(([b, v]) => `+${v - 100} % sur ${BIOMES[b] || b}`)
        .join(', ')}`,
    );
  if (p.vueNuit) l.push(`voit ${p.vueNuit - 100} % plus loin la nuit`);
  if (p.faimMarche) l.push(`un autre membre a ${p.faimMarche} % moins faim en marchant`);
  if (p.faimAide) l.push(`un autre membre a ${p.faimAide} % moins faim quand il aide`);
  return l.join(' ; ');
}

// Le niveau qui débloque `o` (une culture, un bâtiment), ou 0.
function niveauDe(o) {
  const i = DATA.NIVEAUX.liste.findIndex((n) => (n.debloque || []).includes(o));
  return i + 1;
}

// La fiche de `o` : { objet, nom, icone, lignes: [[intitulé, texte]] }, ou null s'il n'y a rien à dire.
export function ficheObjet(o) {
  const def = O()[o];
  const lignes = [];
  const src = sources(o);
  if (src.length) lignes.push(['Vient de', src.join(' · ')]);
  const us = usages(o);
  if (us.length) lignes.push(['Sert à', liste(us)]);
  const effet = texteEffet(o) || texteEquipement(o);
  if (effet) {
    const F = DATA.FRIGO && DATA.FRIGO.FRAICHEUR;
    const frais = texteEffet(o, true);
    lignes.push([
      'Effet',
      `${effet}${frais && frais !== effet && F ? ` (frais du frigo : ${frais.replace(' (frais du frigo)', '')})` : ''}`,
    ]);
  }
  const eq = DATA.EQUIPEMENT.PIECES[o];
  if (eq)
    lignes.push([
      'Se porte',
      `${PLACES[eq.place] || eq.place}${eq.enfant ? ', existe en taille enfant' : ', adultes seulement'}`,
    ]);
  const b = blocDe(o),
    meuble = b && b.meuble && DATA.MEUBLES && DATA.MEUBLES[b.meuble];
  if (meuble && meuble.bonheur)
    lignes.push(['Bonheur', `+${meuble.bonheur} au bonheur visé par la famille, posé dans la maison`]);
  else if (def && def.mangeable && dishHappiness(o))
    lignes.push(['Bonheur', `+${dishHappiness(o)} au bonheur visé, mangé au repas du soir`]);
  if (def && def.mangeable && def.energie) lignes.push(['Se mange', `oui (valeur ${def.energie})`]);
  const n = niveauDe(o);
  if (n > 1) lignes.push(['Débloqué', `au niveau ${n}`]);
  if (def)
    lignes.push([
      'Prix de vente',
      def.invendable || typeof def.prix !== 'number'
        ? 'ne se vend pas'
        : `${nombre(prixIle(o))} ${prixIle(o) > 1 ? 'pièces' : 'pièce'}`,
    ]);
  if (!lignes.length) return null;
  return { objet: o, nom: def ? def.nom : nomObjet(o), icone: def ? def.icone : '', lignes };
}

// Les objets qu'une entrée décrit : ceux de ses conditions de découverte (objet, recette, culture, outil), dans
// l'ordre, sans doublon, au plus 6 (une entrée qui en cite plus, les meubles, est une page de notion).
export function objetsDesEntrees(e) {
  const out = [];
  for (const cond of e.decouverte || []) {
    const [sorte, v] = cond.split(':');
    if (!['objet', 'recette', 'culture', 'outil'].includes(sorte)) continue;
    const o = sorte === 'recette' ? DATA.RECETTES[v] && (DATA.RECETTES[v].sortie || v) : v;
    if (o && !out.includes(o)) out.push(o);
  }
  return out.length <= 6 ? out : [];
}

// La catégorie d'un objet sans page (une catégorie du livre).
function categorieDe(o) {
  if (DATA.CANNE.POISSONS[o] || o === 'poisson') return 'poissons';
  const c = O()[o].categorie;
  if (c === 'graine' || c === 'légume' || c === 'fruit' || o.startsWith('fleur_') || o === 'hibiscus')
    return 'cultures';
  if (c === 'plat') return 'recettes';
  if (c === 'ingrédient' || c === 'conserve') return 'ressources';
  if (c === 'produit') return 'animaux';
  return 'outils';
}

// Le tableau des effets des plats : chaque plat qui a un effet.
function tableauPlats() {
  const lignes = [];
  for (const [o, def] of Object.entries(O())) {
    const t = texteEffet(o);
    if (!t || def.retire) continue;
    const r = DATA.RECETTES[o];
    const ou = r ? STATIONS[r.station] || r.station : sources(o)[0] || '';
    lignes.push([`${def.icone || ''} ${def.nom}`.trim(), ou, t]);
  }
  return { colonnes: ['Plat', 'Où', 'Effet'], lignes };
}

// Le tableau de l'équipement : chaque pièce, sa place, son effet, d'où elle vient.
function tableauEquipement() {
  const lignes = Object.keys(DATA.EQUIPEMENT.PIECES)
    .filter((o) => O()[o])
    .map((o) => {
      const p = DATA.EQUIPEMENT.PIECES[o];
      return [
        `${O()[o].icone || ''} ${O()[o].nom}`.trim(),
        PLACES[p.place] || p.place,
        texteEquipement(o),
        sources(o).join(' · '),
      ];
    });
  return { colonnes: ['Pièce', 'Place', 'Effet', 'Vient de'], lignes };
}

// Le catalogue d'un onglet du mode Construire : chaque bloc, sa recette.
function tableauOnglet(idOnglet, cat) {
  const B = DATA.ATELIER.BLOCS;
  const ids = Object.keys(B)
    .filter((id) => categorieBloc(id) === idOnglet)
    .sort((a, b) => (B[a].mur ? -1 : (cat.blocs || []).indexOf(a)) - (B[b].mur ? -1 : (cat.blocs || []).indexOf(b)));
  const lignes = ids
    .filter((id) => B[id])
    .map((id) => {
      const b = B[id],
        o = b.objet || id;
      const r = DATA.ATELIER.RECETTES[o] || DATA.ATELIER.RECETTES[id];
      const ou = r ? quantites(r.entrees || {}) : sources(o).join(' · ') || '—';
      return [`${O()[o] ? `${O()[o].icone || ''} ` : ''}${b.nom || nomObjet(o)}`.trim(), ou];
    });
  return { colonnes: ['Bloc', 'Fabrication'], lignes };
}

// Les entrées que le JSON n'a pas : [{ categorie, entree }]. `couverts` : les objets que les entrées du JSON décrivent.
export function entreesGenerees(couverts) {
  const out = [];
  out.push({
    categorie: 'recettes',
    entree: {
      id: 'g_effets_plats',
      terme: 'Les effets des plats',
      decouverte: ['depart'],
      liens: ['en_cas', 'refrigerateur'],
      description: `Certains plats, mangés par ton personnage (« Manger » dans la fiche de l'objet), lui donnent un effet pour un temps : des gestes en plus, de la vitesse, une graine ou une cueillette de plus. Un seul effet à la fois : le plat suivant remplace le précédent, et la nuit l'arrête. Pris frais au réfrigérateur alimenté, un effet en heures dure ${String(DATA.FRIGO.FRAICHEUR).replace('.', ',')} fois plus longtemps. Les villageois n'en profitent pas.`,
      tableau: tableauPlats(),
    },
  });
  out.push({
    categorie: 'famille',
    entree: {
      id: 'g_equipement',
      terme: "L'équipement et ses effets",
      decouverte: ['depart'],
      liens: ['equipement'],
      description:
        "Chaque pièce se porte à sa place (tête, corps, mains, pieds) depuis la fiche d'un membre de la famille. Ses effets valent pour le personnage principal ; pour un autre membre, seulement dans ce qu'il fait de lui-même.",
      tableau: tableauEquipement(),
    },
  });
  for (const [id, cat] of Object.entries(DATA.ATELIER.CATEGORIES)) {
    const t = tableauOnglet(id, cat);
    if (!t.lignes.length) continue;
    out.push({
      categorie: 'construction',
      entree: {
        id: `g_atelier_${id}`,
        terme: `L'Atelier : ${cat.nom}`,
        decouverte: ['depart'],
        liens: ['atelier', 'mode_construire'],
        description: `Les blocs de l'onglet ${cat.icone} ${cat.nom} du mode Construire et ce qu'il faut à l'Atelier pour les fabriquer. Certains demandent leur plan, un niveau ou un bâtiment avant de paraître.`,
        tableau: t,
      },
    });
  }
  // (les blocs d'un onglet du mode Construire sont au catalogue de l'Atelier ; les autres, comme les graines semées, non)
  const blocs = new Set(
    Object.keys(DATA.ATELIER.BLOCS)
      .filter((id) => categorieBloc(id))
      .map((id) => DATA.ATELIER.BLOCS[id].objet || id),
  );
  for (const o of Object.keys(O())) {
    if (couverts.has(o) || blocs.has(o) || O()[o].retire) continue;
    const f = ficheObjet(o);
    if (!f || !sources(o).length) continue;
    out.push({
      categorie: categorieDe(o),
      entree: { id: `o_${o}`, terme: O()[o].nom, decouverte: [`objet:${o}`], liens: [], description: '', objets: [o] },
    });
  }
  return out;
}
