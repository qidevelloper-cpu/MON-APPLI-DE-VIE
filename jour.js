// La journée, la matrice, les habitudes, le bilan du soir, l'espace en tuiles et les couleurs. Chargé avant app.js.

// Couleurs : une palette vaut pour toute l'appli.
const PALETTES = {
  eclat: ['Éclat', 'Noir, citron, violet et blanc'],
  montagne: ['Montagne', 'Orange et bleu canard'],
  corail: ['Corail', 'Corail et bleu'],
  ocean: ['Océan', 'Turquoise et bleu nuit'],
};
const MODES = { sombre: 'Sombre', clair: 'Clair', auto: 'Comme le téléphone' };
const reglage = c => (Stock.E.reglages || {})[c],
  regler = x => Stock.mettre('reglages', { type: 'reglages', ...x });
const palette = () => (PALETTES[reglage('palette')] ? reglage('palette') : 'eclat'),
  mode = () => (MODES[reglage('mode')] ? reglage('mode') : 'sombre');
// Taille du texte : elle suit la personne dans toute l'appli, entre deux limites qui gardent les écrans lisibles.
const TAILLES = [0.9, 1, 1.12, 1.25, 1.4],
  GROS_TEXTE = 1.25;
const taille = () => (TAILLES.includes(reglage('taille')) ? reglage('taille') : 1);
const reglerTaille = () => {
  const i = TAILLES.indexOf(taille());
  return `<div class="tailles" role="group" aria-label="Taille du texte"><span class="g"><strong>Taille du texte</strong><small role="status">${Math.round(
    taille() * 100,
  )} %</small></span><button ${act('taille', -1)} aria-label="Réduire le texte" ${i === 0 ? 'disabled' : ''}>A−</button><button ${act('taille', 1)} aria-label="Agrandir le texte" ${
    i === TAILLES.length - 1 ? 'disabled' : ''
  }>A+</button></div>`;
};
function appliquerTheme() {
  const d = document.documentElement;
  d.style.setProperty('--tz', taille());
  // Un petit écran manque de place plus tôt : la largeur compte autant que la taille choisie.
  d.toggleAttribute('data-gros', (taille() * 390) / Math.min(innerWidth, 520) >= GROS_TEXTE);
  d.dataset.palette = palette();
  d.dataset.mode = mode();
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = getComputedStyle(document.body).backgroundColor;
}

// La journée.
let jourChoisi = auj(),
  listeJour = 'occ';
const vueJour = () => (['simple', 'details', 'matrice'].includes(reglage('vueJour')) ? reglage('vueJour') : 'details');
const ton = x => (x.sorte === 'occ' ? '' : 'data-ton="v"'),
  iconeDe = k => (OBJECTIFS.find(o => o.k === k) || { icone: 'inbox' }).icone;
const pluriel = (n, un, des) => `${n} ${n > 1 ? des : un}`;
const boutonCoche = (x, classe = 'cocher') =>
  `<button class="${classe}" ${act('cocher', x.id)} aria-pressed="${!!x.fait}" aria-label="${h(x.titre)} : ${x.fait ? 'fait' : 'à faire'}"><i>${x.fait ? ico('check', 17, 3.4) : ''}</i></button>`;
const enHeure = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const dansJours = d => {
  const n = Math.round((versDate(d) - versDate(auj())) / 864e5);
  return n < 0
    ? `en retard de ${pluriel(-n, 'jour', 'jours')}`
    : n === 0
      ? 'aujourd’hui'
      : n === 1
        ? 'demain'
        : `${versDate(d).getDate()} ${MOIS[versDate(d).getMonth()]}${n < 10 ? `, dans ${n} jours` : ''}`;
};
// Ce qu'il faut faire réellement : le début ici, tout le texte dans la fiche.
const noteTache = x => (x.detail ? `<span class="note2">${h(x.detail)}</span>` : '');
function evenement(x) {
  const d = x.heure ? minutesDe(x.heure) : 0;
  return `<div class="ev ${x.fait ? 'fait' : ''}" ${ton(x)}><time>${h(x.heure)}</time><span class="pil" style="min-height:${Math.min(
    118,
    Math.max(58, 44 + x.min * 0.5),
  )}px">${ico(iconeDe(x.k), 24)}</span><button class="tx" ${act('detail', x.id)}><small>${
    x.heure ? `${h(x.heure)} à ${enHeure(d + x.min)} (${duree(x.min)})` : duree(x.min)
  }</small><strong>${h(x.titre)}</strong><em>${ouEnEst(x)}${
    x.retard ? ', en retard' : x.siPossible ? ', si possible' : ''
  }${x.limite && !x.fait ? `, limite ${dansJours(x.limite)}` : ''}</em>${noteTache(x)}</button>${boutonCoche(x)}${boutonPhoto(x)}${boutonVocal(x)}${boutonCours(x, 'Ouvrir le cours', 'puce-l cours-l vcours')}</div>`;
}
// Entre deux choses : ce que l'autre liste contient, et le temps vraiment libre.
function ligneDuTemps(l, autres, d) {
  const avec = l.filter(x => x.heure),
    sans = l.filter(x => !x.heure),
    m = maintenant();
  return (
    avec
      .map((x, i) => {
        const n = avec[i + 1];
        if (!n) return evenement(x);
        const a = minutesDe(x.heure) + x.min,
          b = minutesDe(n.heure),
          au = autres.filter(y => y.heure && minutesDe(y.heure) >= a && minutesDe(y.heure) < b),
          libre = Math.max(0, b - a - au.reduce((s, y) => s + y.min, 0)),
          long = b - a >= 45,
          ici = d === auj() && m >= a && m < b;
        return `${evenement(x)}<div class="entre ${long ? 'long' : ''}" ${ton(x)}><s></s>${
          long
            ? `<span>${ico('clock', 16)}<span>${
                au.length
                  ? `${pluriel(au.length, ...(x.sorte === 'occ' ? ['ajoutée', 'ajoutées'] : ['obligatoire', 'obligatoires']))}, `
                  : ''
              }${libre ? duree(libre) + ' libre' : 'pas de temps libre'}</span></span>${ici ? '<a href="#moment">Que faire ?</a>' : ''}`
            : ''
        }</div>`;
      })
      .join('') + (sans.length ? `${avec.length ? '<h3>Sans heure</h3>' : ''}<div class="sansh">${sans.map(evenement).join('')}</div>` : '')
  );
}
const simple1 = x =>
  `<div class="si ${x.fait ? 'fait' : ''}" ${ton(x)}>${boutonCoche(x)}<button class="g" ${act('detail', x.id)}><strong>${h(x.titre)}</strong></button>${boutonPhoto(x)}${boutonVocal(x)}</div>`;
