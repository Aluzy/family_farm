#!/usr/bin/env node
// Une capture de la scène d'une partie neuve sur l'île (docs/jeu.md) : la page servie en local, dans
// Chromium (Playwright), à l'écran d'un téléphone ; les erreurs de la page affichées.
// Usage : node scripts/ile/capture.mjs [--graine 1] [--sortie apercus-ile/scene.png] [--attente 8000] [--ecran 412x860] [--clic <sélecteur>] [--touche m] [--foret] [--mesure 8] [--marche] [--processeur 4] [--profil] [--heure 20] [--labour --mures] [--labour --asperseur] [--panneau] [--champs --tache bois] [--port [--sens S] [--rang 2] [--niveau 3 [--degage]] [--ponton 5]] [--competences] [--repas] [--projets --commerce epicerie] [--objectifs [--etape villageois]]
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { ROOT } from '../lib/engine-source.mjs';
import * as E from '../../js/engine/index.js';

const args = process.argv.slice(2);
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};
// (--site : le site construit, _site/ de scripts/build-site.mjs, celui qui est publié)
const RACINE = args.includes('--site') ? join(ROOT, '_site') : ROOT;
const SORTIE = opt('sortie', 'apercus-ile/scene.png'),
  ATTENTE = Number(opt('attente', 8000));
const s = E.createNewGame(Number(opt('graine', 1)), { nom: 'Essai' });
if (E.finishSetup) E.finishSetup(s);
// (--objectifs : la partie commencée comme par l'écran de départ, js/engine/objectifs.js commencerObjectifs)
if (args.includes('--objectifs')) (await import('../../js/engine/objectifs.js')).commencerObjectifs(s);
// (--etape <id> : avec --objectifs, le didacticiel de l'île à cette étape : sa bulle, docs/jeu.md § 10.1)
// (--etape fini : le didacticiel fini, le carnet des objectifs du jour à sa place, en haut à droite ; --but port :
// la boussole montre le port)
if (opt('etape') === 'fini' && s.didacticielIle) {
  E.passerDidacticielIle(s);
  E.majObjectifs(s);
} else if (opt('etape') && s.didacticielIle)
  s.didacticielIle.etape = E.DATA.VILLAGE.DEPART.ETAPES.findIndex((e) => e.id === opt('etape'));
