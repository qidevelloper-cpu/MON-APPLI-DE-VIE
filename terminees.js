// Les tâches terminées, rangées jour par jour.
const JOURS_PAR_PAGE = 14;
const vuTerminees = { sorte: 'tout', jours: JOURS_PAR_PAGE };
const SORTES_TERMINEES = { tout: 'Toutes', occ: 'Obligatoires', plus: 'Ajoutées' };

// Une case cochée plus tard pour un jour passé n'a pas d'heure ce jour-là.
function heureCochee(x) {
  const d = new Date(x.fait);
  return versTexte(d) === x.jour ? `, cochée à ${enHeure(d.getHours() * 60 + d.getMinutes())}` : '';
}
const ligneTerminee = x => {
  const occ = x.sorte === 'occ',
    texte = `<strong>${h(x.titre)}</strong><small>${occ ? 'Obligatoire' : 'Ajoutée'}${heureCochee(x)}</small>`;
  return `<div class="tf" ${ton(x)}><button class="cocher" ${act('decocher', x.id)} aria-pressed="true" aria-label="${h(x.titre)} : fait. Remettre à faire"><i>${ico(
    'check',
    17,
    3.4,
  )}</i></button>${occ ? `<span class="g">${texte}</span>` : `<button class="g" ${act('detail', x.id)}>${texte}</button>`}</div>`;
};
const blocTermine = ([jour, l]) =>
  `<section class="jt"><header><h2>${majuscule(dateCourte(jour, auj()))}</h2><span>${pluriel(l.length, 'terminée', 'terminées')}</span></header>${l
    .map(ligneTerminee)
    .join('')}</section>`;

Ecrans.terminees = function () {
  const { sorte, jours } = vuTerminees,
    tout = terminees(Stock.E, sorte),
    reste = tout.length - jours;
  const vide =
    sorte === 'tout'
      ? 'Rien de terminé pour l’instant. Coche une tâche, elle arrivera ici.'
      : 'Rien de terminé dans cette liste pour l’instant.';
  return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Tâches terminées</h1>
<div class="puces" role="group" aria-label="Quelles tâches ?">${Object.entries(SORTES_TERMINEES)
    .map(([k, n]) => `<button ${act('sorteTerminees', k)} aria-pressed="${k === sorte}">${n}</button>`)
    .join('')}</div>
${tout.slice(0, jours).map(blocTermine).join('') || `<p class="vide">${vide}</p>`}
${reste > 0 ? `<button class="gros second" ${act('plusTerminees')}>Voir les jours d’avant</button>` : ''}`;
};
const lienTerminees = () =>
  `<a class="b versfin" href="#terminees">${ico('square-check', 24)}<span class="g"><strong>Tâches terminées</strong><small>Rangées jour par jour</small></span>${ico('chevron-right')}</a>`;

const ActionsTerminees = {
  sorteTerminees(k) {
    Object.assign(vuTerminees, { sorte: k, jours: JOURS_PAR_PAGE });
    rendre(true);
  },
  plusTerminees() {
    vuTerminees.jours += JOURS_PAR_PAGE;
    rendre(true);
  },
  // Cochée par erreur : elle redevient à faire, avec retour possible.
  decocher(id) {
    if (!peutCocher(id)) return;
    const [d, k] = id.split('/');
    let remettre;
    if (k) {
      const { fait, min, titre } = Stock.E['jour-' + d].occ[k];
      remettre = () => Stock.mettre('jour-' + d, { occ: { [k]: { fait, min: min ?? null, titre: titre ?? null } } });
    } else {
      const { fait, faitLe, statut } = Stock.E[id];
      remettre = () => Stock.mettre(id, { fait, faitLe, statut: statut || 'fait' });
    }
    valider(id, false);
    avis('Remise à faire', remettre);
  },
};
