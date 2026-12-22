/* ---------- Les échecs : les règles et l'adversaire (docs/jeu.md « les jeux du salon ») ----------

   Un module pur : une position, ses coups légaux, le coup joué, la fin de partie, et le coup que choisit un
   adversaire d'un niveau donné. Rien ici ne touche à la partie du joueur (js/engine/jeux.js la garde).

   Une position (un objet qu'on peut sauvegarder tel quel) :
     { b: les 64 cases (de a8 à h1, rangée par rangée : l'indice 0 est a8, 63 est h1), chacune '' ou une lettre :
          K D T F C P pour les blanches (roi, dame, tour, fou, cavalier, pion), en minuscule pour les noires ;
       t: le trait ('b' les blancs, 'n' les noirs) ; r: les roques encore permis ('KQkq' : K et Q les petit et grand
       roques des blancs, k et q ceux des noirs) ; ep: la case de la prise en passant (-1 sans) ;
       h: les demi-coups depuis la dernière prise ou le dernier pas de pion (la règle des cinquante coups) ;
       vus: { [la clé d'une position]: le nombre de fois qu'elle est revenue } (la triple répétition) }.
   Un coup : { de, a, promo? (la pièce choisie : 'D', 'T', 'F' ou 'C'), roque? ('k' le petit, 'q' le grand), ep? }.

   Toutes les règles : le roque (ni roi ni tour déjà bougés, rien entre eux, le roi ni en échec ni de passage sur une
   case attaquée), la prise en passant, la promotion, l'échec et mat, le pat, la nulle par la règle des cinquante
   coups, par la triple répétition et par manque de matériel (roi contre roi, roi et une pièce mineure contre roi).

   L'adversaire (meilleurCoup) : une recherche alpha-bêta (le matériel et la place des pièces), d'une profondeur qui
   monte avec son niveau, puis les prises jusqu'au calme ; aux petits niveaux, il lui arrive de jouer un coup moins
   bon (ERREUR, data/jeux.json). Les tests : tests/engine/echecs.test.mjs. */

const VALEUR = { P: 100, C: 320, F: 330, T: 500, D: 900, K: 0 };
const MAT = 100000;
const CAVALIER = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];
const ROI = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];
const DIAG = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
const DROIT = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const blanche = (x) => x !== '' && x === x.toUpperCase();
const camp = (x) => (x === '' ? '' : blanche(x) ? 'b' : 'n');
const sorte = (x) => x.toUpperCase();
const dans = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const autre = (t) => (t === 'b' ? 'n' : 'b');
const dePiece = (s, t) => (t === 'b' ? s : s.toLowerCase());

// La clé d'une position pour la répétition : les pièces, le trait, les roques, la prise en passant.
export function clePosition(p) {
  return `${p.b.map((x) => x || '.').join('')} ${p.t} ${p.r || '-'} ${p.ep}`;
}

// La position de départ.
export function positionDepart() {
  const rangee = ['T', 'C', 'F', 'D', 'K', 'F', 'C', 'T'];
  const b = Array(64).fill('');
  for (let c = 0; c < 8; c++) {
    b[c] = rangee[c].toLowerCase();
    b[8 + c] = 'p';
    b[48 + c] = 'P';
    b[56 + c] = rangee[c];
  }
  const p = { b, t: 'b', r: 'KQkq', ep: -1, h: 0, vus: {} };
  p.vus[clePosition(p)] = 1;
  return p;
}

// La case `i` est-elle attaquée par le camp `t` ?
export function attaquee(b, i, t) {
  const r = Math.floor(i / 8),
    c = i % 8;
  const est = (rr, cc, s) => dans(rr, cc) && b[rr * 8 + cc] === dePiece(s, t);
  // (un pion blanc attaque vers le haut : il vient de la rangée du dessous)
  const dp = t === 'b' ? 1 : -1;
  if (est(r + dp, c - 1, 'P') || est(r + dp, c + 1, 'P')) return true;
  if (CAVALIER.some(([dr, dc]) => est(r + dr, c + dc, 'C'))) return true;
  if (ROI.some(([dr, dc]) => est(r + dr, c + dc, 'K'))) return true;
  const glisse = (dirs, sortes) =>
    dirs.some(([dr, dc]) => {
      for (let rr = r + dr, cc = c + dc; dans(rr, cc); rr += dr, cc += dc) {
        const x = b[rr * 8 + cc];
        if (x === '') continue;
        return camp(x) === t && sortes.includes(sorte(x));
      }
      return false;
    });
  return glisse(DIAG, ['F', 'D']) || glisse(DROIT, ['T', 'D']);
}

const caseDuRoi = (b, t) => b.indexOf(dePiece('K', t));

