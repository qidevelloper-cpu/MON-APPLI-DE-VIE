// Construire un objectif : grands titres, missions, tâches, sous-tâches, dates limites.
// Fiches : projet (l'objectif), gtitre { projet, nom }, mission { projet, gtitre, titre }, tache { projet, mission }, sous { tache, titre }.
const NIVEAUX = {
  gtitre: ['Grand titre', 'heading'],
  mission: ['Mission', 'target'],
  tache: ['Tâche', 'square-check'],
  sous: ['Sous-tâche', 'list'],
};
const parAge = l => l.sort((a, b) => (a.cree || '').localeCompare(b.cree || ''));
const tachesDuPlan = projet => tri(parType(Stock.E, 'tache').filter(t => t.projet === projet));
const sousDe = tache => parAge(parType(Stock.E, 'sous').filter(s => s.tache === tache));
const sansMission = l => l.filter(t => !Stock.E[t.mission]);
// Une tâche finie finit ses sous-tâches.
const sousFaite = (s, t) => !!(s.fait || (t || {}).fait);
function avancement(taches) {
  let faites = 0,
    total = 0;
  for (const t of taches)
    for (const x of [t, ...sousDe(t.id)]) {
      total++;
      if (sousFaite(x, t)) faites++;
    }
  return { faites, total, pct: total ? Math.round((faites / total) * 100) : 0 };
}
const pctDe = (x, a) => (x.fini ? 100 : a.pct);

const enPuces = (...l) => (l.some(Boolean) ? `<div class="puces-l">${l.join('')}</div>` : '');
const puce = (t, i = '', v) => `<span class="puce-l" ${v ? 'data-ton="v"' : ''}>${i ? ico(i, 16) : ''}${t}</span>`;
const joursAvant = d => Math.round((versDate(d) - versDate(auj())) / 864e5);
function puceLimite(x, longue, fini) {
  if (!x.limite) return '';
  const n = joursAvant(x.limite);
  return puce(
    majuscule(dansJours(x.limite)) + (longue && n >= 10 ? `, dans ${n} jours` : ''),
    'calendar-days',
    n <= 2 && !(fini || x.fait || x.fini),
  );
}
const lienLier = x =>
  boutonCours(x) ? '' : `<button class="puce-l vide-l" ${act('lierCours', x.id)}>${ico('book-open', 16)}Lier un cours</button>`;
const changerCours = x =>
  boutonCours(x)
    ? `<button class="puce-l rond-l" ${act('lierCours', x.id)} aria-label="Changer le cours lié">${ico('pencil', 16)}</button>`
    : '';

function carteMission(m, taches) {
  const a = avancement(taches);
  return `<article class="miss"><span class="anneau" style="--p:${pctDe(m, a)}%" aria-hidden="true"><b>${m.fini ? ico('check', 18, 3) : `${a.faites}/${a.total}`}</b></span><div class="g"><a class="b" href="#mission-${h(m.id)}"><strong class="g">${h(m.titre)}</strong>${ico('chevron-right', 20)}</a>${enPuces(
    puceLimite(m),
    boutonCours(m),
  )}<span class="hors">${m.fini ? 'Terminée' : `${a.faites} sur ${a.total}`}</span></div></article>`;
}
const teteTitre = (nom, projet, g) =>
  `<div class="gti"><h2>${h(nom)}</h2>${
    g ? `<button class="rond" ${act('modifierTitre', g)} aria-label="Modifier le titre ${h(nom)}">${ico('pencil', 19)}</button>` : ''
  }<button class="rondf" ${act('ajouterAuPlan', projet, 'mission:' + (g || ''))} aria-label="Ajouter une mission dans ${h(nom)}">${ico('plus', 21)}</button></div>`;
