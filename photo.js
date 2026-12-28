// Tâche sur papier : la photo est gardée avec la tâche, visible dans la journée et la matrice, et s'ouvre en grand.
// Elle suit le même chemin que les sons (sonsLocaux, envoyerSon) : fiche « photo », champ « son » = adresse du fichier.
const PHOTO_COTE = 1600, // assez grand pour relire une écriture à la main
  PHOTO_QUALITE = 0.82;

async function reduirePhoto(fichier) {
  const im = await createImageBitmap(fichier, { imageOrientation: 'from-image' }),
    e = Math.min(1, PHOTO_COTE / Math.max(im.width, im.height)),
    c = document.createElement('canvas');
  c.width = Math.round(im.width * e);
  c.height = Math.round(im.height * e);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  im.close();
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', PHOTO_QUALITE));
  if (!b) throw Error('photo illisible');
  return b;
}
function garderPhoto(blob) {
  const id = Stock.ajouter('photo', { date: auj() });
  sonsLocaux.set(id, { blob, url: URL.createObjectURL(blob), etat: 'local' });
  envoyerSon(id).then(() => {
    if ((sonsLocaux.get(id) || {}).etat === 'erreur')
      avis('La photo n’est pas encore gardée. Laisse l’appli ouverte.', () => envoyerSon(id), 'Réessayer');
  });
  return id;
}
const boutonPhoto = x =>
  x.photo && Stock.E[x.photo]
    ? `<button type="button" class="vignette" ${act('voirPhoto', x.photo, x.titre)} aria-label="Voir la photo : ${h(x.titre)}"><img src="${h(sourceSon(x.photo))}" alt="" data-ph></button>`
    : '';
// Appareil photo ou galerie : le téléphone propose les deux.
const choisirPhoto = (texte, tache = '', classe = '') =>
  `<label class="tuile ${classe}">${ico('camera', classe ? 19 : 24)}${texte}<input type="file" accept="image/*" data-photo="${h(tache)}"></label>`;

const PLACES = [
  ['auj', 'Ajoutées aujourd’hui'],
  ['demain', 'Demain'],
  ['jour', 'Un autre jour'],
  ['faire', 'Matrice : Faire'],
  ['planifier', 'Matrice : Planifier'],
  ['expedier', 'Matrice : Expédier'],
  ['laisser', 'Matrice : Laisser'],
];
const placesPhoto = () => [...PLACES, ...parType(Stock.E, 'projet').map(p => ['projet:' + p.id, 'Objectif : ' + p.nom])];
// Ce que la place choisie change dans la tâche.
function placer(r) {
  if (r.ou.startsWith('projet:')) return { projet: r.ou.slice(7), date: '' };
  if (r.ou === 'demain') return { date: plusJours(auj(), 1) };
  if (r.ou === 'jour') return { date: r.date || auj() };
  if (!CASES[r.ou]) return { date: auj() };
  const urgent = ['faire', 'expedier'].includes(r.ou);
  return { important: ['faire', 'planifier'].includes(r.ou), urgent, date: urgent ? auj() : '' };
}
function montrerPlace(ou, t) {
  if (t.projet) {
    etatVu = 'afaire';
    return aller('projet-' + t.projet);
  }
  if (!CASES[ou]) return voirAjoutees(t.date);
  ActionsJour.ouvrirMatrice();
}
function fichePhoto(blob) {
  const d = new Date(),
    url = URL.createObjectURL(blob),
    nom = `Photo de ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`;
  ouvrirFeuille(
    {
      titre: 'Tâche en photo',
      ok: 'Ajouter la tâche',
      debut: `<img class="apercu" src="${url}" alt="Ta photo">`,
      champs: [
        { id: 'ou', nom: 'Où la mettre ?', type: 'choix', v: 'auj', choix: placesPhoto() },
        { id: 'date', nom: 'Quel jour ?', type: 'date', v: plusJours(auj(), 2) },
        { id: 'titre', nom: 'Titre (facultatif)', ex: nom },
        { id: 'heure', nom: 'À quelle heure ? (facultatif)', type: 'time' },
        { id: 'min', nom: 'Combien de temps ?', type: 'duree', v: 30 },
      ],
      suivi: (F, r) => {
        F.querySelector('[for=f-date]').hidden = r.ou !== 'jour';
      },
    },
    r => {
      const t = placer(r);
      creerTache({ titre: r.titre || nom, heure: r.heure, min: r.min, photo: garderPhoto(blob), ...t }, t);
      montrerPlace(r.ou, t);
      avis('Tâche ajoutée, avec ta photo');
    },
  );
}
// Sans tâche qui l'utilise, la photo quitte la réserve ; le délai laisse le temps de toucher « Annuler ».
function oterPhotoSeule(id) {
  setTimeout(() => {
    const p = Stock.E[id];
    if (!p || parType(Stock.E, 'tache').some(t => t.photo === id)) return;
    if (Object.values(Stock.E).some(x => x.image && x.image.id === id)) return;
    Stock.supprimer(id);
    const l = sonsLocaux.get(id);
    if (l) URL.revokeObjectURL(l.url);
    sonsLocaux.delete(id);
    if (p.son && coffre) coffre.delete(p.son).catch(() => {}); // au pire, le fichier reste sans être montré
  }, 7000);
}
async function recevoirPhoto(champ) {
  const f = champ.files[0],
    tache = champ.dataset.photo;
  champ.value = '';
  if (!f) return;
  let b;
  try {
    b = await reduirePhoto(f);
  } catch {
    return avis('Cette image ne s’ouvre pas. Choisis une photo JPG ou PNG.');
  }
  if (!tache) return fichePhoto(b);
  const avant = Stock.E[tache].photo;
  Stock.mettre(tache, { photo: garderPhoto(b) });
  if (avant) oterPhotoSeule(avant);
  const z = document.querySelector('#f-photo');
  if (z) z.innerHTML = boutonPhoto(Stock.E[tache]);
  rendre(true);
  avis('Photo ajoutée à la tâche');
}

