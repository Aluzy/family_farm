#!/usr/bin/env node
/* scripts/labo-village.mjs — le labo du village : simule des villages (scripts/labo-village/scenarios.json) et écrit un
 * rapport pour l'équilibrage du jeu (d'où vient l'argent des villageois, où il va, quand naissent les commerces, ce qui
 * s'empile, qui reste sans revenu).
 *
 *   node scripts/labo-village.mjs                          # tous les scénarios, leurs nuits et leurs graines
 *   node scripts/labo-village.mjs --scenario employes      # un seul (ou plusieurs, séparés par des virgules)
 *   node scripts/labo-village.mjs --nuits 30 --graines 1
 *   node scripts/labo-village.mjs --sortie /tmp/labo       # le dossier du rapport (labo-village/ par défaut)
 *
 * Le dossier de sortie reçoit rapport.html (les scénarios comparés, puis chacun : ses chiffres, ses courbes, ses
 * villageois, ses commerces, sa chronique), jours.csv (une ligne par jour et par villageois) et resume.json. Les moyennes
 * sont prises sur les graines ; les courbes et la chronique sont celles de la première graine.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { simulerVillage } from './labo-village/labo.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));

/* ---------- les arguments ---------- */

const args = process.argv.slice(2);
const arg = (nom, defaut = null) => {
  const i = args.indexOf(`--${nom}`);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : defaut;
};
const TOUS = JSON.parse(readFileSync(join(ICI, 'labo-village', 'scenarios.json'), 'utf8'));
const ids = (
  arg('scenario') ||
  Object.keys(TOUS)
    .filter((k) => !k.startsWith('/'))
    .join(',')
).split(',');
for (const id of ids)
  if (!TOUS[id])
    throw new Error(
      `Scénario inconnu : ${id} (connus : ${Object.keys(TOUS)
        .filter((k) => !k.startsWith('/'))
        .join(', ')})`,
    );
const SORTIE = resolve(arg('sortie', 'labo-village'));
const nuitsArg = arg('nuits') ? Number(arg('nuits')) : null;
const grainesArg = arg('graines') ? arg('graines').split(',').map(Number) : null;

/* ---------- les postes ---------- */

const SOURCES = [
  ['ventes_villageois', 'aux villageois'],
  ['ventes_joueur', 'au joueur'],
  ['salaire', 'salaires'],
  ['commandes', 'commandes'],
  ['touristes', 'touristes'],
  ['bac', 'bac (export)'],
  ['surplus_port', 'surplus au port'],
  ['commandes_touristes', 'commandes des touristes'],
];
const DEPENSES = [
  ['nourriture', 'nourriture'],
  ['vetements', 'vêtements'],
  ['meubles', 'meubles'],
  ['matieres', 'matières'],
  ['taxe', 'taxe'],
  ['embellissement', 'embellissement'],
  ['autres', 'autres'],
];
const versDepense = (p) => (DEPENSES.some(([k]) => k === p) ? p : 'autres');
const somme = (o) => Object.values(o || {}).reduce((t, v) => t + v, 0);
const moyenne = (L) => (L.length ? L.reduce((t, v) => t + v, 0) / L.length : 0);
const arrondi = (x, n = 0) => Math.round(x * 10 ** n) / 10 ** n;

/* ---------- les chiffres d'une simulation ---------- */

