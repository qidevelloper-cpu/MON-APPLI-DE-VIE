// Règles de l'appli, sans écran ni sauvegarde. Tout est testable seul.
const OBJECTIFS = [
  { k: 'biz', nom: 'Business', icone: 'briefcase', c: '#B9500F', but: 'Trouver de nouveaux clients', jours: [1, 2, 4, 5], heure: '09:00', min: 150, titre: 'Sortir parler à 3 personnes', petit: 'Appeler 1 personne', petitMin: 20, pas: 'Prépare ta phrase, puis pars.' },
  { k: 'soin', nom: 'Études infirmières', icone: 'stethoscope', c: '#0B7480', but: 'Réussir le cours et les stages', jours: [1, 3, 4, 5], heure: '07:00', min: 30, titre: 'Revoir mon cours', petit: 'Relire 1 page', petitMin: 10, pas: 'Ouvre le cours à la dernière page lue.' },
  { k: 'mem', nom: 'Mémoire', icone: 'brain', c: '#2257C5', but: 'Compétition internationale', jours: [1, 2, 3, 4, 5, 6], heure: '06:00', min: 30, titre: 'Entraîner ma mémoire', petit: 'Faire 1 seul exercice', petitMin: 10, pas: 'Ouvre ton appli de mémoire.' },
  { k: 'app', nom: 'Mes applis', icone: 'wrench', c: '#2B7A3B', but: 'Faire avancer mes applis', jours: [2, 4, 6], heure: '14:00', min: 60, titre: 'Avancer sur une appli', petit: 'Vérifier 1 chose', petitMin: 5, pas: 'Reprends au dernier point noté.' },
  { k: 'pia', nom: 'Piano', icone: 'piano', c: '#A3318F', but: 'Accompagner les chants', jours: [1, 2, 3, 4, 5, 6], heure: '17:00', min: 60, titre: 'Séance de piano', petit: '1 accord et 1 chant', petitMin: 10, pas: 'Commence par l’accord du jour.' },
  { k: 'mus', nom: 'Rap et musique', icone: 'mic-vocal', c: '#56660F', but: 'Écrire et finir mes morceaux', jours: [2, 4, 7], heure: '20:00', min: 30, titre: 'Écrire 8 mesures', petit: 'Écrire 2 lignes', petitMin: 5, pas: 'Ouvre ton dernier texte.' },
  { k: 'lec', nom: 'Culture générale', icone: 'book-open', c: '#7044AD', but: 'Lire chaque jour', jours: [1, 2, 3, 4, 5, 6, 7], heure: '21:00', min: 15, titre: 'Lire 10 pages', petit: 'Lire 3 pages', petitMin: 5, pas: 'Pose le téléphone et ouvre le livre.' },
  { k: 'msg', nom: 'Messages', icone: 'message-circle', c: '#8A6200', but: 'Ne laisser personne sans réponse', jours: [1, 2, 3, 4, 5], heure: '12:30', min: 30, titre: 'Répondre à WhatsApp et aux mails', petit: 'Répondre à 2 urgences', petitMin: 10, pas: 'Commence par les urgents.' },
  { k: 'vid', nom: 'Vidéos', icone: 'video', c: '#BC2553', but: 'Publier régulièrement', jours: [3, 6], heure: '18:30', min: 45, titre: 'Avancer sur une vidéo', petit: 'Noter 1 idée de vidéo', petitMin: 5, pas: 'Choisis une idée dans ta liste.' },
];
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Dates : toujours la date locale, au format AAAA-MM-JJ.
const versDate = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j, 12); };
const versTexte = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plusJours = (s, n) => { const d = versDate(s); d.setDate(d.getDate() + n); return versTexte(d); };
const jourSemaine = s => versDate(s).getDay() || 7;
const lundiDe = s => plusJours(s, 1 - jourSemaine(s));
const dateLongue = s => { const d = versDate(s); return `${JOURS[jourSemaine(s) - 1]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`; };
const dateCourte = (s, auj) => s === auj ? 'aujourd’hui' : s === plusJours(auj, -1) ? 'hier' : s === plusJours(auj, 1) ? 'demain' : dateLongue(s);
const duree = m => { m = Math.round(m); if (m < 60) return `${m}\u00a0min`; const r = m % 60; return `${Math.floor(m / 60)}\u00a0h${r ? '\u00a0' + String(r).padStart(2, '0') : ''}`; };
const minutesDe = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const majuscule = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'").toLowerCase();

