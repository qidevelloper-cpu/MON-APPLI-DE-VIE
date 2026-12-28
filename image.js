// Image d'un objectif ou d'une page : en couverture, ou en fond de page.
// Champ « image » : { id, place, y, voile }. L'image est une fiche « photo ».
// Appli installée : une copie légère est dans la fiche, pour suivre le compte Google. Sinon, elle suit le chemin des photos.
const IMAGE_COTE = 1100,
  IMAGE_POIDS = 110000, // caractères : reste loin de la limite d'une fiche et de la réserve du téléphone
  IMAGES_MAX = 20,
  VOILE = { min: 60, max: 92, v: 75 }; // sous 60, le texte se lit mal sur une image claire
const borne = (n, a, b, sinon) => (Number.isFinite(+n) ? Math.min(b, Math.max(a, Math.round(+n))) : sinon);
function sourceImage(x) {
  const p = x && x.image && Stock.E[x.image.id];
  if (!p) return '';
  if (p.data) return /^data:image\/jpeg;base64,[\w+/=]+$/.test(p.data) ? p.data : '';
  return sourceSon(x.image.id) || '';
}
const baliseImage = x => {
  const s = sourceImage(x);
  return s ? `<img src="${h(s)}" alt="" data-img style="object-position:50% ${borne(x.image.y, 0, 100, 50)}%">` : '';
};
const enFond = x => !!x.image && x.image.place === 'fond';
const couvImage = x => (enFond(x) ? '' : baliseImage(x));
function fondImage(x) {
  const i = enFond(x) && baliseImage(x);
  return i
    ? `<div class="fondi" aria-hidden="true">${i}<i style="opacity:${borne(x.image.voile, VOILE.min, VOILE.max, VOILE.v) / 100}"></i></div>`
    : '';
}
const boutonImage = id => `<button class="bt vide bimg" ${act('monImage', id)}>${ico('camera', 18)}Image</button>`;

async function copieLegere(fichier) {
  const im = await createImageBitmap(fichier, { imageOrientation: 'from-image' }),
    c = document.createElement('canvas');
  let data = '';
  for (const [cote, q] of [
    [IMAGE_COTE, 0.72],
    [900, 0.62],
    [720, 0.55],
    [540, 0.5],
  ]) {
    const e = Math.min(1, cote / Math.max(im.width, im.height));
    c.width = Math.max(1, Math.round(im.width * e));
    c.height = Math.max(1, Math.round(im.height * e));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; // une image transparente deviendrait noire
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(im, 0, 0, c.width, c.height);
    data = c.toDataURL('image/jpeg', q);
    if (data.length <= IMAGE_POIDS) break;
  }
  im.close();
  if (!data.startsWith('data:image/jpeg')) throw Error('image illisible');
  return data;
}
const garderImage = async f =>
  window.SEULE ? Stock.ajouter('photo', { date: auj(), data: await copieLegere(f) }) : garderPhoto(await reduirePhoto(f));
async function recevoirImage(champ) {
  const f = champ.files[0],
    id = champ.dataset.image;
  champ.value = '';
  if (!f || !Stock.E[id]) return;
  const av = Stock.E[id].image || null;
  if (!av && Object.values(Stock.E).filter(x => x.image).length >= IMAGES_MAX)
    return avis(`Tu as déjà ${IMAGES_MAX} images. Enlève-en une avant.`);
  let photo;
  try {
    photo = await garderImage(f);
  } catch {
    return avis('Cette image ne s’ouvre pas. Choisis une photo JPG ou PNG.');
  }
  Stock.mettre(id, { image: { place: placeChoisie, y: 50, voile: VOILE.v, ...av, id: photo } });
  if (av) oterPhotoSeule(av.id);
  rendre(true);
  ActionsImage.monImage(id);
}

let placeChoisie = 'couv';
const reglette = (id, nom, champ, v, [a, b], [min, max]) =>
  `<label for="r-${champ}">${nom}</label><div class="regl"><span>${a}</span><input type="range" id="r-${champ}" data-regle="${h(id)}" data-champ="${champ}" min="${min}" max="${max}" value="${v}"><span>${b}</span></div>`;
const ActionsImage = {
  monImage(id) {
    const x = Stock.E[id],
      i = x.image,
      place = i ? i.place : placeChoisie,
      choix = (p, nom) =>
        `<button type="button" ${act('placeImage', id, p)} aria-pressed="${place === p}"><span class="mini m-${p}"><i>${baliseImage(x)}</i><u></u><u></u><u></u></span>${nom}</button>`;
    ouvrirFeuille({
      titre: 'Mon image',
      ok: '',
      champs: [],
      extra: `<p class="question" id="q-place">Où la mettre ?</p><div class="posi" role="group" aria-labelledby="q-place">${choix('couv', 'En couverture')}${choix('fond', 'En fond de page')}</div>
<label class="tuile gros" ${i ? 'data-ton="v"' : ''}>${ico('camera', 20)}${i ? 'Changer la photo' : 'Choisir une photo'}<input type="file" accept="image/*" data-image="${h(id)}"></label>${
        i
          ? reglette(id, 'Cadrage', 'y', borne(i.y, 0, 100, 50), ['Haut', 'Bas'], [0, 100]) +
            (place === 'fond'
              ? reglette(
                  id,
                  'Voile, pour bien lire le texte',
                  'voile',
                  borne(i.voile, VOILE.min, VOILE.max, VOILE.v),
                  ['Léger', 'Fort'],
                  [VOILE.min, VOILE.max],
                )
              : '') +
            `<button type="button" class="gros clair alerte" ${act('oterImage', id)}>${ico('trash-2')}Enlever l’image</button>`
          : ''
      }`,
    });
  },
  placeImage(id, p) {
    placeChoisie = p;
    const i = Stock.E[id].image;
    if (i) Stock.mettre(id, { image: { ...i, place: p } });
    rendre(true);
    ActionsImage.monImage(id);
  },
  oterImage(id) {
    const i = Stock.E[id].image;
    rappelFeuille();
    Stock.mettre(id, { image: null });
    rendre(true);
    avis('Image enlevée', () => Stock.mettre(id, { image: i }));
    oterPhotoSeule(i.id);
  },
};
document.addEventListener('change', e => {
  const c = e.target;
  if (c.matches('input[data-image]')) recevoirImage(c);
  if (!c.matches('input[data-regle]')) return;
  const { regle: id, champ } = c.dataset,
    x = Stock.E[id];
  if (!x || !x.image) return;
  Stock.mettre(id, { image: { ...x.image, [champ]: +c.value } });
  rendre(true);
});
// Pendant le glissement, l'image bouge tout de suite ; le réglage est gardé au lâcher.
document.addEventListener('input', e => {
  const { champ } = e.target.dataset;
  if (!e.target.matches('input[data-regle]')) return;
  if (champ === 'voile') for (const i of document.querySelectorAll('.fondi>i')) i.style.opacity = e.target.value / 100;
  else
    for (const i of document.querySelectorAll('.hero img[data-img],.fondi img,.mini img'))
      i.style.objectPosition = `50% ${e.target.value}%`;
});
// Image pas encore arrivée sur cet appareil : la page s'affiche sans elle.
document.addEventListener(
  'error',
  e => {
    if (e.target.matches && e.target.matches('img[data-img]')) e.target.remove();
  },
  true,
);
