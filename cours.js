// Relier un cours à un objectif, une mission, une tâche ou une sous-tâche.
// Champ « cours » : l'identifiant d'une page ou d'un document de l'appli, ou un lien https (son nom est dans « coursNom »).
const RELIABLES = { projet: 'Objectif', mission: 'Mission', tache: 'Tâche', sous: 'Sous-tâche' };
const nomDe = x => x.nom || x.titre || '';
const estCours = x => !!x && (x.type === 'page' || x.type === 'livre');
const sorteCours = x =>
  x.type === 'livre'
    ? `Document${x.total ? `, page ${x.page || 0} sur ${x.total}` : ''}`
    : x.modele === 'cours'
      ? 'Fiche de cours'
      : 'Page';
const listeCours = () => {
  const E = Stock.E,
    rang = x => (x.modele === 'cours' ? 0 : x.type === 'livre' ? 1 : 2);
  return [...parType(E, 'page'), ...parType(E, 'livre')].sort((a, b) => rang(a) - rang(b) || nomDe(a).localeCompare(nomDe(b), 'fr'));
};
// Le bouton qui ouvre le cours. Vide si le cours a été supprimé.
function boutonCours(x, texte, classe = 'puce-l cours-l') {
  const c = Stock.E[x.cours],
    lien = lienSur(x.cours),
    dedans = n => `${ico('book-open', 16)}<span>${h(texte || n)}</span>`;
  if (lien)
    return `<a class="b ${classe}" target="_blank" rel="noopener" href="${h(lien)}">${dedans(x.coursNom || 'Cours en ligne')}${ico('external-link', 15)}</a>`;
  if (!estCours(c)) return '';
  const nom = `aria-label="Ouvrir le cours : ${h(nomDe(c))}"`;
  return c.type === 'livre'
    ? `<button type="button" class="${classe}" ${act('livre', x.cours)} ${nom}>${dedans(nomDe(c))}</button>`
    : `<a class="b ${classe}" href="#page-${h(x.cours)}" ${nom}>${dedans(nomDe(c))}</a>`;
}
// Choix court, dans les fiches. Le lien déjà collé reste proposé.
const champCours = x => ({
  id: 'cours',
  nom: 'Cours lié (facultatif)',
  type: 'choix',
  v: estCours(Stock.E[x.cours]) || lienSur(x.cours) ? x.cours : '',
  choix: [
    ['', 'Aucun cours'],
    ...(lienSur(x.cours) ? [[x.cours, x.coursNom || 'Cours en ligne']] : []),
    ...listeCours().map(c => [c.id, nomDe(c)]),
  ],
});

// Ce qui est relié à un cours, dans l'ordre objectif, mission, tâche, sous-tâche.
const reliesA = cours =>
  Object.keys(RELIABLES).flatMap(s => parType(Stock.E, s).filter(x => x.cours === cours && (s !== 'sous' || Stock.E[x.tache])));
// La page où un élément se lit.
function adresseDe(id) {
  const E = Stock.E,
    x = E[id] || {};
  if (x.type === 'projet' || x.type === 'mission') return `${x.type}-${id}`;
  if (x.type === 'sous') return adresseDe(x.tache);
  if (E[x.mission]) return 'mission-' + x.mission;
  return E[x.projet] ? 'mission-' + x.projet : '';
}
function relieAuCours(page) {
  const l = reliesA(page);
  return `${
    l.length
      ? `<section class="carte"><small>Relié à</small>${l
          .map(x => {
            const s = `${RELIABLES[x.type]}${x.limite ? ', ' + dansJours(x.limite) : ''}`,
              r = adresseDe(x.id);
            return ligne({ t: nomDe(x), s, ...(r ? { href: r } : { a: 'detail', v: x.id }) });
          })
          .join('')}</section>`
      : ''
  }<button class="gros second" ${act('relierPage', page)}>${ico('target', 20)}${l.length ? 'Relier à autre chose' : 'Relier à un objectif ou une tâche'}</button>`;
}

