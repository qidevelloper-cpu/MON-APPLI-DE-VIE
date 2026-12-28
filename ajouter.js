// Le bouton + : d'abord « Ajouter une tâche », puis le vocal, la photo et les autres choix.
const rangPlus = (action, valeur, icone, nom) =>
  `<button type="button" class="rangp" ${act(action, valeur)}>${ico(icone, 22)}${nom}</button>`;

function menuPlus() {
  const parler = !enreg && !sansMicroIci(),
    son = parler && !!window.MediaRecorder;
  const autres = [
    parler ? rangPlus('vocalPlus', 'jour', 'list', 'Dire plusieurs tâches à la fois') : '',
    parler ? rangPlus('vocalPlus', 'texte', 'file-text', 'Parler et écrire le texte') : '',
    son ? rangPlus('vocalPlus', 'son', 'mic', 'Garder seulement le son') : '',
    rangPlus('noterIdee', '', 'lightbulb', 'Noter une idée, un texte, une vidéo'),
  ];
  return `<button type="button" class="premier" ${act('tacheEcrite')}>${ico('plus', 30)}<span class="g">Ajouter une tâche<small>Écrire la tâche et ses détails</small></span></button>
<div class="deuxp">${son ? `<button type="button" ${act('vocalPlus', 'tache')}>${ico('mic', 24)}Tâche en vocal</button>` : ''}${choisirPhoto('Tâche en photo')}</div>
<div class="autresp">${autres.join('')}</div>`;
}

// Le jour regardé s'il est à venir, sinon aujourd'hui.
const jourPourAjouter = () => (route()[0] === 'aujourdhui' && jourChoisi > auj() ? jourChoisi : auj());

const OU_NOTER = [
  ['note', 'À trier, je verrai plus tard'],
  ['auj', 'À faire aujourd’hui'],
  ['demain', 'À faire demain'],
  ['texte', 'Idée de texte ou de rap'],
  ['video', 'Idée de vidéo'],
  ['reponse', 'Personne à qui répondre'],
  ['page', 'Nouvelle page'],
];
const RANGER_NOTE = {
  note: t => Stock.ajouter('note', { texte: t }),
  auj: t => creerTache({ titre: t, k: devineObjectif(t), min: 15 }),
  demain: t => creerTache({ titre: t, k: devineObjectif(t), date: plusJours(auj(), 1), min: 15 }),
  texte: t =>
    Stock.ajouter('texte', {
      titre: t.split('\n')[0].slice(0, 60),
      corps: t,
      genre: 'rap',
      etat: 'idee',
      bpm: 90,
      modif: new Date().toISOString(),
    }),
  video: t => Stock.ajouter('video', { titre: t.slice(0, 200), etat: 'idee' }),
  reponse: t => Stock.ajouter('reponse', { qui: t.slice(0, 200), par: 'whatsapp' }),
  page(t) {
    const [titre, ...suite] = t.split('\n');
    const blocs = [{ t: 'texte', x: suite.join('\n') }];
    aller('page-' + Stock.ajouter('page', { titre: titre.slice(0, 100), parent: '', icone: 'file-text', teinte: '', couv: '', blocs }));
  },
};

const ActionsAjouter = {
  plus: () => ouvrirFeuille({ titre: 'Ajouter', debut: menuPlus(), champs: [], ok: '' }, () => {}),
  // Deux cases à écrire, et rien d'autre à régler.
  tacheEcrite() {
    if (rappelFeuille) rappelFeuille();
    const d = jourPourAjouter();
    ouvrirFeuille(
      {
        titre: 'Ajouter une tâche',
        champs: [
          { id: 'titre', nom: 'La tâche', requis: true },
          { id: 'detail', nom: 'Détails (facultatif)', type: 'long', ex: 'Ce que je dois faire réellement' },
        ],
        extra: `<p class="iraou">${ico('sun', 19)}<span>Elle ira dans « Ajoutées », ${dateCourte(d, auj())}.</span></p>`,
        apres: `<button type="button" class="plusp" ${act('tacheReglee', d)}><span class="g">Choisir le jour, l’heure ou la case</span>${ico('chevron-right', 20)}</button>`,
      },
      r => {
        const id = creerTache({ ...r, k: devineObjectif(r.titre), date: d });
        voirAjoutees(d);
        avis('Tâche ajoutée', () => Stock.supprimer(id));
      },
    );
  },
  // La fiche complète, avec ce qui est déjà écrit.
  tacheReglee(date) {
    const lu = c => feuille.querySelector('#f-' + c).value.trim(),
      ecrit = { titre: lu('titre'), detail: lu('detail') };
    rappelFeuille();
    Actions.nouvelleTache(date, ecrit);
  },
  noterIdee() {
    if (rappelFeuille) rappelFeuille();
    ouvrirFeuille(
      {
        titre: 'Noter une idée',
        champs: [
          { id: 'texte', nom: 'Mon idée', type: 'long', requis: true, ex: 'Même si ce n’est pas clair' },
          { id: 'ou', nom: 'Où la mettre ?', type: 'choix', v: 'note', choix: OU_NOTER },
        ],
      },
      r => {
        RANGER_NOTE[r.ou](r.texte);
        avis('C’est noté');
      },
    );
  },
};
