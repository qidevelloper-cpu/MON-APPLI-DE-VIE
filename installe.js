// Version installée depuis GitHub : l'appli marche seule, sans Claude.
// Ce fichier remplace les services de Claude par ceux du téléphone. Il se charge avant app.js.
window.SEULE = true;

// Les sons vont dans IndexedDB. Le service worker les relit à l'adresse /_blob/<id>.
const baseSons = () =>
  new Promise((ok, non) => {
    const r = indexedDB.open('appli-de-vie-sons', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('sons');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => non(r.error);
  });
const surSons = async (mode, f) => {
  const b = await baseSons();
  try {
    return await new Promise((ok, non) => {
      const t = b.transaction('sons', mode),
        r = f(t.objectStore('sons'));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => non(t.error);
    });
  } finally {
    b.close();
  }
};
const services = {
  assets: {
    async upload(blob) {
      const id = crypto.randomUUID().replace(/-/g, '');
      try {
        await surSons('readwrite', s => s.put(blob, id));
      } catch (e) {
        throw { code: e && e.name === 'QuotaExceededError' ? 'quota_or_state' : 'local' };
      }
      return { id };
    },
    delete: id => surSons('readwrite', s => s.delete(id)),
  },
  downloads: {
    async save({ filename, data }) {
      const a = document.createElement('a'),
        u = URL.createObjectURL(new Blob([data], { type: /ics$/.test(filename) ? 'text/calendar' : 'application/json' }));
      a.href = u;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 60000);
    },
  },
};
// Avec Google : la base et l'identité viennent de google.js. Sans connexion, l'appli reste sur l'appareil.
const compteGoogle = async () => (window.googleVie ? googleVie.pret : null);
Object.assign(services, {
  db: async () => ((await compteGoogle()) ? googleVie.db : null),
  user: async () => {
    const u = await compteGoogle();
    return u ? { id: async () => u.uid } : null;
  },
});
window.claude = { use: async n => (typeof services[n] === 'function' ? services[n]() : services[n] || null) };

// Sans compte, chaque changement est définitif tout de suite. Avec un compte, il attend d'être envoyé.
const envoyerCompte = Stock.envoyer;
Stock.envoyer = async function () {
  if (this.uid) return envoyerCompte.call(this);
  if (this.attente.length) {
    this.base = this.E;
    this.attente = [];
    this.ecrireLocal();
  }
};
Stock.ecrireLocal = function () {
  try {
    localStorage.setItem(CLE, JSON.stringify({ uid: this.uid, base: this.base, attente: this.attente }));
    if (/pas enregistré : la place/.test(this.erreur)) this.erreur = '';
  } catch {
    this.erreur = 'Le dernier changement n’est pas enregistré : la place est pleine. Fais une copie, puis supprime d’anciens éléments.';
  }
};
addEventListener('storage', e => {
  if (e.key === CLE) {
    Stock.lireLocal();
    Stock.composer();
    Stock.surChange();
  }
});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Installation.
let invite = null;
const dejaInstallee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const surIphone = /iPhone|iPad/i.test(navigator.userAgent);
window.carteInstaller = complet =>
  dejaInstallee() || (!complet && !invite && !surIphone)
    ? ''
    : `<section class="carte" style="margin:14px 0 12px"><strong style="font-size:18px">Installer l’appli</strong>${
        invite
          ? `<button class="gros" data-a="installer">${ico('download')}Installer</button>`
          : `<p>${surIphone ? 'Dans Safari, touche Partager, puis « Sur l’écran d’accueil ».' : 'Ouvre ce lien dans Chrome. Touche le menu en haut à droite, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».'}</p>`
      }</section>`;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  invite = e;
  rendre();
});
addEventListener('appinstalled', () => {
  invite = null;
  rendre();
  avis('Appli installée');
});