function lePlan(id, taches) {
  const E = Stock.E,
    titres = parAge(parType(E, 'gtitre').filter(g => g.projet === id)),
    missions = parAge(parType(E, 'mission').filter(m => m.projet === id)),
    cartes = l =>
      l
        .map(m =>
          carteMission(
            m,
            taches.filter(t => t.mission === m.id),
          ),
        )
        .join(''),
    libres = missions.filter(m => !titres.some(g => g.id === m.gtitre)),
    seules = sansMission(taches);
  const groupes = titres.map(g => {
    const l = missions.filter(m => m.gtitre === g.id);
    return teteTitre(g.nom, id, g.id) + (cartes(l) || '<p class="vide">Pas encore de mission.</p>');
  });
  if (libres.length) groupes.push(teteTitre(titres.length ? 'Autres missions' : 'Missions', id) + cartes(libres));
  if (seules.length && (missions.length || seules.some(t => sousDe(t.id).length)))
    groupes.push(carteMission({ id, titre: 'Tâches sans mission' }, seules));
  return groupes.join('') || '<p class="intro">Découpe-le : des grands titres, des missions, puis des tâches.</p>';
}
const boutonFini = (x, oui, non) =>
  `<button class="gros clair" ${act('finirPlan', x.id)} aria-pressed="${!!x.fini}">${ico(x.fini ? 'repeat' : 'check')}${x.fini ? non : oui}</button>`;
function teteObjectifPlan(p, taches) {
  const a = avancement(taches),
    pct = pctDe(p, a),
    fin = `<span class="actes">${boutonImage(p.id)}<button class="rond" ${act('modifierProjet', p.id)} aria-label="Modifier l’objectif">${ico('pencil')}</button></span>`;
  return `${fondImage(p)}${retour('projets', 'Mes objectifs')}${entete({ couv: couvImage(p), icone: iconeDe(p.k), sur: h(nomObj(p.k)), titre: p.nom, fin })}
<span class="jauge haute" role="img" aria-label="Avancement : ${pct} %"><i style="width:${pct}%"></i></span>${enPuces(
    puce(p.fini ? 'Atteint' : `${pct} %`),
    puceLimite(p, true),
    boutonCours(p),
    changerCours(p),
    lienLier(p),
  )}`;
}

// Un objectif dans la liste : l'avancement, la date limite, la suite.
function carteObjectif(p, taches) {
  const a = avancement(taches),
    pct = pctDe(p, a),
    s = ['encours', 'averifier', 'afaire'].map(e => taches.find(t => t.statut === e)).find(Boolean),
    j = p.vu ? -joursAvant(p.vu) : 0,
    im = baliseImage(p);
  return `<a class="b obj-l" href="#projet-${h(p.id)}">${im ? `<span class="couv-l">${im}</span>` : ''}<span class="corps-l"><small>${h(nomObj(p.k))}</small><strong class="nom-l">${h(p.nom)}</strong><span class="jauge haute"><i style="width:${pct}%"></i></span>${enPuces(
    puce(p.fini ? 'Atteint' : `${pct} %`),
    puceLimite(p),
  )}<small class="suite-l">${p.fini ? '' : s ? `Ensuite : ${h(s.titre)}` : 'Ajoute la prochaine étape'}</small>${
    j > 9 && !p.fini ? `<small class="alerte">Pas ouvert depuis ${j} jours</small>` : ''
  }</span></a>`;
}

function ligneSous(s, t) {
  const f = sousFaite(s, t);
  return `<div class="tax sous ${f ? 'fait' : ''}"><button class="cocher" ${act('cocherSous', s.id)} aria-pressed="${f}" aria-label="${h(s.titre)} : ${f ? 'fait' : 'à faire'}"><i>${
    f ? ico('check', 14, 3.4) : ''
  }</i></button><div class="g"><button class="tt" ${act('modifierSous', s.id)}><strong>${h(s.titre)}</strong></button>${enPuces(puceLimite(s, false, f), boutonCours(s))}</div></div>`;
}
const ligneTache = t =>
  `<div class="tax ${t.fait ? 'fait' : ''}">${boutonCoche(t)}<div class="g"><button class="tt" ${act('tacheProjet', t.id)}><strong>${h(t.titre)}</strong>${noteTache(t)}</button>${enPuces(
    puceLimite(t),
    t.date && !t.fait ? puce(h(quandTache(t)), 'clock') : '',
    boutonCours(t),
  )}${boutonPhoto(t)}${boutonVocal(t)}</div><button class="rond" ${act('ajouterAuPlan', t.projet, 'sous:' + t.id)} aria-label="Ajouter une sous-tâche à ${h(t.titre)}">${ico('plus', 20)}</button></div>${sousDe(
    t.id,
  )
    .map(s => ligneSous(s, t))
    .join('')}`;