const carteListe = (s, nom, i, l) => {
  const f = l.filter(x => x.fait).length,
    on = vueJour() !== 'matrice' && listeJour === s;
  return `<button class="ol" ${s === 'occ' ? '' : 'data-ton="v"'} ${act('listeJour', s)} aria-pressed="${on}">${ico(i, 22)}<strong>${nom}</strong><small>${
    l.length ? `${f} sur ${l.length} ${f > 1 ? 'faites' : 'faite'}` : 'Aucune'
  }</small><span class="jauge"><i style="width:${l.length ? (f / l.length) * 100 : 0}%"></i></span></button>`;
};

let toutesCases = false;
const vueMatrice = () => (reglage('vueMatrice') === 'simple' ? 'simple' : 'details');
// Le jour et l'heure, en mots. Vide si la tâche n'a ni l'un ni l'autre.
function quandTache(t) {
  const j = t.sorte === 'occ' ? auj() : t.date;
  return j ? majuscule(dateCourte(j, auj())) + (t.heure ? ` à ${t.heure}` : '') : t.heure ? `À ${t.heure}` : '';
}
function detailsCase(x) {
  const quand = quandTache(x),
    limite = x.limite
      ? `<em class="${x.bouge ? 'mv' : ''}">${ico(x.bouge ? 'arrow-left' : 'calendar-days', 14, 2.4)}<span>Limite : ${dansJours(x.limite)}</span></em>`
      : x.retard
        ? '<em class="mv">En retard</em>'
        : '';
  return `${quand ? `<em class="qd">${ico('clock', 14, 2.4)}<span>${h(quand)}</span></em>` : '<em>Sans jour</em>'}<em>${duree(x.min)}</em>${limite}${noteTache(x)}`;
}
const ligneCase = x =>
  `<div class="qi" ${ton(x)}>${boutonCoche(x)}<button class="g" ${act('detail', x.id)}><strong>${h(x.titre)}</strong>${
    vueMatrice() === 'details' ? detailsCase(x) : ''
  }</button>${boutonPhoto(x)}${boutonVocal(x)}</div>`;
