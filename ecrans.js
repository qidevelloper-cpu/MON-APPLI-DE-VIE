// Écrans : chaque fonction lit l'état et rend du HTML. Tout texte saisi passe par h().
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const auj = () => versTexte(new Date());
const maintenant = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
const icone = (k, nom) => `<span class="ic">${ico(nom || (OBJECTIFS.find(o => o.k === k) || { icone: 'inbox' }).icone, 22)}</span>`;
const nomObj = k => {
  const g = k && objectif(Stock.E, k);
  return g ? g.nom : 'Sans objectif';
};
const act = (a, v = '', w = '') => `data-a="${a}" data-v="${h(v)}"${w !== '' ? ` data-w="${h(w)}"` : ''}`;
const retour = (vers, nom) => `<a class="b retour" href="#${vers}">${ico('arrow-left', 22)}${h(nom)}</a>`;
const lienSur = u => (/^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '');
const plusLigne = (a, v, t) => `<button class="gros clair" ${act(a, v)}>${ico('plus')}${t}</button>`;
const ligne = ({ k, nomIcone, t, s, a, v, w, href, fin }) => {
  const c = `${k !== undefined ? icone(k, nomIcone) : ''}<span class="g"><strong>${h(t)}</strong>${s ? `<small>${h(s)}</small>` : ''}</span>${fin || ico('chevron-right')}`;
  return href ? `<a class="b li" href="#${href}">${c}</a>` : `<button class="li" ${act(a, v, w)}>${c}</button>`;
};
const coche = (id, on, nom) =>
  `<button class="rondc ${on ? 'on' : ''}" style="width:44px;height:44px" ${act('cocher', id)} aria-pressed="${!!on}" aria-label="${h(nom)}">${on ? ico('check', 20, 3) : ''}</button>`;
const ETATS = {
  fait: ['Fait', 'var(--ct)'],
  encours: ['En cours', 'var(--tv)'],
  averifier: ['À vérifier', 'var(--encre)'],
  afaire: ['À faire', 'var(--bord)'],
};
const aVerifier = () => parType(Stock.E, 'tache').filter(t => t.statut === 'averifier' && !t.fait);
const tri = l => l.sort((a, b) => (b.cree || '').localeCompare(a.cree || ''));

