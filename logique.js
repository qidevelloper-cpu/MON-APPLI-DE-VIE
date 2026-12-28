// Règles de l'appli, sans écran ni sauvegarde. Tout est testable seul.
const OBJECTIFS = [
  {
    k: 'biz',
    court: 'Business',
    important: true,
    urgent: true,
    nom: 'Business',
    icone: 'briefcase',
    but: 'Trouver de nouveaux clients',
    jours: [1, 2, 4, 5],
    heure: '09:00',
    min: 150,
    titre: 'Sortir parler à 3 personnes',
    petit: 'Appeler 1 personne',
    petitMin: 20,
    pas: 'Prépare ta phrase, puis pars.',
  },
  {
    k: 'soin',
    court: 'Études',
    important: true,
    urgent: false,
    nom: 'Études infirmières',
    icone: 'stethoscope',
    but: 'Réussir le cours et les stages',
    jours: [1, 3, 4, 5],
    heure: '07:00',
    min: 30,
    titre: 'Revoir mon cours',
    petit: 'Relire 1 page',
    petitMin: 10,
    pas: 'Ouvre le cours à la dernière page lue.',
  },
  {
    k: 'mem',
    court: 'Mémoire',
    important: true,
    urgent: false,
    nom: 'Mémoire',
    icone: 'brain',
    but: 'Compétition internationale',
    jours: [1, 2, 3, 4, 5, 6],
    heure: '06:00',
    min: 30,
    titre: 'Entraîner ma mémoire',
    petit: 'Faire 1 seul exercice',
    petitMin: 10,
    pas: 'Ouvre ton appli de mémoire.',
  },
  {
    k: 'app',
    court: 'Applis',
    important: true,
    urgent: false,
    nom: 'Mes applis',
    icone: 'wrench',
    but: 'Faire avancer mes applis',
    jours: [2, 4, 6],
    heure: '14:00',
    min: 60,
    titre: 'Avancer sur une appli',
    petit: 'Vérifier 1 chose',
    petitMin: 5,
    pas: 'Reprends au dernier point noté.',
  },
  {
    k: 'pia',
    court: 'Piano',
    important: true,
    urgent: false,
    nom: 'Piano',
    icone: 'piano',
    but: 'Accompagner les chants',
    jours: [1, 2, 3, 4, 5, 6],
    heure: '17:00',
    min: 60,
    titre: 'Séance de piano',
    petit: '1 accord et 1 chant',
    petitMin: 10,
    pas: 'Commence par l’accord du jour.',
  },
  {
    k: 'mus',
    court: 'Rap',
    important: true,
    urgent: false,
    nom: 'Rap et musique',
    icone: 'mic-vocal',
    but: 'Écrire et finir mes morceaux',
    jours: [2, 4, 7],
    heure: '20:00',
    min: 30,
    titre: 'Écrire 8 mesures',
    petit: 'Écrire 2 lignes',
    petitMin: 5,
    pas: 'Ouvre ton dernier texte.',
  },
  {
    k: 'lec',
    court: 'Lecture',
    important: true,
    urgent: false,
    nom: 'Culture générale',
    icone: 'book-open',
    but: 'Lire chaque jour',
    jours: [1, 2, 3, 4, 5, 6, 7],
    heure: '21:00',
    min: 15,
    titre: 'Lire 10 pages',
    petit: 'Lire 3 pages',
    petitMin: 5,
    pas: 'Pose le téléphone et ouvre le livre.',
  },
  {
    k: 'msg',
    court: 'Messages',
    important: false,
    urgent: true,
    nom: 'Messages',
    icone: 'message-circle',
    but: 'Ne laisser personne sans réponse',
    jours: [1, 2, 3, 4, 5],
    heure: '12:30',
    min: 30,
    titre: 'Répondre à WhatsApp et aux mails',
    petit: 'Répondre à 2 urgences',
    petitMin: 10,
    pas: 'Commence par les urgents.',
  },
  {
    k: 'vid',
    court: 'Vidéos',
    important: true,
    urgent: false,
    nom: 'Vidéos',
    icone: 'video',
    but: 'Publier régulièrement',
    jours: [3, 6],
    heure: '18:30',
    min: 45,
    titre: 'Avancer sur une vidéo',
    petit: 'Noter 1 idée de vidéo',
    petitMin: 5,
    pas: 'Choisis une idée dans ta liste.',
  },
];
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Dates : toujours la date locale, au format AAAA-MM-JJ.
const versDate = s => {
  const [a, m, j] = s.split('-').map(Number);
  return new Date(a, m - 1, j, 12);
};
const versTexte = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plusJours = (s, n) => {
  const d = versDate(s);
  d.setDate(d.getDate() + n);
  return versTexte(d);
};
const jourSemaine = s => versDate(s).getDay() || 7;
const lundiDe = s => plusJours(s, 1 - jourSemaine(s));
const dateLongue = s => {
  const d = versDate(s);
  return `${JOURS[jourSemaine(s) - 1]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`;
};
const dateCourte = (s, auj) =>
  s === auj ? 'aujourd’hui' : s === plusJours(auj, -1) ? 'hier' : s === plusJours(auj, 1) ? 'demain' : dateLongue(s);