function laCase(c, l) {
  const [n, s, i] = CASES[c],
    v = toutesCases ? l : l.slice(0, 6);
  return `<section class="q-${c}"><header>${ico(i, 19)}<strong>${n}</strong></header><small>${s}</small>${
    v.map(ligneCase).join('') || '<p class="vide">Rien ici</p>'
  }${l.length > v.length ? `<button class="lien" ${act('toutesCases')}>Voir les ${l.length}</button>` : ''}</section>`;
}
function laMatrice() {
  const M = matrice(Stock.E, auj()),
    vues = [
      ['simple', 'Simple'],
      ['details', 'Détails'],
    ];
  return `<small class="vmt">Dans la matrice, montrer :</small><div class="puces vm" role="group" aria-label="Affichage de la matrice">${vues
    .map(([k, n]) => `<button ${act('vueMatrice', k)} aria-pressed="${k === vueMatrice()}">${n}</button>`)
    .join('')}</div>
<div class="axe"><span>Urgent</span><span>Pas urgent</span></div><div class="mw"><div class="axv"><span>Important</span><span>Pas important</span></div><div class="mat">${[
    'faire',
    'planifier',
    'expedier',
    'laisser',
  ]
    .map(c => laCase(c, M[c]))
    .join('')}</div></div>
<div class="leg mil2"><span><i class="ob"></i>Obligatoire</span><span data-ton="v"><i class="ob"></i>Ajoutée</span></div>`;
}
// Dire quand une date limite a déplacé une tâche.
function avisDeplacees() {
  const M = matrice(Stock.E, auj());
  return Object.values(M)
    .flat()
    .filter(x => x.bouge && !x.vu)
    .slice(0, 2)
    .map(
      x =>
        `<div class="mot">${ico('zap', 20)}<span class="g"><b>${h(x.titre)}</b> est passée de ${CASES[x.avant][0]} à ${CASES[x.case][0]} : ${
          x.retard
            ? 'la date limite est passée'
            : x.limite === auj()
              ? 'c’est pour aujourd’hui'
              : `il reste ${pluriel(Math.round((versDate(x.limite) - versDate(auj())) / 864e5), 'jour', 'jours')}`
        }.</span><button class="rond" ${act('vuUrgent', x.id)} aria-label="J’ai compris">${ico('x', 19)}</button></div>`,
    )
    .join('');
}
const nonCochees = d => elements(Stock.E, d, auj()).filter(x => !x.fait && !x.non);
function motBilan() {
  const d = auj(),
    hier = plusJours(d, -1),
    E = Stock.E,
    reste = n => pluriel(n, 'chose n’est pas cochée', 'choses ne sont pas cochées');
  if (maintenant() >= Math.min(minutesDe(alarme().heure), 1290) && !(E['jour-' + d] || {}).bilan && nonCochees(d).length)
    return `<a class="b mot" data-ton="v" href="#bilan">${ico('bell-ring', 22)}<span class="g"><b>Bilan du soir</b><br>${reste(nonCochees(d).length)}</span>${ico('chevron-right')}</a>`;
  if (hier >= debut(E, d) && !(E['jour-' + hier] || {}).bilan && nonCochees(hier).length)
    return `<div class="mot"><a class="b g" href="#bilan-${hier}"><b>Hier, ${reste(
      nonCochees(hier).length,
    )}</b><br>Touche pour corriger</a><button class="rond" ${act('finirBilan', hier, 'x')} aria-label="Ne plus demander pour hier">${ico('x', 19)}</button></div>`;
  return '';
}
Ecrans.aujourdhui = function () {
  const E = Stock.E,
    a = auj(),
    d = jourChoisi,
    l = elements(E, d, a),
    occ = l.filter(x => x.sorte === 'occ'),
    plus = l.filter(x => x.sorte !== 'occ'),
    v = vueJour(),
    D = versDate(d),
    lundi = lundiDe(d),
    red = (E['jour-' + d] || {}).reduit,
    ici = d === a;
  const L = listeJour === 'occ' ? occ : plus,
    nv = aVerifier().length,
    pub = parType(E, 'publication').filter(x => !x.faite && x.date && x.date <= a && !toutProg(x));
  const vide = listeJour === 'occ' ? 'Aucun objectif prévu ce jour.' : 'Rien en plus pour l’instant.';
  return `<div class="moisl"><h1><a class="b" href="#mois">${majuscule(MOIS[D.getMonth()])} <span>${D.getFullYear()}</span></a></h1><a class="b rondf" href="#reglages" aria-label="Réglages">${ico('settings', 22)}</a></div>
<div class="sem">${Array.from({ length: 7 }, (_, i) => plusJours(lundi, i))
    .map((j, i) => {
      const e = elements(E, j, a),
        o = e.filter(x => x.sorte === 'occ').length,
        n = Math.min(4, e.length),
        p = e.length - o ? Math.min(n, Math.max(1, Math.round(((e.length - o) / e.length) * n))) : 0;
      return `<button ${act('choisirJour', j)} aria-pressed="${j === d}" class="${j === a ? 'auj' : ''}" aria-label="${dateLongue(j)}, ${pluriel(e.length, 'chose', 'choses')}"><small>${'LMMJVSD'[i]}</small><b>${versDate(j).getDate()}</b><span class="pts">${Array.from(
        { length: n },
        (_, q) => `<i ${q >= n - p ? 'data-ton="v"' : ''}></i>`,
      ).join('')}</span></button>`;
    })
    .join('')}</div>
<div class="panneau">${Stock.erreur || Stock.etat === 'lent' ? `<p class="intro alerte" style="margin-bottom:12px">${h(Stock.erreur || 'Ton compte ne répond pas encore. Tes changements restent sur cet appareil.')}</p>` : ''}
${ici ? '' : `<div class="deux mil" style="margin-bottom:12px"><h2>${majuscule(dateLongue(d))}</h2><button class="bt vide" ${act('choisirJour', a)}>Aujourd’hui</button></div>`}
${seance ? `<section class="main" style="margin-top:0"><div class="eti">${ico('timer', 18)}Séance en cours</div><h2>${h(seance.titre)}</h2><a class="b gros" href="#seance">${ico('play')}Revenir à la séance</a></section>` : ''}
<div class="deuxl">${carteListe('occ', 'Obligatoires', 'target', occ)}${carteListe('plus', 'Ajoutées', 'plus', plus)}</div>
<div class="vue" role="group" aria-label="Affichage">${[
    ['simple', 'Simple', 'list'],
    ['details', 'Détails', 'clock'],
    ['matrice', 'Matrice', 'layout-grid'],
  ]
    .map(([k, n, i]) => `<button ${act('vueJour', k)} aria-pressed="${k === v}">${ico(i, 17)}${n}</button>`)
    .join('')}</div>
${ici ? motBilan() + avisDeplacees() : ''}
${ici && nv ? `<a class="b mot" href="#verifier">${ico('eye', 22)}<span class="g"><b>${pluriel(nv, 'chose', 'choses')} à vérifier par toi</b></span>${ico('chevron-right')}</a>` : ''}
${ici && pub.length ? `<a class="b mot" href="#publications">${ico('video', 22)}<span class="g"><b>${pluriel(pub.length, 'publication', 'publications')} à faire</b><br>${h(pub[0].titre)}</span>${ico('chevron-right')}</a>` : ''}
${red ? `<div class="mot">${ico('battery-low', 22)}<span class="g"><b>Journée réduite</b><br>${duree(l.filter(x => !x.fait).reduce((s, x) => s + x.min, 0))} pour ce qui reste</span></div>` : ''}
${v === 'matrice' ? laMatrice() : `<div class="jour ${v}">${L.length ? (v === 'simple' ? L.map(simple1).join('') : ligneDuTemps(L, listeJour === 'occ' ? plus : occ, d)) : `<p class="vide">${vide}</p>`}</div>`}
${v === 'matrice' || listeJour === 'plus' ? `<div class="dbl"><button ${act('nouvelleTache')}>${ico('plus', 19)}Ajouter</button><button ${act('modeRecit', 'jour')}>${ico('mic', 19)}Dire mes tâches</button>${boutonTacheVocale()}${choisirPhoto('Tâche en photo', '', 'b')}</div>` : ''}
${ici ? echeances() : ''}${lienTerminees()}${
    ici
      ? `${
          window.SEULE ? carteInstaller() + carteGoogle() : ''
        }${reglerTaille()}<h3>Raccourcis</h3><div class="dbl gr4"><button ${act('enregistrer')}>${ico('mic', 19)}Ma voix</button><a class="b" href="#moment">${ico('clock', 19)}J’ai 10 minutes</a><a class="b" href="#reduite">${ico('battery-low', 19)}Journée ${
          red ? 'complète' : 'réduite'
        }</a><a class="b" href="#demain">${ico('moon', 19)}Préparer demain</a></div>`
      : ''
  }</div>`;
};

