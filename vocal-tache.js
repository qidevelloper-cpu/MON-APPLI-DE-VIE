// Un vocal gardé en son peut devenir une tâche : un titre, un jour, une heure, et le son à écouter.
const ecouteEnCours = { id: '', audio: null }; // le vocal qu'on écoute, un seul à la fois

// Adresse du son : sur cet écran s'il vient d'être fait, sinon dans la réserve de l'appli.
function sourceSon(id) {
  const l = sonsLocaux.get(id),
    v = Stock.E[id] || {};
  return l ? l.url : /^[\w-]{8,64}$/.test(v.son || '') ? '/_blob/' + v.son : '';
}
const dedansEcoute = id =>
  `${ico(ecouteEnCours.id === id ? 'pause' : 'play', 18)}<span>${ecouteEnCours.id === id ? 'Arrêter' : 'Écouter'} ${minSec((Stock.E[id] || {}).duree || 0)}</span>`;
const dedansRond = id => ico(ecouteEnCours.id === id ? 'pause' : 'play', 20);
// Rien à montrer si la tâche n'a pas de vocal, ou si le vocal a été supprimé.
const boutonVocal = x =>
  x.vocal && Stock.E[x.vocal]
    ? `<button type="button" class="ecoute" ${act('ecouter', x.vocal)} aria-label="Écouter le vocal : ${h(x.titre)}">${dedansEcoute(x.vocal)}</button>`
    : '';
const majEcoute = () =>
  document.querySelectorAll('[data-a=ecouter]').forEach(b => {
    b.innerHTML = b.classList.contains('rl') ? dedansRond(b.dataset.v) : dedansEcoute(b.dataset.v);
  });
function arreterEcoute() {
  if (ecouteEnCours.audio) ecouteEnCours.audio.pause();
  ecouteEnCours.id = '';
  ecouteEnCours.audio = null;
  majEcoute();
}
const sonAbsent = () =>
  avis(
    window.SEULE
      ? 'Le son n’est pas sur cet appareil. Écoute-le sur celui où tu l’as enregistré.'
      : 'Le son ne s’ouvre pas. Réessaie avec internet.',
    () => {},
    'Compris',
  );

const vocauxRecents = garde =>
  tri(parType(Stock.E, 'vocal'))
    .filter((v, i) => i < 30 || v.id === garde)
    .map(v => [v.id, `${v.titre} (${minSec(v.duree || 0)})`]);
// Dans la fiche d'une tâche : choisir un vocal déjà enregistré.
const champVocal = t => {
  const l = vocauxRecents(t.vocal);
  return l.length
    ? [{ id: 'vocal', nom: 'Vocal à écouter (facultatif)', type: 'choix', choix: [['', 'Aucun'], ...l], v: t.vocal || '' }]
    : [];
};
const tachesDuVocal = id => parType(Stock.E, 'tache').filter(t => t.vocal === id);
const lignesDuVocal = id => {
  const l = tachesDuVocal(id);
  return l.length
    ? `<h3>Dans tes tâches</h3><div class="liste">${l
        .map(t => ligne({ k: t.k, t: t.titre, s: t.fait ? 'Faite' : quandTache(t) || 'Sans jour', a: 'detail', v: t.id }))
        .join('')}</div>`
    : '';
};
// Sur la page d'un vocal : l'ajouter à la journée en un geste, ou choisir un autre moment.
const ajouterVocal = id =>
  `${
    tachesDuVocal(id).some(t => !t.fait && t.date === auj())
      ? ''
      : `<button class="gros" ${act('vocalAuj', id)}>${ico('plus')}Ajouter à aujourd’hui</button>`
  }<button class="gros second" ${act('tacheVocale', id)}>${ico('calendar-days')}Choisir le jour et l’heure</button>`;
const nomDuVocal = v => (v.titreAuto && !v.texte ? v.titre.replace('Enregistrement', 'Vocal') : v.titre);
const boutonTacheVocale = () =>
  enreg || sansMicroIci() || !window.MediaRecorder ? '' : `<button ${act('vocalPlus', 'tache')}>${ico('mic', 19)}Tâche en vocal</button>`;

// Montrer la tâche qu'on vient d'ajouter, à sa place.
function voirAjoutees(d) {
  jourChoisi = d;
  listeJour = 'plus';
  if (d !== auj() && vueJour() === 'matrice') regler({ vueJour: 'details' });
  aller('aujourdhui');
}
const ActionsVocal = {
  async ecouter(id) {
    if (ecouteEnCours.id === id) return arreterEcoute();
    arreterEcoute();
    const src = sourceSon(id);
    if (!src) return sonAbsent();
    const a = new Audio(src);
    Object.assign(ecouteEnCours, { id, audio: a });
    a.onended = arreterEcoute;
    majEcoute();
    try {
      await a.play();
    } catch {
      // Un autre vocal a pu être lancé entre-temps : dans ce cas, il n'y a rien à dire.
      if (ecouteEnCours.audio !== a) return;
      arreterEcoute();
      sonAbsent();
    }
  },
  // Rien à remplir : la tâche va dans « Ajoutées » aujourd'hui, avec le son. Le titre se change plus tard.
  vocalAuj(id) {
    garderTexte();
    const v = Stock.E[id],
      t = creerTache({ titre: nomDuVocal(v), k: v.k, min: 15, vocal: id });
    voirAjoutees(auj());
    avis('Ajouté à aujourd’hui', () => Stock.supprimer(t));
  },
  tacheVocale(id) {
    garderTexte();
    const v = Stock.E[id];
    const t = { titre: v.titreAuto && !v.texte ? '' : v.titre, k: v.k, date: jourChoisi > auj() ? jourChoisi : auj(), min: 30, vocal: id };
    const C = champsTache(t),
      dabord = ['titre', 'date', 'heure', 'min'];
    ouvrirFeuille(
      {
        titre: 'Tâche en vocal',
        ok: 'Ajouter la tâche',
        debut: `<p class="intro">Un titre court suffit, ou aucun. Le son reste avec la tâche.</p>${boutonVocal({ vocal: id, titre: v.titre })}`,
        champs: [
          ...dabord.map(c => ({ ...C.find(x => x.id === c), ...(c === 'titre' ? { requis: false, ex: nomDuVocal(v) } : {}) })),
          ...C.filter(x => !dabord.includes(x.id) && x.id !== 'vocal'),
        ],
        suivi: suivreCase,
      },
      r => {
        const titre = r.titre || nomDuVocal(v);
        creerTache({ ...r, titre, vocal: id });
        Stock.mettre(id, { titre, titreAuto: !r.titre && v.titreAuto, ...(r.k ? { k: r.k } : {}) });
        voirAjoutees(r.date || auj());
        avis('Tâche ajoutée, avec ton vocal');
      },
    );
  },
};
