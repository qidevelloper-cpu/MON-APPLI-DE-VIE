// Médicaments : effets secondaires et allergies, seulement d'après le document donné par la personne.
// Les fiches sont des données du compte (type « medicament »), jamais du code. Rien n'est inventé : une rubrique vide se dit vide.
// Pour enlever cet écran : Réglages, ou retirer ce fichier et ses liens (chercher « medicament »).
let chercheMed = '';
const ordonnance = new Set(); // le temps de l'explication, jamais enregistré
const AVIS_MED = 'D’après ton document. L’avis du médecin ou du pharmacien passe toujours avant.';
const RUBRIQUES = [['effets', 'Effets secondaires possibles'], ['allergies', 'Allergies possibles'], ['precautions', 'Précautions']];
const listeMed = v => (Array.isArray(v) ? v : String(v || '').split('\n')).map(x => String(x).trim()).filter(Boolean);
const meds = () => parType(Stock.E, 'medicament').sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const sourceMed = m => m.source ? `Source : ${m.source}${m.page ? `, page ${m.page}` : ''}` : 'Source non notée';
const medsTrouves = () => { const q = sansAccent(chercheMed).trim(); return meds().filter(m => !q || [m.nom, m.autres, m.classe].some(x => x && sansAccent(x).includes(q))); };
const listeMeds = () => { const l = medsTrouves(); return `${l.slice(0, 60).map(m => `<div class="li"><a class="b g" href="#medicament-${m.id}"><strong>${h(m.nom)}</strong><small>${h([m.autres, m.classe].filter(Boolean).join(', '))}</small></a><button class="bt ${ordonnance.has(m.id) ? '' : 'vide'}" ${act('choisirMed', m.id)} aria-pressed="${ordonnance.has(m.id)}" aria-label="Choisir ${h(m.nom)}">${ordonnance.has(m.id) ? 'Choisi' : 'Choisir'}</button></div>`).join('') || `<p class="vide">${chercheMed ? 'Ce médicament n’est pas dans ton document. Demande au pharmacien.' : ''}</p>`}${l.length > 60 ? '<p class="vide">Écris quelques lettres pour voir la suite.</p>' : ''}`; };
const rubriquesMed = m => RUBRIQUES.map(([c, n]) => { const l = listeMed(m[c]); return `<h3>${n}</h3>${l.length ? `<ul class="points">${l.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : '<p class="intro">Rien n’est noté dans la fiche. Cela ne veut pas dire qu’il n’y en a pas.</p>'}`; }).join('');
const texteMeds = l => l.map(m => [m.nom.toUpperCase(), ...RUBRIQUES.map(([c, n]) => { const x = listeMed(m[c]); return `${n} : ${x.length ? x.join(' ; ') : 'rien de noté'}`; })].join('\n')).join('\n\n') + '\n\nEn cas de réaction, contactez un soignant. L’avis du médecin ou du pharmacien passe toujours avant.';
const choisis = () => meds().filter(m => ordonnance.has(m.id));

Object.assign(Ecrans, {
  medicaments() {
    const n = meds().length;
    return `${retour('objectif-soin', 'Études infirmières')}<h1>Médicaments</h1><p class="intro">Choisis les médicaments prescrits, puis montre ce qui peut arriver.</p>
${n ? `<label class="cherche" for="chercheMed">${ico('search', 19)}<input id="chercheMed" type="search" aria-label="Chercher un médicament" placeholder="Nom du médicament" value="${h(chercheMed)}" autocomplete="off"></label><div id="choixMed">${barreMed()}</div><div class="liste" id="listeMed">${listeMeds()}</div>` : '<section class="carte"><strong style="font-size:18px">Ton document n’est pas encore ici</strong><p>Les fiches viendront de ton document de pharmacologie. Tu peux aussi en écrire une toi-même.</p></section>'}
${plusLigne('medicament', '', 'Écrire une fiche')}<button class="lien" ${act('importer')}>Ajouter un fichier de fiches</button><p class="intro">${AVIS_MED}</p>`;
  },
  medicament(id) {
    const m = Stock.E[id]; if (!m || m.type !== 'medicament') return this.medicaments();
    return `${retour('medicaments', 'Médicaments')}${entete({ style: coul('soin'), icone: 'stethoscope', sur: m.classe || '', titre: m.nom, fin: `<button class="rond" ${act('medicament', id)} aria-label="Modifier la fiche">${ico('pencil')}</button>` })}${m.autres ? `<p class="intro">Autres noms : ${h(m.autres)}</p>` : ''}${rubriquesMed(m)}
<button class="gros" ${act('montrerMed', id)}>${ico('eye')}Montrer au patient</button><p class="intro">${h(sourceMed(m))}</p><p class="intro">${AVIS_MED}</p>`;
  },
  patient() {
    const l = choisis(); if (!l.length) return this.medicaments();
    return `${retour('medicaments', 'Médicaments')}<h1>Votre traitement</h1><section class="main" style="${coul('soin')}"><h2>Avez-vous déjà fait une allergie ?</h2><p>Dites-le avant de prendre le médicament, même si c’était il y a longtemps.</p></section>
${l.map(m => `<section class="carte fiche"><h2>${h(m.nom)}</h2>${rubriquesMed(m)}<small>${h(sourceMed(m))}</small></section>`).join('')}
<section class="carte"><p>Ces effets sont possibles, pas certains. En cas de réaction, contactez un soignant. N’arrêtez pas un traitement sans avis. L’avis du médecin ou du pharmacien passe toujours avant.</p></section>
<button class="gros" ${act('copierMeds')}>${ico('copy')}Copier le texte</button><button class="gros clair" ${act('finMeds')}>Terminer et tout effacer</button>`;
  },
});
const barreMed = () => ordonnance.size ? `<button class="gros" ${act('ouvrir', 'patient')}>${ico('eye')}Montrer ${ordonnance.size} ${ordonnance.size > 1 ? 'médicaments' : 'médicament'}</button>` : '';
const majMeds = () => { const l = document.querySelector('#listeMed'); if (l) { l.innerHTML = listeMeds(); document.querySelector('#choixMed').innerHTML = barreMed(); } };
const ActionsMed = {
  medicament(id) {
    const m = Stock.E[id] || {};
    ouvrirFeuille({ titre: id ? m.nom : 'Fiche de médicament', suppr: id ? () => { ordonnance.delete(id); supprimer(id); aller('medicaments'); } : null, champs: [{ id: 'nom', nom: 'Nom', v: m.nom, requis: true }, { id: 'autres', nom: 'Autres noms (facultatif)', v: m.autres }, { id: 'classe', nom: 'Famille (facultatif)', v: m.classe }, ...RUBRIQUES.map(([c, n]) => ({ id: c, nom: `${n}, une par ligne`, type: 'long', v: listeMed(m[c]).join('\n') })), { id: 'source', nom: 'Document', v: m.source, requis: true, ex: 'Le nom de ton cours' }, { id: 'page', nom: 'Page (facultatif)', v: m.page }] }, r => {
      for (const [c] of RUBRIQUES) r[c] = listeMed(r[c]); if (id) Stock.mettre(id, r); else aller('medicament-' + Stock.ajouter('medicament', r)); avis('Enregistré');
    });
  },
  choisirMed(id) { ordonnance.has(id) ? ordonnance.delete(id) : ordonnance.add(id); majMeds(); },
  montrerMed(id) { ordonnance.clear(); ordonnance.add(id); aller('patient'); },
  copierMeds() { navigator.clipboard.writeText(texteMeds(choisis())).then(() => avis('Copié'), () => avis('Copie refusée. Sélectionne le texte.')); },
  finMeds() { ordonnance.clear(); chercheMed = ''; aller('medicaments'); },
  sansMedicaments: v => Stock.mettre('reglages', { type: 'reglages', sansMedicaments: !!v }),
};
document.addEventListener('input', e => { if (e.target.id === 'chercheMed') { chercheMed = e.target.value; document.querySelector('#listeMed').innerHTML = listeMeds(); } });