if (opt('but') === 'port') E.choisirBut(s, { sorte: 'port', id: 'port' });
// (--tente : la tente posée deux cases à droite du point d'apparition)
// (--outils : la hache, la pioche et la faux, et leurs gestes du jour, pour essayer les gestes avec --action ;
// --gestes <n> : n gestes de hache déjà faits, la hache en main : le médaillon des gestes, F20)
if (args.includes('--outils')) {
  s.outils = { ...(s.outils || {}), hache: true, pioche: true, faux: true };
  E.testFillEnergy(s);
  if (opt('gestes')) {
    for (let k = 0; k < Number(opt('gestes')); k++) E.spendEnergy(s, 'couper');
    s.outils.choisi = 'hache';
  }
}
// (--competences : des points dans chaque compétence, du niveau 1 au maître : leur liste sur la fiche, F20 lot c)
if (args.includes('--competences')) {
  const S = E.DATA.COMPETENCES.SEUILS;
  s.competences = {
    pts: Object.fromEntries(E.listeCompetences().map((k, i) => [k, S[Math.min(i + 2, S.length - 1)] + 25 * i])),
    suites: {},
  };
}
// (--ici <case> : le personnage sur cette case, ses abords découverts)
if (opt('ici', null)) {
  s.monde.ici = Number(opt('ici'));
  (await import('../../js/engine/monde-vu.js')).montrerLieu(s, s.monde.ici, 24);
}
// (--palier <n> : la hache, la pioche, la houe et la faux à ce palier, docs/jeu.md § 16, F12 ; avec --outils)
if (opt('palier', null)) {
  const n = Number(opt('palier', 1));
  s.potager.houe = true;
  for (const o of ['Hache', 'Pioche', 'Houe', 'Faux']) s.outils['niveau' + o] = n;
}
// (--fonde : le village fondé (la place, le port, un villageois : tests/engine/aide.mjs fonderVillage), le personnage
// devant le comptoir, à 10 h, de quoi vendre)
// (--atelier <recette> [--onglet equipement] : l'Atelier bâti, de quoi fabriquer ; sa fenêtre ouverte sur l'onglet, la
// recette choisie : le niveau suivant du sac, sac_2, F21)
if (opt('atelier', null)) {
  s.progression.niveau = Math.max(s.progression.niveau, E.unlockLevel('atelier'));
  s.pieces = Math.max(s.pieces, 5000);
  for (const [k, n] of Object.entries(E.DATA.ATELIER.CONSTRUCTION)) E.addItem(s, k, n);
  console.log('atelier', JSON.stringify(E.buildAtelier(s)).slice(0, 80));
  for (const [k, n] of Object.entries({ fibre: 20, tissu: 6, laine: 4, planche: 30, lingot_fer: 4 }))
    E.addItem(s, k, n);
}
if (args.includes('--fonde')) {
  const { fonderVillage, reach } = await import('../../tests/engine/aide.mjs');
  reach(s, 'marche');
  fonderVillage(s);
  const { portIle } = await import('../../js/engine/ile/port-ile.js');
  s.monde.ici = portIle(s).devant;
  s.awakeMs = E.awakeMsAtHour(10);
  for (const [k, n] of Object.entries({ carotte: 12, aubergine: 5, oeuf: 6, bois: 20 })) E.addItem(s, k, n);
}
// (--port : le port posé sur la rive la plus proche (son ponton, sa halle : js/engine/ile/port-ile.js), le personnage
// à côté de sa halle ; sa disposition dans le journal)
if (args.includes('--port')) {
  const { ileDeLaPartie } = await import('../../js/engine/ile/jeu.js');
  const ile = ileDeLaPartie(s),
    n = ile.n,
    ici = s.monde.ici,
    VI = E.DATA.ILE.VILLAGE;
  const d = (i) => Math.abs((i % n) - (ici % n)) + Math.abs(Math.floor(i / n) - Math.floor(ici / n));
  const { refusPoseIle } = await import('../../js/engine/ile/village.js');
  const sens = opt('sens', null);
  // (le port posé en `i` monté au niveau --niveau : vrai s'il y tient ; --degage : les arbres, rochers et plantes ôtés
  // de sa place d'abord, comme si le joueur l'avait dégagée)
  const auNiveau = async (st, il, i) => {
    const niveau = Number(opt('niveau', 1));
    if (niveau <= 1) return true;
    const P = await import('../../js/engine/ile/port-ile.js');
    st.port = { ...(st.port || {}), niveau };
    const dp = args.includes('--degage') && P.dispositionPortIle(n, i, st.portIle.sens, st.portIle.cote, niveau);
    if (dp) {
      const { retirerObjet } = await import('../../js/engine/ile/vie.js');
      for (const t of dp.terre.filter((k) => k !== i && il.objet[k])) retirerObjet(il, t);
      (await import('../../js/engine/ile/jeu.js')).garderIle(st);
    }
    return P.niveauDessine(st, il, st.portIle) === niveau;
  };
  const rives = [];
  for (let i = n; i < n * n - n; i++) if (d(i) < 120) rives.push(i);
  rives.sort((a, b) => d(a) - d(b));
  let posee = null,
    rang = Number(opt('rang', 0)); // (--rang k : la k-ième rive qui convient, pour voir d'autres côtes)
  for (const i of rives) {
    if (refusPoseIle(s, VI.PORT, [i]) !== null) continue;
    E.addItem(s, VI.PORT, 1);
    const r = E.poserBloc(s, VI.PORT, i);
    // (--niveau n : le port à ce niveau, sa place libre autour, docs/jeu.md § 9.4 : sa pièce close, sa cabane, sa digue)
    if (r.ok && !(await auNiveau(s, ile, i))) {
      E.reprendreBloc(s, i);
      continue;
    }
    if (r.ok && (!sens || s.portIle.sens === sens) && rang-- > 0) {
      E.reprendreBloc(s, i);
      continue;
    }
    if (r.ok && (!sens || s.portIle.sens === sens)) {
      posee = i;
      break;
    }
    if (r.ok) {
      E.reprendreBloc(s, i);
    }
  }
  console.log('port', posee, JSON.stringify(s.portIle));
  if (posee !== null) {
    const { portIle } = await import('../../js/engine/ile/port-ile.js');
    s.monde.ici = portIle(s).devant + Number(opt('decale', 2)) * n; // (sous le devant du comptoir : --decale cases)
    // (--ponton k : le personnage sur la k-ième travée du ponton, 7 au bout : le voilier à quai, js/carte/ferme/voilier.js)
    if (opt('ponton', null)) s.monde.ici = portIle(s).ponton[Number(opt('ponton'))][1];
    // (et ses abords découverts : la digue et le phare, au large)
    (await import('../../js/engine/monde-vu.js')).montrerLieu(s, posee, 24);
  }
}
// (--chemin : un chemin de 6 cases, trois au-dessus du personnage, ses cases dans le journal)
if (args.includes('--chemin')) {
  const W = E.farmTerrain(s).LARGEUR;
  for (let dx = -2; dx < 4; dx++) {
    E.addItem(s, 'chemin', 1);
    const r = E.poserBloc(s, 'chemin', s.monde.ici - 3 * W + dx);
    console.log('chemin', s.monde.ici - 3 * W + dx, r.ok ? 'posé' : r.error || r.raison);
  }
}
// (--meubles canape:-3,2:rouge:1,… : des meubles posés tels quels (sorte:dx,dy depuis le personnage, sa couleur, son
// sens), sans les règles de la pose, pour en voir les dessins ; la terre dégagée autour)
if (opt('meubles', null)) {
  const { ileDeLaPartie } = await import('../../js/engine/ile/jeu.js');
  const { degagerCase } = await import('../../js/engine/ile/vie.js');
  const n = E.farmTerrain(s).LARGEUR,
    ile = ileDeLaPartie(s);
  for (let dy = -9; dy <= 9; dy++) for (let dx = -7; dx <= 7; dx++) degagerCase(ile, s.monde.ici + dy * n + dx);
  s.blocs = { ...(s.blocs || {}) };
  s.teintes = { ...(s.teintes || {}) };
  s.sens = { ...(s.sens || {}) };
  // (--pieces "mur:dx,dy:LxH:fond …" : avec --meubles, des pièces closes posées telles quelles, leur porte au milieu du bas ;
  // fond : le mur du haut case par case, m un mur, f une fenêtre, p une porte)
  for (const p of (opt('pieces', '') || '').split(' ').filter(Boolean)) {
    const [mur, ou, taille, fond = ''] = p.split(':'),
      [dx, dy] = ou.split(',').map(Number),
      [L, H] = taille.split('x').map(Number);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < L; x++) {
        const c = s.monde.ici + (dy + y) * n + dx + x;
        if (y && y < H - 1 && x && x < L - 1) {
          s.sols = { ...(s.sols || {}), [c]: 'plancher' };
          continue;
        }
        const f = !y ? fond[x] : y === H - 1 && x === L >> 1 ? 'p' : 'm';
        s.blocs[c] = f === 'p' ? 'porte' : f === 'f' ? 'mur_fenetre' : mur;
        if (f === 'f') s.fenetres = { ...(s.fenetres || {}), [c]: mur };
      }
  }
  for (const m of opt('meubles').split(' ')) {
    const [nom, ou, teinte, sens, fleur] = m.split(':'); // (fleur : ce qui fleurit dans un bac)
    const [dx, dy] = ou.split(',').map(Number),
      c = s.monde.ici + dy * n + dx;
    s.blocs[c] = E.DATA.ATELIER.BLOCS[nom] ? nom : 'meuble_' + nom;
    if (teinte) s.teintes[c] = teinte;
    if (sens) s.sens[c] = Number(sens);
    if (fleur) s.bacs = { ...(s.bacs || {}), [c]: { fleur, nuits: 99 } };
  }
  // (--verger dx,dy : à partir de là, un arbre de chaque espèce, prêt à être cueilli, tous les trois pas)
  if (opt('verger', null)) {
    const [dx, dy] = opt('verger').split(',').map(Number);
    Object.keys(E.DATA.VERGER.ARBRES).forEach((espece, k) => {
      const t = E.planterArbre(s, espece, s.monde.ici + (dy + 4 * Math.floor(k / 3)) * n + dx + 4 * (k % 3));
      t.plantee = s.day - 30;
      t.fruits = true;
    });
  }
  // (--papier dx,dy:motif : la pièce close de cette case, tapissée)
  if (opt('papier', null)) {
    const [ou, motif] = opt('papier').split(':');
    const [dx, dy] = ou.split(',').map(Number);
    E.addItem(s, 'papier_peint_' + motif, 1);
    console.log('papier', JSON.stringify(E.tapisserPiece(s, s.monde.ici + dy * n + dx, motif)));
  }
}
// (--plantes "fiche:dx,dy:stade …" : des plantes de l'île autour du personnage, le reste dégagé)
if (opt('plantes', null)) {
  const { ileDeLaPartie, garderIle } = await import('../../js/engine/ile/jeu.js');
  const { degagerCase, poserObjet } = await import('../../js/engine/ile/vie.js');
  const { catalogue } = await import('../../js/engine/ile/catalogue.js');
  const n = E.farmTerrain(s).LARGEUR,
    ile = ileDeLaPartie(s);
  for (let dy = -13; dy <= 13; dy++) for (let dx = -8; dx <= 8; dx++) degagerCase(ile, s.monde.ici + dy * n + dx);
  for (const p of opt('plantes').split(' ')) {
    const [id, ou, stade] = p.split(':'),
      [dx, dy] = ou.split(',').map(Number),
      f = catalogue().parId.get(id);
    poserObjet(ile, s.monde.ici + dy * n + dx, f.numero, Number(stade || 0));
  }
  garderIle(s);
}
if (args.includes('--tente')) console.log('tente', JSON.stringify(E.poserBloc(s, 'tente', s.monde.ici + 3)));
// (--poser <sorte> : un bloc de plus, trois cases à gauche du point d'apparition : l'atelier…)
if (opt('poser', null)) {
  const sorte = opt('poser');
  const o = E.DATA.ATELIER.BLOCS[sorte];
  if (o && o.objet) E.addItem(s, o.objet, 1);
  for (const k of ['bois', 'pierre', 'planche']) E.addItem(s, k, 20);
  console.log(sorte, JSON.stringify(E.poserBloc(s, sorte, s.monde.ici - 3)));
}
// (--coffre : le coffre de la maison posé deux cases à gauche du point d'apparition, des récoltes dedans et dans le
// sac ; --fenetre : sa fenêtre ouverte)
if (args.includes('--coffre')) {
  console.log('coffre', JSON.stringify(E.poserBloc(s, 'coffre', s.monde.ici - 2)));
  for (const [k, n] of Object.entries({ carotte: 40, pomme_de_terre: 120, bois: 60, pierre: 25 })) {
    E.addItem(s, k, n);
  }
  E.toutDeposer(s);
  for (const [k, n] of Object.entries({ tomate: 6, graine_carotte: 10 })) E.addItem(s, k, n);
}
// (--tas : avec --coffre, le sac plein ; des tas au sol devant le coffre et au pied du personnage, F21)
if (args.includes('--tas')) {
  const M = Object.keys(E.DATA.OBJETS).filter((k) => E.DATA.OBJETS[k].categorie === 'matériau' && !(k in s.inventaire));
  for (const k of M.slice(0, E.casesDuSac(s) - E.casesPrises(s.inventaire))) E.addItem(s, k, 99);
  for (const [k, n] of Object.entries({ carotte: 150, oeuf: 12, tomate: 30 })) E.poserAuSol(s, k, n, 'coffre');
  for (const [k, n] of Object.entries({ bois: 20, pomme: 8 })) E.poserAuSol(s, k, n);
  console.log('au sol', JSON.stringify(E.tasAuSol(s)));
}
// (--village : le panneau du village posé trois cases à gauche du point d'apparition)
if (args.includes('--village')) {
  E.addItem(s, 'panneau_village', 1);
  console.log('place', JSON.stringify(E.poserBloc(s, 'panneau_village', s.monde.ici - 3)));
}
// (--panneau : le panneau solaire (le tournesol) et la batterie posés à droite du point d'apparition, le niveau de
// l'énergie atteint)
if (args.includes('--panneau')) {
  const { reach } = await import('../../tests/engine/aide.mjs');
  reach(s, 'energie');
  console.log('foyer', JSON.stringify(E.testBatir(s, 'foyer')).slice(0, 80)); // (la pose demande un foyer bâti)
  // (dehors : la première case libre sous le point d'apparition, en descendant)
  const W = E.farmTerrain(s).LARGEUR;
  for (const sorte of ['panneau', 'batterie']) {
    E.addItem(s, E.DATA.ATELIER.BLOCS[sorte].objet, 1);
    let r = null;
    for (let k = 1; k < 12 && !(r && r.ok); k++)
      r = E.poserBloc(s, sorte, s.monde.ici + k * W + (sorte === 'batterie' ? 2 : 0));
    console.log(sorte, r.ok ? 'posé' : r.error || r.raison);
  }
}
// (--projets, --lits : une pièce close au-dessus du point d'apparition, ses murs en pierre, une porte ; dedans, les meubles clés
// des projets du village : le tableau en liège et le tableau noir accrochés au mur du haut, le piano droit ; docs/jeu.md)
if (args.includes('--projets') || args.includes('--lits')) {
  const W = E.farmTerrain(s).LARGEUR,
    c0 = (s.monde.ici % W) - 4,
    r0 = Math.floor(s.monde.ici / W) - 7;
  const poser = (sorte, t, dessus = false) => {
    E.addItem(s, (E.DATA.ATELIER.BLOCS[sorte] || {}).objet || sorte, 1);
    const r = E.poserBloc(s, sorte, t);
    if (!r.ok) console.log('projets', sorte, r.error || r.raison, dessus);
  };
  for (let x = c0; x < c0 + 9; x++) {
    poser('mur_pierre', r0 * W + x);
    poser(x === c0 + 4 ? 'porte' : 'mur_pierre', (r0 + 5) * W + x);
  }
  for (let y = r0 + 1; y < r0 + 5; y++) {
    poser('mur_pierre', y * W + c0);
    poser('mur_pierre', y * W + c0 + 8);
  }
  if (args.includes('--lits')) {
    // (--lits : la même pièce, deux paillasses dedans ; LITS : leurs cases, pour --action)
    poser('paillasse', (r0 + 3) * W + c0 + 2);
    poser('paillasse', (r0 + 3) * W + c0 + 6);
    console.log('lits', (r0 + 3) * W + c0 + 2, (r0 + 3) * W + c0 + 6);
  } else if (opt('commerce', null)) {
    // (--projets --commerce <sorte> : la même pièce, le local d'un commerce : son établi, le comptoir ; l'enseigne
    // dehors, à droite de la porte)
    const d = E.DATA.ARTISANS.COMMERCES[opt('commerce')];
    poser(d.etabli, (r0 + 2) * W + c0 + 2);
    poser(E.DATA.ARTISANS.COMPTOIR, (r0 + 3) * W + c0 + 5);
    poser(d.enseigne, (r0 + 6) * W + c0 + 5);
    console.log('dedans', `${c0 + 4},${r0 + 4}`);
  } else {
    poser('tableau_liege', r0 * W + c0 + 2, true);
    poser('tableau_ardoise', r0 * W + c0 + 5, true);
    poser('piano_droit', (r0 + 2) * W + c0 + 3);
  }
}
// (--labour : un carré de 3 × 3 cases labourées, deux cases au-dessus du point d'apparition)
if (args.includes('--labour')) {
  s.potager.houe = true;
  const W = E.farmTerrain(s).LARGEUR;
  for (let dy = -4; dy <= -2; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      E.testFillEnergy(s);
      const r = E.hoe(s, s.monde.ici + dy * W + dx);
      if (!r.ok) console.log('labour', r.error);
    }
}
// (--semences n : n graines de carotte dans l'inventaire)
if (opt('semences', null)) E.addItem(s, E.DATA.CULTURES.carotte.graine || 'graine_carotte', Number(opt('semences')));
// (--mures : avec --labour, des carottes mûres sur les neuf terres)
if (args.includes('--mures')) {
  for (const q of s.potager.parcelles) {
    E.addItem(s, E.DATA.CULTURES.carotte.graine || 'graine_carotte', 1);
    E.testFillEnergy(s);
    const r = E.plant(s, q.id, 'carotte');
    if (!r.ok) console.log('mûres', r.error);
    q.stade = E.maxStage(q);
  }
  console.log('mûres', s.potager.parcelles.map((q) => q.id + '@' + q.case).join(' '));
}
// (--champs : avec --labour --mures, une maison de villageois, un villageois aux champs, de l'eau ; l'heure de travail)
if (args.includes('--champs')) {
  const { boite } = await import('../../tests/engine/aide.mjs');
  boite(s, { pain: 60 });
  console.log('maison', JSON.stringify(E.testMaisonVillageois(s)));
  const r = E.arriverVillageois(s, { direct: true });
  console.log('villageois', r.ok, r.error || (r.villageois && r.villageois.id));
  // (--tache id : une autre tâche que les champs, son outil donné : bois, pierre, peche…)
  const tache = opt('tache', 'champs');
  if (r.ok) console.log('tâche', JSON.stringify(E.attribuer(s, r.villageois.id, tache)));
  const outil = r.ok && E.tacheDef(tache) && E.tacheDef(tache).outil;
  if (outil) {
    s.outils = { ...(s.outils || {}), [outil]: true };
    console.log('outil', JSON.stringify(E.donnerOutil(s, r.villageois.id, outil)));
  }
  if (r.ok) console.log('postes', JSON.stringify(E.postesDe(s, tache, r.villageois).slice(0, 2)));
  console.log('puits', JSON.stringify(E.testBatir(s, 'puits'))); // (F6 : les villageois puisent au puits)
}
// (--asperseur : avec --labour, des carottes semées sur les neuf terres et un asperseur posé à droite de la rangée du
// milieu : il arrose à 7 h la colonne de droite (ses voisines), les deux autres restent sèches ; F9)
if (args.includes('--asperseur')) {
  const W = E.farmTerrain(s).LARGEUR;
  for (const q of s.potager.parcelles) {
    E.addItem(s, 'graine_carotte', 1);
    E.testFillEnergy(s);
    const r = E.plant(s, q.id, 'carotte');
    if (!r.ok) console.log('semis', r.error);
    else q.stade = 1;
  }
  E.addItem(s, 'asperseur', 1);
  console.log('asperseur', JSON.stringify(E.poserBloc(s, 'asperseur', s.monde.ici - 3 * W + 2)));
}
// (--graines : des graines plantées à droite du point d'apparition (graine, puis pousse) et d'autres tombées au sol)
if (args.includes('--graines')) {
  const J = await import('../../js/engine/ile/jeu.js');
  const { sorteAPlanter } = await import('../../js/engine/plantation.js');
  const { lacher } = await import('../../js/engine/outils.js');
  const ile = J.ileDeLaPartie(s),
    ici = s.monde.ici,
    W = ile.n;
  const plantees = [
    ['gland', 2, 0],
    ['graine_lavande', 3, 0],
    ['spores_champignon', 4, 1],
    ['graine_herbe', 5, 1],
    ['pomme_de_pin', 6, 1],
  ];
  for (const [g, dx, stade] of plantees) {
    E.addItem(s, g, 1);
    const r = E.poserBloc(s, sorteAPlanter(g), ici + dx - W);
    if (r.ok) ile.semis.get(ici + dx - W).stade = stade;
    else console.log('graine', g, r.error);
  }
  const x0 = (ici % W) * 16,
    y0 = Math.floor(ici / W) * 16 + 30;
  [
    'graine_ile_bouleau',
    'graine_ile_pecher_sauvage',
    'graine_buisson',
    'graine_herbe',
    'spores_champignon',
    'graine_lupin',
  ].forEach((g, k) => lacher(s, g, 1, 0, { carte: 'ferme', coup: [{ x: x0 + 20 + k * 14, y: y0 }] }));
  J.garderIle(s);
}
s.awakeMs = 3 * 3600 * 1000 * (E.DATA.TEMPS.SECONDES_PAR_HEURE / 3600);
// (--jour j : la partie au jour j, 6 un samedi : les touristes du voilier, js/engine/touristes.js)
if (opt('jour', null)) s.day = Number(opt('jour'));
// (--heure h : l'horloge à h heures, 20 pour essayer le lit le soir)
if (opt('heure', null)) s.awakeMs = E.awakeMsAtHour(Number(opt('heure')));
// (--dort : avec --heure 23, la nuit commencée, le personnage couché : il va à son couchage, la tente par exemple)
if (args.includes('--dort')) {
  const N = await import('../../js/engine/night.js');
  N.startNight(s);
  console.log('dort', JSON.stringify(N.goToSleep(s)));
}
if (args.includes('--sommeil-jour')) s.sommeilJour = true;
// (--commande : le voilier a apporté la commande de la semaine ; le sac a tout ce qu'elle demande, la caisse en a déjà
// le premier objet en entier et la moitié du deuxième — js/engine/commande-voilier.js)
if (args.includes('--commande')) {
  const C = await import('../../js/engine/commande-voilier.js');
  const h = C.commandeHebdo(s);
  if (!h) console.log('commande : pas de voilier');
  else {
    for (const l of h.lignes) E.addItem(s, l.objet, l.quantite);
    C.deposerCommande(s, h.lignes[0].objet);
    if (h.lignes[1]) C.deposerCommande(s, h.lignes[1].objet, Math.ceil(h.lignes[1].quantite / 2));
    console.log('commande', h.lignes.map((l) => `${l.objet} ${l.depose}/${l.quantite}`).join(', '));
  }
}
// (--foyer : une maison de village au nord du personnage, deux adultes et un enfant dedans, un présent, une demande :
// sa boîte aux lettres, js/ui/foyer-village.js ; --foyer vide : la maison, sans personne ; --foyer couple, attend, bebe,
// enfant : deux amoureux, pas encore installés, puis leur famille, js/engine/liens.js)
if (args.includes('--foyer')) {
  const { fonderVillage } = await import('../../tests/engine/aide.mjs');
  fonderVillage(s);
  s.villageois = [];
  const amour = ['couple', 'attend', 'bebe', 'enfant'].indexOf(opt('foyer', ''));
  const m = E.testMaisonVillageois(s, amour >= 0 ? 2 : 3);
  if (amour >= 0) {
    // (le joueur dort chez lui, dans une autre pièce : les lits de la maison sont aux villageois)
    s.famille.membres = s.famille.membres.filter((x) => x.id === s.famille.principal);
    s.litPrincipal = E.testMaisonVillageois(s, 1).lits[0];
  }
  if (opt('foyer', '') !== 'vide') {
    const v = E.arriverVillageois(s, { direct: true }).villageois;
    // (les autres : tirés comme lui, sans attendre que le village grandisse)
    for (let k = 2; k <= 7; k++)
      s.villageois.push({ ...structuredClone(v), id: `vg-${k}`, ...E.tirerVillageois(s, k) });
  }
  s.villageois.slice(0, 3).forEach((v, k) => Object.assign(v, { maison: m.boite, lit: m.lits[k], accueil: null }));
  if (amour >= 0) {
    s.villageois.length = 2;
    const [a, b] = s.villageois;
    if (!amour) Object.assign(b, { maison: null, lit: null });
    E.poserAffinite(s, a.id, b.id, 90);
    console.log('couple', E.formerCouple(s, a.id, b.id).ok, m.boite);
    if (amour > 0) {
      E.addItem(s, 'meuble_lit_enfant', 1);
      console.log('lit', E.poserBloc(s, 'meuble_lit_enfant', m.lits[1] + E.farmTerrain(s).LARGEUR + 1).ok);
      const r = E.formerFoyer(s, a.id, b.id),
        f = r.foyer;
      if (!r.ok) console.log('foyer', r.error);
      console.log('enfant', E.attendreEnfant(s, f.id).ok);
      if (amour > 1) {
        f.attend = 1;
        E.liensFinDeNuit(s);
        s.day += amour === 2 ? 1 : 6;
      }
    }
  } else if (s.villageois[2]) s.villageois[2].enfant = true;
  s.monde.ici = m.boite + 2 * E.farmTerrain(s).LARGEUR;
  console.log('foyer', JSON.stringify(m), s.villageois.map((v) => v.prenom).join(', '));
}
// (--absence <s> : la partie reprise après tant de secondes : « Ravi de te revoir », js/ui/loop.js)
const SAUVEGARDE = JSON.stringify({ v: s.version, t: Date.now() - Number(opt('absence', 0)) * 1000, s });
// (--foret : le personnage repart du cœur de la forêt la plus dense, le carré de 16 × 16 qui a le plus d'objets)
let POSITION = null;
// (--position x,y : une place gardée, en cases, une case dans l'eau par exemple)
if (opt('position', null)) {
  const [px, py] = opt('position').split(',').map(Number);
  POSITION = JSON.stringify({ graine: E.farmSeed(s), x: px * 16 + 8, y: py * 16 + 14 });
}
if (args.includes('--foret')) {
  const { ileDeLaPartie } = await import('../../js/engine/ile/jeu.js');
  const ile = ileDeLaPartie(s),
    n = ile.n;
  let mieux = -1,
    ou = 0;
  for (let y = 8; y < n - 24; y += 8)
    for (let x = 8; x < n - 24; x += 8) {
      let c = 0;
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (ile.objet[(y + j) * n + x + i]) c++;
      if (c > mieux) {
        mieux = c;
        ou = (y + 8) * n + x + 8;
      }
    }
  POSITION = JSON.stringify({ graine: E.farmSeed(s), x: (ou % n) * 16 + 8, y: Math.floor(ou / n) * 16 + 14 });
  console.log('forêt', ou % n, Math.floor(ou / n), mieux, 'objets sur 256 cases');
}