// Le camp `t` est-il en échec ?
export function enEchec(p, t = p.t) {
  const k = caseDuRoi(p.b, t);
  return k >= 0 && attaquee(p.b, k, autre(t));
}

function coupsPion(p, i, r, c, out) {
  const { b, t } = p;
  const dr = t === 'b' ? -1 : 1;
  const depart = t === 'b' ? 6 : 1;
  const derniere = t === 'b' ? 0 : 7;
  const ajoute = (a) => {
    if (Math.floor(a / 8) === derniere) for (const promo of ['D', 'T', 'F', 'C']) out.push({ de: i, a, promo });
    else out.push({ de: i, a });
  };
  const un = (r + dr) * 8 + c;
  if (dans(r + dr, c) && b[un] === '') {
    ajoute(un);
    const deux = (r + 2 * dr) * 8 + c;
    if (r === depart && b[deux] === '') out.push({ de: i, a: deux });
  }
  for (const dc of [-1, 1]) {
    if (!dans(r + dr, c + dc)) continue;
    const a = (r + dr) * 8 + c + dc;
    if (b[a] !== '' && camp(b[a]) !== t) ajoute(a);
    else if (a === p.ep) out.push({ de: i, a, ep: true });
  }
}

function coupsRoque(p, i, out) {
  const { b, t, r } = p;
  const eux = autre(t);
  const base = t === 'b' ? 56 : 0;
  if (i !== base + 4 || attaquee(b, i, eux)) return;
  const [petit, grand] = t === 'b' ? ['K', 'Q'] : ['k', 'q'];
  const vides = (cs) => cs.every((x) => b[base + x] === '');
  const sures = (cs) => cs.every((x) => !attaquee(b, base + x, eux));
  if (r.includes(petit) && b[base + 7] === dePiece('T', t) && vides([5, 6]) && sures([5, 6]))
    out.push({ de: i, a: base + 6, roque: 'k' });
  if (r.includes(grand) && b[base] === dePiece('T', t) && vides([1, 2, 3]) && sures([2, 3]))
    out.push({ de: i, a: base + 2, roque: 'q' });
}

function coupsPiece(p, i, out) {
  const { b, t } = p;
  const x = b[i];
  const r = Math.floor(i / 8),
    c = i % 8;
  const vers = (a) => {
    if (b[a] === '' || camp(b[a]) !== t) out.push({ de: i, a });
  };
  const glisse = (dirs) => {
    for (const [dr, dc] of dirs) {
      for (let rr = r + dr, cc = c + dc; dans(rr, cc); rr += dr, cc += dc) {
        const a = rr * 8 + cc;
        vers(a);
        if (b[a] !== '') break;
      }
    }
  };
  switch (sorte(x)) {
    case 'P':
      coupsPion(p, i, r, c, out);
      break;
    case 'C':
      for (const [dr, dc] of CAVALIER) if (dans(r + dr, c + dc)) vers((r + dr) * 8 + c + dc);
      break;
    case 'F':
      glisse(DIAG);
      break;
    case 'T':
      glisse(DROIT);
      break;
    case 'D':
      glisse(DIAG);
      glisse(DROIT);
      break;
    default:
      for (const [dr, dc] of ROI) if (dans(r + dr, c + dc)) vers((r + dr) * 8 + c + dc);
      coupsRoque(p, i, out);
  }
}

// Les coups du camp au trait, sans regarder s'ils laissent son roi en échec.
function coupsBruts(p) {
  const out = [];
  for (let i = 0; i < 64; i++) if (p.b[i] !== '' && camp(p.b[i]) === p.t) coupsPiece(p, i, out);
  return out;
}

// Le plateau après le coup `m` (sans le reste de la position) : pour savoir si le roi reste en échec.
function plateauApres(b, m) {
  const n = b.slice();
  const x = n[m.de];
  n[m.a] = m.promo ? (blanche(x) ? m.promo : m.promo.toLowerCase()) : x;
  n[m.de] = '';
  if (m.ep) n[m.a + (blanche(x) ? 8 : -8)] = '';
  if (m.roque) {
    const base = m.a - (m.a % 8);
    const [de, a] = m.roque === 'k' ? [base + 7, base + 5] : [base, base + 3];
    n[a] = n[de];
    n[de] = '';
  }
  return n;
}

// Le coup `m` laisse-t-il le roi du camp au trait hors d'échec ?
function roiSauf(p, m) {
  const n = plateauApres(p.b, m);
  return !attaquee(n, caseDuRoi(n, p.t), autre(p.t));
}

// Les coups légaux du camp au trait.
export function coupsLegaux(p) {
  return coupsBruts(p).filter((m) => roiSauf(p, m));
}