function chiffres(r) {
  const V = r.villageois.filter((v) => v.id && v.id.startsWith('vg-'));
  const jours = r.jours.length;
  const presence = Object.fromEntries(V.map((v) => [v.id, r.jours.filter((j) => j.villageois[v.id]).length]));
  const joursVillageois = somme(presence) || 1;
  const sources = Object.fromEntries(SOURCES.map(([k]) => [k, 0]));
  const depenses = Object.fromEntries(DEPENSES.map(([k]) => [k, 0]));
  for (const v of V) {
    for (const [k, n] of Object.entries(v.totaux.gains)) if (k in sources) sources[k] += n;
    for (const [k, n] of Object.entries(v.totaux.depenses)) depenses[versDepense(k)] += n;
  }
  const gains = somme(sources),
    dep = somme(depenses);
  // (l'épargne : les bourses à la fin ; ce qu'ils dépensent par jour sur le dernier tiers)
  const fin = r.jours.at(-1),
    tiers = r.jours.slice(Math.floor((jours * 2) / 3));
  const epargne = somme(Object.fromEntries(Object.entries(fin.villageois).map(([k, x]) => [k, x.bourse])));
  const depTiers =
    tiers.reduce(
      (t, j) =>
        t +
        Object.entries(j.flux)
          .filter(([k]) => k.startsWith('vg-'))
          .reduce((u, [, f]) => u + somme(f.depenses), 0),
      0,
    ) / Math.max(1, tiers.length);
  const parVillageois = V.map((v) => {
    const g = somme(Object.fromEntries(Object.entries(v.totaux.gains).filter(([k]) => k in sources)));
    return {
      ...v,
      presence: presence[v.id],
      revenuJour: g / Math.max(1, presence[v.id]),
      depenseJour: somme(v.totaux.depenses) / Math.max(1, presence[v.id]),
    };
  });
  const commerces = r.commerces.map((c) => {
    const v = parVillageois.find((x) => x.id === c.qui);
    const ouvert = Math.max(1, r.nuits + 1 - c.depuis);
    const t = v ? v.totaux : { gains: {}, depenses: {} };
    const ventes = [
      'ventes_joueur',
      'ventes_villageois',
      'touristes',
      'bac',
      'commandes',
      'commandes_touristes',
    ].reduce((s, k) => s + (t.gains[k] || 0), 0);
    return { ...c, prenom: v ? v.prenom : c.qui, ouvert, beneficeJour: (ventes - (t.depenses.matieres || 0)) / ouvert };
  });
  const debut = r.jours[0];
  return {
    jours,
    villageois: V.length,
    revenuJour: gains / joursVillageois,
    depenseJour: dep / joursVillageois,
    sources,
    depenses,
    partJoueur: gains ? (sources.ventes_joueur + sources.salaire + sources.commandes) / gains : 0,
    partVillage: gains ? sources.ventes_villageois / gains : 0,
    partDehors: gains
      ? (sources.touristes + sources.bac + sources.surplus_port + sources.commandes_touristes) / gains
      : 0,
    epargne,
    joursEnReserve: depTiers > 0 ? epargne / depTiers : Infinity,
    sansRevenu: parVillageois
      .filter((v) => v.presence >= 7 && v.revenuJour < 1)
      .map((v) => {
        const t = v.tacheFinale || v.tache,
          double = parVillageois.some((w) => w !== v && (w.tache === t || w.tacheFinale === t));
        return `${v.prenom} (${t || 'sans tâche'}${double ? ', tâche déjà prise' : ''})`;
      }),
    joueurJour: (fin.joueur - debut.joueur) / jours,
    village: fin.village,
    bonheur: moyenne(Object.values(fin.villageois).map((x) => x.bonheur)),
    touristes: moyenne(r.jours.map((j) => j.touristes)),
    commerces,
    parVillageois,
  };
}

// Les constats d'un scénario (les moyennes des graines) : ce qui mérite qu'on règle quelque chose.
function constats(c) {
  const out = [];
  if (c.sansRevenu.length)
    out.push(
      `Sans revenu (moins d'une pièce par jour) : ${[...new Set(c.sansRevenu)].join(', ')}. Leur tâche ne trouve pas d'acheteur.`,
    );
  if (c.partJoueur > 0.5)
    out.push(
      `${Math.round(c.partJoueur * 100)} % de l'argent des villageois vient du joueur : le village dépend de lui.`,
    );
  if (c.partVillage < 0.2)
    out.push(
      `Seulement ${Math.round(c.partVillage * 100)} % de l'argent circule entre villageois : peu d'échanges entre eux.`,
    );
  if (c.depenses.vetements === 0)
    out.push("Aucun vêtement acheté : la mercerie n'a pas ouvert (elle vient de l'élevage).");
  if (c.joursEnReserve > 30 && Number.isFinite(c.joursEnReserve))
    out.push(`L'épargne s'empile : ${Math.round(c.joursEnReserve)} jours de dépenses en réserve à la fin.`);
  if (c.joursEnReserve < 3)
    out.push(`Bourses à sec : ${arrondi(c.joursEnReserve, 1)} jour de dépenses en réserve à la fin.`);
  if (!c.commerces.length) out.push("Aucun commerce n'a ouvert.");
  for (const x of c.commerces)
    if (x.beneficeJour < 3)
      out.push(
        `${x.prenom} (${x.sorte}) gagne ${arrondi(x.beneficeJour, 1)} pièce par jour net : son commerce végète.`,
      );
  if (c.joueurJour < 0) out.push(`Le joueur perd ${Math.round(-c.joueurJour)} pièces par jour.`);
  return out;
}