function fermerPhoto() {
  const d = document.querySelector('#grande');
  if (d) d.remove();
}
const ActionsPhoto = {
  // Une fenêtre du navigateur : elle garde le doigt et le clavier dedans, et « Échap » la ferme.
  voirPhoto(id, titre) {
    fermerPhoto();
    const d = document.createElement('dialog');
    d.id = 'grande';
    d.setAttribute('aria-label', 'Photo : ' + titre);
    d.innerHTML = `<div class="barreph"><button class="bt vide" data-ph-zoom>${ico('search', 18)}Agrandir</button><button class="bt" data-ph-fermer>Fermer</button></div><div class="zoneph"><img src="${h(sourceSon(id))}" alt="${h(titre)}"></div>`;
    d.addEventListener('close', fermerPhoto);
    d.querySelector('[data-ph-fermer]').onclick = fermerPhoto;
    d.querySelector('[data-ph-zoom]').onclick = e => {
      const g = d.classList.toggle('zoom');
      e.currentTarget.lastChild.data = g ? 'Réduire' : 'Agrandir';
    };
    d.querySelector('img').onerror = () => {
      fermerPhoto();
      photoAbsente();
    };
    document.body.append(d);
    d.showModal();
  },
};
const photoAbsente = () =>
  avis(
    window.SEULE
      ? 'La photo est sur l’appareil où tu l’as prise. Ouvre l’appli là-bas.'
      : 'La photo ne s’ouvre pas. Réessaie avec internet.',
    () => {},
    'Compris',
  );
addEventListener('hashchange', fermerPhoto);
document.addEventListener('change', e => {
  if (e.target.matches('input[data-photo]')) recevoirPhoto(e.target);
});
// Une image absente laisse un mot clair à la place d'un cadre vide. « error » ne remonte pas : on l'écoute à la descente.
document.addEventListener(
  'error',
  e => {
    if (e.target.matches && e.target.matches('img[data-ph]'))
      e.target.parentNode.innerHTML = `${ico('camera', 18)}<span>Photo ailleurs</span>`;
  },
  true,
);
