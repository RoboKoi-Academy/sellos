/* Acceso a los datos. La app solo habla con Store; aquí hay dos versiones con la misma forma:
   "real" (Firebase: Firestore + Auth) y "demo" (solo este navegador).

   Un cambio es {path:'students/eq01-1', set:[[['stamps','d1-boton-b','<dispositivo>'], {on,by,at}], ...], create?:true}
   y escribe únicamente esos campos, así dos ayudantes nunca se pisan. */
(function () {
'use strict';
const COLS = ['students', 'teams', 'config'], NEED = ['apiKey', 'authDomain', 'projectId', 'appId'];
const cfg = typeof firebaseConfig === 'undefined' ? null : firebaseConfig;
const mail = typeof CORREO_DEL_CAMP === 'undefined' ? '' : CORREO_DEL_CAMP;
const blank = v => !v || /PEGA_AQU/i.test(v);
const demoAsked = new URLSearchParams(location.search).has('demo');

function setIn(o, path, v) { let x = o; path.slice(0, -1).forEach(k => { if (!x[k] || typeof x[k] !== 'object') x[k] = {}; x = x[k]; }); x[path[path.length - 1]] = v; return o; }

function roster() {           // 10 equipos de 3, con ids fijos: repetirlo no duplica nada
  const r = [];
  for (let i = 1; i <= 10; i++) {
    const t = 'eq' + String(i).padStart(2, '0');
    r.push(['teams/' + t, { name: 'Equipo ' + i, order: i }]);
    for (let j = 1; j <= 3; j++) r.push([`students/${t}-${j}`, { name: 'Estudiante ' + j, team: t, order: (i - 1) * 3 + j }]);
  }
  return r;
}

/* ---------- Demo ---------- */
function demoStore() {
  const KEY = 'sellos:demo:datos';
  let mem = null, on = {};
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || mem || {}; } catch (e) { return mem || {}; } };
  const write = d => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const emit = () => { const d = read(); for (const c of COLS) on.data(c, d[c] || {}, { cached: false }); };
  addEventListener('storage', e => { if (e.key === KEY) emit(); });
  return {
    mode: 'demo', ns: 'sellos:demo:',
    start(h) { on = h; h.auth('in'); emit(); },
    async write(list) {
      const d = read();
      for (const c of list) { const [col, id] = c.path.split('/'); d[col] = d[col] || {}; if (!d[col][id]) { if (!c.create) throw { code: 'not-found' }; d[col][id] = {}; } for (const [p, v] of c.set) setIn(d[col][id], p, v); }
      write(d); setTimeout(emit);
    },
    async create() { const d = read(); if (Object.keys(d.teams || {}).length) return; for (const [p, v] of roster()) { const [c, id] = p.split('/'); d[c] = d[c] || {}; d[c][id] = v; } write(d); emit(); },
    async add(path, v) { const d = read(), [c, id] = path.split('/'); (d[c] = d[c] || {})[id] = v; write(d); emit(); },
    async wipe() { write({}); emit(); },
    settled: () => Promise.resolve(),
    async logout() { location.href = location.pathname; }
  };
}

/* ---------- Firebase ---------- */
function realStore() {
  let F, auth, db, on, offs = [], uid = null;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no({ code: 'vendor' }); document.head.append(s); });
  const code = e => String(e && e.code || 'unknown').replace(/^(firestore|auth)\//, '');
  function listen() {
    offs.forEach(f => f()); offs = [];
    for (const c of COLS) offs.push(F.onSnapshot(F.collection(db, c), { includeMetadataChanges: true },
      s => { const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); on.data(c, o, { cached: s.metadata.fromCache }); },
      e => on.problem(code(e))));
  }
  return {
    mode: 'real', ns: `sellos:${cfg.projectId}:`,
    async start(h) {
      on = h;
      try {
        await load('vendor/firebase-13.4.0.js'); F = window.FB;
        const app = F.initializeApp(cfg);
        auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] });
        db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
        F.onAuthStateChanged(auth, u => {
          uid = u && u.email && u.email.toLowerCase() === mail.toLowerCase() ? u.uid : null;
          if (u && !uid) { F.signOut(auth); return; }
          if (uid) { on.auth('in'); listen(); } else { offs.forEach(f => f()); offs = []; on.auth('out'); }
        });
      } catch (e) { on.problem(code(e)); }
    },
    async login(clave) { try { await F.signInWithEmailAndPassword(auth, mail, clave); } catch (e) { throw { code: F ? code(e) : 'network-request-failed' }; } },
    retry: () => uid && listen(),
    write(list) {
      const b = F.writeBatch(db);
      for (const c of list) {
        const [col, id] = c.path.split('/'), ref = F.doc(db, col, id);
        if (c.create) { const o = {}; for (const [p, v] of c.set) setIn(o, p, v); b.set(ref, o, { merge: true }); }
        else b.update(ref, ...c.set.flatMap(([p, v]) => [new F.FieldPath(...p), v]));
      }
      return b.commit().catch(e => { throw { code: code(e) }; });
    },
    // Transacción: lee en el servidor y no escribe nada si alguien ya creó los equipos.
    create: () => F.runTransaction(db, async t => { if ((await t.get(F.doc(db, 'teams', 'eq01'))).exists()) return; for (const [p, v] of roster()) t.set(F.doc(db, ...p.split('/')), v); }).catch(e => { throw { code: code(e) }; }),
    add: (path, v) => { const b = F.writeBatch(db); b.set(F.doc(db, ...path.split('/')), v); return b.commit().catch(e => { throw { code: code(e) }; }); },
    async wipe() {
      try {
        const b = F.writeBatch(db);
        for (const c of COLS) (await F.getDocsFromServer(F.collection(db, c))).docs.forEach(d => b.delete(d.ref));
        await b.commit();
      } catch (e) { throw { code: code(e) }; }
    },
    settled: () => F.waitForPendingWrites(db),
    async logout() {
      offs.forEach(f => f()); offs = []; await F.signOut(auth);
      try { await F.terminate(db); await F.clearIndexedDbPersistence(db); } catch (e) {}
      location.href = location.pathname;
    }
  };
}

let store;
if (demoAsked) store = demoStore();
else if (!cfg) store = { mode: 'error', ns: 'sellos:error:', error: 'No se encontró el archivo firebase-config.js. Súbelo junto a los demás archivos y recarga.' };
else {
  const miss = NEED.filter(k => blank(cfg[k]));
  if (miss.length === NEED.length) store = demoStore();
  else if (miss.length) store = { mode: 'error', ns: 'sellos:error:', error: 'A firebase-config.js le falta: ' + miss.join(', ') + '.' };
  else if (blank(mail) || !/@/.test(mail)) store = { mode: 'error', ns: 'sellos:error:', error: 'A firebase-config.js le falta CORREO_DEL_CAMP.' };
  else store = realStore();
}
store.configured = !!cfg && !NEED.some(k => blank(cfg[k]));
window.Store = store;
})();
