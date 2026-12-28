// Pages libres, vues de listes et recherche. Chargé après ecrans.js, avant app.js.
// l : fini ou réussi, v : demande ton attention, e : en cours. Le reste est neutre.
const TEINTES = {
  encours: 'e',
  averifier: 'v',
  fait: 'l',
  interesse: 'v',
  client: 'l',
  tourner: 'v',
  monter: 'e',
  publiee: 'l',
  ecriture: 'e',
  studio: 'v',
  fini: 'l',
};
const blocsDe = modele => MODELES[modele][1].map(([t, x, y]) => ({ t, x, ...(y ? { y, o: true } : {}) }));
const tag = (t, c) => (t ? `<span class="tag ${c || ''}">${h(t)}</span>` : '');
const props = l =>
  `<dl class="props">${l
    .filter(x => x && x[2])
    .map(([i, n, v]) => `<dt>${ico(i, 17)}${n}</dt><dd>${v}</dd>`)
    .join('')}</dl>`;
// En-tête d'une page : couverture, icône posée dessus, titre.
const entete = ({ ton, couv, icone: i, sur, titre, fin = '' }) =>
  `<header class="hero ${couv ? '' : 'nue'}" ${ton ? `data-ton="${ton}"` : ''}>${
    couv ? `<div class="couv">${couv}</div>` : ''
  }<div class="tete"><span class="pic">${ico(i, 32)}</span>${fin}</div>${sur ? `<p class="sur">${sur}</p>` : ''}<h1>${h(titre)}</h1></header>`;

// Une même liste, plusieurs vues. Le choix de vue est gardé dans les réglages.
const VUES = {
  liste: ['Liste', 'list'],
  tableau: ['Tableau', 'table'],
  colonnes: ['Colonnes', 'columns-3'],
  calendrier: ['Calendrier', 'calendar-days'],
};
let calVu = auj().slice(0, 7),
  jourCal = auj();