// Une tâche : deux questions, et l'appli propose une case.
const AVANT = [
  ['1', '1 jour avant'],
  ['2', '2 jours avant'],
  ['3', '3 jours avant'],
  ['7', '1 semaine avant'],
];
// Avec une date limite, la réponse montrée est celle du jour, pas celle d'avant.
const urgentVu = t => (t.limite && t.titre ? classer(t, auj()).urgent : (t.urgent ?? null));
const champsTache = t => [
  { id: 'titre', nom: 'Quoi ?', v: t.titre, requis: true },
  {
    id: 'detail',
    nom: 'Détails (facultatif)',
    type: 'long',
    v: t.detail,
    ex: 'Ce que je dois faire réellement, étape par étape',
  },
  { id: 'important', nom: 'C’est important ?', aide: 'Est-ce que ça fait avancer un de mes objectifs ?', type: 'ouinon', v: t.important },
  {
    id: 'urgent',
    nom: 'C’est urgent ?',
    aide: 'Est-ce que ça doit être fait aujourd’hui ?',
    type: 'ouinon',
    v: urgentVu(t),
    apres: '<div class="res" id="f-case" role="status"></div>',
  },
  { id: 'limite', nom: 'Date limite (facultatif)', type: 'date', v: t.limite },
  { id: 'avant', nom: 'Elle devient urgente', type: 'choix', v: String(t.avant || 2), choix: AVANT },
  { id: 'k', nom: 'Domaine', type: 'choix', choix: choixObj(), v: t.k || '' },
  { id: 'date', nom: 'Jour où je la fais', type: 'date', v: t.date },
  { id: 'heure', nom: 'À quelle heure ? (facultatif)', type: 'time', v: t.heure },
  { id: 'min', nom: 'Combien de temps ?', type: 'duree', v: t.min || 30 },
  { id: 'siPossible', nom: 'Seulement si possible', type: 'oui', v: t.siPossible },
  champCours(t),
  ...champVocal(t),
];
function suivreCase(F, r) {
  F.querySelector('[for=f-avant]').hidden = !r.limite;
  const t = { ...r, avant: +r.avant || 2 },
    c = classer(t, auj()),
    [n, s, i] = CASES[c.case],
    e = F.querySelector('#f-case');
  const plusTard =
    r.limite && !c.urgent
      ? `Passe à « ${CASES[nomCase(['faire', 'planifier'].includes(c.case), true)][0]} » le ${dateLongue(seuil(t))}`
      : c.bouge
        ? 'La date limite est proche'
        : majuscule(s);
  const x = `${ico(i, 26)}<div><strong>${n}</strong><small>${plusTard}</small></div>`;
  if (e.innerHTML !== x) e.innerHTML = x;
}
const champsCase = r => ({ important: r.important ?? null, urgent: r.urgent ?? null, limite: r.limite || '', avant: +r.avant || 2 });
const creerTache = (t, plus = {}) =>
  Stock.ajouter('tache', {
    titre: t.titre,
    k: t.k || null,
    date: t.date || (t.limite ? '' : auj()),
    heure: t.heure || '',
    min: t.min || 30,
    siPossible: !!t.siPossible,
    ...(t.vocal ? { vocal: t.vocal } : {}),
    ...(t.photo ? { photo: t.photo } : {}),
    ...(t.detail ? { detail: t.detail } : {}),
    ...(t.cours ? { cours: t.cours } : {}),
    statut: 'afaire',
    ...champsCase(t),
    ...plus,
  });
// Répondre soi-même « urgent ou non » passe avant la date limite, jusqu'à l'étape suivante.
function changerTache(id, r) {
  const t = Stock.E[id],
    change = r.urgent !== urgentVu(t),
    x = champsCase(r);
  if (!change) x.urgent = t.urgent ?? null;
  Stock.mettre(id, {
    ...r,
    ...x,
    k: r.k || null,
    date: r.date || (r.limite ? '' : t.date || ''),
    ...(change ? { force: auj() } : (r.limite || '') !== (t.limite || '') ? { force: '' } : {}),
  });
}
const choixCase = k => {
  const g = objectif(Stock.E, k);
  return `<p class="question">Sa case dans la matrice</p><div class="puces">${[
    [1, 1],
    [1, 0],
    [0, 1],
    [0, 0],
  ]
    .map(
      ([i, u]) =>
        `<button type="button" ${act('caseObjectif', k, `${i}${u}`)} aria-pressed="${!!g.important === !!i && !!g.urgent === !!u}">${ico(CASES[nomCase(i, u)][2], 18)}${CASES[nomCase(i, u)][0]}</button>`,
    )
    .join('')}</div>`;
};
function peutCocher(id) {
  if (!id.includes('/')) return true;
  const d = ((Stock.E['jour-' + id.split('/')[0]] || {}).occ || {})[id.split('/')[1]]?.vers || id.split('/')[0];
  if (d > auj() && route()[0] !== 'demain') {
    avis('Ce jour n’est pas encore arrivé.');
    return false;
  }
  if (d < plusJours(auj(), -7)) {
    avis('Tu peux corriger pendant 7 jours seulement.');
    return false;
  }
  return true;
}

// Habitudes.
const segHab = x =>
  `<div class="seg">${[
    ['habitudes', 'Habitudes'],
    ['analyse', 'Analyse'],
    ['semaine', 'Semaine'],
    ['mois', 'Mois'],
  ]
    .map(([r, n]) => `<a class="${r === x ? 'on' : ''}" ${r === x ? 'aria-current="page"' : ''} href="#${r}">${n}</a>`)
    .join('')}</div>`;