/* ---------- la simulation des scénarios ---------- */

const resultats = [];
for (const id of ids) {
  const sc = TOUS[id];
  const graines = grainesArg || sc.graines || [1];
  const runs = [];
  for (const g of graines) {
    const t = Date.now();
    const r = simulerVillage(sc, { graine: g, nuits: nuitsArg ?? sc.nuits });
    runs.push({ r, c: chiffres(r) });
    console.log(`${sc.nom} · graine ${g} : ${r.nuits} nuits en ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  // (les moyennes des graines)
  const m = (f) => moyenne(runs.map((x) => f(x.c)));
  const moy = {
    villageois: m((c) => c.villageois),
    revenuJour: m((c) => c.revenuJour),
    depenseJour: m((c) => c.depenseJour),
    partJoueur: m((c) => c.partJoueur),
    partVillage: m((c) => c.partVillage),
    partDehors: m((c) => c.partDehors),
    epargne: m((c) => c.epargne),
    joursEnReserve: m((c) => (Number.isFinite(c.joursEnReserve) ? c.joursEnReserve : 999)),
    joueurJour: m((c) => c.joueurJour),
    village: m((c) => c.village),
    bonheur: m((c) => c.bonheur),
    touristes: m((c) => c.touristes),
    sources: Object.fromEntries(SOURCES.map(([k]) => [k, m((c) => c.sources[k])])),
    depenses: Object.fromEntries(DEPENSES.map(([k]) => [k, m((c) => c.depenses[k])])),
    sansRevenu: runs.flatMap((x) => x.c.sansRevenu),
    commerces: runs[0].c.commerces,
    nbCommerces: m((c) => c.commerces.length),
    ouverture: m((c) => (c.commerces.length ? Math.min(...c.commerces.map((x) => x.depuis)) : 0)),
  };
  resultats.push({ id, sc, runs, moy, constats: constats(moy) });
}

/* ---------- le résumé dans la console ---------- */

for (const x of resultats) {
  const c = x.moy;
  console.log(
    `\n== ${x.sc.nom} (${x.runs.length} graine${x.runs.length > 1 ? 's' : ''}, ${x.runs[0].r.nuits} nuits) ==`,
  );
  console.log(
    `  ${arrondi(c.villageois, 1)} villageois · revenu ${arrondi(c.revenuJour, 1)} et dépense ${arrondi(c.depenseJour, 1)} pièces par villageois et par jour`,
  );
  console.log(
    `  d'où vient l'argent : joueur ${Math.round(c.partJoueur * 100)} % · entre villageois ${Math.round(c.partVillage * 100)} % · dehors (bac, touristes) ${Math.round(c.partDehors * 100)} %`,
  );
  console.log(`  dépenses : ${DEPENSES.map(([k, n]) => `${n} ${Math.round(c.depenses[k])}`).join(' · ')}`);
  console.log(
    `  commerces : ${arrondi(c.nbCommerces, 1)} (le premier au jour ${arrondi(c.ouverture, 1)}) · joueur ${c.joueurJour >= 0 ? '+' : ''}${Math.round(c.joueurJour)}/jour · bourse du village ${Math.round(c.village)} · bonheur ${Math.round(c.bonheur)}`,
  );
  for (const k of x.constats) console.log(`  ⚠ ${k}`);
}

/* ---------- le CSV ---------- */

// Les dépenses d'un registre, en postes du rapport (DEPENSES ; le reste : autres).
const regrouperDepenses = (D) => {
  const out = {};
  for (const [k, n] of Object.entries(D || {})) out[versDepense(k)] = (out[versDepense(k)] || 0) + n;
  return out;
};

const postes = [...SOURCES.map(([k]) => `gain_${k}`), ...DEPENSES.map(([k]) => `depense_${k}`)];
const lignes = [
  [
    'scenario',
    'graine',
    'jour',
    'villageois',
    'prenom',
    'tache',
    'commerce',
    'bourse',
    'bonheur',
    'faim',
    'joueur',
    'village',
    'touristes',
    ...postes,
  ].join(','),
];
for (const x of resultats) {
  for (const { r } of x.runs) {
    const noms = Object.fromEntries(r.villageois.map((v) => [v.id, v.prenom]));
    for (const j of r.jours) {
      for (const [id, v] of Object.entries(j.villageois)) {
        const f = j.flux[id] || { gains: {}, depenses: {} };
        const dep = regrouperDepenses(f.depenses);
        const p = [...SOURCES.map(([k]) => f.gains[k] || 0), ...DEPENSES.map(([k]) => dep[k] || 0)];
        lignes.push(
          [
            x.id,
            r.graine,
            j.jour,
            id,
            noms[id] || id,
            v.tache || '',
            v.commerce || '',
            v.bourse,
            v.bonheur,
            v.faim,
            j.joueur,
            j.village,
            j.touristes,
            ...p,
          ].join(','),
        );
      }
    }
  }
}

/* ---------- le rapport HTML ---------- */

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SERIES = 8;
const pct = (x) => `${Math.round(x * 100)} %`;

// Une barre empilée horizontale (les parts d'un total), ses segments séparés de 2 px, un titre au survol.
function barre(valeurs, noms) {
  const total = somme(valeurs);
  if (!total) return '<div class="vide">rien</div>';
  const L = 560,
    h = 18;
  let x = 0;
  const segs = noms
    .map(([k, n], i) => {
      const w = (valeurs[k] / total) * L;
      if (w < 0.5) return '';
      const s = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(0.5, w - 2).toFixed(1)}" height="${h}" rx="3" fill="var(--s${(i % SERIES) + 1})" data-tip="${esc(`${n} : ${Math.round(valeurs[k])} pièces (${pct(valeurs[k] / total)})`)}"/>`;
      x += w;
      return s;
    })
    .join('');
  return `<svg class="barre" viewBox="0 0 ${L} ${h}" preserveAspectRatio="none" role="img" aria-label="${esc(
    noms
      .filter(([k]) => valeurs[k])
      .map(([k, n]) => `${n} ${Math.round(valeurs[k])}`)
      .join(', '),
  )}">${segs}</svg>`;
}
const legende = (noms, valeurs) =>
  `<div class="legende">${noms.map(([k, n], i) => `<span><i style="background:var(--s${(i % SERIES) + 1})"></i>${esc(n)} <b>${Math.round(valeurs[k] || 0)}</b></span>`).join('')}</div>`;

