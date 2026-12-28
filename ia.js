// Choix de l'IA dans la version installée : Gemini, Claude ou aucune. Se charge après installe.js et avant app.js.
// Le choix et la clé restent sur cet appareil : ni dans la copie, ni dans le compte Google.
const CHOIX_IA = 'vie-ia', CLE_IA = 'vie-ia-cle', MODELE_CLAUDE = 'claude-haiku-5-5';
const iaChoisie = () => localStorage.getItem(CHOIX_IA) || '';
const geminiActif = () => !!(window.CONFIG_GOOGLE && CONFIG_GOOGLE.recaptcha), relieGoogle = () => !!(window.googleVie && googleVie.utilisateur());
window.nomIA = () => iaChoisie() === 'gemini' ? 'Gemini' : 'Claude';
const PANNES_IA = { cle: 'Claude refuse ta clé. Vérifie-la dans les Réglages.', credit: 'Ton crédit Claude est fini. Ajoutes-en, ou passe à Gemini dans les Réglages.', rate_limited: 'Trop de demandes pour l’instant. Réessaie plus tard, ou change d’IA dans les Réglages.', reseau: 'Il faut internet pour utiliser l’IA.', refus: 'L’IA n’a pas voulu répondre à cette demande.', protection: 'La protection de Google n’a pas répondu. Un bloqueur de publicité peut la bloquer, ou le réglage App Check n’est pas fini.', lent: 'Gemini met trop de temps à répondre. Réessaie.', acces: 'Gemini refuse cette demande. Son activation n’est peut-être pas finie.' };
window.direPanneIA = e => PANNES_IA[e && e.code] || `${nomIA()} n’a pas répondu. Réessaie.`;
// La réponse peut arriver avec un peu de texte autour du JSON.
function lireJSON(t) {
  const s = String(t).replace(/^[\s\S]*?```(?:json)?\s*([\s\S]*?)```[\s\S]*$/, '$1').trim(); try { return JSON.parse(s); } catch { /* texte autour */ }
  const i = s.search(/[[{]/), j = Math.max(s.lastIndexOf(']'), s.lastIndexOf('}')); try { return JSON.parse(s.slice(i, j + 1)); } catch { throw { code: 'illisible' }; }
}
const enBase64 = f => new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok({ type: f.type, data: r.result.split(',')[1] }); r.onerror = () => non({ code: 'image_rejected' }); r.readAsDataURL(f); });
let moduleClaude = null;
const chargerClaude = () => moduleClaude || (moduleClaude = new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'ia-claude.js'; s.onload = ok; s.onerror = () => { moduleClaude = null; non({ code: 'reseau' }); }; document.head.append(s); }));
const IA = {
  // En gratuit, Google peut utiliser les textes : l'appli n'y envoie jamais les messages d'autres personnes.
  gemini: { sansMessages: true, json: async p => lireJSON(await googleVie.gemini(p)) },
  claude: { json: async (p, o = {}) => { const im = await Promise.all((o.images || []).map(enBase64)); await chargerClaude(); return lireJSON(await claudeVie(localStorage.getItem(CLE_IA), MODELE_CLAUDE, p, im)); }, limits: async () => ({ images: { maxCount: 5 } }) },
};
const aideIA = () => { const c = iaChoisie(); return c === 'gemini' && geminiActif() && relieGoogle() ? IA.gemini : c === 'claude' && localStorage.getItem(CLE_IA) ? IA.claude : null; };
services.sample = async () => { if (iaChoisie() === 'gemini') await compteGoogle(); return aideIA(); };
let essai = null;
const majIA = () => { essai = null; claudeAide = aideIA(); imagesOk = claudeAide === IA.claude; maxImages = 5; lecture.images = []; rendre(true); };

window.carteIA = () => {
  const c = iaChoisie(), b = (v, t) => `<button class="${c === v ? 'on' : ''}" data-a="choisirIA" data-v="${v}" aria-pressed="${c === v}">${t}</button>`;
  const corps = c === 'gemini' ? (!geminiActif() ? '<p>Gemini n’est pas encore activé dans ton projet Google.</p>' : !relieGoogle() ? '<p>Connecte-toi d’abord avec Google, plus haut.</p>' : '<strong>Gemini est prêt</strong>') + '<p>Avec la partie gratuite, Google peut utiliser tes textes et des personnes peuvent les lire. N’écris rien de privé, ni sur un client, ni sur un patient.</p>'
    : c === 'claude' ? (localStorage.getItem(CLE_IA) ? '<strong>Claude est prêt</strong><p>Ta clé est gardée seulement sur cet appareil. Chaque demande utilise ton crédit.</p>' : '<p>Il faut une clé Claude. Elle se crée sur le site de Claude et se paie à part de ton abonnement.</p>')
      : '<p>L’appli marche sans IA. Elle range tes tâches et propose des étapes simples.</p>';
  return `<h3>Mon IA</h3><div class="carte"><div class="puces" style="margin:0 0 12px">${b('gemini', 'Gemini')}${b('claude', 'Claude')}${b('', 'Aucune')}</div>${corps}<div class="puces">${c === 'claude' ? `<button data-a="cleIA">${localStorage.getItem(CLE_IA) ? 'Changer ma clé' : 'Coller ma clé'}</button>${localStorage.getItem(CLE_IA) ? '<button data-a="oublierCle">Effacer ma clé</button>' : ''}` : ''}${aideIA() ? `<button data-a="essayerIA" ${essai && essai.attente ? 'disabled' : ''}>Essayer</button>` : ''}</div>${essai ? `<p role="status" style="margin-top:12px" class="${essai.ok === false ? 'alerte' : ''}"><strong>${h(essai.t)}</strong></p>${essai.detail ? `<small style="overflow-wrap:anywhere">Détail pour le dépannage : ${h(essai.detail)}</small>` : ''}` : ''}</div>`;
};
addEventListener('DOMContentLoaded', () => Object.assign(Actions, {
  choisirIA(v) { if (['gemini', 'claude'].includes(v)) localStorage.setItem(CHOIX_IA, v); else localStorage.removeItem(CHOIX_IA); majIA(); },
  cleIA() {
    ouvrirFeuille({ titre: 'Ma clé Claude', champs: [{ id: 'cle', nom: 'Colle ta clé ici', type: 'password', requis: true }], extra: '<p>Ne la donne à personne. Elle reste sur cet appareil.</p>' }, r => { const k = r.cle.trim(); if (!/^sk-ant-\S{20,}$/.test(k)) return avis('Ce n’est pas une clé Claude. Elle commence par « sk-ant- ».'); localStorage.setItem(CLE_IA, k); majIA(); avis('Clé gardée sur cet appareil'); });
  },
  oublierCle() { localStorage.removeItem(CLE_IA); majIA(); avis('Clé effacée de cet appareil'); },
  // Le résultat reste affiché dans la carte.
  async essayerIA() {
    const a = aideIA(); if (!a || (essai && essai.attente)) return; const e1 = essai = { attente: true, t: `J’essaie ${nomIA()}… Cela peut prendre une minute.` }; rendre(true);
    let fin; try { const r = await a.json('Réponds seulement par ce JSON : {"ok": true}'); fin = { ok: true, t: `${nomIA()} répond bien`, detail: r && r.ok ? '' : 'réponse inattendue' }; } catch (e) { fin = { ok: false, t: direPanneIA(e), detail: `${(e && e.code) || 'inconnu'} ${(e && (e.detail || e.message)) || ''}`.trim() }; }
    if (essai === e1) { essai = fin; rendre(true); }
  },
}));