const DIT = { ok: 'fait', no: 'pas fait', pr: 'prévu aujourd’hui', of: 'pas prévu' };
const debutGrille = n => plusJours(lundiDe(auj()), -7 * (n - 1));
const carreaux = (et, n) => {
  const d0 = debutGrille(n),
    v = Object.values(et);
  return `<div class="heat" style="grid-template-columns:repeat(${n},1fr)" role="img" aria-label="${pluriel(v.filter(x => x === 'ok').length, 'jour fait', 'jours faits')}, ${pluriel(v.filter(x => x === 'no').length, 'jour pas fait', 'jours pas faits')}">${Array.from(
    { length: n * 7 },
    (_, i) => `<i class="${et[plusJours(d0, i)] || 'of'}"></i>`,
  ).join('')}</div>`;
};
const occDuJour = (k, d = auj()) => elements(Stock.E, d, auj()).find(x => x.sorte === 'occ' && x.k === k);
Ecrans.habitudes = function () {
  const E = Stock.E,
    a = auj(),
    H = histo(E, plusJours(a, -370), a),
    d0 = debutGrille(9);
  return `${segHab('habitudes')}<div class="moisl"><h1>Habitudes</h1><a class="b rondf" href="#alarme" aria-label="Mon alarme du soir">${ico('bell-ring', 21)}</a></div>${motBilan()}
<div class="habs">${objectifs(E)
    .map(g => {
      const et = H.et[g.k],
        x = occDuJour(g.k),
        s = series(H.dates.map(d => et[d])).serie;
      return `<section class="ha"><a class="b" href="#habitude-${g.k}"><header>${ico(g.icone, 18)}<strong>${h(g.court)}</strong></header>${carreaux(Object.fromEntries(H.dates.filter(d => d >= d0).map(d => [d, et[d]])), 9)}</a>${
        x
          ? `<button class="bh" ${act('cocher', x.id)} aria-pressed="${!!x.fait}" aria-label="${h(g.nom)} : ${x.fait ? 'fait' : 'à cocher'}">${x.fait ? ico('check', 18, 3) + 'Fait' : 'Cocher'}</button>`
          : `<span class="bh pas">${et[a] === 'ok' ? 'Fait en plus' : 'Pas prévu'}</span>`
      }<small>${ico('flame', 15)}${pluriel(s, 'jour', 'jours')} de suite</small></section>`;
    })
    .join('')}</div>
<div class="leg mil2"><span><i class="c ok"></i>Fait</span><span><i class="c no"></i>Pas fait</span><span><i class="c of"></i>Pas prévu</span></div>
<div class="liste" style="margin-top:20px">${ligne({ k: null, nomIcone: 'moon', t: 'Bilan du soir', s: 'Cocher ce qui reste', href: 'bilan' })}${ligne(
    { k: null, nomIcone: 'bell-ring', t: 'Mon alarme du soir', s: `${alarme().heure}`, href: 'alarme' },
  )}</div>`;
};
Ecrans.habitude = function (k) {
  const E = Stock.E,
    a = auj(),
    g = objectif(E, k);
  if (!g) return this.habitudes();
  const H = histo(E, plusJours(a, -370), a),
    et = H.et[k] || {},
    tous = H.dates.map(d => et[d]),
    S = series(tous),
    T = H.temps[k] || [],
    total = tous.filter(x => x === 'ok').length,
    mois = H.dates.filter(d => d.slice(0, 7) === a.slice(0, 7)).map(d => et[d]),
    r = reussite(mois),
    d0 = debutGrille(18),
    prem = H.dates.find(d => et[d] === 'ok');
  const jours = H.dates
    .filter(d => et[d] && et[d] !== 'of')
    .slice(-10)
    .reverse();
  return `${retour('habitudes', 'Habitudes')}<div class="moisl"><h1>${h(g.nom)}</h1><button class="rondf" ${act('rythme', k)} aria-label="Changer les jours et l’heure">${ico('pencil', 20)}</button></div>
<section class="ha seule">${carreaux(Object.fromEntries(H.dates.filter(d => d >= d0).map(d => [d, et[d]])), 18)}<small>${dateLongue(d0).split(' ').slice(1).join(' ')} au ${dateLongue(a).split(' ').slice(1).join(' ')}</small></section>
<div class="stats"><div><small>${ico('flame', 16)}Série</small><b>${pluriel(S.serie, 'jour', 'jours')}</b><em>Record : ${S.record}</em></div><div><small>${ico('check', 16)}Total</small><b>${total} fois</b><em>${
    prem ? `Depuis ${MOIS[versDate(prem).getMonth()]}` : 'Ça commence aujourd’hui'
  }</em></div><div><small>${ico('clock', 16)}Temps moyen</small><b>${
    T.length ? duree(T.reduce((x, y) => x + y, 0) / T.length) : '–'
  }</b><em>Prévu : ${duree(g.min)}</em></div><div><small>${ico('target', 16)}Ce mois</small><b>${r === null ? '–' : r + ' %'}</b><span class="jauge"><i style="width:${r || 0}%"></i></span></div></div>
<h3>Derniers jours</h3><div class="liste">${
    jours
      .map(d => {
        const x = occDuJour(k, d),
          f = x && x.fait,
          t = f && new Date(f),
          dit =
            et[d] === 'ok'
              ? t && versTexte(t) === d
                ? `Fait à ${enHeure(t.getHours() * 60 + t.getMinutes())}`
                : 'Fait'
              : et[d] === 'pr'
                ? 'Prévu aujourd’hui'
                : x && x.non
                  ? 'Pas fait'
                  : 'Pas coché, compté « pas fait »';
        const c = `<i class="rj ${et[d]}">${et[d] === 'ok' ? ico('check', 16, 3.4) : et[d] === 'no' ? ico('x', 16, 3) : ''}</i>`;
        return `<div class="li"><span class="g"><strong>${majuscule(dateCourte(d, a))}</strong><small>${dit}</small></span>${
          x && d >= plusJours(a, -7)
            ? `<button class="cocher" ${act('cocher', x.id)} aria-pressed="${!!f}" aria-label="${dateLongue(d)} : ${DIT[et[d]]}. Changer">${c}</button>`
            : c
        }</div>`;
      })
      .join('') || '<p class="vide">Tes jours apparaîtront ici.</p>'
  }</div><p class="intro">Touche un rond pour corriger, pendant 7 jours.</p><a class="b lien" href="#objectif-${k}">Ouvrir la page ${h(g.court)}${ico('chevron-right')}</a>`;
};
function courbe(pts) {
  const X = i => 44 + i * 46,
    Y = v => 140 - v * 1.2,
    L = pts.map((p, i) => (p.v === null ? null : [X(i), Y(p.v)])).filter(Boolean);
  const trace = L.map(([x, y], i) =>
    i ? `C${(L[i - 1][0] + x) / 2} ${L[i - 1][1]} ${(L[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`,
  ).join('');
  const dit = pts.map(p => `${dateLongue(p.d)} : ${p.v === null ? 'rien de prévu' : p.v + ' %'}`).join(', ');
  const grille = [100, 50, 0].map(v => `<path class="gl" d="M34 ${Y(v)}H326"/><text x="0" y="${Y(v) + 5}">${v}</text>`).join('');
  return `<svg class="courbe" viewBox="0 0 330 178" role="img" aria-label="${dit}">${grille}<path class="tr" d="${trace}"/>${L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5"/>`).join('')}${pts
    .map((p, i) => `<text x="${X(i)}" y="170" text-anchor="middle">${'LMMJVSD'[jourSemaine(p.d) - 1]}</text>`)
    .join('')}</svg>`;
}
Ecrans.analyse = function () {
  const E = Stock.E,
    a = auj(),
    d0 = debut(E, a),
    sem = n =>
      Array.from({ length: 7 }, (_, i) => plusJours(a, i - 6 - n * 7)).map(d => {
        const t = d < d0 ? { faits: 0, total: 0 } : tenue(E, d, a);
        return { d, ...t, v: t.total ? Math.round((t.faits / t.total) * 100) : null };
      });
  const S = sem(0),
    P = sem(1),
    som = l => l.reduce((x, y) => ({ f: x.f + y.faits, t: x.t + y.total }), { f: 0, t: 0 }),
    s = som(S),
    p = som(P),
    pc = x => (x.t ? Math.round((x.f / x.t) * 100) + ' %' : '–'),
    H = histo(E, plusJours(a, -6), a);
  const objs = objectifs(E)
      .map(g => ({ g, r: reussite(H.dates.map(d => H.et[g.k][d])) }))
      .filter(x => x.r !== null)
      .sort((x, y) => y.r - x.r),
    bas = objs[objs.length - 1],
    proch = bas && bas.r < 60 && Array.from({ length: 7 }, (_, i) => plusJours(a, i + 1)).find(d => bas.g.jours.includes(jourSemaine(d)));
  return `${segHab('analyse')}<h1>Analyse</h1><p class="intro">Tes 7 derniers jours</p><section class="carte"><strong>Ce que j’ai tenu chaque jour, en %</strong>${
    S.filter(x => x.v !== null).length > 1 ? courbe(S) : '<p class="vide">La courbe apparaît dès le deuxième jour.</p>'
  }</section>