const duree = m => {
  m = Math.round(m);
  if (m < 60) return `${m}\u00a0min`;
  const r = m % 60;
  return `${Math.floor(m / 60)}\u00a0h${r ? '\u00a0' + String(r).padStart(2, '0') : ''}`;
};
const minutesDe = h => {
  const [a, b] = h.split(':').map(Number);
  return a * 60 + b;
};
const majuscule = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const sansAccent = s =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’]/g, "'")
    .toLowerCase();

const objectif = (E, k) => {
  const b = OBJECTIFS.find(o => o.k === k);
  return b ? { ...b, ...(E['objectif-' + k] || {}), k, icone: b.icone } : null;
};
const objectifs = E => OBJECTIFS.map(o => objectif(E, o.k)).filter(o => !o.arret);
const parType = (E, type) =>
  Object.entries(E)
    .filter(([, v]) => v && v.type === type)
    .map(([id, v]) => ({ ...v, id }));
const debut = (E, auj) => {
  let d = auj;
  const r = (E.reglages || {}).debut;
  if (r && r < d) d = r;
  for (const x of Object.values(E)) if (x && x.type === 'jour' && x.date < d) d = x.date;
  return d;
};

// Matrice d'Eisenhower. Une date limite rend la tâche urgente toute seule, sauf si la personne l'a rangée à la main depuis.
const CASES = {
  faire: ['Faire', 'maintenant', 'zap'],
  planifier: ['Planifier', 'à une heure fixe', 'calendar-days'],
  expedier: ['Expédier', 'vite, ou confier', 'timer'],
  laisser: ['Laisser', 'pour plus tard', 'moon'],
};
const nomCase = (important, urgent) => (important ? (urgent ? 'faire' : 'planifier') : urgent ? 'expedier' : 'laisser');
const seuil = t => (t.limite ? plusJours(t.limite, -(t.avant ?? 2)) : '');
function classer(t, auj) {
  const important = t.important ?? (!!t.k && !t.siPossible),
    base = t.urgent ?? (!t.limite && !!t.date && t.date <= auj),
    main = t.force || '';
  const auto = !!t.limite && ((auj >= seuil(t) && main < seuil(t)) || (auj > t.limite && main <= t.limite));
  return {
    case: nomCase(important, base || auto),
    avant: nomCase(important, base),
    bouge: auto && !base,
    urgent: base || auto,
    retard: !!t.limite && auj > t.limite,
  };
}
function elementTache(t, date, auj, reduit) {
  const min = t.min || 15;
  return {
    id: t.id,
    sorte: 'tache',
    k: t.k,
    titre: t.titre,
    min: reduit && !t.fait ? Math.min(min, 5) : min,
    plein: min,
    petit: t.titre,
    petitMin: Math.min(min, 5),
    heure: t.heure || '',
    fait: t.fait || null,
    non: t.non === date,
    siPossible: !!t.siPossible,
    retard: !t.fait && date === auj && (t.limite ? auj > t.limite : !!t.date && t.date < auj),
    projet: t.projet,
    mission: t.mission || '',
    cours: t.cours || '',
    coursNom: t.coursNom || '',
    limite: t.limite || '',
    vocal: t.vocal || '',
    photo: t.photo || '',
    detail: t.detail || '',
  };
}
function matrice(E, auj) {
  const r = { faire: [], planifier: [], expedier: [], laisser: [] };
  for (const t of parType(E, 'tache')) {
    if (t.fait || !(t.date || t.limite || t.important != null || t.urgent != null)) continue;
    const c = classer(t, auj);
    r[c.case].push({ ...elementTache(t, auj, auj), ...c, date: t.date || '', vu: t.vuUrgent === t.limite });
  }
  for (const x of elements(E, auj, auj))
    if (x.sorte === 'occ' && !x.fait) {
      const g = objectif(E, x.k);
      r[nomCase(g.important, g.urgent)].push(x);
    }
  for (const l of Object.values(r))
    l.sort(
      (a, b) =>
        !!b.retard - !!a.retard ||
        (a.limite || '9').localeCompare(b.limite || '9') ||
        (a.date || auj).localeCompare(b.date || auj) ||
        (a.heure || '99').localeCompare(b.heure || '99'),
    );
  return r;
}

