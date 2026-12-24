// Pour les tests : l'encyclopédie complète, l'index (js/encyclopedie.generated.js) et le texte des pages
// (assets/encyclopedie.json), posé comme le livre le fait à sa première ouverture (js/ui/encyclopedie.js).
import { readFileSync } from 'node:fs';
import { poserTextesEncyclopedie } from '../../js/engine/encyclopedie.js';

export { ENCYCLOPEDIE } from '../../js/encyclopedie.generated.js';

poserTextesEncyclopedie(JSON.parse(readFileSync(new URL('../../assets/encyclopedie.json', import.meta.url), 'utf8')));