<div class="stats"><div><small>Moyenne</small><b>${pc(s)}</b><em>${
    p.t ? `Semaine d’avant : ${pc(p)}` : 'Première semaine'
  }</em></div><div><small>Choses faites</small><b>${s.f}</b><em>Sur ${pluriel(s.t, 'prévue', 'prévues')}</em></div></div>
<h3>Par objectif</h3>${
    objs
      .map(
        ({ g, r }) =>
          `<a class="b ba" href="#habitude-${g.k}">${ico(g.icone, 19)}<strong class="g">${h(g.nom)}</strong><small>${r} %</small><span class="jauge"><i style="width:${r}%"></i></span></a>`,
      )
      .join('') || '<p class="vide">Coche tes premières habitudes. Les résultats arrivent demain.</p>'
  }
${proch ? `<div class="mot">${ico('lightbulb', 20)}<span class="g"><b>${h(bas.g.nom)}</b> avance peu. Essaie juste ceci ${dateCourte(proch, a)} : « ${h(bas.g.petit)} », ${duree(bas.g.petitMin)}.</span></div>` : ''}`;
};

// Bilan du soir. Ouvert après minuit, il parle encore de la veille.
let bilanVu = { d: '', ids: new Set() };
Ecrans.bilan = function (id) {
  const a = auj(),
    choisi = /^\d{4}-\d{2}-\d{2}$/.test(id) && id <= a && id >= plusJours(a, -7) ? id : maintenant() < 240 ? plusJours(a, -1) : a,
    d = choisi,
    l = elements(Stock.E, d, a),
    n = new Date();
  if (bilanVu.d !== d) bilanVu = { d, ids: new Set() };
  l.forEach(x => {
    if (!x.fait) bilanVu.ids.add(x.id);
  });
  const v = l.filter(x => bilanVu.ids.has(x.id)),
    deja = l.length - v.length,
    reste = v.filter(x => !x.fait && !x.non).length;
  return `${retour('habitudes', 'Habitudes')}<section class="main" data-ton="v" style="margin-top:4px"><div class="deux mil" style="justify-content:flex-start;gap:14px">${ico('bell-ring', 30)}<span><strong style="font:700 20px Titre">${
    d === a ? `Il est ${enHeure(n.getHours() * 60 + n.getMinutes())}` : majuscule(dateLongue(d))
  }</strong><small>${
    reste ? pluriel(reste, 'chose n’est pas cochée', 'choses ne sont pas cochées') : 'Tout est noté'
  }</small></span></div></section>
<h1 style="margin-top:20px">${d === a ? 'Qu’as-tu fait aujourd’hui ?' : `Qu’as-tu fait ${dateCourte(d, a)} ?`}</h1>${deja ? `<p class="intro">Déjà coché : ${deja}</p>` : ''}
${
  v
    .map(
      x =>
        `<section class="carte bi" ${ton(x)}><div class="deux mil">${ico(iconeDe(x.k), 22)}<span class="g"><strong>${h(x.titre)}</strong><small>${h(nomObj(x.k))}${
          x.heure ? ', ' + h(x.heure) : ''
        }</small></span></div><div class="ouin"><button ${act(
          'repondre',
          x.id,
          'oui',
        )} aria-pressed="${!!x.fait}">${ico('check', 18, 3)}Fait</button><button class="nonb" ${act('repondre', x.id, 'non')} aria-pressed="${!x.fait && x.non}">${ico('x', 18, 3)}Pas fait</button></div></section>`,
    )
    .join('') || '<p class="vide">Tout est coché. Bravo.</p>'
}
<div class="mot">${ico('moon', 20)}<span class="g">Sans réponse à minuit, une habitude est comptée « pas fait ». Tu peux corriger pendant 7 jours.</span></div><button class="gros" ${act('finirBilan', d)}>Finir ma journée</button>`;
};

// Alarme du soir : l'agenda du téléphone sonne, car une page fermée ne le peut pas.
const alarme = () => {
  const x = reglage('alarme') || {};
  return {
    heure: /^\d\d:\d\d$/.test(x.heure || '') ? x.heure : '21:30',
    jours: Array.isArray(x.jours) && x.jours.length ? x.jours : [1, 2, 3, 4, 5, 6, 7],
  };
};
const JICS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
function rappelAgenda() {
  const A = alarme(),
    [H, M] = A.heure.split(':');
  let d = auj();
  if (minutesDe(A.heure) <= maintenant()) d = plusJours(d, 1);
  while (!A.jours.includes(jourSemaine(d))) d = plusJours(d, 1);
  const f = (j, m) => `${j.replace(/-/g, '')}T${enHeure(m).replace(':', '')}00`,
    m = +H * 60 + +M,
    fin = m + 10,
    regle = A.jours.length === 7 ? 'RRULE:FREQ=DAILY' : `RRULE:FREQ=WEEKLY;BYDAY=${A.jours.map(j => JICS[j - 1]).join(',')}`;
  const lien = window.SEULE ? location.href.split('#')[0] + '#bilan' : '',
    note = lien ? `Cocher ma journée : ${lien}` : 'Ouvre Mon appli de vie, puis Habitudes, Bilan du soir.',
    a = f(d, m),
    b = f(fin >= 1440 ? plusJours(d, 1) : d, fin);
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Bilan du soir')}&dates=${a}/${b}&recur=${encodeURIComponent(regle)}&details=${encodeURIComponent(note)}`,
    ics: [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mon appli de vie//FR',
      'BEGIN:VEVENT',
      'UID:bilan-du-soir@appli-de-vie',
      `DTSTAMP:${f(auj(), 0)}Z`,
      `DTSTART:${a}`,
      `DTEND:${b}`,
      regle,
      'SUMMARY:Bilan du soir',
      `DESCRIPTION:${note.replace(/,/g, '\\,')}`,
      ...(lien ? [`URL:${lien}`] : []),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Bilan du soir',
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n'),
  };
}
Ecrans.alarme = function () {
  const A = alarme(),
    r = rappelAgenda();
  return `${retour('habitudes', 'Habitudes')}<h1>Mon alarme du soir</h1><p class="intro">Elle t’appelle pour cocher ce qui reste.</p>
<div class="he"><button class="rondf" ${act('alarmeHeure', -15)} aria-label="15 minutes plus tôt">${ico('minus')}</button><b>${A.heure}</b>
<button class="rondf" ${act('alarmeHeure', 15)} aria-label="15 minutes plus tard">${ico('plus')}</button></div>
<h3>Quels jours ?</h3><div class="puces jours">${'LMMJVSD'
    .split('')
    .map((x, i) => `<button ${act('alarmeJour', i + 1)} aria-label="${JOURS[i]}" aria-pressed="${A.jours.includes(i + 1)}">${x}</button>`)
    .join('')}</div>
<a class="b gros" target="_blank" rel="noopener" href="${h(r.google)}">${ico('calendar-days')}Mettre dans Google Agenda</a>${
    telecharger ? `<button class="gros second" ${act('alarmeFichier')}>${ico('download')}Fichier pour un autre agenda</button>` : ''
  }
<h3>Comment faire</h3><ol class="pas3">
<li><span><strong>Touche « Mettre dans Google Agenda »</strong>Le rappel est déjà rempli.</span></li>
<li><span><strong>Règle la notification sur « À l’heure de l’événement »</strong>Sinon ton agenda peut te prévenir trop tôt. Puis enregistre.</span></li>
<li><span><strong>Le soir, touche le lien du rappel</strong>Le bilan du soir s’ouvre.</span></li></ol>
<div class="mot">${ico('bell-ring', 20)}<span class="g">Un agenda envoie une notification, parfois discrète. Pour une vraie sonnerie, règle aussi une alarme à ${A.heure} dans l’horloge de ton téléphone.</span></div><p class="intro">Si tu changes l’heure ici, change-la aussi dans ton agenda.</p>`;
};
// Appli ouverte à l'heure dite : elle peut prévenir elle-même.
let sonneLe = '';
function sonnerBilan() {
  const A = alarme(),
    a = auj(),
    ecart = maintenant() - minutesDe(A.heure);
  if (
    document.hidden ||
    sonneLe === a ||
    ecart < 0 ||
    ecart > 5 ||
    !A.jours.includes(jourSemaine(a)) ||
    route()[0] === 'bilan' ||
    enreg ||
    !nonCochees(a).length
  )
    return;
  sonneLe = a;
  avis('C’est l’heure du bilan', () => aller('bilan'), 'Ouvrir');
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(q => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.connect(g);
      g.connect(c.destination);
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.25, c.currentTime + q);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + q + 0.3);
      o.start(c.currentTime + q);
      o.stop(c.currentTime + q + 0.3);
    });
    setTimeout(() => c.close(), 1500);
  } catch {
    /* pas de son */
  }
}
// Le suivi commence le premier jour d'utilisation : rien n'est « pas fait » avant.
function noterDebut() {
  if (['compte', 'local'].includes(Stock.etat) && !reglage('debut')) regler({ debut: debut(Stock.E, auj()) });
}