// La position après le coup `m` (une nouvelle position : `p` ne change pas).
export function jouer(p, m) {
  const x = p.b[m.de];
  const prise = p.b[m.a] !== '' || !!m.ep;
  const b = plateauApres(p.b, m);
  let r = p.r;
  const ote = (lettres) => {
    for (const l of lettres) r = r.replace(l, '');
  };
  if (sorte(x) === 'K') ote(blanche(x) ? 'KQ' : 'kq');
  for (const [cs, l] of [
    [63, 'K'],
    [56, 'Q'],
    [7, 'k'],
    [0, 'q'],
  ])
    if (m.de === cs || m.a === cs) ote(l);
  const ep = sorte(x) === 'P' && Math.abs(m.a - m.de) === 16 ? (m.a + m.de) / 2 : -1;
  const q = { b, t: autre(p.t), r, ep, h: prise || sorte(x) === 'P' ? 0 : p.h + 1, vus: { ...p.vus } };
  const cle = clePosition(q);
  q.vus[cle] = (q.vus[cle] || 0) + 1;
  return q;
}

// Le matériel suffit-il encore à mater ? (roi contre roi, roi et une pièce mineure contre roi : non)
function materielInsuffisant(b) {
  const reste = b.filter((x) => x !== '' && sorte(x) !== 'K');
  if (reste.length === 0) return true;
  return reste.length === 1 && ['F', 'C'].includes(sorte(reste[0]));
}

// La fin de la partie, ou null : { fin: 'mat' | 'pat' | 'cinquante' | 'repetition' | 'materiel', gagnant? ('b' | 'n') }.
export function finDePartie(p) {
  if (coupsLegaux(p).length === 0) return enEchec(p) ? { fin: 'mat', gagnant: autre(p.t) } : { fin: 'pat' };
  if (p.h >= 100) return { fin: 'cinquante' };
  if ((p.vus[clePosition(p)] || 0) >= 3) return { fin: 'repetition' };
  if (materielInsuffisant(p.b)) return { fin: 'materiel' };
  return null;
}

// La place des pièces : avancer les pions, centraliser cavaliers et fous ; le roi à l'abri tant qu'il y a des dames.
function bonusPlace(x, i) {
  const r = Math.floor(i / 8),
    c = i % 8;
  const rr = blanche(x) ? r : 7 - r; // (0 : la rangée la plus loin du camp)
  const centre = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
  switch (sorte(x)) {
    case 'P':
      return (6 - rr) * 6 + (c >= 2 && c <= 5 ? 4 : 0) * (6 - rr > 1 ? 1 : 0);
    case 'C':
      return centre * 10 - 10;
    case 'F':
      return centre * 6;
    case 'T':
      return rr === 1 ? 10 : 0;
    case 'D':
      return centre * 2;
    default:
      return rr === 7 && (c <= 2 || c >= 6) ? 15 : rr === 7 ? 0 : -10;
  }
}

// L'évaluation, du point de vue du camp au trait.
function evalue(p) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const x = p.b[i];
    if (x === '') continue;
    const v = VALEUR[sorte(x)] + bonusPlace(x, i);
    s += blanche(x) ? v : -v;
  }
  return p.t === 'b' ? s : -s;
}

// Les coups dans un bon ordre : d'abord les prises (la plus grosse pièce prise par la plus petite), les promotions.
function ordonne(p, coups) {
  const note = (m) => {
    const prise = m.ep ? 'P' : p.b[m.a];
    return (
      (prise ? 10 * VALEUR[sorte(prise)] - VALEUR[sorte(p.b[m.de])] / 10 + 1000 : 0) + (m.promo ? VALEUR[m.promo] : 0)
    );
  };
  return coups
    .map((m) => [note(m), m])
    .sort((a, b) => b[0] - a[0])
    .map((x) => x[1]);
}

// Une position légère pour la recherche (sans la mémoire des répétitions).
function avance(p, m) {
  const q = jouer({ ...p, vus: {} }, m);
  q.vus = {};
  return q;
}