if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync('/opt/pw-browsers'))
  process.env.PLAYWRIGHT_BROWSERS_PATH = '/opt/pw-browsers';
const req = createRequire(import.meta.url);
let playwright = null;
for (const p of ['playwright', '/opt/node-tools/node_modules/playwright']) {
  try {
    playwright = req(p);
    break;
  } catch (e) {
    /* suivant */
  }
}
if (!playwright) {
  console.log('Playwright introuvable');
  process.exit(0);
}
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
};
const serveur = createServer((rq, res) => {
  let f = normalize(join(RACINE, decodeURIComponent(new URL(rq.url, 'http://x').pathname)));
  if (f !== RACINE && !f.startsWith(RACINE + sep)) {
    res.writeHead(403).end();
    return;
  }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${serveur.address().port}`;
const nav = await playwright.chromium.launch();
const [VL, VH] = String(opt('ecran', '412x860')).split('x').map(Number);
const ctx = await nav.newContext({ viewport: { width: VL, height: VH }, isMobile: VL < 800, hasTouch: VL < 800 });
// (--vierge : un navigateur neuf, sans partie : l'écran d'accueil, comme un nouveau joueur)
if (!args.includes('--vierge'))
  await ctx.addInitScript(
    ([v, pos]) => {
      // (une fois : une page rechargée, --recharger, reprend la partie telle que le jeu l'a sauvée)
      if (sessionStorage.getItem('capture-pose')) return;
      sessionStorage.setItem('capture-pose', '1');
      localStorage.setItem('ferme-save', v);
      if (pos) localStorage.setItem('ferme-position', pos);
      else localStorage.removeItem('ferme-position');
      sessionStorage.setItem('ferme-titre-vu', '1');
    },
    [SAUVEGARDE, POSITION],
  );
const page = await ctx.newPage();
await page.route(
  (u) => !u.href.startsWith(BASE),
  (r) => r.abort(),
);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') erreurs.push('[console] ' + m.text());
});
// (--processeur 4 : le processeur ralenti 4 fois, un téléphone de milieu de gamme)
if (Number(opt('processeur', 1)) > 1) {
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(opt('processeur', 1)) });
}
await page.goto(`${BASE}/${opt('page', 'jeu.html?fps=1')}`, { waitUntil: 'load' });
await page.waitForTimeout(ATTENTE);
// (--suivre <s> : chaque seconde, ce que la carte sait du personnage : couché, endormi, sa place ; --recharger : la page
// rechargée ensuite, et suivie de nouveau, comme un retour sur la partie)
async function suivre(n) {
  for (let k = 0; k < n; k++) {
    console.log(
      await page.evaluate(() => {
        const sc = window.FarmStage && window.FarmStage.scene && window.FarmStage.scene();
        const m = sc && sc.ctx && sc.ctx.lastModel;
        const f = sc && sc.fermier;
        const p = f && f.pos ? f.pos() : null;
        const h = document.querySelector('.hud-heure, .clock, [class*=heure]');
        return JSON.stringify({
          coucher: m && m.coucher,
          dort: m && m.dort,
          pos: p && { x: Math.round(p.x), y: Math.round(p.y) },
          heure: h && h.textContent,
        });
      }),
    );
    await page.waitForTimeout(1000);
  }
}
await suivre(Number(opt('suivre', 0)));
// (--touristes : ce que la scène sait des touristes du voilier, js/carte/ferme/touristes.js)
if (args.includes('--touristes'))
  console.log(
    'touristes',
    await page.evaluate(() => {
      const sc = window.FarmStage && window.FarmStage.scene && window.FarmStage.scene();
      const m = sc && sc.ctx && sc.ctx.lastModel;
      return JSON.stringify({
        modele:
          m && m.touristes
            ? m.touristes.map((t) => t.journee.map((x) => `${x.lieu}@${x.de.toFixed(2)}`).join(' '))
            : null,
        voilier: !!(sc && sc.voilierReglages),
        heure: sc && sc.heureTouristes ? sc.heureTouristes() : null,
        scene: sc && sc.touristesInfo ? sc.touristesInfo() : null,
      });
    }),
  );
if (args.includes('--recharger')) {
  console.log('— rechargée —');
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(ATTENTE);
  await suivre(Number(opt('suivre', 0)));
}
if (opt('atelier', null)) {
  const id = opt('atelier');
  await page.evaluate(() => {
    const b = document.createElement('button');
    Object.assign(b.dataset, { action: 'switch-tab', tab: 'atelier' });
    document.body.append(b);
    b.click();
    b.remove();
  });
  await page.waitForTimeout(1500);
  const onglet = opt('onglet', 'equipement');
  await page
    .click(`[data-action="atelier-tab"][data-tab="${onglet}"]`)
    .catch((e) => erreurs.push('onglet : ' + e.message));
  await page.waitForTimeout(800);
  await page
    .click(`[data-action="atelier-choisir"][data-recette="${id}"]`)
    .catch((e) => erreurs.push('recette : ' + e.message));
  await page.waitForTimeout(800);
}
if (args.includes('--fenetre')) {
  // (--fenetre [nom] : la fenêtre du coffre, ou celle nommée : famille…)
  const nomF = opt('fenetre', 'coffre');
  await page.evaluate(
    (fenetre) => {
      const b = document.createElement('button');
      Object.assign(b.dataset, { action: 'open-screen', screen: fenetre });
      document.body.append(b);
      b.click();
      b.remove();
    },
    nomF.startsWith('--') ? 'coffre' : nomF,
  );
  await page.waitForTimeout(1500);
}
// (--ouvrir <fenêtre> : une fenêtre de la scène ouverte, comme d'un appui sur la carte : chapitres (L'île), mairie…)
if (opt('ouvrir', null)) {
  await page.evaluate((w) => {
    const b = document.createElement('button');
    Object.assign(b.dataset, { action: 'stage-open', window: w });
    document.body.append(b);
    b.click();
    b.remove();
  }, opt('ouvrir'));
  await page.waitForTimeout(1200);
}
// (--agir "<action> cle=valeur …" : une action de la page, comme d'un bouton : « foyer-village boite=1234 »,
// « evt-open jour=2 »)
if (opt('agir', null)) {
  await page.evaluate((t) => {
    const [action, ...reste] = t.split(' ');
    const b = document.createElement('button');
    Object.assign(b.dataset, { action, ...Object.fromEntries(reste.map((x) => x.split('='))) });
    document.body.append(b);
    b.click();
    b.remove();
  }, opt('agir'));
  await page.waitForTimeout(1200);
}
// (--parchemin : le parchemin de la commande du voilier ouvert, comme d'un appui sur la caisse du ponton)
if (args.includes('--parchemin')) {
  await page.evaluate(() => {
    const b = document.createElement('button');
    Object.assign(b.dataset, { action: 'stage-open', window: 'commande' });
    document.body.append(b);
    b.click();
    b.remove();
  });
  await page.waitForTimeout(1200);
}
// (--cacher <sélecteurs> : des éléments masqués pour la capture, par exemple « #toast-root » : les notifications)
if (opt('cacher', null))
  await page
    .addStyleTag({ content: `${opt('cacher')} { display: none !important; }` })
    .catch((e) => erreurs.push('cacher : ' + e.message));
// (--asseoir : quelqu'un d'assis à chaque place de chaque siège de la carte, avec --meubles : js/carte/ferme/sieges.js)
if (args.includes('--asseoir')) {
  const n = await page.evaluate(() => {
    const sc = window.FarmStage.scene(),
      moi = sc.children.list.find((o) => o.type === 'Sprite' && String(o.texture.key).startsWith('perso')),
      cases = sc.casesPerso();
    let k = 0;
    for (const e of sc.blocks.values()) {
      for (let i = 0; i < 8; i++) {
        const q = window.FermeCarte.SIEGES.has(e.sorte) && sc.placeSiege(e, i);
        if (!q) continue;
        sc.add
          .sprite(q.x, q.y, moi.texture.key, cases(`assis_${q.face}_0`))
          .setOrigin(moi.originX, moi.originY)
          .setFlipX(q.flip)
          .setDepth(q.depth);
        k++;
      }
    }
    return k;
  });
  console.log('assis', n);
}
// (--appui x,y : un appui sur la carte, en px de l'écran)
if (opt('appui', null)) {
  const [ax, ay] = opt('appui').split(',').map(Number);
  await page.mouse.click(ax, ay);
  await page.waitForTimeout(1500);
}
// (--clic <sélecteur> : un bouton touché avant la capture, la carte du monde par exemple ; --clic2 : un second, après)
for (const k of ['clic', 'clic2']) {
  if (!opt(k, null)) continue;
  await page.click(opt(k)).catch((e) => erreurs.push(k + ' : ' + e.message));
  await page.waitForTimeout(1500);
}
// (--vers <texte> : les « En savoir plus » ouverts, la fenêtre défile jusqu'au premier élément qui contient ce texte,
// avec --clic)
if (opt('vers', null)) {
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
  await page
    .getByText(opt('vers'))
    .first()
    .scrollIntoViewIfNeeded()
    .catch((e) => erreurs.push('vers : ' + e.message));
  await page.waitForTimeout(800);
}
if (opt('touche', null)) {
  await page.keyboard.press(opt('touche'));
  await page.waitForTimeout(2500);
}
// (--mesure 8 : le temps des images pendant 8 s ; --marche : le personnage marche, une flèche après l'autre)
if (opt('mesure', null)) {
  await page.evaluate(() => window.mesureImages && window.mesureImages());
  const cdpm = await ctx.newCDPSession(page);
  await cdpm.send('Performance.enable');
  const metriques = async () =>
    Object.fromEntries((await cdpm.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const m0 = await metriques();
  if (args.includes('--profil')) {
    await cdpm.send('Profiler.enable');
    await cdpm.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdpm.send('Profiler.start');
  }
  const fin = Date.now() + Number(opt('mesure', 8)) * 1000,
    // (--vers ArrowRight : toujours la même flèche, pour aller vers l'eau par exemple)
    fleches = opt('vers', null) ? [opt('vers')] : ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  let pasN = 0;
  while (Date.now() < fin) {
    if (args.includes('--marche')) {
      const f = fleches[pasN++ % fleches.length];
      await page.keyboard.down(f);
      await page.waitForTimeout(1500);
      await page.keyboard.up(f);
    } else await page.waitForTimeout(500);
  }
  const m = await page.evaluate(() => window.mesureImages && window.mesureImages());
  console.log(
    'scène',
    JSON.stringify(
      await page.evaluate(() => {
        const g = window.CarteJeu && window.CarteJeu.game(),
          sc = g && g.scene.getScenes(true)[0];
        if (!sc) return null;
        let vis = 0,
          tous = 0;
        const tex = {};
        const voir = (o) => {
          tous++;
          if (o.visible && o.willRender && o.willRender(sc.cameras.main)) {
            vis++;
            const k = o.texture ? o.texture.key : o.type;
            tex[k] = (tex[k] || 0) + 1;
          }
          if (o.list) o.list.forEach(voir);
        };
        sc.children.list.forEach(voir);
        return {
          objets: tous,
          dessines: vis,
          zoom: Number(sc.cameras.main.zoom.toFixed(2)),
          parTexture: Object.entries(tex)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 12),
        };
      }),
    ),
  );
  if (args.includes('--profil')) {
    // (--profil : les fonctions qui prennent le plus de temps, en propre ; le profil entier dans apercus-ile/profil.cpuprofile)
    const { profile } = await cdpm.send('Profiler.stop');
    const { writeFileSync } = await import('node:fs');
    mkdirSync('apercus-ile', { recursive: true });
    writeFileSync('apercus-ile/profil.cpuprofile', JSON.stringify(profile));
    const parNoeud = new Map(profile.nodes.map((nd) => [nd.id, nd])),
      compte = {};
    const dt = (profile.endTime - profile.startTime) / 1000 / Math.max(1, profile.samples.length);
    for (const id of profile.samples) {
      const nd = parNoeud.get(id),
        f = nd.callFrame,
        k =
          (f.functionName || '(anonyme)') +
          ' ' +
          (f.url || '').split('/').slice(-2).join('/') +
          ':' +
          (f.lineNumber + 1);
      compte[k] = (compte[k] || 0) + dt;
    }
    for (const [k, v] of Object.entries(compte)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 25))
      console.log('  ' + v.toFixed(0).padStart(6) + ' ms  ' + k);
  }
  const m1 = await metriques(),
    duree = (k) => Number(((m1[k] - m0[k]) * 1000).toFixed(0));
  console.log(
    'processeur (ms) : script',
    duree('ScriptDuration'),
    'tâches',
    duree('TaskDuration'),
    'mise en page',
    duree('LayoutDuration'),
    'sur',
    (m1.Timestamp - m0.Timestamp).toFixed(1),
    's',
  );
  console.log(
    'mesure',
    JSON.stringify(
      m && {
        fps: Number(m.fps.toFixed(1)),
        pire: Number(m.pire.toFixed(1)),
        p95: Number(m.p95.toFixed(1)),
        images: m.images,
      },
    ),
  );
}
// (--eval <code> : une expression évaluée dans la page, sa valeur affichée ; `sc` : la scène de la ferme)
if (opt('eval', null))
  console.log(
    'eval',
    await page.evaluate((c) => {
      const g = window.CarteJeu && window.CarteJeu.game(),
        sc = g && g.scene.getScenes(true)[0];
      try {
        return JSON.stringify(new Function('sc', 'return (' + c + ')')(sc));
      } catch (e) {
        return String(e);
      }
    }, opt('eval')),
  );
// (--action <code> : un geste joué dans la page, profilé ; `sc` : la scène de la ferme, `ici` : la case du personnage ;
// le temps des images pendant 3 s après lui, et les fonctions qui ont pris le plus de temps)
if (opt('action', null)) {
  const cdpa = await ctx.newCDPSession(page);
  await cdpa.send('Profiler.enable');
  await cdpa.send('Profiler.setSamplingInterval', { interval: 200 });
  await page.evaluate(() => window.mesureImages && window.mesureImages());
  await cdpa.send('Profiler.start');
  const resultat = await page.evaluate((c) => {
    const g = window.CarteJeu.game(),
      sc = g.scene.getScenes(true)[0],
      ici = window.FarmStage.persoCase();
    try {
      return JSON.stringify(new Function('sc', 'ici', 'return (' + c + ')')(sc, ici));
    } catch (e) {
      return String(e);
    }
  }, opt('action'));
  console.log('action', resultat);
  // (--glisse : l'action rend des points de l'écran [[x, y]…] ; le doigt s'y pose, glisse de l'un à l'autre, se lève)
  if (args.includes('--glisse')) {
    const pts = JSON.parse(resultat || '[]');
    if (Array.isArray(pts) && pts.length && args.includes('--doigt')) {
      // (--doigt : au doigt, des événements tactiles, comme sur un téléphone)
      const cdpt = await ctx.newCDPSession(page);
      const touche = (type, x, y) =>
        cdpt.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await touche('touchStart', pts[0][0], pts[0][1]);
      let [px, py] = pts[0];
      for (const [x, y] of pts.slice(1)) {
        for (let k = 1; k <= 8; k++) {
          await touche('touchMove', px + ((x - px) * k) / 8, py + ((y - py) * k) / 8);
          await page.waitForTimeout(16);
        }
        [px, py] = [x, y];
      }
      await page.waitForTimeout(100);
      await touche('touchEnd', 0, 0);
    } else if (Array.isArray(pts) && pts.length) {
      await page.mouse.move(pts[0][0], pts[0][1]);
      await page.mouse.down();
      for (const [x, y] of pts.slice(1)) await page.mouse.move(x, y, { steps: 8 });
      await page.waitForTimeout(100);
      await page.mouse.up();
    }
  }
  if (opt('rafale')) {
    // --rafale n,ms : n images, une toutes les ms après l'action (<sortie>-1.png, -2.png…), pour voir un effet
    const [n, ms] = opt('rafale').split(',').map(Number);
    for (let k = 1; k <= n; k++) {
      await page.waitForTimeout(ms);
      await page.screenshot({ path: SORTIE.replace(/\.png$/, `-${k}.png`) });
    }
  } else await page.waitForTimeout(Number(opt('duree', 3000)));
  // (window.__journal : ce que l'action a noté, à lire après coup)
  console.log('journal', await page.evaluate(() => JSON.stringify(window.__journal || null)));
  const { profile } = await cdpa.send('Profiler.stop');
  const m = await page.evaluate(() => window.mesureImages && window.mesureImages());
  console.log(
    'après l’action',
    JSON.stringify(m && { fps: Number(m.fps.toFixed(1)), pire: Number(m.pire.toFixed(1)), images: m.images }),
  );
  const N = new Map(profile.nodes.map((nd) => [nd.id, nd])),
    par = new Map();
  for (const nd of profile.nodes) for (const c of nd.children || []) par.set(c, nd.id);
  const dt = (profile.endTime - profile.startTime) / 1000 / profile.samples.length,
    incl = {};
  for (const id of profile.samples) {
    const vu = new Set();
    for (let q = id; q !== undefined; q = par.get(q)) {
      const f = N.get(q).callFrame,
        k =
          (f.functionName || '(anonyme)') +
          ' ' +
          (f.url || '').split('/').slice(-2).join('/') +
          ':' +
          (f.lineNumber + 1);
      if (!vu.has(k)) {
        incl[k] = (incl[k] || 0) + dt;
        vu.add(k);
      }
    }
  }
  for (const [k, v] of Object.entries(incl)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 40))
    if (!/\(root\)|\(program\)|\(idle\)/.test(k)) console.log('  ' + v.toFixed(0).padStart(6) + ' ms  ' + k);
}
mkdirSync(dirname(SORTIE), { recursive: true });
// (--repas : le personnage mange un plat, F20 : une image les bras en l'air (-bras), puis la surbrillance (la sortie))
if (args.includes('--repas')) {
  const ok = await page.evaluate(() => {
    // (et les villageois dans la vue : leur repas de midi, comme s'ils venaient de manger : js/carte/ferme/villageois.js)
    const sc = window.FarmStage.scene(),
      md = sc && sc.ctx.lastModel;
    for (const v of (md && md.villageois) || []) {
      const m = sc.villageoisVus && sc.villageoisVus.get(v.id);
      if (m && v.travail) {
        m.vuRepas = -1;
        v.travail.repas = { jour: 0, icone: '🥧' };
      }
    }
    return window.FarmStage.repas('🍲');
  });
  if (!ok) erreurs.push("repas : le personnage n'est pas sur la carte");
  await page.waitForTimeout(600);
  await page.screenshot({ path: SORTIE.replace(/\.png$/, '-bras.png') });
  await page.waitForTimeout(850);
}
await page.screenshot({ path: SORTIE });
console.log(
  JSON.stringify(
    await page.evaluate(() => ({
      perso: window.FarmStage && window.FarmStage.persoCase(),
      vue: window.FarmStage && window.FarmStage.view(),
    })),
  ),
);
console.log(SORTIE);
for (const e of erreurs.slice(0, 12)) console.log(e.slice(0, 600));
await nav.close();
serveur.close();
