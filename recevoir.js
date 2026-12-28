// Recevoir un projet et ses tâches par un lien préparé dans la conversation : #recevoir-<données>.
// Rien n'est ajouté sans l'accord de la personne. Le même lien ouvert deux fois ne crée pas de doublon.
const TACHES_MAX = 40;

// Le lien contient du JSON en base64url : { id, nom, k, taches: [{ titre, min, date, heure, limite… }] }.
function lireLien(code) {
  try {
    const octets = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const x = JSON.parse(new TextDecoder().decode(octets));
    if (!/^[a-z0-9-]{3,40}$/.test(x.id) || typeof x.nom !== 'string' || !Array.isArray(x.taches)) return null;
    const k = OBJECTIFS.some(o => o.k === x.k) ? x.k : '';
    const taches = x.taches.slice(0, TACHES_MAX).map((t, i) => tacheRecue(t, k, `tache-lien-${x.id}-${i}`));
    const nom = x.nom.trim().slice(0, 80);
    return nom && taches.some(Boolean) ? { id: 'projet-lien-' + x.id, nom, k, taches: taches.filter(Boolean) } : null;
  } catch {
    return null; // lien coupé ou abîmé : l'écran l'explique
  }
}
function tacheRecue(t, k, id) {
  const p = propreTache(t, auj());
  if (!p) return null;
  // Sans jour dit, la tâche reste sans date : elle attend dans « Planifier », pas dans la journée.
  const sansDate = !t.date || t.date !== p.date;
  return {
    ...p,
    id,
    k: p.k || k || null,
    date: sansDate ? '' : p.date,
    important: p.important ?? true,
    urgent: p.urgent ?? (p.limite ? null : false),
  };
}
const quandRecue = t =>
  [
    t.date ? `${majuscule(dateCourte(t.date, auj()))}${t.heure ? ' à ' + t.heure : ''}` : 'Sans date',
    duree(t.min),
    t.limite ? `limite ${dansJours(t.limite)}` : '',
  ]
    .filter(Boolean)
    .join(', ');

Ecrans.recevoir = function (code) {
  const r = lireLien(code);
  if (!r)
    return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Lien incomplet</h1>
<p class="intro">Ce lien est coupé ou abîmé. Demande-en un nouveau dans la conversation.</p>`;
  const deja = !!Stock.E[r.id],
    n = pluriel(r.taches.length, 'tâche', 'tâches');
  const liste = r.taches
    .map(t => `<div class="li">${icone(t.k)}<span class="g"><strong>${h(t.titre)}</strong><small>${h(quandRecue(t))}</small></span></div>`)
    .join('');
  return `${retour('aujourdhui', 'Aujourd’hui')}<h1>${h(r.nom)}</h1>
<p class="intro">${deja ? 'Cet objectif est déjà dans ton appli.' : `Un objectif et ${n}, préparés dans ta conversation avec Claude.`}</p>
<div class="liste">${liste}</div>
<button class="gros" ${act('recevoir', code)}>${ico('check')}${deja ? 'Mettre les dates à jour' : 'Tout ajouter'}</button>
${deja ? `<a class="b gros second" href="#projet-${r.id}">Ouvrir l’objectif</a>` : '<p class="intro">Tu pourras tout changer après.</p>'}`;
};

const champsRecus = (t, projet, cree) => ({
  ...{ type: 'tache', titre: t.titre, k: t.k, min: t.min, siPossible: t.siPossible, statut: 'afaire', projet },
  ...{ date: t.date, heure: t.heure, limite: t.limite, avant: t.avant, important: t.important, urgent: t.urgent },
  // Dans un projet, la plus récente passe en premier : la première tâche reçoit l'heure la plus tardive.
  cree: new Date(cree).toISOString(),
});
const ActionsRecevoir = {
  recevoir(code) {
    const r = lireLien(code);
    if (!r) return;
    const projet = Stock.E[r.id],
      connues = (projet && projet.recues) || [],
      nouvelles = r.taches.filter(t => !connues.includes(t.id));
    // Une tâche que la personne a supprimée ne revient pas ; une tâche faite ne bouge pas.
    const gardees = r.taches.filter(t => connues.includes(t.id) && Stock.E[t.id] && !Stock.E[t.id].fait);
    if (!projet) Stock.mettre(r.id, { type: 'projet', cree: new Date().toISOString(), nom: r.nom, k: r.k, lien: '', vu: auj() });
    Stock.mettre(r.id, { recues: [...connues, ...nouvelles.map(t => t.id)] });
    const depart = Date.now();
    nouvelles.forEach((t, i) => Stock.mettre(t.id, champsRecus(t, r.id, depart - i * 1000)));
    gardees.forEach(t => Stock.mettre(t.id, { date: t.date, heure: t.heure, limite: t.limite, avant: t.avant }));
    etatVu = 'afaire';
    aller('projet-' + r.id);
    if (projet) return avis('Dates mises à jour');
    avis(`${r.nom} : ${pluriel(nouvelles.length, 'tâche ajoutée', 'tâches ajoutées')}`, () => {
      [r.id, ...nouvelles.map(t => t.id)].forEach(id => Stock.supprimer(id));
      aller('projets');
    });
  },
};