const Ecrans = {
  reduite() {
    const E = Stock.E,
      d = auj(),
      red = (E['jour-' + d] || {}).reduit,
      l = elements(E, d, d).filter(x => !x.fait);
    const plein = l.reduce((a, x) => a + x.plein, 0),
      petit = l.reduce((a, x) => a + x.petitMin, 0);
    return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Journée réduite</h1><p class="intro">Aucun objectif n’est abandonné. Chacun passe à son minimum.</p>
<p class="chrono">${duree(petit)}</p><small>au lieu de ${duree(plein)}, pour ${l.length > 1 ? `les ${l.length} qui restent` : 'ce qui reste'}</small>
<div class="liste">${
      l
        .map(
          x =>
            `<div class="li">${icone(x.k)}<span class="g"><strong>${h(x.petit)}</strong><small>${h(nomObj(x.k))}</small></span><b>${duree(x.petitMin)}</b></div>`,
        )
        .join('') || '<p class="vide">Tout est déjà fait.</p>'
    }</div>
<button class="gros" ${act('reduire', d, red ? '' : '1')}>${red ? 'Revenir à la journée complète' : 'Passer en journée réduite'}</button><a class="b gros clair" href="#aujourdhui">Ne rien changer</a>`;
  },
  seance() {
    if (!seance) return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Pas de séance en cours</h1>`;
    const s = ecoule(),
      but = seance.min * 60,
      reste = but - s,
      E = Stock.E;
    const aides = {
      biz: () =>
        `<h3>Pendant la sortie</h3><div class="carte"><small>Phrase pour commencer</small><strong style="font-size:calc(18px*var(--tz))">${h(
          (E['objectif-biz'] || {}).phrase || 'Bonjour, je propose un service qui peut vous aider. Vous avez deux minutes ?',
        )}</strong><button class="lien" ${act('phrase')}>${ico('pencil', 18)}Changer la phrase</button></div>${plusLigne('nouveauContact', '', 'Noter une personne rencontrée')}`,
      mus: () => `<a class="b gros" href="#textes">Ouvrir mes textes</a>`,
      msg: () => `<a class="b gros" href="#objectif-msg">Voir qui attend</a>`,
      vid: () => `<a class="b gros" href="#objectif-vid">Voir mes vidéos</a>`,
      lec: () => `<a class="b gros" href="#objectif-lec">Noter ma page</a>`,
      soin: () => `<a class="b gros" href="#objectif-soin">Ouvrir mon carnet</a>`,
      app: () => `<a class="b gros" href="#projets">Ouvrir mes projets</a>`,
    };
    const lien = lienSur((objectif(E, seance.k) || {}).lien);
    return `${retour(
      'aujourdhui',
      'Aujourd’hui',
    )}<div class="couv seule">${scene(seance.k)}</div><section class="main"><div class="eti">${h(nomObj(seance.k))}</div><h2>${h(seance.titre)}</h2><div class="chrono" id="chrono">${chrono(reste)}</div><small id="chronoS">${
      reste >= 0 ? 'restantes' : 'de plus que prévu'
    } sur ${duree(seance.min)}</small><div class="barre"><i id="chronoB" style="width:${Math.min(100, (s / but) * 100)}%"></i></div><div class="rang"><button class="gros" ${act('pause')}>${
      seance.t0 ? ico('pause') + 'Pause' : ico('play') + 'Reprendre'
    }</button><button class="gros" ${act('finir')}>${ico('check')}J’ai fini</button></div></section>${
      lien ? `<a class="b gros" target="_blank" rel="noopener" href="${h(lien)}">${ico('external-link')}Ouvrir l’appli liée</a>` : ''
    }${aides[seance.k] ? aides[seance.k]() : ''}<button class="gros clair" ${act('quitter')}>Arrêter sans valider</button>`;
  },
  raconter() {
    const but = brouillon.mode === 'but',
      l = brouillon.taches,
      b = brouillon.but,
      n = l ? l.length : 0;
    const quand = t =>
      t.flou
        ? 'Pas encore clair, ira dans À trier'
        : `${majuscule(dateCourte(t.date, auj()))}${t.heure ? ' à ' + t.heure : ''}, ${duree(t.min)}${t.siPossible ? ', si possible' : ''}`;
    const suite = brouillon.attente
      ? `<section class="main" role="status"><h2>${but ? 'Je cherche les étapes…' : 'Je prépare tes tâches…'}</h2><p>Quelques secondes.</p></section>`
      : l
        ? `<h3>${
            !n
              ? 'Je n’ai rien trouvé. Dis une phrase de plus.'
              : but
                ? `${n} ${n > 1 ? 'étapes' : 'étape'} pour y arriver`
                : `J’ai compris ${n} ${n > 1 ? 'choses' : 'chose'}`
          }</h3>${brouillon.note ? `<p class="intro">${h(brouillon.note)}</p>` : ''}
${
  n
    ? `${
        b
          ? `<div class="liste">${ligne({ k: b.k, nomIcone: 'target', t: b.nom, s: 'Mon objectif, il devient un projet', a: 'modifierBut', fin: ico('pencil') })}</div>`
          : ''
      }<div class="liste">${l.map((t, i) => ligne({ k: t.k, t: t.titre, s: quand(t), a: 'modifierBrouillon', v: i, fin: ico('pencil') })).join('')}</div><button class="gros" ${act('toutAjouter')}>${ico('check')}Tout ajouter</button>${
        brouillon.sansClaude
          ? `<h3>Des étapes plus précises</h3><div class="puces"><a class="b" target="_blank" rel="noopener" href="https://claude.ai/new" ${act('porterClaude')}>${ico('external-link', 18)}1. Copier et ouvrir Claude</a><button ${act('collerClaude')}>${ico('copy', 18)}2. Coller sa réponse</button></div>`
          : ''
      }`
    : ''
}`
        : '';
    return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Créer mes tâches en parlant</h1>
<div class="puces"><button ${act('modeRecit', 'jour')} aria-pressed="${!but}">Ma journée</button><button ${act('modeRecit', 'but')} aria-pressed="${but}">Un objectif à découper</button></div>
${suite}${l || brouillon.attente ? '' : `<p class="intro">${but ? 'Dis ce que tu veux atteindre. L’appli le découpe en petites tâches, jour par jour.' : 'Dis tout en vrac. L’appli en fait des tâches, au bon jour.'}</p>`}
${
  sansMicroIci()
    ? '<p class="intro">Pour parler, touche le micro de ton clavier.</p>'
    : `<button class="micro" data-ton="v" ${act('enregistrer', but ? 'but' : 'jour')}><span>${ico('mic', 44)}</span>${l ? 'Ajouter en parlant' : 'Parler'}</button>`
}
<label for="recit">${l ? 'Ce que tu as dit' : 'Ou écris ici'}<textarea id="recit" placeholder="${
      but
        ? 'Je veux trouver 5 nouveaux clients avant la fin du mois…'
        : 'Demain je dois voir un client, réviser mon cours et écrire un couplet…'
    }">${h(brouillon.recit)}</textarea></label>
<button class="${l ? 'bt vide' : 'gros'}" ${act('ranger')} ${brouillon.attente ? 'disabled' : ''}>${l ? 'Recommencer avec ce texte' : but ? 'Découper en tâches' : 'Créer les tâches'}</button>${
      brouillon.recit && !brouillon.attente ? `<button class="lien" ${act('viderRecit')}>Effacer le texte</button>` : ''
    }`;
  },
  moment() {
    const E = Stock.E,
      d = auj(),
      T = moment;
    const urg = parType(E, 'reponse')
      .filter(r => !r.fait)
      .sort((a, b) => !!b.urgent - !!a.urgent)
      .slice(0, 2)
      .map(r => ({ k: 'msg', titre: `Répondre à ${r.qui}`, min: 5, a: 'ouvrir', v: 'objectif-msg' }));
    const l = elements(E, d, d)
      .filter(x => !x.fait)
      .map(x => (x.plein <= T ? { ...x, titre: x.titre, min: x.min } : { ...x, titre: x.petit, min: x.petitMin }))
      .filter(x => x.min <= T)
      .sort((a, b) => b.min - a.min)
      .map(x => ({ ...x, a: 'commencerCourt', v: x.id }));
    const v = aVerifier()
      .slice(0, 1)
      .map(t => ({ k: t.k || 'app', titre: `Vérifier : ${t.titre}`, min: 5, a: 'ouvrir', v: 'verifier' }));
    const tout = [...urg, ...v, ...l],
      [un, ...autres] = tout;
    return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Combien de temps ?</h1><div class="puces">${[5, 10, 20, 45].map(m => `<button ${act('moment', m)} aria-pressed="${m === T}">${m} min</button>`).join('')}</div>
${
  un
    ? `<section class="main"><div class="eti">${h(nomObj(un.k))}, ${duree(un.min)}</div><h2>${h(un.titre)}</h2><button class="gros" ${act(un.a, un.v)}>${ico('play')}Commencer</button></section>${
        autres.length
          ? `<h3>Ou bien</h3><div class="liste">${autres
              .slice(0, 5)
              .map(x => ligne({ k: x.k, t: x.titre, s: nomObj(x.k), a: x.a, v: x.v, fin: `<b>${duree(x.min)}</b>` }))
              .join('')}</div>`
          : ''
      }`
    : '<p class="vide">Rien d’aussi court aujourd’hui. Repose-toi, ou note une idée.</p>'
}`;
  },
  demain() {
    const E = Stock.E,
      d = plusJours(auj(), 1),
      l = elements(E, d, auj()),
      prevu = l.reduce((a, x) => a + x.min, 0),
      libre = (E['jour-' + d] || {}).libre ?? 240,
      trop = prevu - libre,
      c = trop > 0 ? conseilDeplacer(l, trop) : null,
      m = Math.max(prevu, libre, 1);
    return `${retour('aujourdhui', 'Aujourd’hui')}<p class="sur">${majuscule(dateLongue(d))}</p><h1>${trop > 0 ? `${duree(trop)} de trop demain` : 'Demain tient dans ton temps'}</h1>
<div class="barres"><div><span>Prévu</span><u><i class="p" style="width:${(prevu / m) * 100}%">${duree(prevu)}</i></u></div><div><span>Libre</span><u><i style="width:${(libre / m) * 100}%">${duree(libre)}</i></u></div></div>
<div class="pas"><button class="rond" ${act(
      'libre',
      d,
      Math.max(0, libre - 30),
    )} aria-label="30 minutes de moins">−</button><span class="g">Mon temps libre demain</span><button class="rond" ${act('libre', d, libre + 30)} aria-label="30 minutes de plus">${ico('plus')}</button></div>
${
  c
    ? `<div class="carte"><strong style="font-size:calc(18px*var(--tz))">Déplacer « ${h(c.titre)} » ?</strong><small>${
        c.siPossible ? 'Tu l’as notée « si possible »' : `Cela libère ${duree(c.min)}`
      }</small><div class="puces"><button class="on" ${act('deplacer', c.id, plusJours(d, 1))}>Oui, ${JOURS[jourSemaine(plusJours(d, 1)) - 1]}</button><button ${act('reduire', d, (E['jour-' + d] || {}).reduit ? '' : '1')}>${
        (E['jour-' + d] || {}).reduit ? 'Journée complète' : 'Réduire la journée'
      }</button></div></div>`
    : ''
}
<div class="jour">${l.map(blocJour).join('') || '<p class="vide">Rien de prévu.</p>'}</div>${plusLigne('nouvelleTache', d, 'Ajouter à demain')}<a class="b gros" href="#aujourdhui">Demain est prêt</a>`;
  },
  semaine() {
    const E = Stock.E,
      d = auj(),
      S = semaine(E, lundiVu, d),
      fin = S.jours[6],
      bas = S.lignes.filter(x => x.cases.includes('M')).sort((a, b) => a.faits / a.total - b.faits / b.total)[0];
    return `${segHab('semaine')}<div class="tete"><button class="rond" ${act('semaine', -7)} aria-label="Semaine d’avant">${ico('chevron-left')}</button><p class="sur" style="padding-top:11px">${versDate(lundiVu).getDate()} ${
      MOIS[versDate(lundiVu).getMonth()]
    } au ${versDate(fin).getDate()} ${MOIS[versDate(fin).getMonth()]}</p><button class="rond" ${act('semaine', 7)} aria-label="Semaine d’après">${ico('chevron-right')}</button></div>
<h1>${S.faits} ${S.faits > 1 ? 'séances' : 'séance'} sur ${S.total}</h1><p class="intro">Plein : fait. Contour : prévu. Pointillés : manqué.</p>
<div class="grille"><div class="gr"><span></span>${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => `<b class="${S.jours[i] === d ? 'on' : ''}">${j}</b>`).join('')}</div>${S.lignes
      .map(
        ({ g, cases, faits, total }) =>
          `<div><div class="gl"><strong>${h(g.nom)}</strong><small>${total ? `${faits} sur ${total}` : 'rien'}</small></div><div class="gr"><span>${ico(g.icone)}</span>${cases
            .map(
              (c, i) =>
                `<em class="${c}" title="${dateLongue(S.jours[i])} : ${{ F: 'fait', P: 'prévu', M: 'manqué', '': 'rien' }[c]}">${c === 'F' ? ico('check', 16, 3) : ''}</em>`,
            )
            .join('')}</div></div>`,
      )
      .join('')}</div>
${
  bas
    ? `<div class="carte"><strong style="font-size:calc(18px*var(--tz))">${h(bas.g.nom)} : ${bas.cases.filter(c => c === 'M').length} manqué${
        bas.cases.filter(c => c === 'M').length > 1 ? 's' : ''
      }</strong><small>Change l’heure ou les jours pour que ce soit tenable.</small><a class="b lien" href="#objectif-${bas.g.k}">Ajuster cet objectif${ico('chevron-right')}</a></div>`
    : ''
}
<div class="liste">${ligne({ k: null, nomIcone: 'moon', t: 'Préparer demain', s: 'Vérifier que tout tient', href: 'demain' })}</div>`;
  },
  mois() {
    const E = Stock.E,
      d = auj(),
      p = versDate(moisVu + '-01'),
      n = new Date(p.getFullYear(), p.getMonth() + 1, 0).getDate(),
      js = Array.from({ length: n }, (_, i) => plusJours(moisVu + '-01', i)),
      v = js.map(x => (x > d ? 0 : objectifsTenus(E, x, d))),
      tenus = v.filter(Boolean).length,
      passes = js.filter(x => x <= d && x >= debut(E, d)).length,
      max = objectifs(E).length;
    const dans = (l, c) => l.filter(x => (x[c] || '').startsWith(moisVu)).length;
    const bilan = [
      ['biz', dans(parType(E, 'contact'), 'date'), 'personne rencontrée|personnes rencontrées'],
      [
        'biz',
        dans(
          parType(E, 'contact').filter(c => c.etape === 'client'),
          'clientLe',
        ),
        'nouveau client|nouveaux clients',
      ],
      ['soin', dans(parType(E, 'stage'), 'date'), 'jour de stage|jours de stage'],
      [
        'app',
        dans(
          parType(E, 'tache').filter(t => t.projet),
          'faitLe',
        ),
        'tâche de projet finie|tâches de projet finies',
      ],
      [
        'mus',
        dans(
          parType(E, 'texte').filter(t => t.etat === 'fini'),
          'finiLe',
        ),
        'morceau fini|morceaux finis',
      ],
      ['lec', dans(parType(E, 'retenu'), 'date'), 'idée retenue|idées retenues'],
      [
        'vid',
        dans(
          parType(E, 'video').filter(x => x.etat === 'publiee'),
          'publieeLe',
        ),
        'vidéo publiée|vidéos publiées',
      ],
    ].filter(x => x[1]);
    return `${segHab('mois')}<div class="tete"><button class="rond" ${act('mois', -1)} aria-label="Mois d’avant">${ico('chevron-left')}</button><p class="sur" style="padding-top:11px">${majuscule(
      MOIS[p.getMonth()],
    )} ${p.getFullYear()}</p><button class="rond" ${act('mois', 1)} aria-label="Mois d’après">${ico('chevron-right')}</button></div>
<h1>${tenus} ${tenus > 1 ? 'jours tenus' : 'jour tenu'} sur ${passes}</h1><p class="intro">Plus c’est foncé, plus d’objectifs ont été tenus.</p><div class="carte cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<b>${x}</b>`).join('')}${'<span></span>'.repeat(jourSemaine(js[0]) - 1)}${js
      .map((x, i) => {
        const q = v[i] ? Math.max(18, Math.round((v[i] / max) * 100)) : 0;
        return `<em style="line-height:38px;${
          q ? `background:color-mix(in srgb,var(--l) ${q}%,var(--carte));${q > 45 ? 'color:var(--sl);' : ''}` : ''
        }${x === d ? 'outline:2px solid var(--plein)' : ''}" title="${v[i]} objectifs">${i + 1}</em>`;
      })
      .join('')}</div>