// Tout ce qui est prévu ou fait un jour donné.
function elements(E, date, auj) {
  const r = [],
    jour = E['jour-' + date] || {},
    occ = jour.occ || {};
  const ajouterOcc = (k, origine, o) => {
    const g = objectif(E, k);
    if (!g || (g.arret && !o.fait)) return;
    const reduit = !!jour.reduit;
    r.push({
      id: `${origine}/${k}`,
      sorte: 'occ',
      k,
      origine,
      titre: o.titre || (reduit && !o.fait ? g.petit : g.titre),
      min: o.fait ? o.min || 0 : reduit ? g.petitMin : g.min,
      plein: g.min,
      petit: g.petit,
      petitMin: g.petitMin,
      heure: g.heure,
      fait: o.fait || null,
      non: !!o.non,
      deplace: origine !== date,
    });
  };
  if (date >= debut(E, auj))
    for (const g of OBJECTIFS) {
      const o = occ[g.k] || {};
      if (o.vers) continue;
      if (o.fait || objectif(E, g.k).jours.includes(jourSemaine(date))) ajouterOcc(g.k, date, o);
    }
  for (const j of parType(E, 'jour')) for (const [k, o] of Object.entries(j.occ || {})) if (o && o.vers === date) ajouterOcc(k, j.date, o);
  for (const t of parType(E, 'tache')) {
    const le = t.fait ? t.faitLe : t.date || (t.limite && classer(t, auj).urgent ? auj : '');
    const reste = !t.fait && t.date && t.date < auj;
    if (reste ? date !== auj : le !== date) continue;
    r.push(elementTache(t, date, auj, jour.reduit));
  }
  return r.sort((a, b) => (a.heure || '99').localeCompare(b.heure || '99'));
}
// Tout ce qui est fait, du jour le plus récent au plus ancien : [[jour, éléments]]. sorte : tout, occ ou plus.
function terminees(E, sorte) {
  const r = [];
  if (sorte !== 'plus')
    for (const j of parType(E, 'jour'))
      for (const [k, o] of Object.entries(j.occ || {}))
        if (o && o.fait && OBJECTIFS.some(g => g.k === k))
          r.push({ id: `${j.date}/${k}`, sorte: 'occ', titre: o.titre || objectif(E, k).titre, fait: o.fait, jour: o.vers || j.date });
  if (sorte !== 'occ')
    for (const t of parType(E, 'tache'))
      if (t.fait) r.push({ id: t.id, sorte: 'tache', titre: t.titre, fait: t.fait, jour: t.faitLe || t.fait.slice(0, 10) });
  const jours = {};
  for (const x of r.sort((a, b) => a.fait.localeCompare(b.fait))) (jours[x.jour] = jours[x.jour] || []).push(x);
  return Object.entries(jours).sort((a, b) => b[0].localeCompare(a[0]));
}
function prochain(liste, minutes) {
  const reste = liste.filter(x => !x.fait);
  return reste.find(x => x.heure && minutesDe(x.heure) + x.min > minutes) || reste[0] || null;
}
// Grille d'une semaine : F fait, P prévu, M manqué, vide sinon.
function semaine(E, lundi, auj) {
  const jours = Array.from({ length: 7 }, (_, i) => plusJours(lundi, i));
  const listes = jours.map(d => elements(E, d, auj));
  const lignes = objectifs(E).map(g => {
    const cases = jours.map((d, i) => {
      const l = listes[i].filter(x => x.k === g.k);
      return l.some(x => x.fait) ? 'F' : l.length ? (d >= auj ? 'P' : 'M') : '';
    });
    return { g, cases, faits: cases.filter(c => c === 'F').length, total: cases.filter(Boolean).length };
  });
  return { jours, lignes, faits: lignes.reduce((a, l) => a + l.faits, 0), total: lignes.reduce((a, l) => a + l.total, 0) };
}
const objectifsTenus = (E, date, auj) =>
  new Set(
    elements(E, date, auj)
      .filter(x => x.fait && x.k)
      .map(x => x.k),
  ).size;

