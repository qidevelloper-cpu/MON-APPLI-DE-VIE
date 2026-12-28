// Sauvegarde : le compte Claude fait foi. Une copie locale sert hors connexion.
// Chaque changement est une fusion : deux appareils ne s'effacent pas l'un l'autre.
const CLE = 'appli-de-vie-1';
const estObjet = x => x && typeof x === 'object' && !Array.isArray(x);
const fusion = (a, b) => {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = estObjet(v) && estObjet(r[k]) ? fusion(r[k], v) : v;
  return r;
};
const Stock = {
  base: {},
  attente: [],
  E: {},
  uid: null,
  col: null,
  etat: 'attente',
  erreur: '',
  occupe: false,
  surChange() {},
  lireLocal() {
    try {
      const x = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (x) {
        this.base = x.base || {};
        this.attente = x.attente || [];
        this.uid = x.uid || null;
      }
    } catch {
      /* stockage local absent */
    }
  },
  ecrireLocal() {
    try {
      localStorage.setItem(CLE, JSON.stringify({ uid: this.uid, base: this.base, attente: this.attente }));
    } catch {
      /* idem */
    }
  },
  composer() {
    const E = { ...this.base };
    for (const o of this.attente) {
      if (o.suppr) delete E[o.id];
      else E[o.id] = fusion(E[o.id] || {}, o.champs);
    }
    this.E = E;
  },
  change() {
    this.composer();
    this.ecrireLocal();
    this.surChange();
  },
  mettre(id, champs) {
    const d = this.attente[this.attente.length - 1];
    if (d && d.id === id && !d.suppr && !d.envoi) d.champs = fusion(d.champs, champs);
    else this.attente.push({ id, champs });
    this.change();
    this.envoyer();
  },
  ajouter(type, champs) {
    const id = `${type}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    this.mettre(id, { type, cree: new Date().toISOString(), ...champs });
    return id;
  },
  supprimer(id) {
    this.attente.push({ id, suppr: true });
    this.change();
    this.envoyer();
  },
  async envoyer() {
    if (!this.col || this.occupe) return;
    this.occupe = true;
    while (this.attente.length) {
      const o = this.attente[0];
      o.envoi = true;
      try {
        const doc = this.col.doc(o.id);
        if (o.suppr) await doc.delete();
        else
          try {
            await doc.update(o.champs);
          } catch (e) {
            if (e && e.code === 'invalid_argument') await doc.set(this.base[o.id] ? fusion(this.base[o.id], o.champs) : o.champs);
            else throw e;
          }
        if (o.suppr) delete this.base[o.id];
        else this.base[o.id] = fusion(this.base[o.id] || {}, o.champs);
        this.attente.shift();
        this.erreur = '';
      } catch (e) {
        o.envoi = false;
        this.erreur =
          e && e.code === 'quota_exceeded'
            ? 'La place est pleine. Supprime d’anciens éléments.'
            : 'Un changement n’est pas encore enregistré dans ton compte.';
        setTimeout(() => {
          this.occupe = false;
          this.envoyer();
        }, 8000);
        this.change();
        return;
      }
    }
    this.occupe = false;
    this.change();
  },
  async ouvrir() {
    this.lireLocal();
    this.attente.forEach(o => {
      o.envoi = false;
    });
    this.composer();
    const c = window.claude;
    if (!c || !c.use) {
      this.etat = 'local';
      return;
    }
    const lent = setTimeout(() => {
      if (this.etat === 'attente') {
        this.etat = 'lent';
        this.surChange();
      }
    }, 10000);
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    const uid = user ? await user.id() : null;
    if (!db || !uid) {
      clearTimeout(lent);
      this.etat = 'local';
      this.surChange();
      return;
    }
    if (this.uid && this.uid !== uid) {
      this.base = {};
      this.attente = [];
    }
    this.uid = uid;
    this.col = db.collection('data/users/' + uid);
    this.col.onSnapshot(
      s => {
        if (s.metadata.fromCache && (this.etat === 'compte' || Object.keys(this.base).length || !s.size)) return;
        const b = {};
        s.docs.forEach(d => {
          b[d.id] = d.data();
        });
        this.base = b;
        if (!s.metadata.fromCache) {
          clearTimeout(lent);
          this.etat = 'compte';
        }
        this.change();
      },
      () => {
        clearTimeout(lent);
        this.etat = 'local';
        this.col = null;
        this.surChange();
      },
    );
    this.composer();
    this.surChange();
    this.envoyer();
  },
};