<h3>Ce que tu as construit</h3>${
      bilan.length
        ? `<div class="liste">${bilan.map(([k, nb, t]) => `<div class="li">${icone(k)}<strong class="g">${nb} ${t.split('|')[nb > 1 ? 1 : 0]}</strong></div>`).join('')}</div>`
        : '<p class="vide">Tes résultats du mois apparaîtront ici.</p>'
    }`;
  },
  objectifs() {
    const E = Stock.E,
      S = semaine(E, lundiDe(auj()), auj());
    return `${segPages('objectifs')}<h1>Mes ${S.lignes.length} objectifs</h1><div class="liste">${S.lignes
      .map(
        ({ g, faits, total }) =>
          `<a class="b li" href="#objectif-${g.k}">${icone(g.k)}<span class="g"><small class="nomc">${h(g.nom)}</small><strong>${h(g.but)}</strong><span class="jauge"><i style="width:${
            total ? (faits / total) * 100 : 0
          }%"></i></span><small>${
            total ? `${faits} sur ${total} cette semaine` : 'Rien de prévu cette semaine'
          }</small></span>${ico('chevron-right')}</a>`,
      )
      .join('')}</div>${
      OBJECTIFS.length > S.lignes.length
        ? `<h3>En pause</h3><div class="liste">${OBJECTIFS.filter(o => objectif(E, o.k).arret)
            .map(o => ligne({ k: o.k, t: o.nom, s: 'Toucher pour reprendre', a: 'arret', v: o.k, w: '' }))
            .join('')}</div>`
        : ''
    }`;
  },
  objectif(k) {
    const E = Stock.E,
      g = objectif(E, k);
    if (!g) return this.objectifs();
    const lien = lienSur(g.lien),
      s = semaine(E, lundiDe(auj()), auj()).lignes.find(x => x.g.k === k);
    return `${teteObjectif(E, g)}${lien ? `<a class="b gros" target="_blank" rel="noopener" href="${h(lien)}">${ico('external-link')}Ouvrir l’appli liée</a>` : ''}${Details[k] ? Details[k](E) : ''}<h3>Mon rythme</h3><div>${props(
      [
        ['repeat', 'Séance', h(g.titre)],
        ['calendar-days', 'Jours', g.jours.length ? g.jours.map(j => tag(majuscule(JOURS[j - 1]).slice(0, 3))).join('') : 'aucun jour'],
        ['clock', 'Heure', `${h(g.heure)}, ${duree(g.min)}`],
        ['battery-low', 'Version courte', `${h(g.petit)}, ${duree(g.petitMin)}`],
        s && s.total
          ? [
              'gauge',
              'Cette semaine',
              `${s.faits} sur ${s.total}<span class="jauge"><i style="width:${(s.faits / s.total) * 100}%"></i></span>`,
            ]
          : null,
      ],
    )}<button class="lien" ${act('rythme', k)}>${ico('pencil', 18)}Changer</button></div>