// Des courbes (une seule échelle, en pièces) : [{ nom, points: [[jour, valeur]] }], au plus trois, nommées au bout.
function courbes(series, titre) {
  const W0 = 700,
    H0 = 220,
    g = 44,
    d = 170,
    hh = 16,
    b = 26;
  const tous = series.flatMap((s) => s.points);
  if (!tous.length) return '';
  const x0 = Math.min(...tous.map((p) => p[0])),
    x1 = Math.max(...tous.map((p) => p[0]));
  const y1 = Math.max(1, ...tous.map((p) => p[1]));
  const X = (x) => g + ((x - x0) / Math.max(1, x1 - x0)) * (W0 - g - d),
    Y = (y) => hh + (1 - y / y1) * (H0 - hh - b);
  const grille = [0, 0.5, 1]
    .map(
      (f) =>
        `<line x1="${g}" x2="${W0 - d}" y1="${Y(y1 * f)}" y2="${Y(y1 * f)}" class="grille"/><text x="${g - 6}" y="${Y(y1 * f) + 4}" class="axe" text-anchor="end">${Math.round(y1 * f)}</text>`,
    )
    .join('');
  const axeX = `<text x="${g}" y="${H0 - 6}" class="axe">jour ${x0}</text><text x="${W0 - d}" y="${H0 - 6}" class="axe" text-anchor="end">jour ${x1}</text>`;
  const lignesS = series
    .map((s, i) => {
      const pts = s.points.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
      const der = s.points.at(-1);
      return `<polyline points="${pts}" fill="none" stroke="var(--s${i + 1})" stroke-width="2" stroke-linejoin="round"/><text x="${X(der[0]) + 6}" y="${Y(der[1]) + 4 + i * 0}" class="nom">${esc(s.nom)} ${Math.round(der[1])}</text>`;
    })
    .join('');
  const points = tous.length
    ? series[0].points
        .map(
          (p, k) =>
            `<rect x="${(X(p[0]) - 3).toFixed(1)}" y="${hh}" width="6" height="${H0 - hh - b}" class="cible" data-tip="${esc(`jour ${p[0]} — ${series.map((s) => `${s.nom} ${Math.round((s.points[k] || [0, 0])[1])}`).join(' · ')}`)}"/>`,
        )
        .join('')
    : '';
  return `<figure><figcaption>${esc(titre)}</figcaption><svg viewBox="0 0 ${W0} ${H0}" class="courbes" role="img" aria-label="${esc(titre)}">${grille}${axeX}${lignesS}${points}</svg></figure>`;
}

