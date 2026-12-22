// Les scores en ligne (l'ardoise des scores, js/ui/ardoise.js) : chaque compte publie ses points aux échecs et au
// billard (ceux de sa partie : des points à la manière d'un classement Elo, js/engine/jeux.js) ; l'ardoise montre les
// meilleurs joueurs en ligne à côté des villageois. Le prénom montré est celui du profil des amis (amis.mjs), jamais
// l'adresse e-mail. Rien d'autre n'est partagé.
// La table vit dans la base du Durable Object des comptes (comptes.mjs, Registre.scores).

export const SCORES = {
  JEUX: ['echecs', 'billard'],
  MIN: 0,                    // des points hors de [MIN, MAX] ne sont pas gardés
  MAX: 4000,
  TETE: 10,                  // les meilleurs montrés, par jeu
  JOURS: 60,                 // un compte qui n'a rien publié depuis : plus montré
};
const JOUR = 24 * 3600 * 1000;
const lignes = (r) => (r && typeof r.toArray === 'function' ? r.toArray() : Array.isArray(r) ? r : []);

export function creerTablesScores(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS scores (compte TEXT NOT NULL, jeu TEXT NOT NULL, points INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (compte, jeu))');
  sql.exec('CREATE INDEX IF NOT EXISTS scores_jeu ON scores (jeu, points)');
}

// Des points publiés, gardés s'ils sont un entier plausible ; null sinon (pas joué).
export function pointsPublies(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= SCORES.MIN && n <= SCORES.MAX ? n : null;
}

export class Scores {
  constructor(sql, maintenant = () => Date.now()) {
    this.sql = sql;
    this.maintenant = maintenant;
    creerTablesScores(sql);
  }

  tous(q, ...v) { return lignes(this.sql.exec(q, ...v)); }
  faire(q, ...v) { lignes(this.sql.exec(q, ...v)); }

  // `compte` publie ses points ({ echecs, billard } : un nombre, ou null s'il n'y a pas joué).
  publier(compte, b = {}) {
    const t = this.maintenant();
    for (const jeu of SCORES.JEUX) {
      const p = pointsPublies(b && b[jeu]);
      if (p === null) this.faire('DELETE FROM scores WHERE compte = ? AND jeu = ?', compte, jeu);
      else this.faire('INSERT INTO scores (compte, jeu, points, ts) VALUES (?, ?, ?, ?) ON CONFLICT (compte, jeu) DO UPDATE SET points = excluded.points, ts = excluded.ts', compte, jeu, p, t);
    }
  }

  // Les meilleurs de chaque jeu, vus par `compte` : { echecs: [{ prenom, points }], billard: … } (sans lui-même :
  // l'ardoise le montre d'après sa partie), et son rang parmi les joueurs en ligne ({ echecs: n | null, … }).
  vue(compte) {
    const depuis = this.maintenant() - SCORES.JOURS * JOUR;
    const r = { ok: true, rang: {} };
    for (const jeu of SCORES.JEUX) {
      r[jeu] = this.tous('SELECT s.points, COALESCE(p.prenom, \'Voisin\') AS prenom FROM scores s LEFT JOIN profils p ON p.compte = s.compte WHERE s.jeu = ? AND s.ts >= ? AND s.compte != ? ORDER BY s.points DESC, s.ts ASC LIMIT ?', jeu, depuis, compte, SCORES.TETE)
        .map((x) => ({ prenom: x.prenom, points: x.points }));
      const moi = this.tous('SELECT points FROM scores WHERE compte = ? AND jeu = ?', compte, jeu)[0];
      r.rang[jeu] = moi ? this.tous('SELECT COUNT(*) AS n FROM scores WHERE jeu = ? AND ts >= ? AND points > ?', jeu, depuis, moi.points)[0].n + 1 : null;
    }
    return r;
  }

  // La suppression d'un compte : ses scores aussi.
  oublier(compte) { this.faire('DELETE FROM scores WHERE compte = ?', compte); }
}

// La route /compte/scores (connecté seulement) : POST { echecs, billard } publie et rend la vue ; GET rend la vue.
export function routeScores(request, scores, compte, corps) {
  if (request.method === 'POST') scores.publier(compte.id, corps || {});
  else if (request.method !== 'GET') return { statut: 405, corps: { ok: false, erreur: 'méthode' } };
  return { statut: 200, corps: scores.vue(compte.id) };
}
