// Les chronos des tests : une durée mesurée, comparée à son seuil.
//
// Une durée dépend de la machine et de ce qui tourne à côté (les tests se jouent en groupes parallèles,
// tests/run-tests.mjs). Dans npm test et en intégration continue, un chrono ne fait donc échouer que s'il dépasse
// MARGE fois son seuil : une vraie régression (un calcul refait à chaque case, une boucle de trop), pas une machine
// chargée. Le seuil exact se vérifie à part, au calme : npm run perf (node tests/run-tests.mjs --chronos, qui ne
// joue que les fichiers qui importent ce module, avec TESTS_CHRONOS=1).

export const MARGE = 3;
export const CHRONOS_EXACTS = process.env.TESTS_CHRONOS === '1';

// `ms` mesurées sous `seuil` ms (× MARGE hors de npm run perf), sinon une erreur qui dit `quoi`.
export function sousLeSeuil(ms, seuil, quoi = '') {
  const borne = CHRONOS_EXACTS ? seuil : seuil * MARGE;
  if (!(ms < borne)) {
    const detail = CHRONOS_EXACTS ? `seuil ${seuil} ms` : `seuil ${seuil} ms, ×${MARGE} hors de npm run perf`;
    throw new Error(`${quoi ? `${quoi} : ` : ''}${ms.toFixed(2)} ms (${detail})`);
  }
}