const messageGoogle = e =>
  ({
    'auth/popup-closed-by-user': 'Connexion annulée.',
    'auth/cancelled-popup-request': 'Connexion annulée.',
    'auth/popup-blocked': 'La fenêtre de Google a été bloquée. Autorise-la, puis réessaie.',
    'auth/network-request-failed': 'Il faut internet pour te connecter.',
    'auth/unauthorized-domain': 'Cette adresse n’est pas encore autorisée dans Firebase.',
    'auth/operation-not-allowed': 'La connexion Google n’est pas encore activée dans Firebase.',
  })[e && e.code] || 'La connexion n’a pas marché. Réessaie.';
window.carteGoogle = complet => {
  if (!window.CONFIG_GOOGLE) return '';
  const u = window.googleVie && googleVie.utilisateur();
  if (u)
    return complet
      ? `<h3>Mon compte Google</h3><div class="carte"><strong>${h(u.email || 'Connecté')}</strong><small>Connecte-toi avec le même compte sur tes autres appareils.</small><div class="puces"><button data-a="sortirGoogle">Me déconnecter</button></div></div>`
      : '';
  if (!complet && localStorage.getItem('vie-sans-google')) return '';
  return `<section class="carte" style="margin:14px 0 12px"><strong style="font-size:18px">Mêmes données partout</strong><p>Connecte-toi avec Google sur ton téléphone et ton ordinateur.</p><button class="gros" data-a="entrerGoogle">Me connecter avec Google</button>${
    complet ? '' : '<button class="gros clair" data-a="plusTardGoogle">Plus tard</button>'
  }</section>`;
};
const actionsGoogle = {
  async entrerGoogle() {
    if (!window.googleVie) return avis('Il faut internet pour te connecter.');
    let u;
    try {
      u = await googleVie.connecter();
    } catch (e) {
      return avis(messageGoogle(e));
    }
    garderTexte();
    // Ce qui est déjà sur cet appareil part dans le compte. Rien n'est effacé dans le compte.
    if (Stock.uid !== u.uid) {
      Stock.attente = Stock.uid ? [] : Object.entries(Stock.E).map(([id, champs]) => ({ id, champs }));
      Stock.base = {};
      Stock.uid = u.uid;
      Stock.ecrireLocal();
    }
    location.reload();
  },
  sortirGoogle() {
    garderTexte();
    if (Stock.attente.length || Stock.etat !== 'compte') return avis('Attends que tout soit enregistré dans ton compte.');
    ouvrirFeuille(
      {
        titre: 'Te déconnecter ?',
        ok: 'Me déconnecter',
        champs: [],
        extra: '<p>Tes données restent dans ton compte. Elles disparaissent de cet appareil jusqu’à ta prochaine connexion.</p>',
      },
      async () => {
        try {
          await googleVie.deconnecter();
        } catch {
          return avis('La déconnexion n’a pas marché.');
        }
        Stock.col = null;
        Stock.base = {};
        Stock.attente = [];
        Stock.uid = null;
        Stock.ecrireLocal();
        location.reload();
      },
    );
  },
  plusTardGoogle() {
    localStorage.setItem('vie-sans-google', '1');
    rendre(true);
    avis('Tu le retrouveras dans les Réglages.');
  },
};
// Un son enregistré sur un autre appareil n'est pas ici.
document.addEventListener(
  'error',
  e => {
    if (e.target.tagName === 'AUDIO')
      e.target.outerHTML = '<p class="intro">Le son est resté sur l’appareil qui l’a enregistré. Le texte est ici.</p>';
  },
  true,
);
addEventListener('DOMContentLoaded', () => {
  Object.assign(Actions, actionsGoogle);
  Actions.installer = async () => {
    const i = invite;
    if (!i) return;
    invite = null;
    await i.prompt();
    rendre(true);
  };
});

if ('serviceWorker' in navigator) {
  const avant = !!navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register('sw.js')
    .then(r => {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) r.update().catch(() => {});
      });
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (avant)
      avis(
        'Une nouvelle version est prête.',
        () => {
          garderTexte();
          location.reload();
        },
        'Ouvrir',
      );
  });
}