// La petite courbe de la bourse d'un villageois (une série : sans légende, son maximum dit à côté).
function etincelle(points) {
  if (points.length < 2) return '';
  const w = 120,
    h = 24,
    m = Math.max(1, ...points);
  const pts = points
    .map((y, i) => `${((i / (points.length - 1)) * w).toFixed(1)},${(h - 2 - (y / m) * (h - 4)).toFixed(1)}`)
    .join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" class="etincelle" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--s1)" stroke-width="1.5"/></svg>`;
}

function sectionScenario(x) {
  const c = x.moy,
    r = x.runs[0].r,
    c0 = x.runs[0].c;
  const tuiles = [
    ['revenu / villageois / jour', arrondi(c.revenuJour, 1)],
    ['dépense / villageois / jour', arrondi(c.depenseJour, 1)],
    ['argent venu du joueur', pct(c.partJoueur)],
    ['échangé entre villageois', pct(c.partVillage)],
    ['venu de dehors', pct(c.partDehors)],
    ['commerces ouverts', arrondi(c.nbCommerces, 1)],
    ['joueur par jour', `${c.joueurJour >= 0 ? '+' : ''}${Math.round(c.joueurJour)}`],
    ['bonheur moyen', Math.round(c.bonheur)],
  ]
    .map(([n, v]) => `<div class="tuile"><b>${esc(v)}</b><span>${esc(n)}</span></div>`)
    .join('');
  const series = [
    {
      nom: 'épargne des villageois',
      points: r.jours.map((j) => [
        j.jour,
        somme(Object.fromEntries(Object.entries(j.villageois).map(([k, v]) => [k, v.bourse]))),
      ]),
    },
    { nom: 'bourse du village', points: r.jours.map((j) => [j.jour, j.village]) },
    { nom: 'joueur', points: r.jours.map((j) => [j.jour, j.joueur]) },
  ];
  const villageois = c0.parVillageois
    .map((v) => {
      const pts = r.jours.filter((j) => j.villageois[v.id]).map((j) => j.villageois[v.id].bourse);
      const g =
        SOURCES.filter(([k]) => v.totaux.gains[k])
          .map(([k, n]) => `${n} ${Math.round(v.totaux.gains[k])}`)
          .join(', ') || '—';
      const dp = {};
      for (const [k, n] of Object.entries(v.totaux.depenses)) dp[versDepense(k)] = (dp[versDepense(k)] || 0) + n;
      const dd =
        DEPENSES.filter(([k]) => dp[k])
          .map(([k, n]) => `${n} ${Math.round(dp[k])}`)
          .join(', ') || '—';
      return `<tr><td>${esc(v.prenom)}<small>${esc((v.traits || []).join(', '))}</small></td><td>${esc(v.commerce ? v.commerce.replace(/-\d+$/, '') : v.tacheFinale || v.tache || '—')}</td><td class="n">${arrondi(v.revenuJour, 1)}</td><td class="n">${arrondi(v.depenseJour, 1)}</td><td class="n">${v.bourse}</td><td>${etincelle(pts)}</td><td class="n">${v.bonheur}</td><td><small>${esc(g)}</small></td><td><small>${esc(dd)}</small></td></tr>`;
    })
    .join('');
  const commerces = c0.commerces.length
    ? `<table><thead><tr><th>Commerce</th><th>Artisan</th><th class="n">Ouvert le jour</th><th class="n">Bénéfice / jour</th><th>Ventes (journal des 8 derniers jours)</th><th>Meubles (hypothèse)</th></tr></thead><tbody>${c0.commerces
        .map(
          (k) =>
            `<tr><td>${esc(k.sorte)}</td><td>${esc(k.prenom)}</td><td class="n">${k.depuis}</td><td class="n">${arrondi(k.beneficeJour, 1)}</td><td><small>joueur ${k.ventes.joueur} · villageois ${k.ventes.villageois} · touristes ${k.ventes.touristes} · bac ${k.ventes.bac}</small></td><td><small>${k.meubles.length ? esc(k.meubles.map((m) => m.replace('meuble_', '').replace(/_/g, ' ')).join(', ')) : '—'}</small></td></tr>`,
        )
        .join('')}</tbody></table>`
    : '<p class="vide">Aucun commerce ouvert.</p>';
  const chronique = r.evenements.map((e) => `<li><span class="j">j${e.jour}</span> ${esc(e.texte)}</li>`).join('');
  return `<section id="${esc(x.id)}"><h2>${esc(x.sc.nom)}</h2><p class="desc">${esc(x.sc.description || '')} <span class="meta">${x.runs.length} graine(s) · ${r.nuits} nuits · moyennes des graines ; courbes, villageois et chronique de la graine ${r.graine}.</span></p>
<div class="tuiles">${tuiles}</div>
${x.constats.length ? `<ul class="constats">${x.constats.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : '<p class="ok">Rien à signaler.</p>'}
<h3>D'où vient l'argent des villageois (pièces, en tout)</h3>${barre(c.sources, SOURCES)}${legende(SOURCES, c.sources)}
<h3>Où il va (pièces, en tout)</h3>${barre(c.depenses, DEPENSES)}${legende(DEPENSES, c.depenses)}
${courbes(series, 'Les bourses, jour après jour (pièces)')}
<h3>Les villageois</h3><div class="defile"><table><thead><tr><th>Villageois</th><th>Tâche ou commerce</th><th class="n">Revenu / jour</th><th class="n">Dépense / jour</th><th class="n">Bourse</th><th>Bourse au fil des jours</th><th class="n">Bonheur</th><th>Gains</th><th>Dépenses</th></tr></thead><tbody>${villageois}</tbody></table></div>
<h3>Les commerces</h3><div class="defile">${commerces}</div>
<details><summary>La chronique</summary><ul class="chronique">${chronique}</ul></details></section>`;
}

const comparaison = `<table><thead><tr><th>Scénario</th><th class="n">Villageois</th><th class="n">Revenu / jour</th><th class="n">Dépense / jour</th><th class="n">Du joueur</th><th class="n">Entre eux</th><th class="n">De dehors</th><th class="n">Commerces</th><th class="n">Joueur / jour</th><th class="n">Village</th><th class="n">Bonheur</th><th class="n">Constats</th></tr></thead><tbody>${resultats
  .map(
    (x) =>
      `<tr><td><a href="#${esc(x.id)}">${esc(x.sc.nom)}</a></td><td class="n">${arrondi(x.moy.villageois, 1)}</td><td class="n">${arrondi(x.moy.revenuJour, 1)}</td><td class="n">${arrondi(x.moy.depenseJour, 1)}</td><td class="n">${pct(x.moy.partJoueur)}</td><td class="n">${pct(x.moy.partVillage)}</td><td class="n">${pct(x.moy.partDehors)}</td><td class="n">${arrondi(x.moy.nbCommerces, 1)}</td><td class="n">${Math.round(x.moy.joueurJour)}</td><td class="n">${Math.round(x.moy.village)}</td><td class="n">${Math.round(x.moy.bonheur)}</td><td class="n">${x.constats.length}</td></tr>`,
  )
  .join('')}</tbody></table>`;

const PALETTE = {
  clair: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
  sombre: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'],
};
const vars = (L) => L.map((c, i) => `--s${i + 1}:${c};`).join('');
const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Labo du village</title><style>
.viz-root{color-scheme:light;--surface-1:#fff;--page:#f9f9f9;--text-primary:#191919;--text-secondary:#666;--ligne:#e3e3e3;${vars(PALETTE.clair)}}
@media (prefers-color-scheme:dark){.viz-root{color-scheme:dark;--surface-1:#191919;--page:#0b0b0b;--text-primary:#efefef;--text-secondary:#9c9c9c;--ligne:#333;${vars(PALETTE.sombre)}}}
body{margin:0}.viz-root{background:var(--page);color:var(--text-primary);font:14px/1.45 system-ui,sans-serif;padding:24px;min-height:100vh;box-sizing:border-box}
main{max-width:1100px;margin:auto}h1{margin:0 0 4px}h2{margin:40px 0 4px}section h2{margin-top:0}h3{margin:20px 0 6px;font-size:15px}
section,.carte{background:var(--surface-1);border-radius:10px;padding:16px 20px;margin-top:16px}
.desc,.meta,small,.axe,.legende{color:var(--text-secondary)}small{display:block;font-size:12px}.meta{font-size:12px}
.tuiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:12px 0}.tuile{border:1px solid var(--ligne);border-radius:8px;padding:8px 10px}.tuile b{display:block;font-size:20px}.tuile span{font-size:12px;color:var(--text-secondary)}
.constats{margin:8px 0;padding-left:20px}.constats li{margin:2px 0}.constats li::marker{content:"⚠ "}.ok{color:var(--text-secondary)}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;padding:5px 8px;border-bottom:1px solid var(--ligne);vertical-align:top}th{font-weight:600;color:var(--text-secondary);font-size:12px}.n{text-align:right;font-variant-numeric:tabular-nums}
.defile{overflow-x:auto}.barre{width:100%;max-width:560px;height:18px;display:block}.legende{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;margin:6px 0 4px}.legende i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
figure{margin:16px 0 0}figcaption{font-weight:600;font-size:15px;margin-bottom:4px}.courbes{width:100%;max-width:700px}.grille{stroke:var(--ligne);stroke-width:1}.axe{font-size:11px;fill:var(--text-secondary)}.nom{font-size:11px;fill:var(--text-primary)}.cible{fill:transparent}.cible:hover{fill:var(--ligne);fill-opacity:.5}
.etincelle{width:120px;height:24px}.chronique{columns:2;font-size:13px;padding-left:18px}.chronique .j{color:var(--text-secondary);font-variant-numeric:tabular-nums}
#tip{position:fixed;pointer-events:none;background:var(--text-primary);color:var(--surface-1);font-size:12px;padding:4px 8px;border-radius:6px;display:none;max-width:320px;z-index:9}
</style></head><body><div class="viz-root"><main>
<h1>Labo du village</h1><p class="desc">La vie de villages simulés par le moteur du jeu (scripts/labo-village.mjs, scénarios : scripts/labo-village/scenarios.json). Revenus et dépenses en pièces, par villageois et par jour de présence. « Du joueur » : ce que le joueur leur paie (achats, salaires, commandes) ; « entre eux » : ce que les villageois s'achètent ; « de dehors » : le bac et les touristes.</p>
<div class="carte"><h3>Les scénarios comparés</h3><div class="defile">${comparaison}</div></div>
${resultats.map(sectionScenario).join('\n')}
</main><div id="tip" role="tooltip"></div></div>
<script>const t=document.getElementById('tip');document.addEventListener('pointermove',(e)=>{const c=e.target.closest('[data-tip]');if(!c){t.style.display='none';return}t.textContent=c.dataset.tip;t.style.display='block';t.style.left=Math.min(innerWidth-330,e.clientX+12)+'px';t.style.top=(e.clientY+14)+'px'});</script>
</body></html>`;

mkdirSync(SORTIE, { recursive: true });
writeFileSync(join(SORTIE, 'rapport.html'), html);
writeFileSync(join(SORTIE, 'jours.csv'), `${lignes.join('\n')}\n`);
writeFileSync(
  join(SORTIE, 'resume.json'),
  `${JSON.stringify(
    resultats.map((x) => ({
      id: x.id,
      nom: x.sc.nom,
      moyennes: { ...x.moy, commerces: undefined },
      commerces: x.moy.commerces,
      constats: x.constats,
    })),
    null,
    2,
  )}\n`,
);
console.log(`\nRapport : ${join(SORTIE, 'rapport.html')}`);