// Ce qui arrive à sa date limite, en dehors des tâches : elles entrent déjà dans la journée.
function echeances() {
  const E = Stock.E,
    l = ['projet', 'mission', 'sous']
      .flatMap(s => parType(E, s))
      .filter(x => {
        if (!x.limite || x.fini || joursAvant(x.limite) > 2) return false;
        return x.type === 'sous' ? E[x.tache] && !sousFaite(x, E[x.tache]) : x.type === 'projet' || !!E[x.projet];
      })
      .sort((a, b) => a.limite.localeCompare(b.limite));
  return l.length
    ? `<h3>Dates limites proches</h3><div class="liste">${l
        .map(x =>
          ligne({
            t: nomDe(x),
            s: `${RELIABLES[x.type]}, ${dansJours(x.limite)}`,
            ...(adresseDe(x.id) ? { href: adresseDe(x.id) } : { a: 'detail', v: x.tache }),
          }),
        )
        .join('')}</div>`
    : '';
}
// Pour la journée : l'objectif et la mission à la place du domaine.
const ouEnEst = x => {
  const p = Stock.E[x.projet],
    m = Stock.E[x.mission];
  return p ? h(p.nom) + (m ? `, ${h(m.titre)}` : '') : h(nomObj(x.k));
};

Object.assign(Ecrans, {
  // Une mission, ou « Tâches sans mission » quand l'adresse porte l'objectif lui-même.
  mission(id) {
    const E = Stock.E,
      x = E[id] && { ...E[id], id };
    if (!x || (x.type === 'mission' && !E[x.projet])) return this.projets();
    const seule = x.type === 'projet',
      projet = seule ? id : x.projet,
      toutes = tachesDuPlan(projet),
      l = seule ? sansMission(toutes) : toutes.filter(t => t.mission === id),
      a = avancement(l),
      g = E[x.gtitre];
    return `${retour('projet-' + projet, E[projet].nom)}${g ? `<p class="fil-l">${h(g.nom)}</p>` : ''}<div class="tete"><h1>${seule ? 'Tâches sans mission' : h(x.titre)}</h1>${
      seule ? '' : `<button class="rond" ${act('modifierMission', id)} aria-label="Modifier la mission">${ico('pencil')}</button>`
    }</div>${enPuces(puce(x.fini && !seule ? 'Terminée' : `${a.faites} sur ${a.total}`), ...(seule ? [] : [puceLimite(x, true), boutonCours(x), changerCours(x), lienLier(x)]))}
<div class="plan-l">${l.map(ligneTache).join('') || '<p class="vide">Quelle est la première tâche ?</p>'}</div><button class="gros" ${act(
      'ajouterAuPlan',
      projet,
      'tache:' + (seule ? '' : id),
    )}>${ico('plus')}Ajouter une tâche</button>${seule ? '' : boutonFini(x, 'Mission terminée', 'Reprendre cette mission')}`;
  },
});

