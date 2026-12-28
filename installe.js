// Version installée depuis GitHub : l'appli marche seule, sans Claude.
// Ce fichier remplace les services de Claude par ceux du téléphone. Il se charge avant app.js.
window.SEULE = true;

// Les sons vont dans IndexedDB. Le service worker les relit à l'adresse /_blob/<id>.
const baseSons = () => new Promise((ok, non) => { const r = indexedDB.open('appli-de-vie-sons', 1); r.onupgradeneeded = () => r.result.createObjectStore('sons'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const surSons = async (mode, f) => { const b = await baseSons(); try { return await new Promise((ok, non) => { const t = b.transaction('sons', mode), r = f(t.objectStore('sons')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => non(t.error); }); } finally { b.close(); } };
const services = {
  assets: {
    async upload(blob) { const id = crypto.randomUUID().replace(/-/g, ''); try { await surSons('readwrite', s => s.put(blob, id)); } catch (e) { throw { code: e && e.name === 'QuotaExceededError' ? 'quota_or_state' : 'local' }; } return { id }; },
    delete: id => surSons('readwrite', s => s.delete(id)),
  },
  downloads: { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.href = u; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); } },
};
window.claude = { use: async n => services[n] || null };

// Pas de compte ici : chaque changement est définitif tout de suite, sans file d'attente.
Stock.envoyer = async function () { if (this.attente.length) { this.base = this.E; this.attente = []; this.ecrireLocal(); } };
Stock.ecrireLocal = function () {
  try { localStorage.setItem(CLE, JSON.stringify({ uid: null, base: this.base, attente: this.attente })); this.erreur = ''; }
  catch { this.erreur = 'Le dernier changement n’est pas enregistré : la place est pleine. Fais une copie, puis supprime d’anciens éléments.'; }
};
addEventListener('storage', e => { if (e.key === CLE) { Stock.lireLocal(); Stock.composer(); Stock.surChange(); } });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Installation.
let invite = null;
const dejaInstallee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const surIphone = /iPhone|iPad/i.test(navigator.userAgent);
window.carteInstaller = complet => dejaInstallee() || (!complet && !invite && !surIphone) ? '' : `<section class="carte" style="--c:#2257C5;margin-bottom:12px"><strong style="font-size:18px">Installer l’appli</strong>${invite ? `<button class="gros" data-a="installer">${ico('download')}Installer</button>` : `<p>${surIphone ? 'Dans Safari, touche Partager, puis « Sur l’écran d’accueil ».' : 'Ouvre ce lien dans Chrome. Touche le menu en haut à droite, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}</p>`}</section>`;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; rendre(); });
addEventListener('appinstalled', () => { invite = null; rendre(); avis('Appli installée'); });
addEventListener('DOMContentLoaded', () => { Actions.installer = async () => { const i = invite; if (!i) return; invite = null; await i.prompt(); rendre(true); }; });

if ('serviceWorker' in navigator) {
  const avant = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (avant) avis('Une nouvelle version est prête.', () => { garderTexte(); location.reload(); }, 'Ouvrir'); });
}