// Habitudes. ok : fait, no : pas fait, pr : prévu aujourd'hui, of : pas prévu.
function histo(E, du, auj) {
  const d0 = debut(E, auj),
    dates = [],
    et = {},
    temps = {},
    G = objectifs(E);
  for (let d = du; d <= auj; d = plusJours(d, 1)) dates.push(d);
  const prevu = d => (d < auj ? 'no' : 'pr'),
    dans = d => d >= du && d <= auj;
  for (const g of G) {
    et[g.k] = {};
    temps[g.k] = [];
    for (const d of dates) et[g.k][d] = d >= d0 && g.jours.includes(jourSemaine(d)) ? prevu(d) : 'of';
  }
  const occ = [];
  for (const j of Object.values(E))
    if (j && j.type === 'jour') for (const [k, o] of Object.entries(j.occ || {})) if (o && et[k]) occ.push([k, j.date, o]);
  for (const [k, d, o] of occ) if (o.vers && dans(d)) et[k][d] = 'of';
  for (const [k, d, o] of occ) {
    const q = o.vers || d;
    if (dans(q)) {
      if (o.fait) {
        et[k][q] = 'ok';
        if (o.min) temps[k].push(o.min);
      } else if (o.vers) et[k][q] = prevu(q);
    }
  }
  for (const t of Object.values(E)) if (t && t.type === 'tache' && t.fait && et[t.k] && dans(t.faitLe || '')) et[t.k][t.faitLe] = 'ok';
  return { dates, et, temps };
}
// Série en cours et meilleure série. Un jour pas prévu, ou aujourd'hui pas encore coché, ne casse rien.
function series(etats) {
  let n = 0,
    record = 0;
  for (const e of etats) {
    if (e === 'ok') record = Math.max(record, ++n);
    else if (e === 'no') n = 0;
  }
  return { serie: n, record };
}
const reussite = etats => {
  const ok = etats.filter(e => e === 'ok').length,
    t = ok + etats.filter(e => e === 'no').length;
  return t ? Math.round((ok / t) * 100) : null;
};
// Ce qui a été fait et ce qui était prévu un jour, tâches manquées comprises.
function tenue(E, d, auj) {
  const l = elements(E, d, auj),
    faits = l.filter(x => x.fait).length,
    rates = d < auj ? parType(E, 'tache').filter(t => !t.fait && t.date === d).length : 0;
  return { faits, total: l.length + rates };
}

// Quoi déplacer quand le temps libre ne suffit pas.
function conseilDeplacer(liste, exces) {
  const reste = liste.filter(x => !x.fait);
  const mieux = l => l.filter(x => x.min >= exces).sort((a, b) => a.min - b.min)[0] || l.sort((a, b) => b.min - a.min)[0];
  return mieux(reste.filter(x => x.siPossible)) || mieux(reste.slice()) || null;
}

const MOTS = [
  ['pia', /\b(piano|accords?|gammes?|chants?)\b/],
  ['mus', /\b(rap|raps|couplet|refrain|morceau|chanson|musique|punchline|freestyle|studio)\b/],
  ['vid', /\b(videos?|tourner|montage|tiktok|youtube|reseaux|publier)\b/],
  ['app', /\b(applis?|application|site|coder|corriger|bug|tableau de bord|infas)\b/],
  ['mem', /\b(memoire|memoriser|memorisation|palais|cartes|competition)\b/],
  ['soin', /\b(stages?|soins?|infirmiers?|infirmieres?|cours|reviser|perfusions?|pansements?|patients?|examen|soutenance|hopital)\b/],
  ['msg', /\b(whatsapp|mails?|messages?|repondre|reponse)\b/],
  ['lec', /\b(lire|livre|lecture|pages?|documents?)\b/],
  ['biz', /\b(clients?|business|devis|vendre|vente|fournisseur|boutique|prospect|entreprise)\b/],
];
const devineObjectif = t => {
  const s = sansAccent(t);
  if (/memoire (de fin|infas)/.test(s)) return 'soin';
  const m = MOTS.find(([, r]) => r.test(s));
  return m ? m[0] : null;
};

// Une dictée arrive souvent sans ponctuation : on repère les débuts d'action pour séparer les tâches.
const CHIFFRES = {
  une: 1,
  un: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  onze: 11,
  douze: 12,
  quinze: 15,
  vingt: 20,
  trente: 30,
};
const DIRE =
  "(?:je dois|il faut que j[e']|il faut|il me faut|je veux|je vais|je voudrais|j'aimerais|j'ai à|faut que j[e']|faut|n'oublie pas de|penser à|pense à)";