${sousPages(k)}
<button class="gros clair" ${act('arret', k, '1')}>${ico('pause')}Mettre en pause cet objectif</button>`;
  },
  projets() {
    const E = Stock.E,
      T = tri(parType(E, 'tache')),
      l = parType(E, 'projet').sort((a, b) => (b.vu || '').localeCompare(a.vu || ''));
    return `${segPages('projets')}<h1>Où j’en suis</h1><div class="leg">${Object.values(ETATS)
      .map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`)
      .join('')}</div>
<div class="liste">${
      l
        .map(p => {
          const t = T.filter(x => x.projet === p.id),
            n = e => t.filter(x => x.statut === e).length,
            s = t.find(x => x.statut === 'encours') || t.find(x => x.statut === 'averifier') || t.find(x => x.statut === 'afaire'),
            j = p.vu ? Math.round((versDate(auj()) - versDate(p.vu)) / 864e5) : null;
          return `<a class="b li" href="#projet-${p.id}"><span class="g"><span class="deux"><strong style="font-size:calc(18px*var(--tz))">${h(p.nom)}</strong><small>${t.length ? `${n('fait')} sur ${t.length}` : ''}</small></span>${
            t.length
              ? `<span class="etats">${Object.entries(ETATS)
                  .map(([e, [, c]]) => (n(e) ? `<i style="flex:${n(e)};background:${c}"></i>` : ''))
                  .join('')}</span>`
              : ''
          }<strong style="font-size:calc(15px*var(--tz))">${s ? 'Ensuite : ' + h(s.titre) : 'Ajoute la prochaine tâche'}</strong>${
            j !== null
              ? `<small class="${j > 9 ? 'alerte' : ''}">Ouvert ${j === 0 ? 'aujourd’hui' : j === 1 ? 'hier' : `il y a ${j} jours`}</small>`
              : ''
          }</span>${ico('chevron-right')}</a>`;
        })
        .join('') || '<p class="vide">Ajoute ton premier projet.</p>'
    }</div><button class="gros" data-ton="v" ${act('modeRecit', 'but')}>${ico('mic')}Dire un objectif à découper</button>${plusLigne('nouveauProjet', '', 'Nouveau projet')}`;
  },
  projet(id) {
    const E = Stock.E,
      p = E[id];
    if (!p) return this.projets();
    const t = tri(parType(E, 'tache').filter(x => x.projet === id)),
      e = etatVu,
      l = t.filter(x => x.statut === e),
      s = t.find(x => x.statut === 'encours'),
      lien = lienSur(p.lien);
    return `${retour('projets', 'Projets')}${entete({ icone: 'wrench', titre: p.nom, fin: `<button class="rond" ${act('modifierProjet', id)} aria-label="Modifier le projet">${ico('pencil')}</button>` })}${props(
      [
        ['target', 'Objectif', tag(nomObj(p.k))],
        ['clock', 'Ouvert', p.vu ? dateCourte(p.vu, auj()) : ''],
        ['check', 'Avancement', t.length ? `${t.filter(x => x.statut === 'fait').length} sur ${t.length}` : ''],
      ],
    )}
<section class="main"><div class="eti">${ico('bookmark', 18)}${p.arret ? 'Tu t’es arrêté·e ici' : 'Point d’arrêt'}</div><h2>${h(p.arret || (s ? s.titre : 'Rien de noté'))}</h2>${
      lien
        ? `<a class="b gros" target="_blank" rel="noopener" ${act('vuProjet', id)} href="${h(lien)}">${ico('external-link')}Reprendre</a>`
        : ''
    }<button class="gros" ${act('pointArret', id)}>${ico('bookmark')}Noter où je m’arrête</button></section>
<h3>Tâches</h3>${vues('taches', {
      items: t,
      titre: 'titre',
      nom: 'Tâche',
      action: 'tacheProjet',
      groupe: 'statut',
      groupes: Object.fromEntries(['afaire', 'encours', 'averifier', 'fait'].map(c => [c, ETATS[c][0]])),
      vues: ['liste', 'colonnes', 'tableau'],
      champs: [
        ['État', x => tag((ETATS[x.statut] || ETATS.afaire)[0], TEINTES[x.statut])],
        ['Détail', x => h(x.detail || '')],
        ['Fait', x => (x.faitLe ? dateCourte(x.faitLe, auj()) : '')],
      ],
      sous: x => x.detail || '',
      liste: () => `<div class="puces">${Object.entries(ETATS)
        .map(([c, [n]]) => `<button ${act('etatVu', c)} aria-pressed="${c === e}">${n} ${t.filter(x => x.statut === c).length}</button>`)
        .join('')}</div>
<div class="liste">${
        l
          .map(
            x =>
              `<button class="li" ${act('tacheProjet', x.id)}><i class="pt" style="background:${ETATS[e][1]}"></i><span class="g"><strong>${h(x.titre)}</strong>${
                x.preuve ? `<small>Preuve : ${h(x.preuve)}</small>` : ''
              }${x.detail ? `<small>${h(x.detail)}</small>` : ''}${
                x.faitLe
                  ? `<small>Fait ${dateCourte(x.faitLe, auj())}</small>`
                  : x.date
                    ? `<small>${majuscule(dateCourte(x.date, auj()))}${x.heure ? ' à ' + h(x.heure) : ''}</small>`
                    : ''
              }</span>${ico('chevron-right')}</button>${boutonPhoto(x)}${boutonVocal(x)}`,
          )
          .join('') || '<p class="vide">Rien ici.</p>'
      }</div>`,
    })}${plusLigne('nouvelleTacheProjet', id, 'Ajouter une tâche')}`;
  },
  verifier() {
    const l = aVerifier();
    return `${retour('aujourdhui', 'Aujourd’hui')}<h1>${l.length ? `${l.length} ${l.length > 1 ? 'choses' : 'chose'} à vérifier` : 'Rien à vérifier'}</h1><p class="intro">${l.length ? 'Approuve, ou dis quoi changer.' : 'Quand une tâche de projet passe « À vérifier », elle arrive ici.'}</p>${l
      .map(
        t =>
          `<div class="carte"><small>${h(
            (Stock.E[t.projet] || {}).nom || nomObj(t.k),
          )}</small><strong style="font-size:calc(18px*var(--tz))">${h(t.titre)}</strong>${
            t.detail ? `<small>${h(t.detail)}</small>` : ''
          }<button class="gros" ${act('approuver', t.id)}>${ico('check')}J’approuve</button><div class="puces"><button ${act('changer', t.id)}>Dire quoi changer</button></div></div>`,
      )
      .join('')}`;
  },
  trier() {
    const l = tri(parType(Stock.E, 'note').filter(n => !n.range)),
      tard = l.filter(n => n.tard),
      vite = l.filter(n => !n.tard);
    return `<p class="sur">À trier</p><h1>Vide ta tête ici</h1><label for="note" style="font-weight:400"><textarea id="note" placeholder="Écris-le, même si ce n’est pas clair…" style="min-height:84px">${h(brouillon.note2 || '')}</textarea></label>${
      dictee ? `<button class="gros clair" ${act('dicter', 'note')}>${ico('mic')}<span id="micro">Parler</span></button>` : ''
    }<button class="gros" ${act('garderNote')}>Garder</button>
<h3>${vite.length ? `${vite.length} ${vite.length > 1 ? 'choses' : 'chose'} à éclaircir` : 'Rien à éclaircir'}</h3>${vite
      .map((n, i) =>
        i
          ? ''
          : `<div class="carte"><strong style="font-size:calc(18px*var(--tz))">« ${h(n.texte)} »</strong><small>Noté ${dateCourte(
              versTexte(new Date(n.cree)),
              auj(),
            )}</small><p style="margin-top:12px;font-weight:600">Quel serait le premier petit geste ?</p><div class="puces"><button class="on" ${act('eclaircir', n.id)}>Je sais, on y va</button><button ${act('noteTard', n.id)}>Plus tard</button><button ${act('noteOublier', n.id)}>Laisser tomber</button></div></div>`,
      )
      .join('')}
${
  vite.length > 1
    ? `<div class="liste">${vite
        .slice(1)
        .map(n => ligne({ t: n.texte, s: 'Noté ' + dateCourte(versTexte(new Date(n.cree)), auj()), a: 'eclaircir', v: n.id }))
        .join('')}</div>`
    : ''
}${tard.length ? `<h3>Plus tard</h3><div class="liste">${tard.map(n => ligne({ t: n.texte, a: 'eclaircir', v: n.id })).join('')}</div>` : ''}`;
  },
  textes() {
    const l = parType(Stock.E, 'texte').sort((a, b) => (b.modif || b.cree).localeCompare(a.modif || a.cree));
    return `${retour('objectif-mus', 'Rap et musique')}<h1>Mes textes</h1>${vues('textes', {
      items: l,
      titre: 'titre',
      nom: 'Titre',
      href: t => 'texte-' + t.id,
      groupe: 'etat',
      groupes: Object.fromEntries(Object.entries(ETATS_TEXTE).map(([a, b]) => [a, majuscule(b)])),
      vues: ['liste', 'colonnes', 'tableau'],
      champs: [
        ['Étape', t => tag(majuscule(ETATS_TEXTE[t.etat] || ''), TEINTES[t.etat])],
        ['Genre', t => GENRES[t.genre] || ''],
        ['BPM', t => h(t.bpm || '')],
        ['Lignes', t => mesures(t.corps)],
      ],
      sous: t => `${GENRES[t.genre] || 'Texte'}, ${mesures(t.corps)} lignes`,
      liste: () => listeTextes(l),
    })}${plusLigne('nouveauTexte', '', 'Nouveau texte')}`;
  },
  texte(id) {
    const t = Stock.E[id];
    if (!t) return this.textes();
    return `${retour(
      'textes',
      'Mes textes',
    )}<div class="tete"><h1>${h(t.titre)}</h1><button class="rond" ${act('modifierTexte', id)} aria-label="Modifier la fiche">${ico('pencil')}</button></div><p class="intro">${h(
      GENRES[t.genre] || 'Texte',
    )}, ${h(ETATS_TEXTE[t.etat] || '')}${t.bpm ? `, ${h(t.bpm)} BPM` : ''}</p>
<div class="seg" style="margin:14px 0 10px"><button class="${vueRimes ? '' : 'on'}" ${act('vueRimes', '')}>Écrire</button><button class="${vueRimes ? 'on' : ''}" ${act('vueRimes', '1')}>Voir les rimes</button></div>
${
  vueRimes
    ? `<div class="carte">${
        rimes(t.corps || '')
          .map(({ l, r }) =>
            !l
              ? '<br>'
              : /^\[.*\]$/.test(l)
                ? `<p class="section">${h(l.slice(1, -1))}</p>`
                : `<div class="rime">${r ? `<b class="r${(r.charCodeAt(0) - 65) % 4}">${r}</b>` : '<b></b>'}<span>${h(l)}</span></div>`,
          )
          .join('') || '<p class="vide">Écris d’abord quelques lignes.</p>'
      }</div><p class="intro">Même lettre : les fins de ligne se ressemblent. C’est un repère d’après l’écriture, fie-toi à ton oreille.</p>`
    : `<div class="puces">${['Couplet', 'Refrain', 'Pont']
        .map(s => `<button ${act('section', s, id)}>+ ${s}</button>`)
        .join(
          '',
        )}</div><textarea class="texte" id="corps" data-auto="${h(id)}" aria-label="Paroles" placeholder="Écris ta première ligne…" style="margin-top:10px">${h(t.corps || '')}</textarea><small id="mesures">${mesures(t.corps)} lignes. Enregistré tout seul.</small>`
}
<h3>Battement</h3><div class="pas"><button class="rond" ${act('bpm', id, -5)} aria-label="Moins vite">−</button><b>${h(t.bpm || 90)}</b><button class="rond" ${act('bpm', id, 5)} aria-label="Plus vite">${ico('plus')}</button><button class="bt" ${act('battre', id)}>${
      battement ? 'Arrêter' : 'Écouter'
    }</button></div>`;
  },
  whatsapp() {
    const L = lecture;
    return `${retour('objectif-msg', 'Messages')}<h1>Lire mes messages</h1><p class="intro">Donne à l’appli une discussion WhatsApp. Claude te dit qui attend, ce qui est urgent et propose une réponse.</p>
${
  !claudeAide || claudeAide.sansMessages
    ? `<p class="intro alerte">${
        window.SEULE
          ? 'Cet écran marche seulement avec Claude, à choisir dans les Réglages. Les messages des autres ne partent pas à Gemini.'
          : 'Claude n’est pas disponible ici. Pour cet écran, ouvre l’appli dans Claude.'
      }</p>`
    : ''
}
<div class="tuiles" style="margin-top:14px">${
      imagesOk
        ? `<label class="tuile" for="wa-images">${ico('copy', 24)}Captures d’écran<input type="file" id="wa-images" accept="image/png,image/jpeg,image/webp" multiple></label>`
        : ''
    }<label class="tuile" for="wa-fichier">${ico('download', 24)}Discussion exportée<input type="file" id="wa-fichier" accept=".txt,text/plain"></label></div>
<label for="wa-texte">Ou colle les messages<textarea id="wa-texte" placeholder="Colle ici les messages copiés dans WhatsApp">${h(L.texte)}</textarea></label>${
      L.images.length ? `<p class="intro">${L.images.length} ${L.images.length > 1 ? 'captures prêtes' : 'capture prête'}</p>` : ''
    }
<button class="gros" ${act('lireMessages')} ${L.attente || !claudeAide || claudeAide.sansMessages ? 'disabled' : ''}>${L.attente ? 'Claude lit…' : 'Lire'}</button>
${
  L.trouve
    ? `<h3>${L.trouve.length ? `${L.trouve.length} ${L.trouve.length > 1 ? 'personnes attendent' : 'personne attend'} ta réponse` : 'Personne n’attend de réponse'}</h3>${L.trouve
        .map(
          (x, i) =>
            `<div class="carte"><span class="deux"><strong style="font-size:calc(18px*var(--tz))">${h(x.qui)}</strong>${x.urgent ? '<b class="alerte">Urgent</b>' : ''}</span><p>${h(x.resume)}</p>${
              x.brouillon ? `<p class="bulle">${h(x.brouillon)}</p>` : ''
            }<div class="puces"><button class="on" ${act('garderLu', i)}>Ajouter à mes réponses</button><button ${act('ignorerLu', i)}>Ignorer</button></div></div>`,
        )
        .join('')}`
    : ''
}
<h3>Bon à savoir</h3><div class="carte"><p>Les messages partent à Claude seulement quand tu touches « Lire ». L’appli garde le nom, le résumé et la réponse proposée, pas la discussion.</p><p style="margin-top:8px">Dans WhatsApp : ouvre une discussion, puis menu, Plus, Exporter la discussion, sans médias.</p></div>`;
  },
  publications() {
    const d = auj(),
      l = parType(Stock.E, 'publication').sort((a, b) =>
        ((a.date || '9') + (a.heure || '')).localeCompare((b.date || '9') + (b.heure || '')),
      ),
      av = l.filter(x => !x.faite),
      ok = l
        .filter(x => x.faite)
        .slice(-5)
        .reverse(),
      jours = [...new Set(av.map(x => x.date))];
    return `${retour('objectif-vid', 'Vidéos')}<h1>Mes publications</h1><p class="intro">${
      av.length ? `${av.length} ${av.length > 1 ? 'prévues' : 'prévue'}` : 'Prévois ta prochaine publication.'
    }</p><button class="gros" ${act('publication')}>${ico('plus')}Planifier une publication</button>
${vues('publications', {
  items: l,
  titre: 'titre',
  nom: 'Publication',
  href: x => 'programmer-' + x.id,
  date: 'date',
  vues: ['liste', 'calendrier', 'tableau'],
  champs: [
    ['Jour', x => (x.date ? dateCourte(x.date, d) : '')],
    ['Heure', x => h(x.heure || '')],
    ['Réseaux', reseaux],
    ['État', etatPub],
  ],
  sous: x =>
    [
      x.heure,
      ...Object.entries(RESEAUX)
        .filter(([r]) => x[r])
        .map(([, [n]]) => n),
    ]
      .filter(Boolean)
      .join(', '),
  liste: () => `${jours
    .map(
      j =>
        `<h3>${j < d && av.some(x => x.date === j && !toutProg(x)) ? 'En retard, ' : ''}${j < d ? dateCourte(j, d) : majuscule(dateCourte(j, d))}</h3><div class="liste">${av
          .filter(x => x.date === j)
          .map(
            x =>
              `<div class="pub"><a class="b li" href="#programmer-${x.id}"><span class="g"><small>${h(x.heure || 'Sans heure')}</small><strong>${h(x.titre)}</strong></span>${
                toutProg(x) ? etatPub(x) : ''
              }${ico('chevron-right')}</a><div class="progs">${
                toutProg(x) ? '' : `<small>Programmer sur</small>${boutonsProg(x)}`
              }${x.date <= d ? `<button class="bt vide" ${act('publiee', x.id)}>Publiée</button>` : ''}</div></div>`,
          )
          .join('')}</div>`,
    )
    .join('')}
${ok.length ? `<h3>Déjà publiées</h3><div class="liste">${ok.map(x => ligne({ k: 'vid', t: x.titre, s: dateCourte(x.faite, d), href: 'programmer-' + x.id })).join('')}</div>` : ''}`,
})}
<h3>Comment ça part</h3><div class="carte"><p>Le bouton copie ton texte et ouvre la page d’envoi du réseau. Si tu y es déjà connecté·e, tu ajoutes la vidéo et l’heure, puis elle part toute seule.</p><p style="margin-top:8px">L’appli ne voit pas ce qui se passe là-bas. Touche « J’ai fini de programmer » pour t’en souvenir.</p></div>`;
  },
  soutenance() {
    const E = Stock.E,
      P = [
        ['Introduction', 3],
        ['Notre étude', 4],
        ['Résultats et discussion', 7],
        ['Suggestions', 2],
        ['Conclusion', 2],
      ],
      q = tri(parType(E, 'question')),
      pr = q.filter(x => x.pret).length;
    return `${retour('objectif-soin', 'Études infirmières')}<h1>Ma soutenance</h1><p class="intro">Exposé de 15 à 20 minutes, puis les questions du jury.</p><div class="carte"><span class="deux"><strong>Répéter mon exposé</strong><strong>18 min</strong></span>${P.map(
      ([t, m]) =>
        `<span class="deux" style="margin-top:9px"><span>${t}</span><b>${m} min</b></span><span class="jauge"><i style="width:${(m / 7) * 100}%"></i></span>`,
    ).join('')}<button class="gros col" ${act('repeter')}>${ico('play')}Lancer le chronomètre</button></div>
<h3>Questions du jury${q.length ? ` : ${pr} prêtes sur ${q.length}` : ''}</h3><div class="liste">${
      q
        .map(
          x =>
            `<div class="li">${coche(x.id, x.pret, 'Prête')}<button class="g" ${act('question', x.id)}><strong>${h(x.titre)}</strong>${x.reponse ? `<small>${h(x.reponse)}</small>` : ''}</button></div>`,
        )
        .join('') || '<p class="vide">Ajoute une question que le jury peut poser.</p>'
    }</div>${plusLigne('question', '', 'Ajouter une question')}`;
  },
  reglages() {
    const E = Stock.E,
      et = {
        compte: `Enregistré dans ton compte ${window.SEULE ? 'Google' : 'Claude'}. Tes données te suivent sur tes appareils.`,
        local: window.SEULE
          ? 'Tes données restent sur cet appareil. Garde une copie de temps en temps.'
          : 'Pas relié à ton compte ici. Tes données restent sur cet appareil.',
        lent: 'Ton compte ne répond pas encore. Rien n’est perdu.',
        attente: 'Connexion à ton compte…',
      }[Stock.etat];
    return `${retour('aujourdhui', 'Aujourd’hui')}<h1>Réglages</h1><div class="liste">${ligne({
      k: null,
      nomIcone: 'palette',
      t: 'Couleurs et taille du texte',
      s: `${PALETTES[palette()][0]}, ${MODES[mode()].toLowerCase()}`,
      href: 'couleurs',
    })}${ligne({
      k: null,
      nomIcone: 'bell-ring',
      t: 'Mon alarme du soir',
      s: `${alarme().heure}, pour cocher ma journée`,
      href: 'alarme',
    })}</div>${window.SEULE ? carteInstaller(true) + carteGoogle(true) + carteIA() : ''}<h3>Sauvegarde</h3><div class="carte"><strong>${et}</strong>${
      Stock.attente.length ? `<small>${Stock.attente.length} changement en attente</small>` : ''
    }<div class="puces"><button ${act('exporter')}>${ico(telecharger ? 'download' : 'copy', 18)}${telecharger ? 'Télécharger une copie' : 'Copier mes données'}</button><button ${act('importer')}>Remettre une copie</button></div></div>
${carteNoms()}<h3>Mes enregistrements vocaux</h3><div class="carte"><p>${
      iaVoix()
        ? 'Le son reste sur cet appareil et ne part pas dans la copie. Pour écrire le texte, Gemini reçoit le son : il passe donc par Google.'
        : window.SEULE
          ? 'Le son reste sur cet appareil et ne part pas dans la copie. Pour écrire le texte, ta voix passe par le service de ton navigateur : il faut souvent internet.'
          : 'Le son est gardé avec ton appli, qui est privée. Pour écrire le texte, ta voix passe par la dictée de Claude, ou par celle de ton navigateur si Claude ne l’offre pas ici.'
    }</p></div>
<h3>Écran soutenance</h3><div class="carte"><strong>${
      (E.reglages || {}).sansSoutenance ? 'Caché' : 'Affiché dans Études infirmières'
    }</strong><div class="puces"><button ${act('soutenance', (E.reglages || {}).sansSoutenance ? '' : '1')}>${(E.reglages || {}).sansSoutenance ? 'Afficher' : 'Cacher, c’est déjà passé'}</button></div></div>
<h3>À savoir</h3><div class="carte"><p>Fermée, l’appli ne peut pas sonner toute seule : ton agenda le fait pour elle. Elle n’ouvre pas WhatsApp toute seule. Elle lit les captures et les discussions que tu lui donnes, dans Messages.</p></div>`;
  },
};