// Mon espace en tuiles, et la page d'un objectif.
let chercheOuverte = false;
function tuilesEspace() {
  const E = Stock.E,
    a = auj(),
    O = objectifs(E),
    [un, ...r] = O,
    T = (g, c = '') => `<a class="b ${c}" href="#objectif-${g.k}">${ico(g.icone, 27)}<strong>${h(g.court)}</strong></a>`,
    n = matrice(E, a).faire.length;
  const faits = Array.from({ length: jourSemaine(a) }, (_, i) => plusJours(lundiDe(a), i)).reduce(
    (s, d) => s + elements(E, d, a).filter(x => x.fait).length,
    0,
  );
  return `<div class="tete mil"><a class="b lien" href="#objectifs">${ico('target', 18)}Mes ${O.length} domaines</a><button class="rond" ${act('chercher')} aria-label="Chercher" aria-expanded="${
    chercheOuverte || !!cherche
  }">${ico('search', 23)}</button></div><h1 class="an">Mon espace</h1><p class="intro">Touche une tuile pour l’ouvrir</p>
${
  chercheOuverte || cherche
    ? `<label class="cherche" for="cherche">${ico('search', 19)}<input id="cherche" type="search" aria-label="Chercher" placeholder="Chercher partout" value="${h(cherche)}" autocomplete="off"></label><div id="resultats">${resultats()}</div>`
    : ''
}
<div class="tuilage">${un ? `<a class="b grande" href="#objectif-${un.k}">${paysage()}<em>${ico(un.icone, 17)}${h(un.court)}</em></a>` : ''}${r
    .slice(0, 4)
    .map(g => T(g))
    .join('')}<button class="large" ${act('ouvrirMatrice')}><strong class="an">Matrice</strong><small>${
    n ? `${pluriel(n, 'tâche', 'tâches')} à faire maintenant` : 'Rien d’urgent'
  }</small><i></i></button><a class="b nombre" href="#analyse"><strong class="an">${faits}</strong><small>${faits > 1 ? 'choses faites' : 'chose faite'} cette semaine</small></a><a class="b moyen" href="#voix">${ico('mic', 26)}<strong>Ma voix</strong></a>${r
    .slice(4)
    .map(g => T(g, 'moyen'))
    .join('')}<a class="b moyen" href="#projets">${ico('square-check', 26)}<strong>Mes objectifs</strong></a></div>`;
}
function teteObjectif(E, g) {
  const a = auj(),
    k = g.k,
    H = histo(E, plusJours(a, -370), a),
    et = H.et[k] || {},
    s = series(H.dates.map(d => et[d])).serie,
    r = reussite(H.dates.filter(d => d.slice(0, 7) === a.slice(0, 7)).map(d => et[d])),
    P = t => parType(E, t),
    nb = t => P(t).length;
  const [n, dit, action, nom] = {
    biz: () => [P('contact').filter(x => ['rencontre', 'interesse'].includes(x.etape)).length, 'à relancer', 'nouveauContact', 'Contact'],
    msg: () => [P('reponse').filter(x => !x.fait).length, 'en attente', 'reponse', 'Personne'],
    vid: () => [P('publication').filter(x => !x.faite).length, 'à publier', 'video', 'Idée'],
    lec: () => [nb('retenu'), 'idées retenues', 'retenu', 'Idée'],
    soin: () => [nb('stage'), 'stages', 'stage', 'Stage'],
    mus: () => [nb('texte'), 'textes', 'nouveauTexte', 'Texte'],
    app: () => [nb('projet'), 'objectifs', 'nouveauProjet', 'Objectif'],
  }[k]?.() || [Object.values(et).filter(x => x === 'ok').length, 'fois'];
  let x = null,
    d = a;
  for (let i = 0; i < 8 && !x; i++) {
    d = plusJours(a, i);
    x = elements(E, d, a).find(y => y.sorte === 'occ' && y.k === k && !y.fait) || null;
  }
  return `${retour('pages', 'Mon espace')}<div class="tete"><h1 class="an">${h(g.nom)}</h1><button class="rond" ${act('rythme', k)} aria-label="Changer ce domaine">${ico('pencil', 21)}</button></div><p class="intro">${h(g.but)}</p>
<a class="b infos" href="#habitude-${k}">${ico('flame', 17)}${pluriel(s, 'jour', 'jours')} de suite<span>Voir mon suivi</span>${ico('chevron-right', 18)}</a>
<div class="tuilage obj"><div class="action">${
    x
      ? `<small>${majuscule(dateCourte(d, a))}, ${h(x.heure)}</small><strong>${h(x.titre)}</strong><small>${duree(x.min)}</small>`
      : '<strong>Rien de prévu cette semaine</strong>'
  }</div><div class="petit"><strong class="an">${n}</strong><small>${dit}</small></div><div class="petit" data-ton="v"><strong class="an">${r === null ? '–' : r + ' %'}</strong><small>ce mois</small></div></div>
<div class="dbl">${
    x && d === a
      ? `<button class="pl" ${act('commencer', x.id)}>${ico('play', 20)}Commencer</button>`
      : `<a class="b pl" href="#habitude-${k}">${ico('flame', 20)}Mon suivi</a>`
  }${action ? `<button ${act(action)}>${ico('plus', 20)}${nom}</button>` : `<button ${act('rythme', k)}>${ico('clock', 19)}Mon rythme</button>`}</div>`;
}
Ecrans.couleurs = function () {
  return `${retour('reglages', 'Réglages')}<h1>Apparence</h1>${reglerTaille()}<h3>Mes couleurs</h3><p class="intro">Touche une carte pour changer toute l’appli.</p><div class="pals">${Object.entries(
    PALETTES,
  )
    .map(
      ([k, [n, d]]) =>
        `<button ${act('palette', k)} aria-pressed="${k === palette()}"><span class="ap" data-palette="${k}"><i></i><i></i><i></i></span><strong>${n}</strong><small>${d}</small></button>`,
    )
    .join('')}</div>
<h3>Clair ou sombre</h3><div class="puces">${Object.entries(MODES)
    .map(([k, n]) => `<button ${act('mode', k)} aria-pressed="${k === mode()}">${n}</button>`)
    .join('')}</div>`;
};