const QUAND = `(?:après[- ]demain|demain|aujourd'hui|ce matin|ce soir|cet après[- ]midi|${JOURS.join('|')})(?:\\s+(?:matin|midi|soir|après[- ]midi))?`;
// Verbe tel qu'il est dit : infinitif.
const VERBES = {
  fasse: 'faire',
  fais: 'faire',
  aille: 'aller',
  finisse: 'finir',
  finis: 'finir',
  prenne: 'prendre',
  prends: 'prendre',
  voie: 'voir',
  vois: 'voir',
  lise: 'lire',
  lis: 'lire',
  écrive: 'écrire',
  écris: 'écrire',
  réponde: 'répondre',
  réponds: 'répondre',
  aie: 'avoir',
  sois: 'être',
  parte: 'partir',
  pars: 'partir',
  sorte: 'sortir',
  sors: 'sortir',
  mette: 'mettre',
  mets: 'mettre',
  apprenne: 'apprendre',
  apprends: 'apprendre',
  vende: 'vendre',
  vends: 'vendre',
  rende: 'rendre',
  rends: 'rendre',
  suive: 'suivre',
  appelle: 'appeler',
  rappelle: 'rappeler',
  achète: 'acheter',
  envoie: 'envoyer',
  paie: 'payer',
  paye: 'payer',
  nettoie: 'nettoyer',
  essaie: 'essayer',
  lève: 'lever',
  répète: 'répéter',
};
const ACTIONS =
  'acheter|aller|aider|ajouter|amener|appeler|apporter|apprendre|arranger|arroser|balayer|chanter|chercher|commander|commencer|composer|contacter|continuer|corriger|cuisiner|déposer|dessiner|discuter|distribuer|donner|dormir|écouter|écrire|enregistrer|entraîner|envoyer|étudier|expliquer|faire|filmer|finir|installer|jouer|laver|lire|livrer|manger|marcher|mémoriser|mettre|monter|montrer|négocier|nettoyer|noter|organiser|parler|partir|passer|payer|planifier|poster|pratiquer|prendre|préparer|présenter|prier|programmer|publier|ranger|rappeler|recevoir|récupérer|rédiger|regarder|relancer|relire|rencontrer|rendre|réparer|répéter|répondre|réviser|sortir|terminer|tourner|travailler|vendre|vérifier|visiter|voir|trouver|ouvrir|créer|gagner|choisir|réserver|imprimer|lancer|perdre|tester|traduire';