const objectif = (E, k) => { const b = OBJECTIFS.find(o => o.k === k); return b ? { ...b, ...(E['objectif-' + k] || {}), k, c: b.c, icone: b.icone } : null; };
const objectifs = E => OBJECTIFS.map(o => objectif(E, o.k)).filter(o => !o.arret);
const parType = (E, type) => Object.entries(E).filter(([, v]) => v && v.type === type).map(([id, v]) => ({ ...v, id }));
const debut = (E, auj) => parType(E, 'jour').map(j => j.date).concat(auj).sort()[0];

// Tout ce qui est prévu ou fait un jour donné.
function elements(E, date, auj) {
  const r = [], jour = E['jour-' + date] || {}, occ = jour.occ || {};
  const ajouterOcc = (k, origine, o) => {
    const g = objectif(E, k);
    if (!g || (g.arret && !o.fait)) return;
    const reduit = !!jour.reduit;
    r.push({ id: `${origine}/${k}`, sorte: 'occ', k, origine, titre: o.titre || (reduit && !o.fait ? g.petit : g.titre), min: o.fait ? o.min || 0 : reduit ? g.petitMin : g.min, plein: g.min, petit: g.petit, petitMin: g.petitMin, heure: g.heure, fait: o.fait || null, deplace: origine !== date });
  };
  if (date >= debut(E, auj)) for (const g of OBJECTIFS) {
    const o = occ[g.k] || {};
    if (o.vers) continue;
    if (o.fait || objectif(E, g.k).jours.includes(jourSemaine(date))) ajouterOcc(g.k, date, o);
  }
  for (const j of parType(E, 'jour')) for (const [k, o] of Object.entries(j.occ || {})) if (o && o.vers === date) ajouterOcc(k, j.date, o);
  for (const t of parType(E, 'tache')) {
    const le = t.fait ? t.faitLe : t.date;
    const retard = !t.fait && t.date && t.date < auj && date === auj;
    if (le !== date && !retard) continue;
    if (!t.fait && t.date < auj && date !== auj) continue;
    const min = t.min || 15;
    r.push({ id: t.id, sorte: 'tache', k: t.k, titre: t.titre, min: jour.reduit && !t.fait ? Math.min(min, 5) : min, plein: min, petit: t.titre, petitMin: Math.min(min, 5), heure: t.heure || '', fait: t.fait || null, siPossible: !!t.siPossible, retard, projet: t.projet });
  }
  return r.sort((a, b) => (a.heure || '99').localeCompare(b.heure || '99'));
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
    const cases = jours.map((d, i) => { const l = listes[i].filter(x => x.k === g.k); return l.some(x => x.fait) ? 'F' : l.length ? (d >= auj ? 'P' : 'M') : ''; });
    return { g, cases, faits: cases.filter(c => c === 'F').length, total: cases.filter(Boolean).length };
  });
  return { jours, lignes, faits: lignes.reduce((a, l) => a + l.faits, 0), total: lignes.reduce((a, l) => a + l.total, 0) };
}
const objectifsTenus = (E, date, auj) => new Set(elements(E, date, auj).filter(x => x.fait && x.k).map(x => x.k)).size;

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
const devineObjectif = t => { const s = sansAccent(t); if (/memoire (de fin|infas)/.test(s)) return 'soin'; const m = MOTS.find(([, r]) => r.test(s)); return m ? m[0] : null; };