function mettreCours(id, cours, coursNom = '') {
  const { cours: c = '', coursNom: n = '' } = Stock.E[id];
  if (rappelFeuille) rappelFeuille();
  Stock.mettre(id, { cours, coursNom });
  rendre(true);
  avis(cours ? 'Cours lié' : 'Cours enlevé', () => Stock.mettre(id, { cours: c, coursNom: n }));
}
const ActionsCours = {
  lierCours(id) {
    const x = Stock.E[id],
      l = listeCours(),
      rangs = l.map(
        c =>
          `<button type="button" class="li choixc" ${act('choisirCours', id, c.id)} aria-pressed="${c.id === x.cours}" data-nom="${h(simple(nomDe(c)))}">${ico(
            c.type === 'livre' ? 'book-open' : 'file-text',
            23,
          )}<span class="g"><strong>${h(nomDe(c))}</strong><small>${sorteCours(c)}</small></span>${c.id === x.cours ? ico('check', 20, 3) : ''}</button>`,
      );
    ouvrirFeuille({
      titre: 'Lier un cours',
      ok: '',
      debut: `<p class="intro">${RELIABLES[x.type]} : ${h(nomDe(x))}</p>`,
      champs: l.length > 5 ? [{ id: 'cherchec', nom: 'Chercher un cours' }] : [],
      extra: `<div class="listec">${rangs.join('') || '<p class="vide">Aucun cours dans l’appli pour l’instant. Écris une fiche, ou colle un lien.</p>'}</div>
<button type="button" class="gros second" ${act('ficheCours', id)}>${ico('plus', 20)}Écrire une nouvelle fiche</button>
<button type="button" class="gros second" ${act('lienCours', id)}>${ico('external-link', 20)}Coller le lien d’un cours</button>${
        x.cours
          ? `<button type="button" class="gros clair" ${act('choisirCours', id, '')}>${ico('x', 20)}Enlever le cours lié</button>`
          : ''
      }`,
      suivi: (F, r) => {
        const q = simple(r.cherchec);
        for (const b of F.querySelectorAll('.choixc')) b.hidden = !!q && !b.dataset.nom.includes(q);
      },
    });
  },
  choisirCours: (id, cours) => mettreCours(id, cours || ''),
  lienCours(id) {
    const x = Stock.E[id];
    ouvrirFeuille(
      {
        titre: 'Lien d’un cours',
        ok: 'Lier ce cours',
        champs: [
          { id: 'cours', nom: 'Lien', type: 'url', ex: 'https://', v: lienSur(x.cours), requis: true },
          { id: 'coursNom', nom: 'Nom du cours (facultatif)', v: x.coursNom },
        ],
      },
      r => (lienSur(r.cours) ? mettreCours(id, r.cours, r.coursNom) : avis('Ce lien ne marche pas. Il doit commencer par https://')),
    );
  },
  ficheCours(id) {
    const x = Stock.E[id],
      p = Stock.E[x.projet] || x;
    ouvrirFeuille(
      {
        titre: 'Nouvelle fiche de cours',
        ok: 'Créer et ouvrir',
        champs: [{ id: 'titre', nom: 'Titre du cours', v: nomDe(x), requis: true }],
      },
      r => {
        const page = Stock.ajouter('page', {
          titre: r.titre,
          icone: 'book-open',
          couv: '',
          teinte: p.k || '',
          parent: p.k || '',
          modele: 'cours',
          blocs: blocsDe('cours'),
        });
        Stock.mettre(id, { cours: page, coursNom: '' });
        aller('page-' + page);
      },
    );
  },
  relierPage(page) {
    const E = Stock.E,
      l = Object.keys(RELIABLES).flatMap(s => tri(parType(E, s)).filter(x => !x.fait && x.cours !== page && (s !== 'sous' || E[x.tache])));
    if (!l.length) return avis('Crée d’abord un objectif ou une tâche.');
    ouvrirFeuille(
      {
        titre: 'Relier cette page',
        ok: 'Relier',
        champs: [{ id: 'a', nom: 'À quoi ?', type: 'choix', choix: l.map(x => [x.id, `${RELIABLES[x.type]} : ${nomDe(x)}`]) }],
      },
      r => mettreCours(r.a, page),
    );
  },
};