// Après ces mots, un infinitif continue la même action (« aller voir », « finir de lire »).
const LIENS =
  /(?:^|[\s'])(?:de|d|à|a|pour|sans|dois|veux|vais|voudrais|aimerais|faut|peux|pouvoir|devoir|vouloir|aller|venir|passer|partir|sortir|faire|laisser|et|ou|puis|bien|aussi|pas|ne|me|m|se|s|te|le|la|les|l|lui|leur|y|en|que)$/;
function separer(texte) {
  let t = texte.replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
  const dabord = new RegExp(`^(?:(?:alors|bon|donc|euh|ok)\\s+)*${QUAND}(?=\\s|$)`, 'i').test(t);
  // « demain je dois… » : le jour ouvre la tâche suivante seulement si la personne a commencé ainsi.
  t = t.replace(
    new RegExp(`\\s+((?:(?:et|puis|ensuite|après|aussi|enfin)\\s+)*${dabord ? `(?:${QUAND}\\s+)?` : ''}${DIRE}(?=\\s|$|[a-zà-ÿ]))`, 'gi'),
    (m, a, pos, tout) =>
      new RegExp(`${DIRE}$`, 'i').test(tout.slice(0, pos)) ||
      /\b(?:que|qui|dont|où|si|quand)$/i.test(tout.slice(0, pos)) ||
      (!dabord && new RegExp(`^${QUAND}$`, 'i').test(tout.slice(0, pos).split('\n').pop().trim())) ||
      (dabord && new RegExp(`(?:^|\\n)\\s*(?:(?:alors|bon|donc|euh|ok)\\s+)*${QUAND}$`, 'i').test(tout.slice(0, pos)))
        ? m
        : '\n' + a,
  );
  t = t
    .replace(/\s+(?=(?:(?:et|puis)\s+)?(?:ensuite|après ça|après cela|enfin)\s)/gi, '\n')
    .replace(/\s+(?=(?:après|puis|et)\s+(?:je|j')\s*[a-zà-ÿ])/gi, '\n');
  t = t.replace(/\s+et\s+(?=que j[e'])/gi, '\n');
  return t
    .replace(new RegExp(`\\s+(?=(?:${ACTIONS})(?:\\s|$))`, 'gi'), (m, pos, tout) =>
      LIENS.test(sansAccent(tout.slice(0, pos).split('\n').pop())) || !tout.slice(0, pos).split('\n').pop().trim() ? m : '\n',
    )
    .split(/[,;\n]+|[.!?](?:\s|$)|\s+(?:et puis|puis|ensuite|et aussi)\s+|\s+et\s+(?=(?:je |il faut|[a-zà-ÿ]+(?:er|ir|re)(?:\s|$)))/i);
}
// Heures et durées dites en lettres.
const enChiffres = t =>
  t
    .replace(
      new RegExp(`(^|\\s)(${Object.keys(CHIFFRES).join('|')})(?=\\s+(?:h|heures?|min|minutes?|jours?|semaines?|mois)(?![a-zà-ÿ]))`, 'gi'),
      (m, a, n) => a + CHIFFRES[n.toLowerCase()],
    )
    .replace(/\bune demi[- ]heure\b/gi, '30 min')
    .replace(/(\d{1,2})\s*(?:h|heures?) et demie?\b/gi, '$1h30')
    .replace(/(\d{1,2})\s*(?:h|heures?) et quart\b/gi, '$1h15')
    .replace(/(^|\s)(?:à|vers) midi\b/gi, '$1à 12h')
    .replace(
      /(^|\s)(à|vers) (\d{1,2})\s*(?:h|heures?)\s*(\d{2})?\s*du soir/gi,
      (m, a, b, x, y) => `${a}${b} ${+x < 12 ? +x + 12 : x}h${y || ''}`,
    );

// Découpe une phrase dictée en tâches. Sert quand Claude n'est pas disponible.
function decouper(texte, auj) {
  let courante = auj;
  const r = [];
  for (const brut of separer(enChiffres(texte))) {
    let t = (brut || '').trim();
    if (t.length < 3) continue;
    const s = sansAccent(t);
    let date = null,
      heure = '',
      min = 0;
    if (/\bapres[- ]demain\b/.test(s)) date = plusJours(auj, 2);
    else if (/\bdemain\b/.test(s)) date = plusJours(auj, 1);
    else if (/\b(aujourd'hui|ce soir|ce matin|cet apres)/.test(s)) date = auj;
    else {
      const i = JOURS.findIndex(j => new RegExp(`\\b${j}\\b`).test(s));
      if (i >= 0) {
        let n = i + 1 - jourSemaine(auj);
        if (n <= 0) n += 7;
        date = plusJours(auj, n);
      }
    }
    // Un jour dit au début vaut aussi pour la suite. Dit à la fin, il ne vaut que pour cette tâche.
    if (date && new RegExp(`^(?:(?:alors|bon|donc|euh|ok|et|puis|ensuite)\\s+)*${QUAND}(?=\\s|$)`, 'i').test(t)) courante = date;
    let m = s.match(/(?:pendant|durant)\s+(\d{1,2})\s*h(?:eures?)?\s*(\d{2})?/);
    if (m) min = +m[1] * 60 + +(m[2] || 0);
    m = s.match(/(\d{1,3})\s*min/);
    if (m) min = +m[1];
    m = s.match(/(?:\ba|\bvers|\bpour)\s+(\d{1,2})\s*(?:heures?|h|:)\s*(\d{2})?/);
    if (m && +m[1] < 24 && +(m[2] || 0) < 60) heure = `${m[1].padStart(2, '0')}:${m[2] || '00'}`;
    const siPossible = /si (j'ai le temps|possible|je peux)/.test(s);
    t = t
      .replace(/\bsi (j'ai le temps|possible|je peux)\b/gi, '')
      .replace(/(?:pendant|durant)\s+\d{1,2}\s*h(?:eures?)?\s*(\d{2})?/gi, '')
      .replace(/(?:(?:pendant|durant)\s+)?\d{1,3}\s*min(utes?)?/gi, '')
      .replace(/(^|\s)(?:à|a|vers|pour)\s+\d{1,2}\s*(?:heures?|h|:)\s*(\d{2})?(?=\s|$)/gi, ' ')
      .replace(new RegExp(`(^|\\s)${QUAND}(?=\\s|$)`, 'gi'), ' ')
      .replace(/\s+/g, ' ')
      .trim();
    for (let i = 0; i < 4; i++)
      t = t
        .replace(/^(et|aussi|bon|donc|alors|euh|ok|après|puis|ensuite|enfin|d'abord|matin|soir)\s+/i, '')
        .replace(new RegExp(`^${DIRE}\\s*`, 'i'), '')
        .replace(/^(?:mon (?:objectif|but) (?:c'est|est)\s+(?:de |d')|que j[e']\s*)/i, '')
        .replace(/^(?:je |j')\s*(?=[a-zà-ÿ])/i, '');
    // « que je finisse », « je lis » : on garde l'infinitif.
    t = t
      .replace(/^[a-zà-ÿ]+/i, v => VERBES[v.toLowerCase()] || (ACTIONS.split('|').includes(v.toLowerCase() + 'r') ? v + 'r' : v))
      .replace(/\s+(et|puis|aussi|après|ensuite|enfin)$/i, '');
    t = t.replace(/^(la|le|les|ma|mon|mes)$/i, '').trim();
    if (t.length < 2) continue;
    const k = devineObjectif(t);
    // Sans objectif ni verbe d'action, la phrase reste floue et ira dans « À trier ».
    const flou = !k && !/^\S+(er|ir|re)\b/.test(sansAccent(t));
    r.push({ titre: majuscule(t), k, date: date || courante, heure, min: min || 0, siPossible, flou });
  }
  return r;
}

// Étapes de départ quand aucun assistant n'est là : [titre, minutes]. La personne les corrige.
const ETAPES_TYPE = {
  biz: [
    ['Écrire le nom de 10 personnes à contacter', 20],
    ['Préparer ma phrase de présentation', 15],
    ['Parler aux 3 premières personnes', 60],
    ['Parler à 3 autres personnes', 60],
    ['Relancer celles qui sont intéressées', 30],
    ['Noter ce qui a marché et recommencer', 20],
  ],
  soin: [
    ['Lister les chapitres ou les gestes à revoir', 15],
    ['Revoir le premier point', 30],
    ['Répondre à 10 questions sans regarder', 30],
    ['Revoir ce que j’ai raté', 30],
    ['Revoir le point suivant', 45],
    ['Me tester sur tout', 45],
  ],
  mem: [
    ['Mesurer mon niveau aujourd’hui et le noter', 20],
    ['Choisir une seule épreuve à travailler', 10],
    ['Faire 3 essais lents et exacts', 30],
    ['Refaire l’exercice en me chronométrant', 30],
    ['Corriger mes images les plus faibles', 30],
    ['Mesurer mon niveau et comparer', 20],
  ],
  app: [
    ['Écrire en une phrase ce que l’appli doit faire', 10],
    ['Lister ce qui marche et ce qui manque', 20],
    ['Faire la plus petite partie utile', 60],
    ['L’essayer sur mon téléphone', 20],
    ['Corriger ce qui gêne', 45],
    ['La montrer à une personne', 20],
  ],
  pia: [
    ['Choisir le chant et écouter l’original', 15],
    ['Trouver les accords', 30],
    ['Jouer la main gauche lentement', 30],
    ['Jouer la main droite lentement', 30],
    ['Mettre les deux mains ensemble', 45],
    ['Jouer en entier et m’enregistrer', 30],
  ],
  mus: [
    ['Choisir le thème et l’écrire en une phrase', 10],
    ['Écrire le refrain', 30],
    ['Écrire le premier couplet', 45],
    ['Écrire le deuxième couplet', 45],
    ['Répéter sur le battement', 30],
    ['Enregistrer une première version', 45],
  ],
  lec: [
    ['Choisir le livre et le poser à côté de moi', 5],
    ['Lire les 10 premières pages', 20],
    ['Noter une idée retenue', 5],
    ['Lire 20 pages de plus', 40],
    ['Raconter le livre à quelqu’un', 15],
  ],
  msg: [
    ['Lister les personnes qui attendent', 10],
    ['Répondre aux 3 plus urgentes', 20],
    ['Répondre aux autres', 30],
    ['Choisir une heure fixe pour répondre', 5],
  ],
  vid: [
    ['Écrire 5 idées de vidéos', 15],
    ['Choisir une idée et écrire le plan', 20],
    ['Tourner la vidéo', 45],
    ['Faire le montage', 60],
    ['Écrire le texte et programmer la publication', 20],
    ['Regarder les résultats', 10],
  ],
  '': [
    ['Écrire en une phrase le résultat que je veux', 10],
    ['Lister ce que j’ai déjà et ce qui me manque', 15],
    ['Faire la première petite partie', 30],
    ['Demander l’aide ou l’avis d’une personne', 20],
    ['Faire la partie suivante', 45],
    ['Vérifier où j’en suis', 15],
  ],
};
function echeance(texte, auj) {
  const s = sansAccent(enChiffres(texte)),
    d = versDate(auj);
  let m;
  if (/fin du mois/.test(s)) return versTexte(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
  if (
    (m = s.match(
      new RegExp(
        `(?:avant|d'ici|pour|jusqu'a|le)\\s+(?:la fin (?:de |du mois de |d')?|fin |le )?(\\d{1,2}|1er)?\\s*(${MOIS.map(sansAccent).join('|')})\\b`,
      ),
    ))
  ) {
    const mois = MOIS.map(sansAccent).indexOf(m[2]),
      f = a =>
        m[1] ? new Date(a, mois, parseInt(m[1], 10), 12) : /fin/.test(m[0]) ? new Date(a, mois + 1, 0, 12) : new Date(a, mois, 1, 12);
    let x = f(d.getFullYear());
    if (x <= d) x = f(d.getFullYear() + 1);
    return versTexte(x);
  }
  if ((m = s.match(/(?:dans|en|d'ici)\s+(\d{1,3})\s*(jour|semaine|mois)/)))
    return plusJours(auj, +m[1] * { jour: 1, semaine: 7, mois: 30 }[m[2]]);
  if (/(cette|la) semaine|dimanche/.test(s)) return plusJours(auj, 7 - jourSemaine(auj));
  if (/\bdemain\b/.test(s)) return plusJours(auj, 1);
  return null;
}
function decouperBut(texte, auj) {
  const k = devineObjectif(texte),
    dits = decouper(texte, auj).filter(x => !x.flou),
    fin = echeance(texte, auj);
  // La personne a déjà dit plusieurs actions : ce sont ses étapes. Sinon, on propose des étapes types.
  const dites = dits.length >= 3,
    l = dites ? dits.map(x => [x.titre, x.min || 30, x]) : ETAPES_TYPE[k || ''];
  const jours = Math.max(0, Math.min(fin ? Math.round((versDate(fin) - versDate(auj)) / 864e5) : 60, (l.length - 1) * 2));
  const nom =
    majuscule(
      enChiffres(texte)
        .replace(/[’]/g, "'")
        .replace(new RegExp(`^(?:(?:alors|bon|donc|euh|mon (?:objectif|but) (?:c'est|est)(?: de| d')?|${DIRE})\\s*)+`, 'i'), '')
        .split(/[.!?\n]/)[0]
        .trim()
        .slice(0, 80),
    ) || 'Mon objectif';
  return {
    nom,
    k,
    dites,
    taches: l.map(([titre, min, x], i) => ({
      titre,
      min,
      heure: x ? x.heure : '',
      date: x && x.date !== auj ? x.date : plusJours(auj, Math.round((i * jours) / Math.max(1, l.length - 1))),
    })),
  };
}
// Ne garde que des valeurs sûres, d'où qu'elles viennent.
function propreTache(x, auj) {
  if (!x || typeof x.titre !== 'string' || !x.titre.trim()) return null;
  const k = OBJECTIFS.some(o => o.k === x.k) ? x.k : null;
  const jourSur = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && versTexte(versDate(d)) === d && d >= auj;
  const date = jourSur(x.date) ? x.date : auj;
  const heure = /^([01]\d|2[0-3]):[0-5]\d$/.test(x.heure || '') ? x.heure : '';
  const min = Number.isFinite(+x.min) && +x.min > 0 ? Math.min(600, Math.round(+x.min)) : 30;
  return {
    titre: x.titre.trim().slice(0, 140),
    k,
    date,
    heure,
    min,
    siPossible: x.siPossible === true,
    flou: x.flou === true,
    important: typeof x.important === 'boolean' ? x.important : null,
    urgent: typeof x.urgent === 'boolean' ? x.urgent : null,
    limite: jourSur(x.limite) ? x.limite : '',
    avant: [1, 2, 3, 7].includes(+x.avant) ? +x.avant : 2,
  };
}

// Rimes : repère simple, d'après les dernières lettres de chaque ligne.
function rimes(texte) {
  const lignes = texte.split('\n').map(l => l.trim());
  const cle = l => {
    if (!l || /^\[.*\]$/.test(l)) return '';
    const m =
      sansAccent(l)
        .replace(/[^a-z' ]/g, '')
        .trim()
        .split(/[ ']/)
        .pop() || '';
    const c = m.length > 3 ? m.replace(/(ent|es|[estxdp])$/, '') : m;
    return c.slice(-2);
  };
  const cles = lignes.map(cle),
    n = {};
  cles.forEach(c => {
    if (c) n[c] = (n[c] || 0) + 1;
  });
  const lettre = {};
  let i = 0;
  return lignes.map((l, j) => {
    const c = cles[j];
    if (!c || n[c] < 2) return { l, r: '' };
    if (!(c in lettre)) lettre[c] = String.fromCharCode(65 + (i++ % 26));
    return { l, r: lettre[c] };
  });
}
const mesures = t => (t || '').split('\n').filter(l => l.trim() && !/^\[.*\]$/.test(l.trim())).length;
if (typeof module !== 'undefined')
  module.exports = {
    OBJECTIFS,
    CASES,
    classer,
    seuil,
    matrice,
    histo,
    series,
    reussite,
    tenue,
    objectif,
    elements,
    prochain,
    semaine,
    objectifsTenus,
    conseilDeplacer,
    decouper,
    decouperBut,
    echeance,
    propreTache,
    devineObjectif,
    rimes,
    mesures,
    duree,
    plusJours,
    lundiDe,
    jourSemaine,
    dateLongue,
    debut,
  };