function calme(p, alpha0, beta, prof, compte) {
  let alpha = alpha0;
  compte.n++;
  const debout = evalue(p);
  if (debout >= beta) return beta;
  if (debout > alpha) alpha = debout;
  if (prof <= 0) return alpha;
  const prises = ordonne(
    p,
    coupsBruts(p).filter((m) => (p.b[m.a] !== '' || m.ep || m.promo) && roiSauf(p, m)),
  );
  for (const m of prises) {
    const v = -calme(avance(p, m), -beta, -alpha, prof - 1, compte);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

function cherche(p, prof, alpha0, beta, ply, compte) {
  let alpha = alpha0;
  compte.n++;
  const coups = coupsLegaux(p);
  if (coups.length === 0) return enEchec(p) ? -MAT + ply : 0;
  if (p.h >= 100) return 0;
  if (prof <= 0) return calme(p, alpha, beta, 3, compte);
  for (const m of ordonne(p, coups)) {
    const v = -cherche(avance(p, m), prof - 1, -beta, -alpha, ply + 1, compte);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

// Le coup que joue l'adversaire. `reglage` : { profondeur, erreur (0 à 1 : la part de coups moins bons), ecart
// (jusqu'où, en centièmes de pion, un coup moins bon peut descendre) } ; `rng` : un tirage de 0 à 1 (Math.random
// à défaut). Rend null s'il n'y a plus de coup.
export function meilleurCoup(p, reglage = {}, rng = Math.random) {
  const coups = coupsLegaux(p);
  if (coups.length === 0) return null;
  const prof = Math.max(1, Math.min(4, Math.floor(reglage.profondeur || 1)));
  const compte = { n: 0 };
  const notes = [];
  const erreur = Math.max(0, Math.min(1, Number(reglage.erreur) || 0));
  const ecart = Number(reglage.ecart) || 150;
  // (la fenêtre de la racine : un coup qui ne peut pas finir à moins de `marge` du meilleur n'est pas compté au
  // plus juste ; la marge garde les coups proches, pour le hasard et pour les erreurs voulues)
  const marge = erreur > 0 ? ecart : 8;
  let meilleur = -MAT - 1;
  // (les répétitions : une position déjà vue deux fois vaut nulle, ce qui évite à l'adversaire de tourner en rond
  // quand il gagne et lui permet de chercher la nulle quand il perd)
  for (const m of ordonne(p, coups)) {
    const q = jouer(p, m);
    let v;
    if ((q.vus[clePosition(q)] || 0) >= 3) v = 0;
    else v = -cherche({ ...q, vus: {} }, prof - 1, -MAT - 1, -(meilleur - marge), 1, compte);
    if (v > meilleur) meilleur = v;
    notes.push([v + rng() * 4, m]);
  }
  notes.sort((a, b) => b[0] - a[0]);
  if (notes.length > 1 && rng() < erreur) {
    const pires = notes.filter(([v]) => v < notes[0][0] && v >= notes[0][0] - ecart && v > -MAT / 2);
    if (pires.length) return pires[Math.floor(rng() * pires.length)][1];
  }
  return notes[0][1];
}

// La notation d'un coup (pour le relevé de la partie) : « Cf3 », « exd5 », « O-O », « e8=D », « + » ou « # ».
export function notation(p, m) {
  if (m.roque) return m.roque === 'k' ? 'O-O' : 'O-O-O';
  const x = p.b[m.de];
  const nom = (i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  const prise = p.b[m.a] !== '' || m.ep;
  let s = sorte(x) === 'P' ? (prise ? nom(m.de)[0] : '') : sorte(x) === 'K' ? 'R' : sorte(x);
  if (sorte(x) !== 'P' && sorte(x) !== 'K') {
    const autres = coupsLegaux(p).filter((o) => o.a === m.a && o.de !== m.de && p.b[o.de] === x);
    if (autres.length) s += autres.some((o) => o.de % 8 === m.de % 8) ? nom(m.de)[1] : nom(m.de)[0];
  }
  s += (prise ? 'x' : '') + nom(m.a) + (m.promo ? `=${m.promo}` : '');
  const q = jouer(p, m);
  const f = finDePartie(q);
  return s + (f && f.fin === 'mat' ? '#' : enEchec(q) ? '+' : '');
}

// Une position depuis la notation FEN (les lettres anglaises : K Q R B N P) : pour les tests et les problèmes.
export function depuisFen(fen) {
  const [pieces, trait, roques, ep, demi] = fen.trim().split(/\s+/);
  const vers = { K: 'K', Q: 'D', R: 'T', B: 'F', N: 'C', P: 'P' };
  const b = [];
  for (const ch of pieces.replace(/\//g, '')) {
    if (/\d/.test(ch)) for (let k = 0; k < Number(ch); k++) b.push('');
    else {
      const s = vers[ch.toUpperCase()];
      b.push(ch === ch.toUpperCase() ? s : s.toLowerCase());
    }
  }
  const epi = !ep || ep === '-' ? -1 : (8 - Number(ep[1])) * 8 + 'abcdefgh'.indexOf(ep[0]);
  const p = {
    b,
    t: trait === 'b' ? 'n' : 'b',
    r: roques && roques !== '-' ? roques : '',
    ep: epi,
    h: Number(demi) || 0,
    vus: {},
  };
  p.vus[clePosition(p)] = 1;
  return p;
}