function vues(cle, o) {
  const choix = ((Stock.E.reglages || {}).vues || {})[cle],
    v = o.vues.includes(choix) ? choix : o.vues[0],
    l = o.items;
  const ouvre = x => (o.href ? `href="#${o.href(x)}"` : act(o.action, x.id)),
    bal = o.href ? 'a' : 'button';
  const corps = {
    liste: () => o.liste(),
    tableau: () =>
      l.length
        ? `<div class="defile" tabindex="0" role="region" aria-label="Tableau, glisse sur le côté"><table><thead><tr><th>${o.nom}</th>${o.champs.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${l
            .map(
              x =>
                `<tr><td><${bal} class="b" ${ouvre(x)}>${h(x[o.titre])}</${bal}></td>${o.champs.map(c => `<td>${c[1](x)}</td>`).join('')}</tr>`,
            )
            .join('')}</tbody></table></div>`
        : '',
    colonnes: () =>
      `<div class="defile cols" tabindex="0" role="region" aria-label="Colonnes, glisse sur le côté">${Object.entries(o.groupes)
        .map(([g, n]) => {
          const x = l.filter(y => (y[o.groupe] || Object.keys(o.groupes)[0]) === g);
          return `<section><h4>${tag(n, TEINTES[g])}<small>${x.length}</small></h4>${x
            .map(
              y =>
                `<${bal} class="b fic" ${ouvre(y)}><strong>${h(y[o.titre])}</strong>${o.sous ? `<small>${h(o.sous(y))}</small>` : ''}</${bal}>`,
            )
            .join('')}</section>`;
        })
        .join('')}</div>`,
    calendrier: () => {
      const p = versDate(calVu + '-01'),
        n = new Date(p.getFullYear(), p.getMonth() + 1, 0).getDate(),
        js = Array.from({ length: n }, (_, i) => plusJours(calVu + '-01', i)),
        du = l.filter(x => x[o.date] === jourCal);
      return `<div class="tete mil"><button class="rond" ${act('calMois', -1)} aria-label="Mois d’avant">${ico('chevron-left')}</button><strong>${majuscule(MOIS[p.getMonth()])} ${p.getFullYear()}</strong><button class="rond" ${act('calMois', 1)} aria-label="Mois d’après">${ico('chevron-right')}</button></div><div class="agenda">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<b>${x}</b>`).join('')}${'<span></span>'.repeat(jourSemaine(js[0]) - 1)}${js
        .map((x, i) => {
          const q = l.filter(y => y[o.date] === x).length;
          return `<button ${act('calJour', x)} aria-pressed="${x === jourCal}" aria-label="${dateLongue(x)}, ${q || 'rien de'} prévu" class="${x === auj() ? 'auj' : ''}">${i + 1}<i>${'<u></u>'.repeat(Math.min(3, q))}</i></button>`;
        })
        .join('')}</div>${
        jourCal.startsWith(calVu)
          ? `<h3>${majuscule(dateLongue(jourCal))}</h3><div class="liste">${
              du.map(x => ligne({ t: x[o.titre], s: o.sous ? o.sous(x) : '', a: o.action, v: x.id, href: o.href && o.href(x) })).join('') ||
              '<p class="vide">Rien ce jour-là.</p>'
            }</div>`
          : ''
      }`;
    },
  }[v]();
  return `<div class="onglets" role="group" aria-label="Vue">${o.vues
    .map(x => `<button ${act('vue', cle, x)} aria-pressed="${x === v}">${ico(VUES[x][1], 17)}${VUES[x][0]}</button>`)
    .join('')}</div>${corps || '<p class="vide">Rien ici pour l’instant.</p>'}`;
}

// Pages libres : une suite de blocs { t: sorte, x: texte, y: suite, f: coché, o: ouvert }.
const SORTES = {
  texte: ['Texte', 'text'],
  titre: ['Titre', 'heading'],
  case: ['Case', 'square-check'],
  puce: ['Puce', 'list'],
  note: ['Encadré', 'lightbulb'],
  pli: ['Dépliant', 'chevron-down'],
  trait: ['Trait', 'minus'],
};
const ICONES_PAGE = {
  'file-text': 'Page',
  'book-open': 'Livre',
  lightbulb: 'Idée',
  briefcase: 'Travail',
  brain: 'Cerveau',
  stethoscope: 'Soins',
  'mic-vocal': 'Micro',
  video: 'Vidéo',
  target: 'Cible',
  bookmark: 'Repère',
};
const MODELES = {
  vide: ['Page vide', [['texte', '']]],
  cours: [
    'Fiche de cours',
    [
      ['note', 'L’idée principale en une phrase'],
      ['titre', 'À retenir'],
      ['puce', ''],
      ['titre', 'Questions pour me tester'],
      ['pli', 'Question', 'Réponse'],
      ['titre', 'À revoir'],
      ['case', ''],
    ],
  ],
  journal: [
    'Journal du jour',
    [
      ['titre', 'Ce que j’ai fait'],
      ['puce', ''],
      ['titre', 'Ce que j’ai appris'],
      ['texte', ''],
      ['titre', 'Demain'],
      ['case', ''],
    ],
  ],
  video: [
    'Plan de vidéo',
    [
      ['note', 'La phrase du début'],
      ['titre', 'Ce que je montre'],
      ['puce', ''],
      ['titre', 'Avant de tourner'],
      ['case', 'Lumière'],
      ['case', 'Son'],
      ['titre', 'Texte à publier'],
      ['texte', ''],
    ],
  ],
};
const iconePage = p => (ICONES[p.icone] ? p.icone : 'file-text');
const pagesDe = parent =>
  parType(Stock.E, 'page')
    .filter(p => (parent ? p.parent === parent : !p.parent || !(Stock.E[p.parent] || OBJECTIFS.some(o => o.k === p.parent))))
    .sort((a, b) => a.cree.localeCompare(b.cree));
const sousPages = parent => {
  const l = pagesDe(parent);
  return `<h3>Pages</h3>${l.length ? `<div class="liste">${l.map(p => ligne({ k: p.teinte, nomIcone: iconePage(p), t: p.titre, href: 'page-' + p.id })).join('')}</div>` : ''}${plusLigne('nouvellePage', parent, 'Ajouter une page ici')}`;
};
const zone = (n, v, nom, ex) => `<textarea rows="1" data-z="${n}" aria-label="${nom}" placeholder="${ex}">${h(v || '')}</textarea>`;
function bloc(b) {
  const t = SORTES[b.t] ? b.t : 'texte',
    nom = SORTES[t][0];
  const gauche =
    {
      case: `<button class="coche" ${act('caseBloc')} aria-pressed="${!!b.f}" aria-label="Cocher"><i>${ico('check', 15, 3)}</i></button>`,
      puce: '<span class="pu"></span>',
      note: `<span class="pi">${ico('lightbulb', 20)}</span>`,
      pli: `<button class="coche fl" ${act('plierBloc')} aria-pressed="${!!b.o}" aria-label="Ouvrir ou fermer">${ico('chevron-right', 18)}</button>`,
    }[t] || '';
  return `<div class="bloc-p t-${t}" data-t="${t}">${gauche}${
    t === 'trait'
      ? `<button class="tr" ${act('oterTrait')} aria-label="Enlever ce trait"><hr></button>`
      : `<div class="g">${zone(
          'x',
          b.x,
          nom,
          { titre: 'Titre', case: 'À faire', puce: 'Élément', note: 'À retenir', pli: 'Titre du dépliant' }[t] ||
            'Écris, ou tape / pour choisir',
        )}${t === 'pli' ? zone('y', b.y, 'Contenu du dépliant', 'Ce qui se cache dedans') : ''}</div>`
  }</div>`;
}

// Arbre de l'espace : objectifs, ce qu'ils contiennent, puis les pages libres.
const ouverts = new Set();
let cherche = '';
const enfants = k => {
  const E = Stock.E,
    l = (type, r, c, i) => parType(E, type).map(x => ({ t: x[c], href: `${r}-${x.id}`, i, k: x.k })),
    buts = l('projet', 'projet', 'nom', 'target').filter(x => (x.k || 'app') === k);
  const fixes =
    {
      soin: (E.reglages || {}).sansSoutenance ? [] : [{ t: 'Ma soutenance', href: 'soutenance', i: 'timer' }],
      msg: [{ t: 'Lire WhatsApp', href: 'whatsapp', i: 'message-circle' }],
      vid: [{ t: 'Mes publications', href: 'publications', i: 'calendar-days' }],
      mus: l('texte', 'texte', 'titre', 'mic-vocal'),
    }[k] || [];
  return [...buts, ...fixes, ...pagesDe(k).map(p => ({ t: p.titre, href: 'page-' + p.id, i: iconePage(p), id: p.id, k: p.teinte }))];
};
const branche = (n, prof) => {
  const e = n.id ? enfants(n.id) : [],
    o = ouverts.has(n.id);
  return `<div class="br" style="--p:${Math.min(prof, 4)}">${
    e.length
      ? `<button class="fl" ${act('plier', n.id)} aria-pressed="${o}" aria-label="${o ? 'Fermer' : 'Ouvrir'} ${h(n.t)}">${ico('chevron-right', 18)}</button>`
      : '<span class="fl"></span>'
  }<a class="b g" href="#${n.href}">${ico(n.i, 20)}<span>${h(n.t)}</span></a></div>${o && prof < 8 ? e.map(x => branche({ ...x, k: x.k || n.k }, prof + 1)).join('') : ''}`;
};
const TROUVE = {
  page: ['Page', 'titre', 'page-'],
  projet: ['Objectif', 'nom', 'projet-'],
  mission: ['Mission', 'titre', 'mission-'],
  sous: ['Sous-tâche', 'titre', ''],
  texte: ['Texte', 'titre', 'texte-'],
  contact: ['Client', 'nom'],
  reponse: ['À répondre', 'qui'],
  video: ['Vidéo', 'titre'],
  publication: ['Publication', 'titre', 'programmer-'],
  livre: ['Lecture', 'titre'],
  retenu: ['Idée retenue', 'texte'],
  geste: ['Geste', 'nom'],
  stage: ['Stage', 'lieu'],
  question: ['Question du jury', 'titre'],
  vocal: ['Enregistrement', 'titre', 'vocal-'],
  note: ['À trier', 'texte', 'trier'],
  tache: ['Tâche', 'titre'],
};
const simple = s =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
function resultats() {
  const q = simple(cherche.trim());
  if (!q) return '';
  const l = Object.entries(Stock.E)
    .filter(
      ([, x]) =>
        TROUVE[x.type] &&
        simple(
          [
            x[TROUVE[x.type][1]],
            x.note,
            x.corps,
            x.type === 'vocal' ? x.texte : '',
            x.detail,
            ...(x.blocs || []).flatMap(b => [b.x, b.y]),
          ].join(' '),
        ).includes(q),
    )
    .slice(0, 30);
  return `<div class="liste">${
    l
      .map(([id, x]) => {
        const [n, c, r] = TROUVE[x.type];
        return ligne({
          t: x[c] || n,
          s: n,
          ...(x.type === 'note'
            ? { href: r }
            : r
              ? { href: r + id }
              : x.type === 'tache' || x.type === 'sous'
                ? adresseDe(id)
                  ? { href: adresseDe(id) }
                  : { a: 'tacheLibre', v: x.tache || id }
                : { a: x.type, v: id }),
        });
      })
      .join('') || '<p class="vide">Rien trouvé avec ces mots.</p>'
  }</div>`;
}
const segPages = x =>
  `<div class="seg">${[
    ['pages', 'Pages'],
    ['projets', 'Objectifs'],
    ['objectifs', 'Domaines'],
  ]
    .map(([r, n]) => `<a class="${r === x ? 'on' : ''}" href="#${r}">${n}</a>`)
    .join('')}</div>`;

Object.assign(Ecrans, {
  pages() {
    const l = pagesDe('');
    return `${tuilesEspace()}
<h3>Tout ce qu’il contient</h3><div class="arbre">${objectifs(Stock.E)
      .map(o => branche({ t: o.nom, href: 'objectif-' + o.k, i: o.icone, id: o.k, k: o.k }, 0))
      .join('')}</div>
<h3>Mes pages</h3><div class="arbre">${
      l.map(p => branche({ t: p.titre, href: 'page-' + p.id, i: iconePage(p), id: p.id, k: p.teinte }, 0)).join('') ||
      '<p class="vide">Une page peut contenir du texte, des cases, des listes et d’autres pages.</p>'
    }</div>${plusLigne('nouvellePage', '', 'Nouvelle page')}`;
  },
  page(id) {
    const p = Stock.E[id];
    if (!p || p.type !== 'page') return this.pages();
    const o = OBJECTIFS.find(x => x.k === p.parent),
      m = Stock.E[p.parent];
    return `${o ? retour('objectif-' + o.k, o.nom) : m ? retour('page-' + p.parent, m.titre) : retour('pages', 'Mon espace')}${fondImage(p)}${entete(
      {
        couv: couvImage(p) || (enFond(p) ? '' : p.couv === 'paysage' ? paysage() : scene(p.couv)),
        icone: iconePage(p),
        titre: p.titre,
        fin: `<span class="actes">${boutonImage(id)}<button class="rond" ${act('modifierPage', id)} aria-label="Modifier le titre, l’icône et la couverture">${ico('pencil')}</button></span>`,
      },
    )}
<div id="blocs" data-page="${h(id)}">${(p.blocs && p.blocs.length ? p.blocs : [{ t: 'texte', x: '' }]).map(bloc).join('')}<div class="outils" role="group" aria-label="Ajouter un bloc">${Object.entries(
      SORTES,
    )
      .map(([s, [n, i]]) => `<button ${act('ajouterBloc', s)}>${ico(i, 18)}${n}</button>`)
      .join('')}</div></div>${sousPages(id)}${relieAuCours(id)}`;
  },
});

// Programmer dans l'outil officiel de chaque réseau. L'appli copie et ouvre ; la personne termine là-bas.
// Délais en minutes, relevés en décembre 2026 : ils peuvent changer.
const OUTILS = {
  facebook: {
    outil: 'Meta Business Suite',
    url: 'https://business.facebook.com/latest/composer/',
    min: 20,
    max: 29 * 1440,
    aide: 'Vérifie le nom de ta Page, colle le texte, puis active la programmation.',
  },
  youtube: {
    outil: 'YouTube Studio',
    url: 'https://www.youtube.com/upload',
    min: 0,
    max: 0,
    aide: 'Ajoute la vidéo, puis choisis Programmer à la dernière étape. Sur téléphone, l’appli YouTube peut s’ouvrir à la place.',
  },
  tiktok: {
    outil: 'TikTok Studio',
    url: /Android/i.test(navigator.userAgent)
      ? 'https://play.google.com/store/apps/details?id=com.ss.android.tt.creator'
      : /iPhone|iPad/i.test(navigator.userAgent)
        ? 'https://apps.apple.com/us/app/tiktok-studio/id6478151677'
        : 'https://www.tiktok.com/tiktokstudio/upload',
    min: 15,
    max: 30 * 1440,
    aide: /Android|iPhone|iPad/i.test(navigator.userAgent)
      ? 'Sur téléphone, TikTok programme seulement dans son appli TikTok Studio. Le bouton ouvre sa page : touche Ouvrir, puis Importer.'
      : 'Ajoute la vidéo, puis active Programmer.',
  },
};
// Lien qui copie le texte et ouvre tout de suite la page d'envoi du réseau.
const lienOutil = (x, r, classe, t) =>
  `<a class="b ${classe}" target="_blank" rel="noopener" href="${OUTILS[r].url}" ${act('ouvrirOutil', x.id, r)}>${ico('external-link', 18)}${t}</a>`;
// Dans le planning : un bouton par réseau. Si l'heure ne va pas, le bouton montre d'abord pourquoi.
const boutonsProg = x => {
  const l = reseauxDe(x);
  return !l.length
    ? `<a class="b bt" href="#programmer-${x.id}">Choisir les réseaux</a>`
    : l
        .map(r =>
          estProg(x, r)
            ? `<span class="tag ok">${ico('check', 16)}${RESEAUX[r][0]}</span>`
            : delai(x, r)
              ? `<a class="b bt" href="#programmer-${x.id}">${ico('clock', 18)}${RESEAUX[r][0]}</a>`
              : lienOutil(x, r, 'bt', RESEAUX[r][0]),
        )
        .join('');
};
const reseauxDe = x => Object.keys(RESEAUX).filter(r => x[r]);
const estProg = (x, r) => !!(x.prog || {})[r];
const toutProg = x => reseauxDe(x).length > 0 && reseauxDe(x).every(r => estProg(x, r));
const etatPub = x =>
  x.faite ? tag('Publiée', TEINTES.publiee) : toutProg(x) ? tag('Programmée', TEINTES.publiee) : tag('À programmer', TEINTES.averifier);
function delai(x, r) {
  if (!x.date || !x.heure) return 'Ajoute d’abord un jour et une heure.';
  const [H, M] = x.heure.split(':').map(Number),
    q = versDate(x.date);
  q.setHours(H, M, 0, 0);
  const m = (q - Date.now()) / 60000,
    o = OUTILS[r];
  if (m < Math.max(o.min, 1))
    return m < 0
      ? 'L’heure prévue est passée. Publie maintenant, ou change l’heure.'
      : `L’heure est trop proche : il faut au moins ${o.min || 1} minutes. Publie maintenant, ou change l’heure.`;
  return o.max && m > o.max
    ? `C’est trop loin : ${RESEAUX[r][0]} accepte ${o.max / 1440} jours au maximum. Reviens à partir du ${dateCourte(plusJours(x.date, -o.max / 1440 + 1), auj())}.`
    : '';
}
Ecrans.programmer = function (id) {
  if (!Stock.E[id] || Stock.E[id].type !== 'publication') return this.publications();
  const x = { ...Stock.E[id], id },
    l = reseauxDe(x);
  return `${retour('publications', 'Mes publications')}${entete({
    icone: 'calendar-days',
    sur: `${x.date ? majuscule(dateLongue(x.date)) : 'Sans date'}${x.heure ? ', à ' + h(x.heure) : ''}`,
    titre: x.titre,
    fin: `<button class="rond" ${act('publication', id)} aria-label="Modifier la publication">${ico('pencil')}</button>`,
  })}
<p style="margin-top:10px">${etatPub(x)}</p>${x.aRefaire ? '<p class="intro alerte">Tu as changé cette publication. Change-la aussi là où tu l’avais programmée.</p>' : ''}
<h3>Texte à publier</h3><div class="carte"><p style="white-space:pre-wrap;overflow-wrap:anywhere">${
    x.texte ? h(x.texte) : 'Pas encore de texte. Le titre sera copié.'
  }</p><div class="puces"><button ${act('copierPub', id, 'titre')}>${ico('copy', 18)}Copier le titre</button>${
    x.texte ? `<button ${act('copierPub', id, 'texte')}>${ico('copy', 18)}Copier le texte</button>` : ''
  }</div></div>
<h3>Programmer</h3>${
    l
      .map(r => {
        const o = OUTILS[r],
          on = estProg(x, r),
          a = on || x.faite ? '' : delai(x, r);
        return `<div class="carte"><span class="deux"><strong style="font-size:calc(18px*var(--tz))">${RESEAUX[r][0]}</strong>${on ? tag('Programmée', TEINTES.publiee) : ''}</span>${a ? `<p class="alerte" style="margin-top:6px">${a}</p>` : ''}${lienOutil(
          x,
          r,
          'gros col',
          `Programmer sur ${RESEAUX[r][0]}`,
        )}<p class="intro" style="font-size:calc(15px*var(--tz))">${o.aide}</p><div class="puces"><button ${act('programmee', id, r)} aria-pressed="${on}">${
          on ? ico('check', 18) + 'C’est programmé' : 'J’ai fini de programmer'
        }</button></div></div>`;
      })
      .join('') ||
    `<div class="carte"><p>Choisis d’abord Facebook, YouTube ou TikTok.</p><button class="gros" ${act('publication', id)}>Choisir les réseaux</button></div>`
  }
${x.faite ? '' : `<button class="gros" ${act('publiee', id)}>${ico('check')}Elle est publiée</button>`}`;
};
