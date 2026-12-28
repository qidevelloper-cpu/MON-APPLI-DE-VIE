// Champ « Combien de temps ? » d'une fiche : un nombre, puis Minutes ou Heures. La valeur gardée est toujours en minutes.
const MAX_MINUTES = 1440;
const enNombre = t => +String(t).trim().replace(',', '.') || 0;
const enMinutes = (n, unite) => Math.max(0, Math.min(MAX_MINUTES, Math.round(n * (unite === 'h' ? 60 : 1))));
const enUnite = (min, unite) => (unite === 'h' ? String(Math.round((min / 60) * 100) / 100).replace('.', ',') : String(min));
const uniteDe = min => (min >= 60 && min % 30 === 0 ? 'h' : 'min');

function champDuree(c, id) {
  const min = +c.v || 0,
    u = uniteDe(min);
  return `<div class="cduree"><label for="${id}">${h(c.nom)}</label><div class="rangd"><input id="${id}" type="text" inputmode="decimal" maxlength="5" value="${enUnite(min, u)}" autocomplete="off"><div class="ouin" role="group" aria-label="Unité">${[
    ['min', 'Minutes'],
    ['h', 'Heures'],
  ]
    .map(([k, n]) => `<button type="button" data-u="${k}" aria-pressed="${k === u}">${n}</button>`)
    .join('')}</div></div><small role="status">${min ? duree(min) : ''}</small></div>`;
}
const lireDuree = e => enMinutes(enNombre(e.value), e.closest('.cduree').querySelector('[aria-pressed=true]').dataset.u);
// Changer d'unité garde le nombre que la personne vient d'écrire ; sinon, la même durée est convertie.
function brancherDuree(e) {
  const z = e.closest('.cduree');
  let ecrit = false;
  const dire = () => {
    const m = lireDuree(e);
    z.querySelector('small').textContent = m
      ? duree(m) + (m === MAX_MINUTES ? ', le maximum' : '')
      : 'Écris un nombre, par exemple 30 ou 1,5.';
  };
  e.addEventListener('input', () => {
    ecrit = true;
    dire();
  });
  z.querySelectorAll('[data-u]').forEach(b =>
    b.addEventListener('click', () => {
      const m = lireDuree(e);
      z.querySelectorAll('[data-u]').forEach(x => x.setAttribute('aria-pressed', x === b));
      if (!ecrit) e.value = enUnite(m, b.dataset.u);
      dire();
    }),
  );
}