const blocJour = x =>
  `<div class="bloc ${x.fait ? 'fait' : ''}"><button class="ruban coche" ${act('cocher', x.id)} aria-pressed="${!!x.fait}" aria-label="${h(x.titre)} : ${
    x.fait ? 'fait' : 'à faire'
  }"><i>${ico('check', 15, 3)}</i></button><button class="g" ${act('detail', x.id)}><strong>${h(x.titre)}</strong><small class="${x.retard ? 'alerte' : ''}">${
    x.heure ? `<time>${x.heure}</time>` : ''
  }${tag(nomObj(x.k))}<span>${x.retard ? 'En retard, ' : ''}${duree(x.min)}${x.siPossible ? ', si possible' : ''}</span></small></button></div>`;
const RESEAUX = { facebook: ['Facebook'], youtube: ['YouTube'], tiktok: ['TikTok'] };
const reseaux = x =>
  `<span class="reseaux">${Object.entries(RESEAUX)
    .filter(([r]) => x[r])
    .map(([, [n]]) => tag(n))
    .join('')}</span>`;
const GENRES = { rap: 'Rap', chanson: 'Chanson', instru: 'Instrumental' };
const ETATS_TEXTE = { idee: 'idée', ecriture: 'en écriture', studio: 'à enregistrer', fini: 'fini' };
const ETATS_VIDEO = { idee: 'Idées', tourner: 'À tourner', monter: 'À monter', publiee: 'Publiées' };
const ETAPES = { rencontre: 'Rencontré', interesse: 'Intéressé', client: 'Client', non: 'Non' };
const listeTextes = l =>
  `<div class="liste">${
    l
      .map(t =>
        ligne({
          k: 'mus',
          t: t.titre,
          s: `${GENRES[t.genre] || 'Texte'}, ${ETATS_TEXTE[t.etat] || ''}, ${mesures(t.corps)} lignes`,
          href: 'texte-' + t.id,
        }),
      )
      .join('') || '<p class="vide">Ton premier texte commence ici.</p>'
  }</div>`;