const ActionsJour = {
  choisirJour(d) {
    jourChoisi = d;
    if (vueJour() === 'matrice' && d !== auj()) regler({ vueJour: 'details' });
    rendre(true);
  },
  listeJour(s) {
    listeJour = s;
    if (vueJour() === 'matrice') regler({ vueJour: 'details' });
    rendre(true);
  },
  vueJour(v) {
    if (v === 'matrice') jourChoisi = auj();
    regler({ vueJour: v });
    rendre(true);
  },
  ouvrirMatrice() {
    jourChoisi = auj();
    regler({ vueJour: 'matrice' });
    aller('aujourdhui');
  },
  vueMatrice(v) {
    regler({ vueMatrice: v });
    rendre(true);
  },
  taille(sens) {
    regler({ taille: TAILLES[Math.max(0, Math.min(TAILLES.length - 1, TAILLES.indexOf(taille()) + +sens))] });
    rendre(true);
  },
  toutesCases() {
    toutesCases = true;
    rendre(true);
  },
  vuUrgent(id) {
    Stock.mettre(id, { vuUrgent: Stock.E[id].limite });
    rendre(true);
  },
  caseObjectif(k, v) {
    if (rappelFeuille) rappelFeuille();
    Stock.mettre('objectif-' + k, { type: 'objectif', important: v[0] === '1', urgent: v[1] === '1' });
    rendre(true);
    avis(`Rangé dans « ${CASES[nomCase(v[0] === '1', v[1] === '1')][0]} »`);
  },
  repondre(id, v) {
    const d = bilanVu.d;
    if (v === 'oui') valider(id, true, 0, d);
    else if (id.includes('/')) {
      const [j, k] = id.split('/');
      Stock.mettre('jour-' + j, {
        type: 'jour',
        date: j,
        occ: { [k]: { fait: null, min: null, titre: null, non: new Date().toISOString() } },
      });
    } else {
      if (Stock.E[id].fait) valider(id, false);
      Stock.mettre(id, { non: d });
    }
    rendre(true);
  },
  finirBilan(d, x) {
    Stock.mettre('jour-' + d, { type: 'jour', date: d, bilan: new Date().toISOString() });
    if (x) return rendre(true);
    bilanVu = { d: '', ids: new Set() };
    aller('habitudes');
    avis('Journée finie. Repose-toi bien.');
  },
  alarmeHeure(n) {
    regler({ alarme: { heure: enHeure((minutesDe(alarme().heure) + +n + 1440) % 1440) } });
    rendre(true);
  },
  alarmeJour(j) {
    const l = alarme().jours,
      x = l.includes(+j) ? l.filter(y => y !== +j) : [...l, +j].sort();
    if (!x.length) return avis('Garde au moins un jour.');
    regler({ alarme: { jours: x } });
    rendre(true);
  },
  async alarmeFichier() {
    try {
      await telecharger.save({ filename: 'bilan-du-soir.ics', data: rappelAgenda().ics });
      avis('Ouvre le fichier pour l’ajouter à ton agenda.');
    } catch {
      avis('Le fichier n’a pas été enregistré.');
    }
  },
  chercher() {
    chercheOuverte = !(chercheOuverte || cherche);
    if (!chercheOuverte) cherche = '';
    rendre(true);
    const e = $('#cherche');
    if (e) e.focus();
  },
  palette(k) {
    regler({ palette: k });
    rendre(true);
  },
  mode(k) {
    regler({ mode: k });
    rendre(true);
  },
};