// Découpe une phrase dictée en tâches. Sert quand Claude n'est pas disponible.
function decouper(texte, auj) {
  let courante = auj; const r = [];
  const morceaux = texte.split(/[,;\n]+|[.!?](?:\s|$)|\s+(?:et puis|puis|ensuite|et aussi)\s+|\s+et\s+(?=(?:je |il faut|[a-zà-ÿ]+(?:er|ir|re)(?:\s|$)))/i);
  for (const brut of morceaux) {
    let t = brut.trim(); if (t.length < 3) continue;
    const s = sansAccent(t); let date = null, heure = '', min = 0;
    if (/\bapres[- ]demain\b/.test(s)) date = plusJours(auj, 2);
    else if (/\bdemain\b/.test(s)) date = plusJours(auj, 1);
    else if (/\b(aujourd'hui|ce soir|ce matin|cet apres)/.test(s)) date = auj;
    else { const i = JOURS.findIndex(j => new RegExp(`\\b${j}\\b`).test(s)); if (i >= 0) { let n = i + 1 - jourSemaine(auj); if (n <= 0) n += 7; date = plusJours(auj, n); } }
    if (date) courante = date;
    let m = s.match(/(?:pendant|durant)\s+(\d{1,2})\s*h(?:eures?)?\s*(\d{2})?/); if (m) min = +m[1] * 60 + +(m[2] || 0);
    m = s.match(/(\d{1,3})\s*min/); if (m) min = +m[1];
    m = s.match(/(?:\ba|\bvers|\bpour)\s+(\d{1,2})\s*(?:h|:|heures?)\s*(\d{2})?/); if (m && +m[1] < 24 && +(m[2] || 0) < 60) heure = `${m[1].padStart(2, '0')}:${m[2] || '00'}`;
    const siPossible = /si (j'ai le temps|possible|je peux)/.test(s);
    t = t.replace(/[’]/g, "'")
      .replace(/\bsi (j'ai le temps|possible|je peux)\b/gi, '').replace(/(?:pendant|durant)\s+\d{1,2}\s*h(?:eures?)?\s*(\d{2})?/gi, '').replace(/(?:(?:pendant|durant)\s+)?\d{1,3}\s*min(utes?)?/gi, '')
      .replace(/(^|\s)(?:à|a|vers|pour)\s+\d{1,2}\s*(?:h|:|heures?)\s*(\d{2})?(?=\s|$)/gi, ' ')
      .replace(new RegExp(`(^|\\s)(après[- ]demain|demain|aujourd'hui|ce soir|ce matin|${JOURS.join('|')})(?=\\s|$)`, 'gi'), ' ').replace(/\s+/g, ' ').trim();
    for (let i = 0; i < 4; i++) t = t.replace(/^(et|aussi|bon|donc|alors|après|puis|ensuite|matin|soir)\s+/i, '').replace(/^(je dois|il faut que je|il faut|je veux|je vais|je voudrais|j'ai à|penser à|pense à)\s+/i, '');
    t = t.replace(/^(la|le|les|ma|mon|mes)$/i, '').trim(); if (t.length < 2) continue;
    const k = devineObjectif(brut);
    // Sans objectif ni verbe d'action, la phrase reste floue et ira dans « À trier ».
    const flou = !k && !/^\S+(er|ir|re)\b/.test(sansAccent(t));
    r.push({ titre: majuscule(t), k, date: courante, heure, min: min || 0, siPossible, flou });
  }
  return r;
}
// Ne garde que des valeurs sûres, d'où qu'elles viennent.
function propreTache(x, auj) {
  if (!x || typeof x.titre !== 'string' || !x.titre.trim()) return null;
  const k = OBJECTIFS.some(o => o.k === x.k) ? x.k : null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') && versTexte(versDate(x.date)) === x.date && x.date >= auj ? x.date : auj;
  const heure = /^([01]\d|2[0-3]):[0-5]\d$/.test(x.heure || '') ? x.heure : '';
  const min = Number.isFinite(+x.min) && +x.min > 0 ? Math.min(600, Math.round(+x.min)) : 30;
  return { titre: x.titre.trim().slice(0, 140), k, date, heure, min, siPossible: x.siPossible === true, flou: x.flou === true };
}

// Rimes : repère simple, d'après les dernières lettres de chaque ligne.
function rimes(texte) {
  const lignes = texte.split('\n').map(l => l.trim());
  const cle = l => { if (!l || /^\[.*\]$/.test(l)) return ''; const m = sansAccent(l).replace(/[^a-z' ]/g, '').trim().split(/[ ']/).pop() || ''; const c = m.length > 3 ? m.replace(/(ent|es|[estxdp])$/, '') : m; return c.slice(-2); };
  const cles = lignes.map(cle), n = {}; cles.forEach(c => { if (c) n[c] = (n[c] || 0) + 1; });
  const lettre = {}; let i = 0;
  return lignes.map((l, j) => { const c = cles[j]; if (!c || n[c] < 2) return { l, r: '' }; if (!(c in lettre)) lettre[c] = String.fromCharCode(65 + i++ % 26); return { l, r: lettre[c] }; });
}
const mesures = t => (t || '').split('\n').filter(l => l.trim() && !/^\[.*\]$/.test(l.trim())).length;
if (typeof module !== 'undefined') module.exports = { OBJECTIFS, elements, prochain, semaine, objectifsTenus, conseilDeplacer, decouper, propreTache, devineObjectif, rimes, mesures, duree, plusJours, lundiDe, jourSemaine, dateLongue, debut };