const Details = {
  biz(E) {
    const c = parType(E, 'contact'),
      d = auj(),
      n = e => c.filter(x => e.includes(x.etape)).length,
      l = c.filter(x => ['rencontre', 'interesse'].includes(x.etape)).sort((a, b) => (a.relance || '9').localeCompare(b.relance || '9'));
    return `<div class="tuiles" style="margin-top:10px">${[
      [c.length, 'rencontrées'],
      [n(['interesse']), 'intéressées'],
      [n(['client']), 'clients'],
    ]
      .map(([x, t]) => `<div><b class="an" style="font-size:calc(28px*var(--tz))">${x}</b>${t}</div>`)
      .join('')}</div><h3>Mes contacts</h3>${vues('contacts', {
      items: tri(c),
      titre: 'nom',
      nom: 'Nom',
      action: 'contact',
      groupe: 'etape',
      groupes: ETAPES,
      vues: ['liste', 'tableau', 'colonnes'],
      champs: [
        ['Étape', x => tag(ETAPES[x.etape], TEINTES[x.etape])],
        ['À relancer', x => (x.relance ? `<span class="${x.relance < d ? 'alerte' : ''}">${dateCourte(x.relance, d)}</span>` : '')],
        ['Note', x => h(x.note || '')],
      ],
      sous: x => [x.relance ? 'Relancer ' + dateCourte(x.relance, d) : '', x.note].filter(Boolean).join('. '),
      liste: () =>
        `<div class="liste">${
          l
            .map(x =>
              ligne({
                k: 'biz',
                t: x.nom,
                s: `${ETAPES[x.etape]}${x.relance ? `, relancer ${x.relance < d ? 'depuis ' : ''}${dateCourte(x.relance, d)}` : ''}${x.note ? `. ${x.note}` : ''}`,
                a: 'contact',
                v: x.id,
              }),
            )
            .join('') || '<p class="vide">Note la prochaine personne que tu rencontres.</p>'
        }</div>${
          n(['client', 'non'])
            ? `<div class="liste">${c
                .filter(x => ['client', 'non'].includes(x.etape))
                .map(x => ligne({ t: x.nom, s: ETAPES[x.etape], a: 'contact', v: x.id }))
                .join('')}</div>`
            : ''
        }`,
    })}${plusLigne('nouveauContact', '', 'Ajouter une personne')}`;
  },
  mus(E) {
    const l = parType(E, 'texte').sort((a, b) => (b.modif || b.cree).localeCompare(a.modif || a.cree));
    return `<h3>Mes textes</h3>${listeTextes(l.slice(0, 4))}${plusLigne('nouveauTexte', '', 'Nouveau texte')}${l.length > 4 ? `<a class="b lien" href="#textes">Voir les ${l.length} textes</a>` : ''}`;
  },
  msg(E) {
    const wa = `<a class="b gros" href="#whatsapp">${ico('message-circle')}Lire des messages WhatsApp</a>`;
    const l = parType(E, 'reponse')
      .filter(r => !r.fait)
      .sort((a, b) => !!b.urgent - !!a.urgent || a.cree.localeCompare(b.cree));
    return `${wa}<h3>${l.length ? `${l.length} ${l.length > 1 ? 'personnes attendent' : 'personne attend'}` : 'Personne n’attend'}</h3><div class="liste">${
      l
        .map(
          r =>
            `<div class="li">${icone(
              'msg',
              r.par === 'mail' ? 'mail' : 'message-circle',
            )}<button class="g" ${act('reponse', r.id)}><strong>${h(r.qui)}</strong><small>${r.par === 'mail' ? 'Mail' : 'WhatsApp'}, ${dateCourte(versTexte(new Date(r.cree)), auj())}${
              r.urgent ? ' <b class="alerte">Urgent</b>' : ''
            }</small></button><button class="bt" ${act('repondu', r.id)}>Répondu</button></div>${
              r.resume || r.brouillon
                ? `<div class="lu">${r.resume ? `<p>${h(r.resume)}</p>` : ''}${
                    r.brouillon
                      ? `<p class="bulle">${h(r.brouillon)}</p><button class="lien" ${act('copierReponse', r.id)}>${ico('copy', 18)}Copier cette réponse</button>`
                      : ''
                  }</div>`
                : ''
            }`,
        )
        .join('') || '<p class="vide">Ajoute les personnes à qui tu dois répondre.</p>'
    }</div>${plusLigne('reponse', '', 'Ajouter une personne')}`;
  },
  vid(E) {
    const l = tri(parType(E, 'video')),
      p = parType(E, 'publication').filter(x => !x.faite);
    return `<a class="b gros" href="#publications">${ico('calendar-days')}Planning des publications${p.length ? ` (${p.length})` : ''}</a><h3>Mes vidéos</h3>${
      l.length
        ? vues('videos', {
            items: l,
            titre: 'titre',
            nom: 'Vidéo',
            action: 'video',
            groupe: 'etat',
            groupes: ETATS_VIDEO,
            vues: ['colonnes', 'tableau', 'liste'],
            champs: [
              ['Étape', x => tag(ETATS_VIDEO[x.etat], TEINTES[x.etat])],
              ['Notée', x => dateCourte(versTexte(new Date(x.cree)), auj())],
            ],
            liste: () =>
              `<div class="liste">${l.map(x => ligne({ t: x.titre, s: ETATS_VIDEO[x.etat], a: 'video', v: x.id })).join('')}</div>`,
          })
        : '<p class="vide">Note ta première idée de vidéo.</p>'
    }${plusLigne('video', '', 'Ajouter une idée')}`;
  },
  lec(E) {
    const l = tri(parType(E, 'livre').filter(x => !x.fini)),
      r = tri(parType(E, 'retenu')),
      sem = plusJours(auj(), -7),
      v = r.filter(x => x.date <= sem && !x.revu).pop();
    return `<h3>Je lis</h3><div class="liste">${
      l
        .map(
          b =>
            `<button class="li" ${act('livre', b.id)}><span class="g"><strong>${h(b.titre)}</strong><span class="jauge"><i style="width:${
              b.total ? Math.min(100, (b.page / b.total) * 100) : 0
            }%"></i></span><small>Page ${h(b.page || 0)}${b.total ? ` sur ${h(b.total)}` : ''}${
              b.avant ? `, avant ${dateCourte(b.avant, auj())}` : ''
            }</small></span>${ico('pencil')}</button>`,
        )
        .join('') || '<p class="vide">Ajoute ton livre ou un document à lire.</p>'
    }</div>${plusLigne('livre', '', 'Ajouter un livre ou un document')}
${
  v
    ? `<h3>T’en souviens-tu ?</h3><div class="carte"><small>Noté ${dateCourte(v.date, auj())}${v.livre ? `, ${h(v.livre)}` : ''}</small><strong style="font-size:calc(18px*var(--tz))">${
        montre === v.id ? h(v.texte) : 'Essaie de retrouver ton idée avant de regarder.'
      }</strong><div class="puces">${
        montre === v.id
          ? `<button class="on" ${act('revu', v.id)}>C’est revu</button>`
          : `<button class="on" ${act('montrer', v.id)}>Voir ma note</button>`
      }</div></div>`
    : ''
}<h3>Ce que j’ai retenu</h3><div class="liste">${
      r
        .slice(0, 6)
        .map(x => ligne({ t: x.texte, s: dateCourte(x.date, auj()), a: 'retenu', v: x.id, fin: ico('pencil') }))
        .join('') || '<p class="vide">Une phrase suffit, chaque soir.</p>'
    }</div>${plusLigne('retenu', '', 'Noter une idée')}`;
  },
  soin(E) {
    const s = parType(E, 'stage').sort((a, b) => a.date.localeCompare(b.date)),
      p = s.find(x => x.date >= auj()),
      g = parType(E, 'geste');
    return `${p ? `<div class="bandeau">${icone('soin')}<span class="g"><strong>Stage ${dateCourte(p.date, auj())}</strong><small>${h(p.lieu || '')}</small></span></div>` : ''}<h3>Mes stages</h3><div class="liste">${
      s
        .slice(-5)
        .reverse()
        .map(x => ligne({ t: `${majuscule(dateLongue(x.date))}`, s: [x.lieu, x.note].filter(Boolean).join('. '), a: 'stage', v: x.id }))
        .join('') || '<p class="vide">Note ton prochain stage volontaire.</p>'
    }</div>${plusLigne('stage', '', 'Ajouter un stage')}
<h3>Mes gestes</h3><div class="liste">${
      g
        .map(
          x =>
            `<div class="li"><button class="g" ${act('geste', x.id)}><strong>${h(x.nom)}</strong><small>Observé ${x.vu || 0}, pratiqué ${x.pratique || 0}</small></button><button class="bt vide" ${act('gestePlus', x.id, 'vu')} aria-label="Observé, un de plus">+ Vu</button><button class="bt" ${act(
              'gestePlus',
              x.id,
              'pratique',
            )} aria-label="Pratiqué, un de plus">+ Fait</button></div>`,
        )
        .join('') || '<p class="vide">Ajoute un geste, puis compte chaque fois. N’écris jamais le nom d’un patient.</p>'
    }</div>${plusLigne('geste', '', 'Ajouter un geste')}${
      (E.reglages || {}).sansSoutenance
        ? ''
        : `<div class="liste">${ligne({ k: 'soin', nomIcone: 'timer', t: 'Ma soutenance', s: 'Répéter et préparer les questions', href: 'soutenance' })}</div>`
    }`;
  },
  app(E) {
    return `<div class="liste">${ligne({ k: 'app', t: 'Mes projets', s: `${parType(E, 'projet').length || 'Aucun'} projet${parType(E, 'projet').length > 1 ? 's' : ''}`, href: 'projets' })}</div>`;
  },
};