const choixDe = (l, vide) => [...(vide ? [['', vide]] : []), ...l.map(x => [x.id, nomDe(x)])];
function champsPlan(niveau, projet, x) {
  const E = Stock.E,
    titres = parAge(parType(E, 'gtitre').filter(g => g.projet === projet)),
    missions = parAge(parType(E, 'mission').filter(m => m.projet === projet)),
    limite = { id: 'limite', nom: 'Date limite (facultatif)', type: 'date', v: x.limite };
  const quoi = { id: 'quoi', nom: niveau === 'gtitre' ? 'Le grand titre' : 'Quoi ?', v: nomDe(x), requis: true };
  if (niveau === 'gtitre') return [quoi];
  const dans = {
    mission: titres.length && {
      id: 'gtitre',
      nom: 'Sous quel grand titre ?',
      type: 'choix',
      v: x.gtitre || '',
      choix: choixDe(titres, 'Aucun'),
    },
    tache: missions.length && {
      id: 'mission',
      nom: 'Dans quelle mission ?',
      type: 'choix',
      v: x.mission || '',
      choix: choixDe(missions, 'Aucune'),
    },
    sous: {
      id: 'tache',
      nom: 'Sous quelle tâche ?',
      type: 'choix',
      v: x.tache || '',
      choix: choixDe(tachesDuPlan(projet).filter(t => !t.fait || t.id === x.tache)),
    },
  }[niveau];
  return [quoi, ...(dans ? [dans] : []), limite, champCours(x)];
}
const valeursPlan = (niveau, { quoi, ...r }) => ({ ...r, [niveau === 'gtitre' ? 'nom' : 'titre']: quoi });
// Dans une mission, une tâche ajoutée se range après les autres : la plus ancienne date de création passe en dernier.
function apresLesAutres(l) {
  const d = Math.min(Date.now(), ...l.map(t => +new Date(t.cree) || Date.now()));
  return new Date(d - 1000).toISOString();
}
function creerDuPlan(niveau, projet, r) {
  const x = valeursPlan(niveau, r);
  if (niveau === 'sous') Stock.ajouter('sous', x);
  else if (niveau === 'tache')
    Stock.ajouter('tache', {
      ...x,
      projet,
      k: (Stock.E[projet] || {}).k || null,
      date: '',
      statut: 'afaire',
      cree: apresLesAutres(tachesDuPlan(projet)),
    });
  else {
    const id = Stock.ajouter(niveau, { ...x, projet });
    if (niveau === 'mission') aller('mission-' + id);
  }
  Stock.mettre(projet, { vu: auj() });
}
function modifierDuPlan(niveau, id, titre, projet, dit) {
  const x = { ...Stock.E[id], id };
  ouvrirFeuille(
    {
      titre,
      champs: champsPlan(niveau, projet, x),
      suppr: () => {
        if (niveau === 'mission') aller('projet-' + projet);
        supprimer(id, dit);
      },
    },
    r => {
      Stock.mettre(id, valeursPlan(niveau, r));
      rendre(true);
      avis('Enregistré');
    },
  );
}
const ActionsPlan = {
  // w : « niveau:parent », par exemple « tache:mission-abc ». Sans niveau, on propose le plus utile.
  ajouterAuPlan(projet, w = '', garde = {}) {
    const [voulu, parent = ''] = w.split(':'),
      E = Stock.E,
      sesTaches = tachesDuPlan(projet).some(t => !t.fait),
      niveau = voulu || (parType(E, 'mission').some(m => m.projet === projet) ? 'tache' : 'mission'),
      x = { ...garde, [{ mission: 'gtitre', tache: 'mission', sous: 'tache' }[niveau] || 'rien']: parent };
    ouvrirFeuille(
      {
        titre: 'Ajouter',
        debut: `<div class="niv" role="group" aria-label="Que veux-tu ajouter ?">${Object.entries(NIVEAUX)
          .map(
            ([n, [nom, i]]) =>
              `<button type="button" ${act('niveauPlan', projet, n)} aria-pressed="${n === niveau}" ${n === 'sous' && !sesTaches ? 'disabled' : ''}>${ico(i, 19)}${nom}</button>`,
          )
          .join('')}</div>`,
        champs: champsPlan(niveau, projet, x),
      },
      r => {
        creerDuPlan(niveau, projet, r);
        rendre(true);
        avis(`${NIVEAUX[niveau][0]} ${niveau === 'gtitre' ? 'ajouté' : 'ajoutée'}`);
      },
    );
  },
  // Changer de niveau garde ce qui est déjà écrit.
  niveauPlan(projet, niveau) {
    const lire = c => ($('#f-' + c) || { value: '' }).value;
    const garde = { titre: lire('quoi'), limite: lire('limite'), cours: lire('cours') };
    const [ecranVu, id] = route();
    const parent = niveau === 'tache' && ecranVu === 'mission' && id !== projet ? id : '';
    ActionsPlan.ajouterAuPlan(projet, `${niveau}:${parent}`, garde);
  },
  modifierTitre: id => modifierDuPlan('gtitre', id, 'Grand titre', Stock.E[id].projet, 'Titre supprimé. Ses missions restent.'),
  modifierMission: id => modifierDuPlan('mission', id, 'Mission', Stock.E[id].projet, 'Mission supprimée. Ses tâches restent.'),
  modifierSous: id => modifierDuPlan('sous', id, 'Sous-tâche', (Stock.E[Stock.E[id].tache] || {}).projet, 'Supprimée'),
  cocherSous(id) {
    const s = Stock.E[id];
    if ((Stock.E[s.tache] || {}).fait) return avis('La tâche est finie. Décoche-la d’abord.');
    Stock.mettre(id, s.fait ? { fait: null, faitLe: null } : { fait: new Date().toISOString(), faitLe: auj() });
    rendre(true);
  },
  finirPlan(id) {
    const av = Stock.E[id].fini || null;
    Stock.mettre(id, { fini: av ? null : auj() });
    rendre(true);
    if (!av) avis('Bravo, c’est terminé', () => Stock.mettre(id, { fini: null }));
  },
};
