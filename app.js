(function () {
'use strict';
const VERSION = new URL(document.currentScript.src).searchParams.get('v') || '0';

/* ---------- Misiones: 17 componentes x 2 + 16 mini proyectos + reto inicial = 51 ----------
   Componente: [id, nombre, nombre corto]. Mini proyecto: [id, nombre, nivel, componentes que usa].
   No cambies los id una vez que haya sellos guardados. */
const DAYS = [
 { n: 1, date: 11, wd: 'lunes', theme: 'Electrónica',
   comps: [['bateria', 'Batería y circuito'], ['led', 'LED y resistor'], ['protoboard', 'Protoboard', 'Proto\u00adboard'], ['boton', 'Botón'], ['potenciometro', 'Potenciómetro', 'Potenció\u00admetro'], ['led-rgb', 'LED RGB']],
   minis: [['caja-fuerte', 'Caja fuerte', 1, 'boton led'], ['panel-control', 'Panel de control', 2, 'boton led-rgb potenciometro'], ['detector-pila', 'Detector de pila al revés', 2, 'led bateria'], ['lampara-animo', 'Lámpara del ánimo', 3, 'led-rgb potenciometro']] },
 { n: 2, date: 12, wd: 'martes', theme: 'Arduino',
   comps: [['arduino-uno', 'Arduino UNO'], ['sensor-luz', 'Sensor de luz'], ['buzzer', 'Buzzer'], ['joystick', 'Joystick']],
   minis: [['sirena-policial', 'Sirena policial', 1, 'led buzzer boton'], ['instrumento-luz', 'Instrumento de luz', 2, 'sensor-luz buzzer'], ['reflejos-ninja', 'Reflejos de ninja', 2, 'led boton'], ['control-avion', 'Control casero de avión', 3, 'joystick led-rgb buzzer']] },
 { n: 3, date: 13, wd: 'miércoles', theme: 'Sensores',
   comps: [['ultrasonico', 'Ultrasónico'], ['servo', 'Servo'], ['sensor-humedad', 'Sensor de humedad'], ['lcd', 'Pantalla LCD'], ['giroscopio', 'Giroscopio']],
   minis: [['don-saludos', 'Don saludos', 1, 'ultrasonico servo'], ['mascota-quejona', 'Mascota quejona', 2, 'sensor-humedad lcd'], ['varita-magica', 'Varita mágica', 2, 'giroscopio led-rgb buzzer'], ['peaje-automatico', 'Peaje automático', 3, 'ultrasonico servo lcd buzzer']] },
 { n: 4, date: 14, wd: 'jueves', theme: 'Motores', extra: [['reto-inicial', 'Reto inicial']],
   comps: [['motor-dc', 'Motor DC'], ['puente-h', 'Puente H (L293D)', 'Puente H']],
   minis: [['ventilador-automatico', 'Ventilador automático', 1, 'sensor-humedad motor-dc puente-h'], ['acelerador-lancha', 'Acelerador de lancha', 2, 'joystick motor-dc puente-h'], ['ruleta-casino', 'Ruleta de casino', 2, 'boton motor-dc puente-h'], ['batidora', 'Batidora 3 velocidades', 3, 'boton motor-dc puente-h lcd buzzer']] },
 { n: 5, date: 15, wd: 'viernes', theme: 'Feria de proyectos', comps: [], minis: [] }
];
const COMPS = [], MISSIONS = [], M = {}, C = {};
for (const d of DAYS) {
  d.ms = [];
  const add = m => { m.day = d.n; MISSIONS.push(m); d.ms.push(m); M[m.id] = m; return m; };
  for (const [k, n] of d.extra || []) add({ id: `d${d.n}-${k}`, n, s: n, kind: 'x' });
  d.cs = d.comps.map(([k, n, s]) => {
    const c = { id: k, n, s: s || n, day: d.n, minis: [] }; COMPS.push(c); C[k] = c;
    c.b = add({ id: `d${d.n}-${k}-b`, n: `${n}, Básica`, kind: 'b', comp: k });
    c.d = add({ id: `d${d.n}-${k}-d`, n: `${n}, Desafío`, kind: 'd', comp: k });
    return c;
  });
  d.mm = d.minis.map(([k, n, lv, u]) => add({ id: `d${d.n}-m-${k}`, n, s: n.replace('automático', 'auto\u00admático'), lv, kind: 'm',
    use: u.split(' ').concat(d.n === 1 ? 'protoboard' : 'arduino-uno') }));   // Día 1: todos usan protoboard; desde el Día 2: todos usan Arduino
}
for (const m of MISSIONS) for (const k of m.use || []) C[k].minis.push(m.id);
const TOTAL = MISSIONS.length;
/* Premios de partida (los del pasaporte impreso). Se cambian desde Ajustes y lo cambiado queda en config/premios.
   Las entregas se guardan por k, así que k no cambia nunca: p35 se gana hoy con 30 sellos y conserva su nombre antiguo. */
const PRIZES = [{ at: 10, k: 'p10', n: 'Llavero del campamento' }, { at: 20, k: 'p20', n: 'Llavero deluxe' }, { at: 30, k: 'p35', n: 'Flexirobot' }];
/* Horario de partida, en minutos del día: [id, inicio, fin, nombre, detalle, tipo]. Se cambia desde la app y lo cambiado queda en config/horario-N.
   Los bloques de tipo m (misiones) de lunes a jueves también definen cuándo sale el aviso de rato sin sellos. */
const KINDS = { c: 'Clase', m: 'Misiones', p: 'Proyecto', r: 'Recreo', o: 'Otro' };
const PLAN = Object.fromEntries(Object.entries({
  1: [['a', 570, 590, 'Bienvenida', 'PPT 1: cómo funciona el camp y proyectos demo', 'o'], ['b', 590, 610, 'Actividad para conocerse', 'Rompehielos', 'o'], ['c', 610, 650, 'Clase', 'PPT 2: electrónica', 'c'], ['d', 650, 690, 'Misiones', 'Completar el pasaporte', 'm'], ['e', 690, 720, 'Recreo', '', 'r'], ['f', 720, 810, 'Misiones y mini proyectos', 'Con el mismo equipo del día', 'm']],
  2: [['a', 570, 625, 'Clase', 'Arduino', 'c'], ['b', 630, 690, 'Misiones', 'Completar el pasaporte', 'm'], ['c', 690, 720, 'Recreo', '', 'r'], ['d', 720, 810, 'Misiones y mini proyectos', 'Con el equipo del día', 'm']],
  3: [['a', 570, 610, 'Clase', 'Sensores', 'c'], ['b', 615, 690, 'Misiones', 'Completar el pasaporte', 'm'], ['c', 690, 720, 'Recreo', '', 'r'], ['d', 720, 785, 'Misiones y mini proyectos', 'Con el equipo del día', 'm'], ['e', 785, 810, 'Equipo y plano del proyecto', 'Forman el equipo, eligen la idea y la dibujan', 'p']],
  4: [['a', 570, 615, 'Clase', 'Motores', 'c'], ['b', 620, 690, 'Mini proyectos o proyecto final', 'Cada equipo elige: ganar sellos o avanzar en su proyecto', 'p'], ['d', 690, 720, 'Recreo', '', 'r'], ['e', 720, 810, 'Proyecto final', 'Todos los equipos: estructura, conexiones y código', 'p']],
  5: [['a', 570, 690, 'Proyecto final y letrero', 'Terminan y prueban. El letrero es opcional y puede avanzar en paralelo', 'p'], ['b', 690, 720, 'Recreo y montaje de la feria', '', 'r'], ['c', 720, 780, 'Feria de conocimientos', '', 'o'], ['d', 780, 810, 'Entrega de diplomas', '', 'o']]
}).map(([d, l]) => [d, l.map(([id, a, b, t, n, k]) => ({ id, a, b, t, n, k }))]));
const HELPERS = { mati: 'Mati', coni: 'Coni', queso: 'Queso' };

/* ---------- Utilidades ---------- */
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const dm = t => { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); };
const dkey = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
const num = v => typeof v === 'number' && isFinite(v) ? v : 0;
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const now = () => Date.now();
const P = Store.ns;   // prefijo de localStorage: separa demo y datos reales
const LS = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  keys() { try { return Object.keys(localStorage); } catch (e) { return []; } }
};
const json = s => { try { return JSON.parse(s); } catch (e) { return null; } };
const clone = o => JSON.parse(JSON.stringify(o));
const at = (o, path) => path.reduce((x, k) => x && typeof x === 'object' ? x[k] : undefined, o);
const setIn = (o, path, v) => { let x = o; path.slice(0, -1).forEach(k => { x = x[k] = x[k] && typeof x[k] === 'object' ? x[k] : {}; }); x[path[path.length - 1]] = v; return o; };
const ABC = new Intl.Collator('es', { sensitivity: 'base', numeric: true });
const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';

/* ---------- Estado ---------- */
const ui = { view: null, day: null, dayOn: null, mode: 'ayudantes', open: null, tab: 'lista', aj: 'general', q: '', student: null, paste: '', nsx: '', last: [] };
try { Object.assign(ui, json(sessionStorage.getItem(P + 'ui')) || {}); } catch (e) {}
let who = LS.get(P + 'who'); if (who === 'Máximo') { who = 'Queso'; LS.set(P + 'who', who); }
let dev = LS.get(P + 'dev'); if (!dev) { dev = Math.random().toString(36).slice(2, 8); LS.set(P + 'dev', dev); }
/* Seguro del proyector: quien proyecta en este dispositivo no ve nombres hasta tocar «Sí, mostrar nombres».
   La marca es una sola para todas las pestañas y no depende de la sesión. veil es la copia de esta pestaña: otra pestaña puede ponerla, pero no quitarla. */
const CAST = 'sellos:proyectando';
let veil = !!LS.get(CAST);
let auth = LS.get(P + 'dentro') ? 'in' : 'wait', ready = false, slow = false, problem = '', lsOk = true;
const srv = { students: {}, teams: {}, config: {} }, fresh = { students: false, teams: false, config: false }, seen = { students: false, teams: false, config: false };
let students = [], teams = [], conf = {}, byTeam = {}, trios = {}, roll = {}, sched = {}, helpers = [], sex = {}, PZ = {}, prizes = [];   // PZ: todos los premios por k, también los retirados; prizes: los vigentes, de menos a más sellos

/* ---------- Diario de cambios ----------
   Firestore guarda y reenvía los cambios sin señal. Este diario solo cuenta los pendientes y sirve de respaldo:
   si la app se cierra antes de que Firestore alcance a guardar, el cambio se vuelve a escribir al abrir.
   Reenviar no duplica: cada marca lleva su hora y su dispositivo. */
let ops = [];
for (const k of LS.keys()) if (k.startsWith(P + 'op:')) { const o = json(LS.get(k)); if (o && o.id && o.path && o.at && Array.isArray(o.set)) { o.old = true; delete o.sent; delete o.failed; ops.push(o); } }
ops.sort((a, b) => a.at - b.at);
{ const c = json(LS.get(P + 'copia')); if (c && auth === 'in') for (const k in srv) srv[k] = obj(c[k]); }
let opN = 0;
const drop = o => { ops = ops.filter(x => x !== o); LS.del(P + 'op:' + o.id); };
function queue(items) {
  for (const o of items) {
    o.id = now().toString(36) + '-' + (opN++) + '-' + Math.random().toString(36).slice(2, 7);
    const g = o.guard.join('|');
    for (const p of ops.filter(p => p.path === o.path && p.guard.join('|') === g)) drop(p);   // el cambio nuevo sobre el mismo dato manda
    ops.push(o); if (!LS.set(P + 'op:' + o.id, JSON.stringify(o))) lsOk = false;
  }
  compute(); render(); deliver(items);
}
function deliver(items) {
  if (!ready || !items.length) return;
  items.forEach(o => { o.sent = true; o.failed = false; });
  Store.write(items.map(({ path, set, create }) => ({ path, set, create }))).then(() => { items.forEach(drop); compute(); render(); }, e => {
    if (e.code === 'not-found' && items.length > 1) return items.forEach(o => deliver([o]));
    if (e.code === 'not-found') items.forEach(drop);                       // el alumno o equipo ya no existe
    else { items.forEach(o => { o.failed = true; o.sent = false; }); problem = e.code; }
    compute(); render();
  });
}
function resume() {      // al abrir: lo que Firestore ya tenía en cola se espera; lo que no alcanzó a guardar se reescribe
  const kept = ops.filter(o => !o.sent && num(at(srv[o.path.split('/')[0]][o.path.split('/')[1]], o.guard)) >= o.at);
  kept.forEach(o => { o.sent = true; });
  if (kept.length) Store.settled().then(() => { kept.forEach(drop); compute(); render(); }, () => {});
  const byDoc = ops.filter(o => !o.sent); byDoc.forEach(o => deliver([o]));
}

/* ---------- Datos ----------
   Cada marca se guarda por dispositivo: stamps[misión][dispositivo] = {on, by, at}. Vale la más reciente por hora,
   así un cambio viejo que llega tarde desde un teléfono sin señal nunca tapa uno más nuevo. */
function latest(m, rst) { let r = null; for (const k in obj(m)) { const e = m[k]; if (e && typeof e === 'object' && num(e.at) > rst && (!r || e.at > r.at || (e.at === r.at && k > r.k))) r = { on: e.on === true, no: e.on === false, by: String(e.by ?? ''), at: e.at, id: e.id, k, v: e.v }; } return r; }
function compute() {
  const v = {}; for (const c in srv) v[c] = { ...srv[c] };
  const own = new Set();
  for (const o of ops) {
    if (o.failed) continue; const [c, id] = o.path.split('/'), cur = v[c][id];
    if ((!cur && !o.create) || num(at(cur, o.guard)) >= o.at) continue;
    if (!own.has(o.path)) { v[c][id] = clone(cur || {}); own.add(o.path); }
    for (const [p, x] of o.set) setIn(v[c][id], p, x);
  }
  conf = obj(v.config.app); const rst = num(conf.resetAt);
  const live = m => { const r = {}; for (const k in obj(m)) { const e = latest(m[k], rst); if (e) r[k] = e; } return r; };
  teams = Object.entries(v.teams).map(([id, t]) => ({ id, name: String(t.name ?? id), order: num(t.order), note: num(t.noteAt) > rst ? String(t.note ?? '') : '', finals: live(t.finals) }))
    .sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  const tid = new Set(teams.map(t => t.id));
  students = Object.entries(v.students).map(([id, s]) => ({ id, name: String(s.name ?? id), team: tid.has(s.team) ? s.team : '', order: num(s.order), stamps: live(s.stamps), prizes: live(s.prizes), trophies: live(s.trophies) }))
    .sort((a, b) => ABC.compare(a.name, b.name) || (a.id < b.id ? -1 : 1));
  trios = {}; const sid = new Set(students.map(s => s.id));
  for (let d = 1; d < 5; d++) { const t = obj(v.config['trios-' + d]); if (num(t.at) > rst && Array.isArray(t.g)) { const g = t.g.map(x => String(x).split(',').filter(id => sid.has(id))).filter(x => x.length); if (g.length) trios[d] = { g, out: Array.isArray(t.out) ? t.out.map(String) : [], at: num(t.at) }; } }
  roll = {}; sched = {};
  for (const { n: d } of DAYS) {
    const m = obj(v.config['lista-' + d]?.m), h = v.config['horario-' + d]; roll[d] = {};
    for (const id of sid) { const e = latest(m[id], rst); if (e && (e.on || e.no)) roll[d][id] = e.on; }      // true vino, false faltó, sin dato = sin marcar
    const l = Array.isArray(h?.b) ? h.b.filter(x => x && num(x.b) > num(x.a)).map(x => ({ id: String(x.id), a: num(x.a), b: num(x.b), t: String(x.t ?? ''), n: String(x.n ?? ''), k: KINDS[x.k] ? x.k : 'o' })) : null;
    sched[d] = { l: (l || PLAN[d].slice()).sort((x, y) => x.a - y.a || x.b - y.b), at: l ? num(h.at) : 0, by: l ? String(h.by ?? '') : '' };
  }
  sex = {}; for (const id of sid) { const x = latest(obj(v.config.sexo?.m)[id], rst)?.v; if (x === 'h' || x === 'm') sex[id] = x; }
  // La escala de premios no mira resetAt: sobrevive a Borrar todos los sellos.
  PZ = {}; const pm = obj(v.config.premios?.m);
  for (const k of new Set([...PRIZES.map(p => p.k), ...Object.keys(pm)])) {
    const b = PRIZES.find(p => p.k === k), f = obj(pm[k]), n = latest(f.n, 0), a = latest(f.min, 0), o = latest(f.on, 0), im = latest(f.im, 0);
    const name = String(n?.v ?? b?.n ?? '').trim().slice(0, 40), min = Math.round(num(a ? a.v : b?.at)); if (!name || min < 1) continue;
    PZ[k] = { k, n: name, at: Math.min(min, TOTAL), on: o ? o.v === true : !!b, im: im ? (MAKES[im.v] ? im.v : '') : guessMake(name), last: [n, a, o].filter(Boolean).sort((x, y) => y.at - x.at)[0] };
  }
  prizes = Object.values(PZ).filter(p => p.on).sort((a, b) => a.at - b.at || (a.k < b.k ? -1 : 1));
  const hs = {}; for (const k in HELPERS) hs[k] = { id: k, name: HELPERS[k], at: 0 };
  for (const [k, x] of Object.entries(obj(v.config.ayudantes?.h))) { if (x?.on === true) hs[k] = { id: k, name: String(x.name ?? k), at: num(x.at) }; else delete hs[k]; }
  helpers = Object.values(hs).sort((a, b) => a.at - b.at);
  byTeam = {}; teams.forEach(t => { byTeam[t.id] = []; });
  for (const s of students) { s.total = MISSIONS.filter(m => has(s, m.id)).length; if (s.team) byTeam[s.team].push(s); }
  compute3(v.config.impresion?.m, rst, v.config.inventario?.m); computeI(v.config.inventario?.m); computeC(v.config.copas?.m, rst);
}
const T = id => teams.find(t => t.id === id), S = id => students.find(s => s.id === id);
const here = d => students.filter(s => roll[d][s.id] === true), gone = d => students.filter(s => roll[d][s.id] === false), unmarked = d => students.filter(s => roll[d][s.id] === undefined);
const rollDone = d => students.length > 0 && !unmarked(d).length;
const goneToday = s => roll[today().day][s.id] === false;
const has = (s, m) => !!s.stamps[m]?.on;
const bronze = (s, c) => has(s, c.b.id) && has(s, c.d.id), silver = (s, c) => c.minis.some(m => has(s, m)), gold = (s, c) => !!T(s.team)?.finals[c.id]?.on;
const licence = (t, c) => byTeam[t.id].filter(s => bronze(s, c)).length;
function today() { const k = dkey(now()); return k < '2027-01-11' ? { day: 1, camp: false } : k > '2027-01-15' ? { day: 5, camp: false } : { day: +k.slice(8) - 10, camp: true }; }
const stuckMin = () => { const n = num(conf.stuckMin); return n >= 5 && n <= 60 ? n : 20; };
function pulse(s) {       // minutos desde el último sello de hoy, y si lleva demasiado rato sin sellos
  const n = now(), k = dkey(n), td = today(), d = new Date(n), mins = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; let last = 0, stuck = 0;
  for (const m of MISSIONS) { const e = s.stamps[m.id]; if (e?.on && e.at > last && dkey(e.at) === k) last = e.at; }
  const bl = td.camp && td.day < 5 && !goneToday(s) && sched[td.day].l.find(b => b.k === 'm' && mins >= b.a && mins < b.b);
  if (bl) {
    const start = new Date(n).setHours(0, bl.a, 0, 0), w = (n - Math.max(start, last)) / 6e4;
    if (w > stuckMin() && DAYS[td.day - 1].ms.some(m => !has(s, m.id))) stuck = Math.floor(w);
  }
  return { gone: goneToday(s), ago: last ? Math.max(0, Math.floor((n - last) / 6e4)) : null, stuck };
}
const after = e => Math.max(now(), num(e?.at) + 1, num(conf.resetAt) + 1);
const writable = () => auth === 'in' && !!who && problem !== 'permission-denied';

/* ---------- Cambios ---------- */
function mark(field, key, ids, on) {      // devuelve solo a quienes cambió: repetir no cuenta doble
  const col = field === 'finals' ? 'teams' : 'students', docs = ids.map(col === 'teams' ? T : S).filter(d => d && !!d[field][key]?.on !== on);
  if (!docs.length || !writable()) return [];
  const t = Math.max(...docs.map(d => after(d[field][key])));
  queue(docs.map(d => ({ path: col + '/' + d.id, at: t, guard: [field, key, dev, 'at'], set: [[[field, key, dev], { on, by: who, at: t }]] })));
  return docs.map(d => d.id);
}
function plainOp(path, field, val, create) { const [c, id] = path.split('/'), n = Math.max(now(), num(srv[c][id]?.[field + 'At']) + 1, num(conf.resetAt) + 1); return { path, at: n, guard: [field + 'At'], set: [[[field], val], [[field + 'At'], n]], ...(create ? { create } : {}) }; }
const setPlain = (path, field, val, create) => { if (writable()) queue([plainOp(path, field, val, create)]); };
/* Sexo y premios viven en config (las reglas de Firestore no permiten campos nuevos en students). Mismo sistema de los sellos:
   config/<doc>.m.<...ruta>.<dispositivo> = {v, by, at} y vale la marca más reciente. Cada campo de un premio va por separado,
   así una persona cambia el nombre y otra la cantidad sin pisarse. */
function putConf(id, vals) {     // vals: [[ruta, valor]]
  if (!writable() || !vals.length) return; const path = 'config/' + id, cur = obj(srv.config[id]?.m);
  const t = Math.max(now(), num(conf.resetAt) + 1, ...vals.map(([p]) => Math.max(num(latest(at(cur, p), 0)?.at), ...ops.filter(o => o.path === path && o.guard.slice(1, -2).join('|') === p.join('|')).map(o => o.at)) + 1));
  queue(vals.map(([p, v]) => ({ path, create: true, at: t, guard: ['m', ...p, dev, 'at'], set: [[['m', ...p, dev], { v, by: who, at: t }]] })));
}
const setPrize = (k, x) => putConf('premios', Object.entries(x).map(([f, v]) => [[k, f], v]));      // x: {n, min, on}
const setSex = l => putConf('sexo', l.map(([id, v]) => [[id], v]));                                  // v: 'h', 'm' o '' (sin definir)
const given = k => students.filter(s => s.prizes[k]?.on), earned = p => students.filter(s => s.total >= p.at && !s.prizes[p.k]?.on);
let sealing = 0, shield = 0, left = 0;
function seal() {
  const d = dlg.data; if (!d || d.k !== 'seal' || now() < sealing) return;
  const m = M[d.m], ids = d.sel.filter(id => S(id) && !has(S(id), m.id)); if (!ids.length) return;
  sealing = now() + 600; closeDlg(); shield = now() + 500;
  const was = new Set(due().map(x => x.s.id + x.k)), ok = mark('stamps', m.id, ids, true); if (!ok.length) return;
  const won = due().filter(x => !was.has(x.s.id + x.k) && x.f === 'prizes');
  ui.last = ok; try { navigator.vibrate?.([40, 40, 70]); } catch (e) {}
  toast(m.n, `Sellado a ${names(ok.map(i => S(i).name))}${won.length ? `. ${won.length > 2 ? `${won.length} premios nuevos` : list(won.map(x => `${x.s.name} ganó ${low(x.n)}`))}` : ''}`, () => mark('stamps', m.id, ok, false), m.day);
}

/* ---------- Avisos y estado de conexión ---------- */
let toastT = 0, undoFn = null;
function toast(a, b, undo, day) {
  clearTimeout(toastT); undoFn = undo || null;
  $('live').innerHTML = `<div id="toast" class="d${day || 5}"><span><b>${esc(a)}</b>${esc(b || '')}</span>${undo ? '<button data-a="undo">Deshacer</button><i></i>' : ''}</div>`;
  toastT = setTimeout(() => { $('live').innerHTML = ''; undoFn = null; }, undo ? 10000 : 4500);
}
const isLive = () => fresh.students && fresh.teams && fresh.config;
let bannerHtml = '';
function paintStatus() {
  const n = ops.length, el = $('status'); let c = '', t = 'Guardado';
  if (Store.mode === 'demo') t = 'Modo demo';
  else if (problem === 'permission-denied') { c = 'off'; t = n ? `Sin guardar: ${n}` : 'Sin permiso'; }
  else if (navigator.onLine === false || (slow && !isLive())) { c = 'off'; t = n ? `Sin conexión: ${n} ${n === 1 ? 'pendiente' : 'pendientes'}` : 'Sin conexión'; }
  else if (n) { c = 'busy'; t = 'Guardando'; }
  else if (!isLive()) { c = 'busy'; t = 'Conectando'; }
  if (el.className !== c) el.className = c; if (el.textContent !== t) el.textContent = t;
  let b = ''; const box = (k, h, p, x = '') => `<div class="note ${k}"><b>${h}</b>${p}${x}</div>`, again = '<br><button class="btn alt" data-a="retry">Reintentar</button>';
  if (problem === 'permission-denied') b = box('bad', 'La base de datos rechazó el acceso', `Hay que publicar las reglas del archivo firestore.rules en Firebase, con el mismo correo de firebase-config.js.${n ? ` Hay ${n} ${n === 1 ? 'cambio guardado' : 'cambios guardados'} solo en este dispositivo.` : ''} Mientras tanto, timbra el pasaporte de papel.`, again);
  else if (problem === 'resource-exhausted') b = box('', 'Se alcanzó el límite gratuito de Firebase por hoy', 'Los cambios quedan en este dispositivo y se envían cuando el límite se renueve.');
  else if (problem === 'vendor') b = box('bad', 'Falta un archivo de la app', 'No cargó la carpeta vendor. Revisa que esté subida completa y recarga la página.');
  else if (problem) b = box('', 'Hubo un problema con la base de datos', `Código: ${esc(problem)}. Tus cambios siguen en este dispositivo.`, again);
  else if (!lsOk && n) b = box('', 'No cierres esta página', 'Este navegador no permite guardar pendientes. Espera a que el estado diga Guardado.');
  else if (slow && !isLive() && !students.length) b = box('', 'Los datos están tardando en llegar', 'Revisa la conexión. La app sigue intentando.');
  if (bannerHtml !== b) { bannerHtml = b; $('banner').innerHTML = b; }
}

/* ---------- Piezas ---------- */
const MINUS = (a, b) => a.filter(x => !b.includes(x));
const names = a => a.length > 5 ? `${a.slice(0, 4).join(', ')} y ${a.length - 4} más` : list(a);
const dayPills = () => `<div class="days" role="group" aria-label="Día">${DAYS.map(d => `<button class="d${d.n}" data-a="day" data-d="${d.n}" aria-pressed="${ui.day === d.n}">Día ${d.n}<small>${d.wd.slice(0, 3)} ${d.date}</small></button>`).join('')}</div>`;
const dayWarn = () => { const t = today(); return t.camp && t.day !== ui.day ? `<div class="warn" id="daywarn"><span>Estás en el Día ${ui.day} (${DAYS[ui.day - 1].wd}). Hoy es Día ${t.day}.</span><button class="btn" data-a="day" data-d="${t.day}">Ir a hoy</button></div>` : ''; };
const off = () => writable() ? '' : 'disabled';
const nobody = () => `<div class="empty">${fresh.students && !Object.keys(srv.students).length ? '<p>Todavía no hay alumnos.</p><p style="margin-top:12px"><button class="btn" id="mk" data-a="toedit">Agregar alumnos</button></p>' : 'Cargando alumnos'}</div>`;
const done = m => students.filter(s => has(s, m.id)).length;
const cnt = m => { const n = done(m), k = students.length; return k && n === k ? CHECK : `<span class="cnt"><b>${n}</b>/${k}</span>`; };
const full = m => students.length && done(m) === students.length ? ' full' : '';
const aria = m => `aria-label="${esc(m.n)}: ${done(m)} de ${students.length} alumnos"`;
const mission = (m, label) => `<button class="ms${full(m)}" data-a="m" data-m="${m.id}" ${aria(m)}>${label}${cnt(m)}</button>`;
const wideM = m => `<button class="mini${full(m)}" data-a="m" data-m="${m.id}" ${aria(m)}><span>${esc(m.n)}</span><small>${m.lv ? 'Nivel ' + m.lv : ''}</small>${cnt(m)}</button>`;

/* ---------- Pantalla: Sellar ---------- */
function vSellar() {
  const d = DAYS[ui.day - 1], top = dayPills() + dayWarn(); if (!students.length) return top + nobody();
  if (d.n === 5) { const l = due(); return `${top}<div class="sec"><h2>Viernes de feria</h2><p>Hoy no hay misiones nuevas. Para sellar una pendiente, elige arriba el día de esa misión.</p><div class="acts"><button class="btn" data-a="go" data-v="proyecto">Marcar componentes del proyecto</button><button class="btn alt" data-a="prizes">${pending(l)}</button></div></div>`; }
  return `${top}<div class="trow"><p class="how">Toca una misión y elige a quiénes sellar.</p>${trioBtn()}</div><div class="d${d.n} two"><div class="rows">${d.ms.filter(m => m.kind === 'x').map(wideM).join('')}${d.cs.map(c => `<div class="comp"><h3>${c.s}</h3>${mission(c.b, 'Básica')}${mission(c.d, 'Desafío')}</div>`).join('')}</div><div class="rows">${d.mm.map(wideM).join('')}</div></div>`;
}
const pending = (l = due()) => l.length ? `Premios por entregar (${l.length})` : 'Premios por entregar';

/* ---------- Pantalla: En vivo ---------- */
const wide = matchMedia('(min-width:1100px)');
const since = n => n < 1 ? 'Recién' : n < 120 ? `Hace ${n} min` : `Hace ${Math.floor(n / 60)} h`;
const ago = p => p.stuck ? `<span class="flag">${p.stuck} min sin sellos</span>` : p.ago === null ? (p.gone ? 'Ausente hoy' : 'Sin sellos hoy') : since(p.ago);
const dayN = (s, d) => d.ms.filter(m => has(s, m.id)).length;
function board(d) {
  if (!wide.matches) return `<div class="cards">${students.map(s => { const n = dayN(s, d), p = pulse(s); return `<button class="card al${p.stuck ? ' need' : ''}" data-a="student" data-s="${esc(s.id)}"><b>${esc(s.name)}</b><span class="cnt"><b>${n}</b>/${d.ms.length}</span><small class="mut">${ago(p)}</small><span class="dots">${d.ms.map(m => `<i class="${has(s, m.id) ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>`;
  const xs = d.ms.filter(m => m.kind === 'x'), L = 15, R = 11, u = (100 - L - R) / (xs.length * 1.7 + d.cs.length * 2 + d.mm.length * 1.7), col = x => `<col style="width:${(x * u).toFixed(2)}%">`;
  return `<table class="live"><colgroup><col style="width:${L}%"><col style="width:${R}%">${xs.map(() => col(1.7)).join('')}${d.cs.map(() => col(1) + col(1)).join('')}${d.mm.map(() => col(1.7)).join('')}</colgroup>
  <thead><tr><th rowspan="2" style="text-align:left">Alumno</th><th rowspan="2">Último sello</th>${xs.map(m => `<th rowspan="2" class="g">${m.s}</th>`).join('')}${d.cs.map(c => `<th colspan="2" class="g">${c.s}</th>`).join('')}${d.mm.map(m => `<th rowspan="2" class="g">${m.s}</th>`).join('')}</tr><tr>${d.cs.map(() => '<th class="bd">B</th><th class="bd">D</th>').join('')}</tr></thead>
  <tbody>${students.map(s => `<tr><th scope="row"><button data-a="student" data-s="${esc(s.id)}"><span>${esc(s.name)}</span></button></th><td class="st">${ago(pulse(s))}</td>${d.ms.map(m => { const on = has(s, m.id); return `<td><button class="c${on ? ' full' : ''}" data-a="fix" data-s="${esc(s.id)}" data-m="${m.id}" aria-pressed="${on}" aria-label="${esc(s.name)}, ${esc(m.n)}" ${off()}>${on ? CHECK : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
}
const teamCards = () => teams.length ? `<div class="cards">${teams.map(t => `<section class="card"><h3>${esc(t.name)}</h3>${t.note ? `<p class="b6">${esc(t.note)}</p>` : ''}<p class="sm mut">${esc(list(byTeam[t.id].map(s => s.name))) || 'Sin integrantes'}</p><div class="chips" style="margin-top:8px">${COMPS.filter(c => t.finals[c.id]?.on).map(c => `<span class="tag d${c.day}">${esc(c.n)}</span>`).join('') || '<span class="mut sm">Proyecto en construcción</span>'}</div></section>`).join('')}</div>` : '<div class="empty">Todavía no hay equipos de proyecto.</div>';
/* ---------- Proyector: tiempo restante y avance del curso ----------
   La ve todo el curso. No lleva nombres de alumnos ni de equipos, ni compara equipos entre sí, y no tiene ningún botón hacia una ficha. */
const EXIT = '<button class="btn alt hold" data-a="salir" aria-label="Salir del proyector. Mantén apretado"><i></i><span>Salir</span></button>';
const clockBox = (m, cur, next, then) => cur ? `<p>Ahora</p><h2>${esc(cur.t)}</h2>${cur.n ? `<p class="hn">${esc(cur.n)}</p>` : ''}<div class="hleft"><strong>${cur.b - m === 1 ? 'Queda' : 'Quedan'} ${cur.b - m} min</strong><span>Hasta las ${tm(cur.b)}${then ? `. Después: ${esc(then.t)}` : ''}</span></div><div class="bar"><i style="width:${((m - cur.a) / (cur.b - cur.a) * 100).toFixed(1)}%"></i></div>`
  : next ? `<p>Sigue</p><h2>${esc(next.t)}</h2>${next.n ? `<p class="hn">${esc(next.n)}</p>` : ''}<div class="hleft"><strong>${tm(next.a)}</strong><span>${next.a - m <= 60 ? `En ${next.a - m} min` : ''}</span></div>` : m === undefined ? '' : '<h2>Terminamos por hoy</h2>';
function fit() {      // un horario con muchos bloques o nombres largos se achica hasta caber, para que nunca haya que bajar
  const r = document.documentElement; let z = 1; r.style.removeProperty('--z'); if (ui.view !== 'en-vivo' || !onAir() || !wide.matches) return;
  while (z > .55 && r.scrollHeight > innerHeight) r.style.setProperty('--z', z = +(z - .03).toFixed(2));
}
addEventListener('resize', () => fit()); document.fonts?.ready.then(() => fit());
function vPant() {
  const d = DAYS[ui.day - 1], l = sched[d.n].l, { m, cur, next } = nowIn(d.n), mis = cur?.k === 'm' && d.n < 5, main = clockBox(m, cur, next, cur && l.find(b => b.a >= cur.b));
  const pres = rollDone(d.n) && here(d.n).length > 0, base = pres ? here(d.n) : students, tot = base.length, k = dkey(now()), of = pres ? (tot === 1 ? 'presente' : 'presentes') : 'del curso';
  let hoy = 0, dia = 0; for (const s of students) for (const x of MISSIONS) { const e = s.stamps[x.id]; if (e?.on && dkey(e.at) === k) hoy++; } for (const s of base) dia += dayN(s, d);
  const all = d.ms.length * tot, bar = (n, z, name, lab) => { const f = z && n === z; return `<div class="pb${f ? ' ok' : ''}" role="img" aria-label="${esc(name)}: ${n} de ${z}"><span>${lab}</span><div class="bar"><i style="width:${z ? n / z * 100 : 0}%"></i></div><b>${f ? CHECK : ''}${n}<small>/${z}</small></b></div>`; };
  const one = (x, lab) => bar(base.filter(s => has(s, x.id)).length, tot, x.n, lab);
  const sum = all ? `<div class="psum"><strong id="hoy">${hoy}</strong><p>${hoy === 1 ? 'Sello' : 'Sellos'} del curso hoy</p><div class="pav"><span>Avance del Día ${d.n}: ${Math.round(dia / all * 100)}%</span><div class="bar" role="img" aria-label="${dia} de ${all} sellos en las misiones del día"><i style="width:${(dia / all * 100).toFixed(1)}%"></i></div><small>Cada barra: cuántos la tienen, de ${tot} ${of}</small></div></div>` : '';
  let prog = '';
  if (d.n === 5) {      // el viernes no hay misiones: solo cuántos proyectos tienen componentes marcados y cuáles usan
    const ts = teams.filter(t => byTeam[t.id].length), n = ts.filter(t => COMPS.some(c => t.finals[c.id]?.on)).length;
    if (n) prog = `<div class="d5 pfin">${bar(n, ts.length, 'Proyectos con componentes marcados', 'Proyectos con componentes marcados')}<div class="chips">${COMPS.map(c => [c, ts.filter(t => t.finals[c.id]?.on).length]).filter(x => x[1]).map(([c, q]) => `<span class="tag d${c.day}">${esc(c.n)}: ${q}</span>`).join('')}</div></div>`;
  } else if (tot) prog = `<div class="d${d.n} pg" style="--c:${d.cs.length + d.mm.length + d.ms.filter(x => x.kind === 'x').length > 8 ? 5 : 4}">${d.ms.filter(x => x.kind === 'x').map(x => `<section><h3>${esc(x.n)}</h3>${one(x, 'Reto')}</section>`).join('')}${d.cs.map(c => `<section><h3>${esc(c.n)}</h3>${one(c.b, 'Básica')}${one(c.d, 'Desafío')}</section>`).join('')}${d.mm.map(x => `<section class="mn"><h3>${esc(x.n)}</h3>${one(x, 'Nivel ' + x.lv)}</section>`).join('')}</div>`;
  const rows = `<ol class="plist">${l.map(b => `<li class="k${b.k}${b === cur ? ' cur' : m >= b.b ? ' past' : ''}"><span>${tm(b.a)}</span><b>${esc(b.t)}</b></li>`).join('')}</ol>`, box = main ? `<div class="hnow k${(cur || next)?.k || 'o'}${(cur || next)?.t.length > 18 ? ' lg' : ''}">${main}</div>` : '';
  return `<div class="ph d${d.n}"><img src="icons/koi.png" alt=""><span class="pill">Día ${d.n}</span><h1>${esc(d.theme)}</h1><strong class="clock" id="clock">${tm(mins())}</strong><div class="tools"><button class="btn alt" data-a="go" data-v="horario-proyector">Solo horario</button><button class="btn alt" data-a="full">Pantalla completa</button>${EXIT}</div></div>
  <div class="pj d${d.n} ${mis ? 'mis' : 'rel'}"><div class="ptop">${box}${mis ? sum : rows}</div>${mis ? '' : sum}${prog}</div>`;
}
function vVivo() {
  const d = DAYS[ui.day - 1];
  if (ui.mode === 'proyector') return vPant();
  const att = students.map(s => ({ s, n: pulse(s).stuck })).filter(x => x.n).sort((a, b) => b.n - a.n), few = att.slice(0, 8);
  return `<div class="lhead"><div><h1>Avance en vivo</h1><p class="sub">${d.n === 5 ? 'Proyectos de la feria' : `${esc(d.theme)} · B Básica · D Desafío`}</p></div>${dayPills()}${d.n < 5 ? trioBtn() : ''}<div class="tog" role="group" aria-label="Modo"><button data-a="mode" data-m="ayudantes" aria-pressed="true">Ayudantes</button><button data-a="mode" data-m="proyector" aria-pressed="false">Proyector</button></div></div>
  ${dayWarn()}${!students.length ? nobody() : d.n === 5 ? teamCards() : `<div class="att${att.length ? '' : ' calm'}" id="att">${att.length ? `<b>Más de ${stuckMin()} min sin sellos</b>` + few.map(x => `<button data-a="student" data-s="${esc(x.s.id)}"><b>${esc(x.s.name)}</b> <span class="flag">${x.n} min</span></button>`).join('') + (att.length > 8 ? `<span>y ${att.length - 8} más</span>` : '') : 'Nadie lleva mucho rato sin sellos.'}</div><div class="d${d.n}">${board(d)}</div>`}`;
}

/* ---------- Pantalla: Alumnos ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const master = (s, c) => bronze(s, c) && silver(s, c) && gold(s, c);
function due() {
  const r = [];
  for (const s of students) { for (const p of prizes) if (s.total >= p.at && !s.prizes[p.k]?.on) r.push({ s, f: 'prizes', k: p.k, n: p.n }); for (const j of jobs) if (j.make === 'base' && j.s.id === s.id) r.push({ s, f: 'base', k: j.k, n: j.n }); for (const c of COMPS) if (master(s, c) && !s.trophies[c.id]?.on) r.push({ s, f: 'trophies', k: c.id, n: 'Mini-trofeo de ' + c.n }); }
  return r;
}
const give = (s, f, k, n, on, named) => `<div class="give"><span>${named ? `<b>${esc(s.name)}</b><br>` : ''}${esc(n)}${named ? jobLine(s, k) : ''}</span><label><input type="checkbox" data-c="give" data-s="${esc(s.id)}" data-f="${f}" data-k="${esc(k)}" aria-label="${esc(n)}: entregado" ${on ? 'checked' : ''} ${off()}>Entregado</label></div>`;
const jobLine = (s, k) => { const j = jobOf(s.id, k); return j ? `<small class="jl">${colorsOf(j)}${j.st === 'no' ? '' : `. ${J3[j.st]}`}</small>${j.st === 'no' ? jobBtn(j) : ''}` : ''; };
const low = n => /^.[a-záéíóúñ ]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n;
const lack = n => n === 1 ? 'Falta 1 sello' : `Faltan ${n} sellos`;
const nextPrize = s => { const p = prizes.find(p => s.total < p.at); return p ? `${lack(p.at - s.total)} para ${low(p.n)}` : prizes.length ? 'Alcanzó todos los premios' : ''; };
const tabs = (cur, act, l) => `<div class="tabs">${l.map(([k, n]) => `<button data-a="${act}" data-k="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;
function vEst() {
  if (ui.student && S(ui.student)) return ficha(S(ui.student));
  const dl = due(); let r;
  const n3 = jobs.filter(j => j.st === 'no').length;
  if (ui.tab === 'impresion') r = v3D();
  else if (ui.tab === 'copas') r = vCups();
  else if (ui.tab === 'premios') r = dl.length ? `<div class="sl">${dl.map(x => give(x.s, x.f, x.k, x.n, false, true)).join('')}</div>` : '<div class="empty">No hay premios por entregar.</div>';
  else if (ui.tab === 'editar') r = editTab();
  else r = `<label class="f">Buscar por nombre<input type="search" id="q" value="${esc(ui.q)}" autocomplete="off"></label><div id="found">${found()}</div>`;
  return `<h1>Alumnos</h1>${tabs(['premios', 'impresion', 'copas', 'editar'].includes(ui.tab) ? ui.tab : 'lista', 'tab', [['lista', 'Lista'], ['premios', `Premios por entregar${dl.length ? ` (${dl.length})` : ''}`], ['impresion', `Impresión 3D${n3 ? ` (${n3})` : ''}`], ['copas', 'Copas en láser'], ['editar', 'Editar lista']])}${r}`;
}
function found() {
  const q = norm(ui.q), f = students.filter(s => !q || norm(s.name).includes(q));
  if (!f.length) return students.length ? '<div class="empty">Nadie con ese nombre.</div>' : nobody();
  return `<div class="sl" style="margin-top:14px">${f.map(s => `<button class="st1" data-a="student" data-s="${esc(s.id)}"><b>${esc(s.name)}</b><span class="n">${s.total}/${TOTAL}</span><small class="mut">${nextPrize(s)}</small></button>`).join('')}</div>`;
}
/* Personajes de la ficha: dibujos propios en 26 x 28 cuadros. Cada letra es un color; el punto, vacío; la barra separa filas. */
const PAL = { k: '#211d33', s: '#f3bd95', S: '#d9946c', c: '#ee9a86', m: '#a8324a', w: '#ffffff', g: '#f9963a', G: '#b8600f', l: '#4897ff', L: '#d8eaff', a: '#27419d', A: '#1b2e75', y: '#fdd9ae', x: '#929bbe', X: '#dfe4f5', e: '#5b6591', h: '#3f2a1d', H: '#6b4a30', i: '#6e3b1f', I: '#9c5c34', t: '#ce1c6c', T: '#93104b', u: '#9333f5', U: '#6a1fb8' };
const PIX = {
  h: '........kkk..kkkk|......kkhhhkkhhhhk|.....khHHHhhhHHHhhk|....khHHhhhhHHhhhhhk|....khhhhhhhhhhhhhhk|....khkkkkkhhkkkkkhk|....khgLLlghhgLLlghk|....khglllgggglllghk|....kegggggeegggggek|....khGGGGGssGGGGGhk|....khhhhsshhhsshhhk|....kssswksssswksssk.kkk|....kSsskksssskkssSkkXxk|....kksskksSSskksskkkXxk|.....kscsmssssmscsk.kXxk|.....kSsssmmmmsssSk.kXxk|.....kkSssssssssSkk.kXxk|.......kkkSSSSkkk...kgGk|....kkkatTTTTTTtakkkkgGk|...ktttattttttttatttsssk|...kttkyaataaaaaykttsSSk|...ktTkaaaXaXXaaAkttkkkk|...ktTkaayyyyyyaAkttkggk|...ktTkaaAAAAAAaAkTTkkkk|...ktTkaaAAAAAAaAkkkkkk|...ksSkaaAAAAAAaAk|...kkkkaaaaaaaaaAk|......kAAAAAAAAAAk',
  m: '.......kkkkkkkkkk|.....kkiIIIIiiiiikk|....kiIIIiiiiiIIIiik|...kiIIiiiiiiiiiiiiik|...kiiiiiiiiiiiiiiiik|...kiikkkkkiikkkkkiik|..kiiigLLlgiigLLlgiiik|..kiiiglllgggglllgiiik|..kiiegggggeegggggeik|..kiiiGGGGGssGGGGGikk..kk|..kiiiiissssiiiiiiikXkkxk|..kIiiiswksssswksiikXkkxk|..kIiisskksssskkssikXXXxk|..kIiisskksSSskkssikXXXxk|..kIiiscsmssssmscsiikXxk|..kIiiSsssmmmmsssSiikXxk|..kiiikSssssssssSkiikXxk|..kiiiikkkSSSSkkkiiikXxk|..kiiikauUUUUUUuakiikXxk|..kiiuuauuuuuuuuauuusssk|...kuukyaataaaaaykuusSSk|...kuUkaaaXaXXaaAkuukkkk|...kuUkaayyyyyyaAkuukXxk|...kuUkaaAAAAAAaAkUUkkkk|...kuUkaaAAAAAAaAkkkkkk|...ksSkaaAAAAAAaAk|...kkkkaaaaaaaaaAk|......kAAAAAAAAAAk',
  r: '..........kggk|..........kxxk|.......kkkkxxkkkk|......kXXXXXXXXXXk|.....kXXXXXXXXXXXXk|.....kkkkkkXXkkkkkk|.....kgLLlgXXgLLlgk|....kkglllgggglllgkk|...ktegggggeegggggetk|..kttkGGGGGXXGGGGGkttk|..kttkXXXXXXXXXXXxkttk|..kttkXkLlkkkkLlkxktkkkk|...kTkXkllkkkkllkxkTkXxk|....kkXkkkkllkkkkxkkkXxk|.....kxxxxxxxxxxxxk.kXxk|.....kkkkkkkkkkkkkk.kXxk|........keeeeeek....kXxk|.......kkxexxexkk...kgGk|....kkkaxeeeeeexakkkkgGk|...kxxxaxxxxxxxxaxxxXXXk|...kxxkyaataaaaaykxxXxxk|...kxekaaaXaXXaaAkxxkkkk|...kxekaayyyyyyaAkxxkggk|...kxekaaAAAAAAaAkeekkkk|...kxekaaAAAAAAaAkkkkkk|...kXxkaaAAAAAAaAk|...kkkkaaaaaaaaaAk|......kAAAAAAAAAAk'
};
const PIXN = { h: 'Dibujo de un chico con lentes de protección y destornillador', m: 'Dibujo de una chica con lentes de protección y llave inglesa', r: 'Dibujo de un robot' };
function pixel(k) {     // une los cuadros seguidos del mismo color para dibujar menos rectángulos
  let r = ''; PIX[k].split('|').forEach((f, y) => { for (const x of f.matchAll(/([^.])\1*/g)) r += `<rect x="${x.index}" y="${y}" width="${x[0].length}" height="1" fill="${PAL[x[1]]}"/>`; });
  return `<svg class="px" viewBox="0 0 26 28" shape-rendering="crispEdges" role="img" aria-label="${PIXN[k]}">${r}</svg>`;
}
/* Radar de habilidades: 6 ejes de 0 a 1.
   Electrónica, Programación, Sensores y Motores: los componentes de los días 1 a 4. Cada componente suma un cuarto por Básica, Desafío,
   Plata y Oro (Básica más Desafío es el Bronce), y el eje es el promedio de los componentes del día.
   Mini proyectos: hechos sobre el total. Proyecto final: un cuarto por cada componente marcado en su equipo, con tope en 4. */
const AREAS = ['Electrónica', 'Programación', 'Sensores', 'Motores'], MINIS = MISSIONS.filter(m => m.kind === 'm');
const skills = s => [...AREAS.map((n, i) => { const cs = DAYS[i].cs; return [n, cs.reduce((t, c) => t + has(s, c.b.id) + has(s, c.d.id) + silver(s, c) + gold(s, c), 0) / cs.length / 4]; }),
  ['Mini proyectos', MINIS.filter(m => has(s, m.id)).length / MINIS.length], ['Proyecto final', Math.min(1, COMPS.filter(c => gold(s, c)).length / 4)]];
function radar(s) {
  const v = skills(s).map(([n, x]) => [n, x, Math.round(x * 100)]), X = 200, Y = 134, R = 82, pt = (i, r) => { const a = (i * 60 - 90) * Math.PI / 180; return [X + Math.cos(a) * r, Y + Math.sin(a) * r].map(z => +z.toFixed(1)); }, poly = f => v.map((_, i) => pt(i, f(i)).join()).join(' ');
  return `<svg class="radar" viewBox="0 0 400 268" role="img" aria-label="Radar de habilidades. ${v.map(([n, , p]) => `${n}: ${p}%`).join(', ')}.">
  ${[.25, .5, .75, 1].map(k => `<polygon class="rg" points="${poly(() => R * k)}"/>`).join('')}${v.map((_, i) => { const [x, y] = pt(i, R); return `<line class="rg" x1="${X}" y1="${Y}" x2="${x}" y2="${y}"/>`; }).join('')}
  <polygon class="ra" points="${poly(i => R * v[i][1])}"/>${v.map(([, x], i) => { const [a, b] = pt(i, R * x); return `<circle cx="${a}" cy="${b}" r="5"/>`; }).join('')}
  ${v.map(([n, , p], i) => { const [x, y] = pt(i, R + 8), c = i % 3 === 0 ? 'middle' : i < 3 ? 'start' : 'end', t = i === 0 ? y - 21 : i === 3 ? y + 15 : y; return `<text x="${x}" y="${t}" text-anchor="${c}">${n}<tspan x="${x}" dy="19">${p}%</tspan></text>`; }).join('')}</svg>`;
}
const when = e => `${dkey(e.at) === dkey(now()) ? 'hoy' : 'el ' + dm(e.at)} a las ${hm(e.at)}`;
function award(s, f, k, n, miss, old) {      // un premio en la ficha: entregado, ganado sin entregar o por ganar
  const e = s[f][k], on = !!e?.on, st = on ? `Entregado${e.by ? ' por ' + esc(e.by) : ''}, ${when(e)}${old ? '. Premio retirado' : ''}` : miss > 0 ? `Por ganar. ${lack(miss)}` : 'Ganado, sin entregar';
  return `<div class="give aw ${on ? 'ok' : miss > 0 ? 'no' : 'due'}"><span><b>${esc(n)}</b><small>${st}</small>${on ? '' : jobLine(s, k)}</span>${on || !(miss > 0) ? `<label><input type="checkbox" data-c="give" data-s="${esc(s.id)}" data-f="${f}" data-k="${esc(k)}" aria-label="${esc(n)}: entregado" ${on ? 'checked' : ''} ${off()}>Entregado</label>` : ''}</div>`;
}
const dayTag = d => `${d.wd[0].toUpperCase() + d.wd.slice(1, 3)} ${d.date}`;
function ficha(s) {
  const dot = (v, l) => `<span class="dot${v ? ' on' : ''}" role="img" aria-label="${l}: ${v ? 'sí' : 'no'}"></span>`, t = T(s.team), ds = [...DAYS.slice(0, 4)].sort((a, b) => (b.n === ui.day) - (a.n === ui.day) || a.n - b.n), td = today(), x = sex[s.id] || '';
  const gone = Object.keys(s.prizes).filter(k => s.prizes[k].on && !PZ[k]?.on), mates = ids => esc(list(ids.filter(id => id !== s.id && S(id)).map(id => S(id).name)));
  const days = Object.keys(trios).map(Number).sort((a, b) => (td.camp && b === td.day) - (td.camp && a === td.day) || a - b), mine = t ? COMPS.filter(c => t.finals[c.id]?.on) : [];
  const group = days.map(d => { const i = trios[d].g.findIndex(g => g.includes(s.id)), m = i < 0 ? '' : mates(trios[d].g[i]); return `<div><b>${td.camp && d === td.day ? 'Hoy' : dayTag(DAYS[d - 1])}</b><span>${i < 0 ? 'Sin equipo' : `Equipo ${i + 1}${m ? `, con ${m}` : ''}`}</span></div>`; }).join('');
  const pm = t ? mates(byTeam[t.id].map(s => s.id)) : '';
  return `<button class="back" data-a="student" data-s="">Volver</button>
  <div class="fh"><div class="av">${pixel(x || 'r')}</div><div><h1>${esc(s.name)}</h1><p><span class="big">${s.total}</span> de ${TOTAL} sellos</p>${nextPrize(s) ? `<p>${esc(nextPrize(s))}.</p>` : ''}</div>
  <div class="fs"><span id="sxl">Sexo</span><div class="tog" role="group" aria-labelledby="sxl">${[['h', 'Hombre'], ['m', 'Mujer'], ['', 'Sin definir']].map(([k, n]) => `<button data-a="sex" data-s="${esc(s.id)}" data-k="${k}" aria-pressed="${x === k}" ${off()}>${n}</button>`).join('')}</div></div></div>
  <div class="set fi"><div><div class="sec"><h2>Premios</h2>${prizes.map(p => award(s, 'prizes', p.k, p.n, p.at - s.total)).join('')}${gone.map(k => award(s, 'prizes', k, PZ[k]?.n || 'Premio', 0, true)).join('')}${COMPS.filter(c => master(s, c) || s.trophies[c.id]?.on).map(c => award(s, 'trophies', c.id, 'Mini-trofeo de ' + c.n, 0)).join('')}${jobs.filter(j => j.s === s && j.make === 'base').map(jobRow).join('')}${prizes.length || gone.length ? '' : '<p class="mut">No hay premios definidos.</p>'}</div>
  <div class="sec"><h2>Grupo</h2><div class="gr"><div><b>Proyecto final</b><span>${t ? `${esc(t.name)}${t.note ? `: ${esc(t.note)}` : ''}${pm ? `, con ${pm}` : ''}` : 'Sin equipo'}</span></div>${group || '<div><b>Equipo del día</b><span>Todavía no se arman</span></div>'}</div>${mine.length ? `<div class="chips">${mine.map(c => `<span class="tag d${c.day}">${esc(c.n)}</span>`).join('')}</div>` : ''}</div>
  <div class="sec"><h2>Asistencia</h2><div class="as">${DAYS.map(d => { const r = roll[d.n][s.id]; return `<div class="${r === true ? 'si' : r === false ? 'no' : ''}"><b>${dayTag(d)}</b><span>${r === true ? 'Presente' : r === false ? 'Ausente' : 'Sin marcar'}</span></div>`; }).join('')}</div></div></div>
  <div><div class="sec"><h2>Habilidades</h2>${radar(s)}<p class="mut">En las cuatro áreas, cada componente suma 25% por Básica, Desafío, Plata y Oro. Mini proyectos: cuántos lleva de ${MINIS.length}. Proyecto final: 25% por cada componente marcado en su equipo.</p></div>
  <div class="sec"><h2>Maestrías</h2><table class="mt"><tr><th>Componente</th><th>Bronce</th><th>Plata</th><th>Oro</th></tr>${COMPS.map(c => `<tr class="d${c.day}"><td>${esc(c.n)}</td><td>${dot(bronze(s, c), 'Bronce')}</td><td>${dot(silver(s, c), 'Plata')}</td><td>${dot(gold(s, c), 'Oro')}</td></tr>`).join('')}</table></div></div>
  <div class="sec"><h2>Sellos</h2><p>Toca una misión para poner o quitar su sello.</p>${ds.map(d => `<div class="d${d.n}"><p class="dn"><span class="pill">Día ${d.n}</span>${dayN(s, d)} de ${d.ms.length}</p><div class="chips">${d.ms.map(m => `<button class="chip${has(s, m.id) ? ' on' : ''}" data-a="fix" data-s="${esc(s.id)}" data-m="${m.id}" aria-pressed="${has(s, m.id)}" ${off()}>${has(s, m.id) ? CHECK : ''}${esc(m.n)}</button>`).join('')}</div></div>`).join('')}</div></div>`;
}
const isDummy = s => /^Estudiante( \d+| nuevo)?$/i.test(s.name) && !s.total;    // nombres de ejemplo de la primera versión
/* Sexo de cada alumno desde la lista. En el texto pegado puede venir al final de la línea: «Sofía, M» o «Diego, H». */
const SX = [['h', 'Hombre'], ['m', 'Mujer']];
const sexTog = (x, a, id, n) => `<div class="tog sxt${x ? '' : ' no'}" role="group" aria-label="Sexo de ${esc(n)}">${SX.map(([k, t]) => `<button type="button" class="x${k}" data-a="${a}" data-s="${esc(id)}" data-k="${k}" aria-pressed="${x === k}" ${off()}>${t}</button>`).join('')}</div>`;
const splitSex = r => { const m = /^(.*?)\s*[,;\t]\s*(h|hombre|masculino|m|mujer|f|femenino)\.?\s*$/i.exec(r); return m ? [m[1], /^(h|masc)/i.test(m[2]) ? 'h' : 'm'] : [r, '']; };
const editTab = () => `<div class="set"><div class="sec" style="margin-top:0"><h2>Agregar</h2><p>Usa solo el nombre de pila, porque son menores de edad. Si hay dos iguales, agrega una inicial: Sofía R.</p>
  <form id="addform" class="addf"><input type="text" id="addname" maxlength="40" placeholder="Nombre" aria-label="Nombre del alumno" autocomplete="off" autocapitalize="words" enterkeyhint="done" ${off()}>${sexTog(ui.nsx, 'nsx', '', 'quien agregas')}<button class="btn" ${off()}>Agregar</button></form>
  <label class="f">O pega varios, uno por línea. Puedes poner el sexo al final: Sofía, M o Diego, H<textarea id="paste" rows="5">${esc(ui.paste)}</textarea></label><div class="acts"><button class="btn alt" data-a="paste" ${off()}>Agregar la lista</button></div></div>
  <div class="sec" id="edlist">${editList()}</div></div>`;
function editList() {
  const dm = students.filter(isDummy), nh = students.filter(s => sex[s.id] === 'h').length, nm = students.filter(s => sex[s.id] === 'm').length, no = students.length - nh - nm;
  return `<h2>${students.length} ${students.length === 1 ? 'alumno' : 'alumnos'}</h2>${students.length ? `<p class="sxn"><span class="xh">${nh} ${nh === 1 ? 'hombre' : 'hombres'}</span><span class="xm">${nm} ${nm === 1 ? 'mujer' : 'mujeres'}</span>${no ? `<span>${no} sin definir</span>` : ''}</p><p class="mut">Toca Hombre o Mujer en cada nombre. Si te equivocas, toca otra vez para borrarlo.</p>` : ''}${dm.length > 1 ? `<div class="warn" style="margin:0"><span>Hay ${dm.length} con nombre de ejemplo, como «${esc(dm[0].name)}».</span><button class="btn" data-a="dummies" ${off()}>Quitarlos</button></div>` : ''}<div class="edl">${students.map(s => `<div><input type="text" id="n-${esc(s.id)}" data-c="sname" data-s="${esc(s.id)}" value="${esc(s.name)}" maxlength="40" aria-label="Nombre de ${esc(s.name)}" autocomplete="off" ${off()}>${sexTog(sex[s.id] || '', 'sexl', s.id, s.name)}<span class="mut sm">${s.total ? `${s.total} ${s.total === 1 ? 'sello' : 'sellos'}` : ''}</span><button class="btn rm" data-a="rmst" data-s="${esc(s.id)}" aria-label="Quitar a ${esc(s.name)}" ${off()}>Quitar</button></div>`).join('')}</div>`;
}
const paintNsx = () => document.querySelectorAll('[data-a=nsx]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === ui.nsx));      // sin redibujar, para no cerrar el teclado
const newId = p => p + now().toString(36) + Math.random().toString(36).slice(2, 6);
function addNames(raw) {      // raw: [[nombre, sexo]]. Agrega y devuelve los repetidos, que no se agregan; si un repetido trae sexo y no lo tenía, se completa
  const known = new Set(students.map(s => norm(s.name))), add = [], dup = [], sx = []; let o = Math.max(0, ...students.map(s => s.order));
  for (const [r, v] of raw) { const n = r.replace(/\s+/g, ' ').trim().slice(0, 40); if (!n) continue; if (known.has(norm(n))) { const e = v && students.filter(s => norm(s.name) === norm(n)); if (e?.length === 1 && !sex[e[0].id]) sx.push([e[0].id, v]); else dup.push(n); continue; } const id = newId('a'); known.add(norm(n)); add.push(['students/' + id, { name: n, team: '', order: ++o }]); if (v) sx.push([id, v]); }
  if (add.length) Store.addMany(add).catch(e => { problem = e.code; render(); });
  setSex(sx); return { add, dup, upd: sx.filter(([id]) => S(id) && !add.some(([p]) => p === 'students/' + id)).length };
}
function removeDocs(paths, a, b) {     // con Deshacer: se repone el documento completo
  const old = paths.map(p => { const [c, id] = p.split('/'); return [p, srv[c][id]]; }).filter(x => x[1]);
  ops.filter(o => paths.includes(o.path)).forEach(drop);
  Store.remove(paths).catch(e => { problem = e.code; render(); });
  toast(a, b, () => Store.addMany(old.map(([p, v]) => [p, clone(v)])).catch(e => { problem = e.code; render(); }));
}

/* ---------- Copas en láser ----------
   Se cortan el jueves, cuando los equipos ya marcaron los componentes de su proyecto. Viven en config/copas:
   m.a.<ajuste>  valor compartido (inc, rep, w, h, s)      m.l.<id>  tanda cortada: {c: {componente: cantidad}, t} o {x: true} si se quitó */
const CUP0 = { inc: 1, rep: 1, w: 60, h: 40, s: 30 }, CUPR = { inc: [0, 3], rep: [0, 10], w: [6, 200], h: [6, 200], s: [5, 600] };      // s: segundos por copa, estimación
let PC = { a: { ...CUP0 }, l: [] };
function computeC(m, rst) {
  m = obj(m); PC = { a: { ...CUP0 }, l: [] };
  for (const k in CUP0) { const v = latest(obj(m.a)[k], 0)?.v; if (typeof v === 'number' && v >= CUPR[k][0] && v <= CUPR[k][1]) PC.a[k] = v; }
  for (const id in obj(m.l)) { const e = latest(m.l[id], rst), v = obj(e?.v); if (!e || v.x) continue; const c = {}; for (const k in obj(v.c)) if (C[k] && num(v.c[k]) > 0) c[k] = Math.floor(num(v.c[k])); if (Object.keys(c).length) PC.l.push({ id, c, t: num(v.t), by: e.by, at: e.at }); }
  PC.l.sort((a, b) => a.t - b.t);
}
const missing = (s, c) => !has(s, c.b.id) + !has(s, c.d.id) + !silver(s, c), sum = o => Object.values(o).reduce((a, n) => a + n, 0);      // sellos que faltan para la maestría, aparte del Oro
function cupPlan() {
  const { inc, rep } = PC.a, rows = COMPS.map(c => {
    const g = students.filter(s => gold(s, c)), sure = g.filter(s => !missing(s, c)).length, near = g.filter(s => { const n = missing(s, c); return n > 0 && n <= inc; }).length, far = g.length - sure - near;
    const cut = Math.max(PC.l.reduce((a, l) => a + (l.c[c.id] || 0), 0), students.filter(s => s.trophies[c.id]?.on).length), want = [sure, near, sure + near ? rep : 0]; let x = cut;
    const left = want.map(n => { const u = Math.min(n, x); x -= u; return n - u; });
    return { c, sure, near, far, rep: want[2], cut, left, n: left[0] + left[1] + left[2] };
  }).filter(r => r.sure + r.near + r.far + r.cut);
  const nx = Math.floor((PC.a.w * 10 - 12) / COPAS.w), ny = Math.floor((PC.a.h * 10 - 12) / COPAS.h), cap = Math.max(0, nx * ny), all = [0, 1, 2].flatMap(k => rows.flatMap(r => Array(r.left[k]).fill([r.c.id, k]))), t = [];
  if (cap) for (let i = 0; i < all.length; i += cap) { const l = all.slice(i, i + cap), fx = Math.min(nx, l.length), fy = Math.ceil(l.length / nx), c = {}; l.sort((a, b) => COMPS.indexOf(C[a[0]]) - COMPS.indexOf(C[b[0]])).forEach(([k]) => { c[k] = (c[k] || 0) + 1; }); t.push({ l: l.map(x => x[0]), c, k: [0, 1, 2].map(k => l.filter(x => x[1] === k).length), nx, w: fy === ny && fx === nx ? PC.a.w * 10 : Math.ceil((fx * COPAS.w + 12) / 10) * 10, h: fy === ny ? PC.a.h * 10 : Math.ceil((fy * COPAS.h + 12) / 10) * 10 }); }
  const bases = students.reduce((a, s) => a + Math.ceil(COMPS.filter(c => gold(s, c) && missing(s, c) <= inc).length / 4), 0);
  return { rows, t, n: all.length, cap, bases };
}
const cupPos = (b, i) => [6 + (i % b.nx) * COPAS.w, 6 + Math.floor(i / b.nx) * COPAS.h], cm = n => String(n / 10).replace('.', ','), cups = n => n === 1 ? '1 copa' : `${n} copas`, cupMin = n => hmin(n * PC.a.s / 60);
const ringD = l => l.map(r => 'M' + r.reduce((a, v, i) => a + (i % 2 ? ' ' : i ? 'L' : '') + v / 100, '') + 'Z').join('');
function cupSvg(b) {      // archivo de corte: rojo corta, azul graba, a escala real
  const P = (r, x, y, c) => { let p = ''; for (let i = 0; i < r.length; i += 2) p += `${i ? ' ' : ''}${(r[i] / 100 + x).toFixed(2)},${(r[i + 1] / 100 + y).toFixed(2)}`; return `<polygon points="${p}" stroke="${c}"/>`; };
  const at = f => b.l.map((k, i) => { const [x, y] = cupPos(b, i); return f(k).map(r => P(r, x, y, f === ic ? '#0000ff' : '#ff0000')).join(''); }).join(''), ic = k => COPAS.i[k];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b.w}mm" height="${b.h}mm" viewBox="0 0 ${b.w} ${b.h}" fill="none" stroke-width="0.1"><g id="GRABADO">${at(ic)}</g><g id="CORTE">${at(() => COPAS.c)}</g></svg>`;
}
function cupDxf(b) {
  const o = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC', '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '3']; for (const [n, c] of [['GRABADO', 5], ['CORTE', 1], ['PLANCHA', 8]]) o.push('0', 'LAYER', '2', n, '70', '0', '62', c, '6', 'CONTINUOUS'); o.push('0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES');
  const P = (r, x, y, n) => { o.push('0', 'POLYLINE', '8', n, '66', '1', '10', '0', '20', '0', '30', '0', '70', '1'); for (let i = 0; i < r.length; i += 2) o.push('0', 'VERTEX', '8', n, '10', (r[i] / 100 + x).toFixed(3), '20', (b.h - r[i + 1] / 100 - y).toFixed(3), '30', '0'); o.push('0', 'SEQEND', '8', n); };
  P([0, 0, b.w * 100, 0, b.w * 100, b.h * 100, 0, b.h * 100], 0, 0, 'PLANCHA'); b.l.forEach((k, i) => { const [x, y] = cupPos(b, i); COPAS.i[k].forEach(r => P(r, x, y, 'GRABADO')); }); b.l.forEach((k, i) => { const [x, y] = cupPos(b, i); COPAS.c.forEach(r => P(r, x, y, 'CORTE')); });
  o.push('0', 'ENDSEC', '0', 'EOF'); return o.join('\r\n') + '\r\n';
}
const cupView = b => `<svg class="cutv" viewBox="0 0 ${b.w} ${b.h}" role="img" aria-label="Orden de las copas en el MDF"><rect width="${b.w}" height="${b.h}" rx="3" fill="#e8c99a"/>${b.l.map((k, i) => { const [x, y] = cupPos(b, i); return `<use href="#cup" x="${x}" y="${y}"/><use href="#cup-${k}" x="${x}" y="${y}"/>`; }).join('')}</svg>`;
function vCups() {
  const w = off(), p = cupPlan(), A = PC.a, ts = teams.filter(t => byTeam[t.id].length), miss = ts.filter(t => !COMPS.some(c => t.finals[c.id]?.on)), loose = students.filter(s => !s.team).length, any = ts.length > miss.length, done = PC.l.reduce((a, l) => a + sum(l.c), 0), tot = k => p.rows.reduce((a, r) => a + r[k], 0);
  const go3 = '<button class="btn alt" data-a="go" data-v="proyecto">Marcar componentes</button>', opt = (k, t, l) => `<label class="f">${t}<select data-c="cupset" data-k="${k}" ${w}>${l.map(([v, n]) => `<option value="${v}" ${A[k] === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`, inp = (k, t) => `<label class="f">${t}<input type="number" data-c="cupset" data-k="${k}" value="${A[k]}" min="${CUPR[k][0]}" max="${CUPR[k][1]}" step="1" inputmode="numeric" enterkeyhint="done" ${w}></label>`;
  let top;
  if (!any) top = `<div class="now3 wait"><h2>Todavía no se puede calcular</h2><p>El jueves, cuando cada equipo sepa qué va a usar, márquenlo en Proyecto. Con eso y los sellos de cada alumno, aquí aparece cuántas copas cortar.</p><div class="acts">${go3}</div></div>`;
  else if (!p.n) top = `<div class="now3"><h2>No falta cortar copas</h2><p>${done ? `Ya cortaron ${cups(done)}.` : 'Nadie tiene todavía una maestría completa con los componentes marcados.'}</p></div>`;
  else top = `<div class="now3${miss.length ? ' wait' : ''}"><h2>${miss.length ? `Por ahora, ${cups(p.n)}` : `Hay que cortar ${cups(p.n)}`}</h2><p>${p.cap ? `${p.t.length === 1 ? '1 tanda' : `${p.t.length} tandas`}, unos <b>${cupMin(p.n)}</b> de láser. Para ponerlas se necesitan ${p.bases === 1 ? '1 base' : `${p.bases} bases`} en total.` : 'No cabe ninguna copa en ese trozo de MDF.'}</p>${miss.length ? `<p><b>Mejor esperar:</b> falta marcar los componentes de ${esc(list(miss.map(t => t.name)))}.</p><div class="acts">${go3}</div>` : ''}</div>`;
  const warn = loose && any ? `<div class="att calm"><span>${loose === 1 ? '1 alumno no tiene' : `${loose} alumnos no tienen`} equipo de proyecto: no entra${loose === 1 ? '' : 'n'} en la cuenta.</span></div>` : '';
  const set = `<div class="set3 cset">${opt('inc', 'A quiénes contar', [[0, 'Solo maestrías completas'], [1, 'También si les falta 1 sello'], [3, 'Todos los que usan el componente']])}${opt('rep', 'Repuesto por componente', [0, 1, 2, 3].map(n => [n, n ? cups(n) : 'Sin repuesto']))}${inp('w', 'Ancho del MDF (cm)')}${inp('h', 'Alto del MDF (cm)')}${inp('s', 'Segundos por copa')}</div>`;
  const tab = p.rows.length ? `<div class="sec"><h2>Cuántas de cada una</h2><div class="ctw"><table class="ctab"><thead><tr><th>Componente</th><th>Completas</th><th>Casi</th><th>Repuesto</th><th>Ya cortadas</th><th>Cortar</th></tr></thead><tbody>${p.rows.map(r => `<tr><td>${esc(r.c.n)}</td><td>${r.sure}</td><td>${r.near}</td><td>${r.rep}</td><td>${r.cut}</td><td><b>${r.n}</b></td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td>${tot('sure')}</td><td>${tot('near')}</td><td>${tot('rep')}</td><td>${tot('cut')}</td><td><b>${p.n}</b></td></tr></tfoot></table></div>${tot('far') ? `<p class="mut sm">Quedan fuera ${tot('far')} maestrías a las que les falta${A.inc ? 'n más sellos' : ' algún sello'}.</p>` : ''}</div>` : '';
  const defs = p.t.length ? `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="cup" d="${ringD(COPAS.c)}" fill="#f6e2bf" stroke="#8a4a1c" stroke-width=".7" fill-rule="evenodd"/>${[...new Set(p.t.flatMap(b => b.l))].map(k => `<path id="cup-${k}" d="${ringD(COPAS.i[k])}" fill="#4a2a10" fill-rule="evenodd"/>`).join('')}</defs></svg>` : '';
  const tan = p.t.length ? `<div class="sec"><h2>Tandas sugeridas</h2><p>${p.t.length > 1 ? 'Van primero las maestrías completas, así las seguras salen aunque falte tiempo. ' : ''}Graben primero (azul) y corten después (rojo).</p>${defs}<ol class="pls">${p.t.map((b, i) => `<li><h3>Tanda ${i + 1}: ${cups(b.l.length)}</h3><p>MDF de ${cm(b.w)} × ${cm(b.h)} cm, unos ${cupMin(b.l.length)}. ${[[b.k[0], 'de maestrías completas'], [b.k[1], 'de casi completas'], [b.k[2], 'de repuesto']].filter(x => x[0]).map(x => x.join(' ')).join(', ')}.</p>${cupView(b)}<ul class="fl">${Object.entries(b.c).map(([k, n]) => `<li><b>${n} ×</b> ${esc(C[k].n)}</li>`).join('')}</ul><div class="acts"><button class="btn" data-a="cupfile" data-s="${i}" data-k="svg">Archivo SVG</button><button class="btn alt" data-a="cupfile" data-s="${i}" data-k="dxf">Archivo DXF</button><button class="btn alt" data-a="cupdone" data-s="${i}" data-k="${esc(JSON.stringify(b.c))}" ${w}>Ya la corté</button></div></li>`).join('')}</ol><p class="mut sm">El tiempo es una estimación: midan la primera tanda y corrijan los segundos por copa. El dibujo ya compensa 0,16 mm de láser.</p></div>` : '';
  const old = PC.l.length ? `<div class="sec"><h2>Tandas cortadas</h2><div class="jobs">${PC.l.map(l => `<div class="job cutj"><span><b>${cups(sum(l.c))}</b><small>${esc(list(Object.entries(l.c).map(([k, n]) => `${n} de ${C[k].n}`)))}</small><small>${esc(l.by)}, ${when({ at: l.at })}</small></span><div><button class="btn alt" data-a="cupundo" data-s="${esc(l.id)}" ${w}>Quitar</button></div></div>`).join('')}</div></div>` : '';
  return `${top}${warn}${set}${tan}${tab}${old}`;
}
const setCut = (id, v) => putConf('copas', [[['l', id], v]]);
const ACTC = {
  cupdone: b => { const c = JSON.parse(b.dataset.k), id = newId('c'); setCut(id, { c, t: now() }); toast('Tanda cortada', `${cups(sum(c))}. Ya no aparecen en lo que falta.`, () => setCut(id, { x: true })); },
  cupundo: b => { const l = PC.l.find(l => l.id === b.dataset.s); if (!l) return; setCut(l.id, { x: true }); toast('Tanda quitada', `${cups(sum(l.c))} vuelven a la cuenta.`, () => setCut(l.id, { c: l.c, t: l.t })); },
  cupfile: b => { const p = cupPlan(), t = p.t[b.dataset.s], k = b.dataset.k; if (!t) return; const name = `Copas tanda ${+b.dataset.s + 1} de ${p.t.length}, ${t.l.length} copas.${k}`.replace(',', ' -'); try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([k === 'svg' ? cupSvg(t) : cupDxf(t)], { type: k === 'svg' ? 'image/svg+xml' : 'application/dxf' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Archivo listo', `Busca “${name}” en tus descargas.`); } catch (e) { toast('No se pudo crear el archivo'); } }
};

/* ---------- Impresión 3D de los premios ----------
   Todo vive en config/impresion, con el mismo sistema de marcas de los sellos (vale la más reciente):
   m.o.<alumno>~<premio>  pedido: {f: forma, a: color de arriba, b: color de abajo, h: ya había una impresa, d: entregada (solo bases)}
   m.l.<id>               placa: {c: color, i: [piezas], t: inicio, m: minutos, s: 'on' imprimiendo | 'ok' terminada | 'no' cancelada, x: [piezas que salieron mal]}
   m.c.<color>            si el color se ofrece      m.puesto   color cargado en la impresora
   m.f.<color>            filamento: {g: gramos que había, t: cuándo}. Lo que queda es eso menos las placas partidas después; no lo borra «Borrar todos los sellos»
   Una pieza es <pedido>~a (arriba), ~b (abajo) o ~x (de un solo color). Está lista si salió bien en alguna placa. */
// color: [nombre, tono, 1 si parte visible, gramos de partida según Mati el 29 dic]
const TINTS = { blanco: ['Blanco', '#f7f5ee', 1, 500], rosado: ['Rosado', '#e0337f', 1, 1000], naranjo: ['Naranjo', '#f9963a', 1, 2000], azul: ['Azul', '#27419d', 1, 500], negro: ['Negro', '#26242b'], gris: ['Gris', '#9aa0ab'], rojo: ['Rojo', '#d2232f'], amarillo: ['Amarillo', '#f7cf2e'], verde: ['Verde', '#2b9a53'], celeste: ['Celeste', '#5cb8f2'], turquesa: ['Turquesa', '#1fa7a0'], morado: ['Morado', '#7b3fc4'], cafe: ['Café', '#7a4b2a'] };
const MAKES = { deluxe: 'Llavero deluxe', flexi: 'Flexirobot' }, SHAPES = { engrane: 'Engranaje', chip: 'Chip', tuerca: 'Tuerca' };
/* Datos del laminador para la Bambu Lab P1S, PLA+ a 0,2 mm: [nombre del archivo, minutos por pieza, gramos, cuántas llenan una placa]. BASE_MIN es lo que tarda en partir cada placa. */
const PIECES = { engranea: ['Engranaje adelante', 6.8, 2.8, 15], engraneb: ['Engranaje atrás', 7.9, 2.7, 15], chipa: ['Chip adelante', 8.5, 3.7, 15], chipb: ['Chip atrás', 9.1, 3.6, 15], tuercaa: ['Tuerca adelante', 5.5, 2.5, 15], tuercab: ['Tuerca atrás', 6.4, 2.3, 15], flexi: ['robotKeychain (flexirobot)', 18.4, 6.5, 30], base: ['Base Mis Maestrías', 10.4, 4, 24] };
const BASE_MIN = 7, SWAP_MIN = 4;      // SWAP_MIN: sacar una placa o cambiar el filamento (estimación)
const KEYART = {"P":"M-7 -21.9L-6.3 -22.4L-5.9 -23.2L-5.7 -24.1L-6 -26.0L-5.8 -27.4L-5.2 -29.0L-4.2 -30.3L-2.7 -31.4L-0.9 -31.9L1 -31.9L2.7 -31.4L3.7 -30.7L4.4 -30.0L5.1 -29.2L5.6 -28.2L5.9 -27.2L6 -26.2L5.8 -23.6L6.2 -22.6L7 -21.9L9.8 -20.8L12.3 -19.4L14.2 -18.1L16.2 -16.3L18.1 -14.2L19.7 -11.8L20.8 -9.8L21.8 -7.2L22.4 -5.0L22.8 -2.8L23 -0.6L22.9 1.7L22.7 4.0L22.2 6.2L21.4 8.3L20.5 10.3L19.4 12.3L18.1 14.2L16.6 15.9L15 17.4L13.2 18.8L11.3 20.0L9.3 21.0L7.2 21.8L5 22.4L2.8 22.8L0.6 23.0L-1.7 22.9L-4 22.7L-6.2 22.2L-8.3 21.4L-10.3 20.5L-12.3 19.4L-14.2 18.1L-15.9 16.6L-17.4 15.0L-18.8 13.2L-20 11.3L-21 9.3L-21.8 7.2L-22.4 5.0L-22.8 2.8L-23 0.6L-22.9 -1.7L-22.7 -4.0L-22.2 -6.2L-21.4 -8.3L-20.5 -10.3L-19.4 -12.3L-18.1 -14.2L-16.6 -15.9L-15 -17.4L-13.2 -18.8L-11.3 -20.0L-9.3 -21.0ZM2.6 -26.1L2.4 -27.1L1.8 -27.9L0.9 -28.4L-0.1 -28.6L-1.1 -28.4L-1.9 -27.8L-2.4 -26.9L-2.6 -25.9L-2.4 -24.9L-1.8 -24.1L-0.9 -23.6L0.1 -23.4L1.1 -23.6L1.9 -24.2L2.4 -25.1Z","G":"M-7.3 17.1L-7.1 17.1L-7.1 17.3L-7.3 17.3ZM-2.9 17.3L-2.9 17.1L-2.6 17.1L-2.6 17.3ZM-3 12.9L-3 13.5L-3.7 13.5L-3.7 12.9ZM-8.2 12.8L-8.2 11.0L-7.5 11.0L-7.5 12.7ZM-12 11.6L-12.7 11.6L-12.7 11.0L-12 11.0ZM-3 11.6L-3.7 11.6L-3.7 11.0L-3 11.0ZM-7 0.4L-7.4 0.6L-7.8 0.4L-8 0.1L-7.8 -0.3L-7.5 -0.5L-7.1 -0.3L-6.9 -0.0ZM-7.2 -0.1L-7.6 -0.2L-7.7 0.2L-7.2 0.3ZM-12.7 -1.2L-10.9 -0.4L-11.1 -0.2L-11.2 -0.1L-13.4 -1.1L-13.4 -1.2L-13.1 -1.3ZM-4.9 -3.9L-4.6 -5.3L-4 -6.3L-3.1 -7.1L-2.1 -7.5L-0.9 -7.4L0.3 -6.7L1.1 -5.9L1.4 -5.1L1.6 -4.2L1.4 -2.9L0.4 -1.4L-0.6 -0.8L-1.6 -0.6L-3 -0.9L-3.9 -1.6L-4.6 -2.5ZM-3.3 -5.2L-3.1 -4.9L-0.7 -4.3L-2.6 -2.7L-2.7 -2.3L-2.4 -2.0L-1.9 -2.2L0.1 -3.9L0.4 -4.3L0.3 -4.7L0.1 -4.9L-2.2 -5.5L-3 -5.7L-3.3 -5.5ZM-10.6 -7.6L-9.3 -7.2L-8.6 -6.9L-8.4 -6.7L-8.7 -6.3L-9.2 -6.7L-9.9 -7.1L-11.5 -7.4L-11.3 -7.7ZM-10.1 -14.1L-10.1 -16.1L-7.7 -16.1L-7.7 -15.1L-8.6 -15.1L-8.6 -15.4L-9.1 -15.4L-9.1 -14.9L-7.7 -14.8L-7.7 -12.9L-10.1 -12.9L-10.1 -13.9L-9.2 -13.9L-9.1 -13.6L-8.6 -13.6L-8.6 -14.1ZM-7.1 -15.4L-7 -16.1L-4.6 -16.1L-4.6 -15.4L-5.4 -15.4L-5.4 -12.9L-6.3 -12.9L-6.3 -15.4ZM-1.6 -13.6L-1.6 -12.9L-4 -12.9L-4 -16.1L-1.6 -16.1L-1.6 -15.4L-3.1 -15.4L-3.1 -14.9L-1.6 -14.8L-1.6 -14.1L-3.1 -14.1L-3.1 -13.6ZM-7.8 -17.0L-8.5 -17.0L-8.5 -19.3L-6.8 -19.3L-6.7 -17.0L-7.4 -17.0L-7.4 -17.9L-7.8 -17.9ZM-7.4 -18.4L-7.4 -18.8L-7.8 -18.8L-7.8 -18.4ZM-5.3 -17.9L-4.6 -17.9L-4.6 -17.0L-6.3 -17.0L-6.3 -19.3L-4.6 -19.3L-4.6 -18.4L-5.2 -18.4L-5.3 -18.8L-5.6 -18.8L-5.6 -17.5L-5.3 -17.5ZM-4.1 -17.0L-4.1 -19.3L-2.4 -19.3L-2.4 -17.0L-3.1 -17.0L-3.1 -17.9L-3.4 -17.9L-3.5 -17.0ZM-3.1 -18.4L-3.1 -18.8L-3.4 -18.8L-3.4 -18.4ZM-0.4 18.2L-0.7 18.2L-0.6 17.1L-0.4 17.1ZM1.4 11.0L1.5 12.7L0.8 12.8L0.8 11.0ZM9.8 11.0L10.4 11.0L10.4 12.8L9.8 12.8ZM5.7 3.5L5.3 3.6L4.9 3.5L4.8 3.1L4.9 2.8L5.3 2.6L5.7 2.8L5.8 3.1ZM5.5 2.9L5.1 2.9L5.1 3.3L5.5 3.3ZM21.5 4.3L21 6.4L20.2 8.4L19.3 10.3L18.2 12.2L16.9 13.9L15.5 15.5L13.9 16.9L12.2 18.2L10.3 19.3L8.4 20.2L6.4 21.0L4.3 21.5L2.1 21.8L-0 21.9L-2.1 21.8L-4.3 21.5L-6.4 21.0L-8.4 20.2L-10.3 19.3L-12.2 18.2L-13.9 16.9L-15.5 15.5L-16.9 13.9L-18.2 12.2L-19.3 10.3L-20.2 8.4L-21 6.4L-21.5 4.3L-21.8 2.1L-21.9 -0.0L-21.8 -2.1L-21.5 -4.3L-21 -6.4L-20.2 -8.4L-19.3 -10.3L-18.2 -12.2L-16.9 -13.9L-15.5 -15.5L-13.9 -16.9L-12.2 -18.2L-10.3 -19.3L-8.4 -20.2L-6.4 -21.0L-4.3 -21.5L-2.1 -21.8L0 -21.9L2.1 -21.8L4.3 -21.5L6.4 -21.0L8.4 -20.2L10.3 -19.3L12.2 -18.2L13.9 -16.9L15.5 -15.5L16.9 -13.9L18.2 -12.2L19.3 -10.3L20.2 -8.4L21 -6.4L21.5 -4.3L21.8 -2.1L21.9 0.0L21.8 2.1ZM-8.6 8.6L-8 9.2L-6.9 9.6L-5.6 9.4L-4.2 8.6L19.6 8.6L20.8 5.2L21.3 2.1L21.4 -1.1L21 -4.2L20.3 -6.7L18.9 -10.1L17.2 -12.8L15.1 -15.1L13.6 -16.5L11.9 -17.8L10.1 -18.9L8.2 -19.8L6.2 -20.5L4.2 -21.0L2.1 -21.3L-0 -21.4L-2.1 -21.3L-4.2 -21.0L-6.2 -20.5L-8.2 -19.8L-10.1 -18.9L-11.9 -17.8L-13.6 -16.5L-15.1 -15.1L-17.2 -12.8L-18.6 -10.6L-19.8 -8.2L-20.6 -5.7L-21.1 -3.7L-21.4 -0.5L-21.2 2.6L-20.6 5.7L-19.6 8.6ZM12.7 9.8L12.7 14.7L14.2 14.7L14.2 9.8ZM12 9.8L8.2 9.8L8.2 14.0L12 14.0ZM8.2 14.3L8.2 15.5L12 15.5L12 14.3ZM8.1 16.5L7.3 16.5L7.3 17.4L7.1 17.3L7 16.5L6.3 16.5L6.3 17.9L6.8 18.0L6.8 18.8L7.6 18.8L7.6 18.0L8.1 17.9ZM6 9.8L5.9 11.7L5.3 11.6L5.3 9.8L3.7 9.8L3.7 14.7L5.3 14.7L5.3 12.8L6 12.9L6 14.7L7.5 14.7L7.5 12.8L7 12.2L7.5 11.7L7.5 9.8ZM5.1 18.8L5.9 18.8L5.9 16.5L3 16.5L3 18.8L3.8 18.8L3.8 17.1L4.1 17.1L4.1 18.8L4.8 18.8L4.8 17.1L5.1 17.1ZM3 9.8L-0.8 9.8L-0.8 14.0L3 14.0ZM-0.8 14.3L-0.8 15.5L3 15.5L3 14.3ZM2.6 17.1L2.6 16.5L0.8 16.5L0.8 18.8L2.6 18.8L2.6 18.2L1.6 18.2L1.6 17.9L2.6 17.9L2.6 17.4L1.6 17.4L1.6 17.1ZM0.4 17.0L-0.2 16.5L-1.4 16.5L-1.4 18.8L0.4 18.8ZM-1.4 11.7L-1.5 9.8L-5.3 9.8L-5.3 14.7L-1.4 14.7L-1.4 12.8L-2 12.2ZM-3.7 16.5L-3.7 18.8L-2.9 18.8L-2.9 18.0L-2.7 17.9L-2.6 18.8L-1.9 18.8L-1.8 16.5ZM-5.9 18.8L-4.1 18.8L-4.1 17.9L-4.8 17.9L-4.8 18.2L-5.1 18.2L-5.1 17.1L-4.8 17.1L-4.8 17.4L-4.1 17.4L-4.1 16.5L-5.9 16.5ZM-9.8 14.0L-5.9 14.0L-5.9 9.8L-9.8 9.8ZM-9.8 14.3L-9.7 15.5L-5.9 15.5L-6 14.3ZM-8.1 18.8L-7.3 18.8L-7.3 17.9L-7.1 18.0L-7 18.8L-6.3 18.8L-6.3 16.5L-8.1 16.5ZM-10.4 14.7L-10.4 12.8L-10.9 12.2L-10.4 11.7L-10.4 9.8L-14.2 9.8L-14.2 14.7L-12.7 14.7L-12.6 12.8L-12 12.9L-12 14.7ZM2 -1.6L2.1 -2.1L2.4 -2.4L3.3 -2.3L3.7 -2.4L4.6 -3.2L5 -3.0L5.3 -2.4L5.3 -1.5L5.2 -0.6L4.6 0.2L4 0.5L3.4 0.4L2.8 0.1L2.3 -0.6ZM2.6 -0.7L3.2 -0.0L4 0.1L4.6 -0.3L4.8 -0.8L4.9 -1.1L4.8 -1.0L4.1 -1.4L3.5 -1.5L2.6 -1.1L2.4 -1.4ZM-12.7 4.6L-12.6 3.6L-12.2 2.4L-12.9 1.5L-13.5 0.5L-13.9 -0.8L-13.9 -1.4L-13.5 -1.9L-12.9 -2.2L-11.4 -1.9L-11.8 -2.5L-11.9 -3.1L-11.7 -3.7L-11.1 -4.1L-11.3 -4.6L-11.1 -5.3L-11.9 -6.2L-12.1 -6.8L-12 -7.7L-11.6 -8.5L-10.8 -9.6L-9.2 -10.9L-8 -11.5L-6.4 -11.9L-4.6 -11.7L-3.5 -11.3L-2.6 -10.9L-1.5 -11.2L-0.1 -11.5L1.4 -11.5L2.9 -11.3L4.6 -10.8L6.3 -9.7L7.4 -8.8L8.7 -7.2L10.1 -8.9L11.2 -9.7L11.6 -9.8L12.2 -9.8L12.6 -9.5L12.9 -9.0L13.5 -7.3L13.5 -5.7L13.1 -4.2L12.5 -3.0L11.7 -1.9L11 -1.3L9.7 -0.4L8.8 -0.1L7.4 2.1L6 3.7L5.1 4.5L3.2 5.6L1.6 6.3L-0.4 6.9L-1.8 7.1L-3.3 7.0L-4.3 8.1L-5.3 8.8L-6.2 9.1L-6.9 9.2L-7.8 8.8L-8.3 7.8L-8.3 6.5L-7.9 4.9L-8.4 4.7L-9.6 6.0L-10.5 6.5L-11.1 6.6L-11.7 6.4L-12.3 6.0L-12.5 5.6ZM9.1 -6.8L9.6 -5.1L9.6 -5.5L11.8 -9.2L12.1 -9.2L11.9 -8.6L10.8 -6.6L9.9 -5.1L9.7 -5.0L9.6 -5.1L9.7 -3.7L11.1 -4.8L12.8 -7.1L13 -7.0L13 -6.6L11.4 -4.6L10.1 -3.3L9.7 -3.3L9.7 -2.6L10 -2.5L12.1 -3.7L12.3 -3.6L12.8 -4.7L13 -6.6L12.9 -7.4L12.8 -8.1L12.2 -9.1L11.9 -9.4L11.5 -9.3L10.6 -8.7L9.7 -7.8ZM12 -3.1L10 -2.0L9.8 -1.5L9.6 -1.4L9.5 -1.4L9.3 -0.8L9.6 -0.9L10.9 -1.8L11.3 -2.2ZM-7 -3.9L-6.8 -2.3L-5.9 -0.4L-4.8 0.8L-2.8 2.3L-0.7 3.1L1.1 3.3L2.9 3.2L4.8 2.7L4.7 3.1L3 3.6L1.9 3.7L-0.1 3.6L-2.5 2.8L-2.2 3.5L-2.1 4.3L-2.5 5.1L-1.7 5.9L-0.5 6.3L0.6 6.1L2.6 5.4L5.7 3.5L6.8 2.1L5.7 2.7L5.3 2.5L6.4 1.8L8 0.4L8.8 -0.9L9.2 -2.9L9.2 -4.4L8.9 -5.6L8.2 -7.0L7.3 -8.2L6.1 -9.3L4.5 -10.2L3 -10.8L1.6 -11.0L-0.5 -10.9L-2.1 -10.5L-3.9 -9.7L-4.9 -8.9L-5.7 -8.1L-6.5 -6.7L-7 -5.1ZM-3 6.5L-1.2 6.4L-2.6 5.6ZM-5.8 2.8L-4.7 2.5L-4 2.8L-3 3.6L-2.6 4.5L-2.5 4.5L-2.5 3.9L-2.7 3.2L-3.7 2.2L-4.3 2.0L-5.1 2.1L-5.5 2.3ZM-10.6 -4.1L-10 -3.7L-9.5 -4.7L-9.7 -4.7L-9.8 -5.1L-10.7 -5.6L-10.9 -5.9L-10.7 -6.0L-9.3 -5.5L-9.3 -5.2L-8.6 -6.4L-7.5 -7.6L-7.7 -7.6L-8.2 -8.1L-8.9 -8.5L-10.5 -8.9L-10.4 -9.2L-9.7 -9.2L-8.7 -8.8L-7.7 -8.3L-7.3 -7.9L-7.4 -7.8L-6.4 -8.7L-7.4 -9.6L-9 -10.3L-9 -10.4L-8.3 -10.4L-7.2 -9.9L-6.1 -9.0L-6.2 -8.8L-4.8 -9.7L-5 -9.7L-5.5 -10.2L-6.8 -11.1L-6.8 -11.3L-6.5 -11.3L-5.6 -10.8L-4.7 -10.0L-4.8 -9.7L-3.2 -10.6L-4.9 -11.3L-6.4 -11.4L-8.1 -10.9L-8.7 -10.6L-9.6 -10.1L-10 -9.7L-10.8 -8.8L-11.3 -8.1L-11.6 -7.1L-11.5 -6.6L-10.6 -5.5L-10.8 -4.7ZM-7.7 8.0L-7.8 7.7L-7.6 7.4L-6.7 5.7L-5.1 3.2L-4.9 3.3L-4.8 3.5L-6.8 6.7L-7.4 8.0L-7.7 8.0L-7.3 8.5L-6.9 8.6L-6.4 8.6L-6.6 8.4L-5.8 7.4L-5.1 6.3L-4.1 3.7L-3.6 3.5L-3.9 3.5L-3.7 3.4L-3.9 3.1L-4.3 2.9L-4.9 2.8L-5 2.9L-4.9 3.1L-5.2 2.9L-6.4 3.8L-7.1 4.8L-7.6 5.9L-7.9 6.8L-7.9 7.4L-7.8 7.7L-7.7 8.0ZM-6.2 8.6L-4.8 7.8L-4.2 7.3L-4.4 7.4L-4.5 7.3L-3.5 5.6L-3.3 4.7L-3.7 3.8L-4.8 6.6L-5.6 7.9ZM-7.3 2.1L-7.1 3.3L-6.8 3.6L-6.2 3.0L-6.2 2.5L-5.8 2.0L-4.5 1.6L-5.7 0.5L-6.3 0.6L-7.1 1.3ZM-8.6 -2.3L-8.3 -0.2L-7.8 1.1L-7.5 1.4L-6.8 0.6L-5.9 0.2L-7.1 -2.0L-7.3 -3.2L-7.4 -4.5L-7.3 -5.5L-6.9 -6.6L-5.7 -8.6L-7 -7.5L-8 -6.3L-8.6 -4.2ZM-9.8 -0.6L-9.5 1.2L-9.1 2.1L-7.3 4.1L-7.1 3.9L-7.6 2.9L-7.6 1.8L-8.5 0.2L-8.9 -1.4L-8.9 -3.7L-8.4 -5.8L-9 -4.8L-9.8 -2.7ZM-10.5 0.3L-10.1 1.8L-9.5 2.8L-8.7 3.7L-7.5 4.5L-7.4 4.3L-9.1 2.6L-9.8 1.3L-10.1 -0.5L-9.9 -2.9L-10.4 -1.3ZM-13.4 -0.5L-13.2 0.1L-12.9 0.7L-12.4 1.4L-11.6 2.3L-12.1 3.7L-12.2 4.9L-10.3 2.8L-10.9 1.8L-11 1.4L-12.8 0.7L-13 0.3L-12.8 0.3L-10.8 0.9L-10.9 0.1L-10.8 -1.2L-11.5 -1.6L-12.8 -1.7L-13.2 -1.6L-13.4 -1.3ZM-12 5.5L-11.6 5.9L-11.1 6.1L-10.2 5.8L-9.7 5.4L-9.7 5.3L-10 5.5L-10.3 5.3L-10.3 5.1L-9.7 3.8L-9.7 3.5L-9.5 3.5L-9.8 3.1L-10.8 3.9L-11.8 5.2L-12 5.2L-12.1 5.0ZM-11.3 -2.6L-11.1 -2.3L-11 -1.9L-10.8 -1.8L-10.2 -3.4L-10.8 -3.7L-11.2 -3.6L-11.5 -3.2ZM3.8 -6.8L4 -7.9L4.6 -8.8L4.9 -9.0L5.6 -9.1L6.6 -8.8L7 -8.5L7.5 -7.8L7.8 -7.6L8.5 -6.4L8.5 -6.1L8.9 -5.4L8.9 -4.6L8.7 -4.0L8.2 -3.4L7.7 -3.0L7 -3.0L6.1 -3.3L5.2 -4.0L4.4 -4.9L4.1 -5.6ZM5.5 -6.0L6.4 -4.8L6.7 -4.7L7 -4.8L7 -5.4L5.9 -7.1L5.5 -7.3L5.2 -7.2L5.2 -6.8ZM-0.1 -12.9L-1 -12.9L-1 -16.1L2.9 -16.1L2.9 -12.9L1.9 -12.9L1.9 -15.4L1.4 -15.4L1.4 -12.9L0.5 -12.9L0.4 -15.4L-0 -15.4ZM6.1 -16.1L7.1 -16.1L7.1 -12.9L4.7 -12.9L4.6 -16.1L5.6 -16.1L5.6 -13.6L6.1 -13.6ZM9.1 -14.1L10.1 -14.1L10.1 -12.9L7.7 -12.9L7.7 -16.1L10.1 -16.1L10.1 -14.9L9.2 -14.9L9.1 -15.4L8.6 -15.4L8.6 -13.6L9.1 -13.6ZM-1.9 -17.0L-2 -19.3L-0.7 -19.3L-0.2 -18.8L-0.2 -17.0ZM-0.9 -17.5L-0.9 -18.8L-1.3 -18.8L-1.3 -17.5ZM1.9 -17.5L1.9 -17.0L0.2 -17.0L0.2 -19.3L2 -19.3L1.9 -18.8L0.9 -18.8L0.9 -18.4L2 -18.4L2 -17.9L0.9 -17.9L0.9 -17.5ZM3.1 -17.0L2.4 -17.0L2.4 -19.3L5.2 -19.3L5.2 -17.0L4.5 -17.0L4.5 -18.8L4.2 -18.8L4.1 -17.0L3.4 -17.0L3.4 -18.8L3.1 -18.8ZM6.3 -17.0L5.6 -17.0L5.7 -19.3L6.3 -19.3ZM6.8 -17.0L6.7 -19.3L8.5 -19.3L8.5 -17.0L7.8 -17.0L7.8 -17.9L7.4 -17.9L7.4 -17.0ZM7.8 -18.4L7.8 -18.8L7.4 -18.8L7.4 -18.4Z","engrane":"M-30.1 2.8L-30.3 2.4L-30.3 -2.6L-30.1 -2.9L-27.3 -4.1L-27.1 -4.3L-26.5 -7.1L-25.6 -9.7L-25.7 -10.1L-27.5 -12.5L-27.5 -12.8L-27.5 -13.0L-24.9 -17.4L-24.6 -17.5L-21.6 -17.2L-21.3 -17.3L-19.4 -19.4L-17.3 -21.2L-17.2 -21.6L-17.5 -24.6L-17.4 -24.9L-12.8 -27.5L-12.5 -27.4L-9.9 -25.6L-6.7 -26.6L-6.7 -25.5L-6.4 -23.9L-6.5 -23.4L-6.9 -22.8L-7 -22.4L-6.8 -22.0L-6.3 -21.8L-3 -22.5L-0 -22.6L3 -22.5L6.1 -21.8L6.5 -21.8L6.8 -22.1L7 -22.4L6.9 -22.8L6.5 -23.4L6.4 -23.9L6.6 -25.2L6.7 -26.6L9.9 -25.6L12.7 -27.5L13 -27.5L17.3 -25.0L17.4 -24.9L17.5 -24.6L17.2 -21.6L17.4 -21.2L19.4 -19.4L21.3 -17.3L21.6 -17.2L24.6 -17.5L24.9 -17.4L25 -17.3L27.5 -12.9L27.5 -12.5L25.7 -10.1L25.6 -9.8L26.5 -7.1L27.1 -4.4L27.3 -4.1L30.1 -2.9L30.3 -2.5L30.2 2.7L30 2.9L27.3 4.1L27 4.4L26.5 7.1L25.6 9.8L25.7 10.1L27.5 12.5L27.5 12.9L25 17.3L24.6 17.5L21.6 17.2L21.2 17.3L19.4 19.4L17.3 21.3L17.2 21.6L17.5 24.6L17.4 24.9L13 27.5L12.8 27.5L12.5 27.5L10.1 25.7L9.8 25.6L7.1 26.5L4.4 27.0L4.1 27.3L2.9 30.1L2.5 30.3L-2.7 30.2L-2.9 30.0L-4.1 27.3L-4.4 27.0L-7.1 26.5L-9.8 25.6L-10.1 25.7L-12.5 27.5L-12.9 27.5L-17.3 25.0L-17.5 24.6L-17.2 21.6L-17.3 21.2L-19.4 19.4L-21.3 17.3L-21.6 17.2L-24.6 17.5L-24.9 17.4L-27.5 13.0L-27.5 12.8L-27.5 12.5L-25.7 10.1L-25.6 9.7L-26.5 7.1L-27.1 4.3L-27.3 4.1ZM21.4 -0.7L21.2 -2.8L20.8 -4.9L20.3 -6.9L19.5 -8.8L18.5 -10.7L17.4 -12.5L16.1 -14.1L14.6 -15.6L13 -17.0L11.3 -18.2L9.5 -19.2L7.5 -20.0L5.5 -20.7L3.5 -21.1L1.4 -21.4L-0.7 -21.4L-2.8 -21.2L-4.9 -20.8L-6.9 -20.3L-8.8 -19.5L-10.7 -18.5L-12.5 -17.4L-14.1 -16.1L-15.6 -14.6L-17 -13.0L-18.2 -11.3L-19.2 -9.5L-20 -7.5L-20.7 -5.5L-21.1 -3.5L-21.4 -1.4L-21.4 0.7L-21.2 2.8L-20.8 4.9L-20.3 6.9L-19.5 8.8L-18.5 10.7L-17.4 12.5L-16.1 14.1L-14.6 15.6L-13 17.0L-11.3 18.2L-9.5 19.2L-7.5 20.0L-5.5 20.7L-3.5 21.1L-1.4 21.4L0.7 21.4L2.8 21.2L4.9 20.8L6.9 20.3L8.8 19.5L10.7 18.5L12.5 17.4L14.1 16.1L15.6 14.6L17 13.0L18.2 11.3L19.2 9.5L20 7.5L20.7 5.5L21.1 3.5L21.4 1.4Z","chip":"M-26.6 16.1L-26.6 10.9L-29.4 10.9L-29.7 10.8L-29.8 10.5L-29.8 7.5L-29.7 7.2L-29.4 7.1L-26.6 7.1L-26.6 1.9L-29.4 1.9L-29.7 1.8L-29.8 1.5L-29.8 -1.5L-29.7 -1.8L-29.4 -1.9L-26.6 -1.9L-26.6 -7.1L-29.4 -7.1L-29.7 -7.2L-29.8 -7.5L-29.8 -10.5L-29.7 -10.8L-29.4 -10.9L-26.6 -10.9L-26.6 -16.1L-29.4 -16.1L-29.7 -16.2L-29.8 -16.5L-29.8 -19.5L-29.7 -19.8L-29.4 -19.9L-26.6 -19.9L-26.6 -25.2L-26.4 -25.8L-26 -26.3L-25.6 -26.5L-25.1 -26.6L-6.7 -26.6L-6.7 -25.5L-6.4 -23.9L-6.5 -23.4L-6.9 -22.8L-7 -22.4L-6.8 -22.0L-6.3 -21.8L-3 -22.5L-0 -22.6L3 -22.5L6.1 -21.8L6.5 -21.8L6.8 -22.1L7 -22.4L6.9 -22.8L6.5 -23.4L6.4 -23.9L6.6 -25.2L6.7 -26.6L25.1 -26.6L25.8 -26.4L26.3 -26.0L26.5 -25.7L26.6 -25.2L26.6 -19.9L29.4 -19.9L29.7 -19.8L29.8 -19.5L29.8 -16.5L29.7 -16.2L29.4 -16.1L26.6 -16.1L26.6 -10.9L29.4 -10.9L29.7 -10.8L29.8 -10.5L29.8 -7.5L29.7 -7.2L29.4 -7.1L26.6 -7.1L26.6 -1.9L29.4 -1.9L29.7 -1.8L29.8 -1.5L29.8 1.5L29.7 1.8L29.4 1.9L26.6 1.9L26.6 7.1L29.4 7.1L29.7 7.2L29.8 7.5L29.8 10.5L29.7 10.8L29.4 10.9L26.6 10.9L26.6 16.1L29.4 16.1L29.7 16.2L29.8 16.5L29.8 19.5L29.7 19.8L29.4 19.9L26.6 19.9L26.6 25.2L26.4 25.8L26 26.3L25.6 26.5L25.1 26.6L-25.4 26.6L-25.8 26.4L-26.2 26.1L-26.4 25.8L-26.6 25.4L-26.6 19.9L-29.4 19.9L-29.7 19.8L-29.8 19.5L-29.8 16.5L-29.7 16.2L-29.4 16.1ZM21.4 -0.7L21.2 -2.8L20.8 -4.9L20.3 -6.9L19.5 -8.8L18.5 -10.7L17.4 -12.5L16.1 -14.1L14.6 -15.6L13 -17.0L11.3 -18.2L9.5 -19.2L7.5 -20.0L5.5 -20.7L3.5 -21.1L1.4 -21.4L-0.7 -21.4L-2.8 -21.2L-4.9 -20.8L-6.9 -20.3L-8.8 -19.5L-10.7 -18.5L-12.5 -17.4L-14.1 -16.1L-15.6 -14.6L-17 -13.0L-18.2 -11.3L-19.2 -9.5L-20 -7.5L-20.7 -5.5L-21.1 -3.5L-21.4 -1.4L-21.4 0.7L-21.2 2.8L-20.8 4.9L-20.3 6.9L-19.5 8.8L-18.5 10.7L-17.4 12.5L-16.1 14.1L-14.6 15.6L-13 17.0L-11.3 18.2L-9.5 19.2L-7.5 20.0L-5.5 20.7L-3.5 21.1L-1.4 21.4L0.7 21.4L2.8 21.2L4.9 20.8L6.9 20.3L8.8 19.5L10.7 18.5L12.5 17.4L14.1 16.1L15.6 14.6L17 13.0L18.2 11.3L19.2 9.5L20 7.5L20.7 5.5L21.1 3.5L21.4 1.4Z","tuerca":"M26.3 -15.6L26.6 -15.2L26.7 -14.7L26.7 14.7L26.6 15.3L26.1 15.8L0.6 30.5L-0.1 30.6L-0.6 30.5L-26.1 15.8L-26.5 15.4L-26.7 14.7L-26.7 -14.7L-26.5 -15.4L-26.1 -15.8L-6.6 -27.0L-6.7 -25.5L-6.4 -23.9L-6.5 -23.4L-6.9 -22.8L-7 -22.5L-6.9 -22.1L-6.5 -21.8L-6.1 -21.8L-3 -22.5L-0 -22.6L3 -22.5L6.1 -21.8L6.5 -21.8L6.8 -22.1L7 -22.4L6.9 -22.8L6.5 -23.4L6.4 -23.9L6.7 -25.7L6.6 -27.0ZM21.4 -0.7L21.2 -2.8L20.8 -4.9L20.3 -6.9L19.5 -8.8L18.5 -10.7L17.4 -12.5L16.1 -14.1L14.6 -15.6L13 -17.0L11.3 -18.2L9.5 -19.2L7.5 -20.0L5.5 -20.7L3.5 -21.1L1.4 -21.4L-0.7 -21.4L-2.8 -21.2L-4.9 -20.8L-6.9 -20.3L-8.8 -19.5L-10.7 -18.5L-12.5 -17.4L-14.1 -16.1L-15.6 -14.6L-17 -13.0L-18.2 -11.3L-19.2 -9.5L-20 -7.5L-20.7 -5.5L-21.1 -3.5L-21.4 -1.4L-21.4 0.7L-21.2 2.8L-20.8 4.9L-20.3 6.9L-19.5 8.8L-18.5 10.7L-17.4 12.5L-16.1 14.1L-14.6 15.6L-13 17.0L-11.3 18.2L-9.5 19.2L-7.5 20.0L-5.5 20.7L-3.5 21.1L-1.4 21.4L0.7 21.4L2.8 21.2L4.9 20.8L6.9 20.3L8.8 19.5L10.7 18.5L12.5 17.4L14.1 16.1L15.6 14.6L17 13.0L18.2 11.3L19.2 9.5L20 7.5L20.7 5.5L21.1 3.5L21.4 1.4Z"};
let P3 = { o: {}, l: [], tint: {}, puesto: '', fil: {} }, jobs = [];      // jobs: un pedido por premio impreso que alguien ganó
const tintsOn = () => Object.keys(TINTS).filter(k => P3.tint[k]), tn = k => TINTS[k]?.[0] || 'Sin color', okTint = k => typeof k === 'string' && !!TINTS[k];
const guessMake = n => /robot/i.test(n) ? 'flexi' : /deluxe|especial/i.test(n) ? 'deluxe' : '';
function compute3(m, rst, inv) {
  P3 = { o: {}, l: [], tint: {}, puesto: '', fil: {} }; m = obj(m);
  for (const k in TINTS) { const e = latest(obj(m.c)[k], 0); P3.tint[k] = e ? e.v === true : !!TINTS[k][2]; }
  { const e = latest(m.puesto, 0); if (e && okTint(e.v)) P3.puesto = e.v; }
  for (const id in obj(m.o)) { const e = latest(m.o[id], rst), v = obj(e?.v); if (e) P3.o[id] = { f: SHAPES[v.f] ? v.f : '', a: okTint(v.a) ? v.a : '', b: okTint(v.b) ? v.b : '', h: v.h === true, d: v.d === true, s: /^[abx]{1,2}$/.test(v.s) ? v.s : '', by: e.by, at: e.at }; }
  for (const k in TINTS) { const e = latest(obj(m.f)[k], 0), v = obj(e?.v), has = e && typeof v.g === 'number'; if (has || TINTS[k][3]) P3.fil[k] = { g: has ? Math.max(0, v.g) : TINTS[k][3], t: has ? num(v.t) : 0, used: 0, wait: 0, by: has ? e.by : '', at: has ? e.at : 0 }; }
  for (const id in obj(m.l)) { const v = obj(latest(m.l[id], 0)?.v), f = P3.fil[v.c]; if (f && ['on', 'ok'].includes(v.s) && num(v.t) > f.t && Array.isArray(v.i)) f.used += grams(v.i.map(x => ({ t: String(x).split('~').pop() }))); }
  for (const e of looseLog(inv)) if (P3.fil[e.c] && num(e.f) > 0 && num(e.t) > P3.fil[e.c].t) P3.fil[e.c].used += e.f;      // lo impreso sin pedido que se anotó en Inventario
  const st = {};
  for (const id in obj(m.l)) { const e = latest(m.l[id], rst), v = obj(e?.v); if (!e || !okTint(v.c) || !Array.isArray(v.i)) continue; const l = { id, c: v.c, i: v.i.map(String), t: num(v.t), m: num(v.m), s: ['on', 'ok'].includes(v.s) ? v.s : 'no', x: Array.isArray(v.x) ? v.x.map(String) : [], by: e.by, at: e.at }; P3.l.push(l); for (const p of l.i) if (l.s === 'ok' && !l.x.includes(p)) st[p] = 'ok'; else if (l.s === 'on' && st[p] !== 'ok') st[p] = 'on'; }
  P3.l.sort((a, b) => a.t - b.t); jobs = [];
  const add = (s, k, make, n, over, since) => {
    const id = s.id + '~' + k, o = P3.o[id] || null; if (over) return;
    const parts = make === 'deluxe' ? [['a', o?.a, (o?.f || 'engrane') + 'a'], ['b', o?.b, (o?.f || 'engrane') + 'b']] : [['x', o?.a, make]], set = !!o && parts.every(p => p[1]) && (make !== 'deluxe' || !!o.f);
    const ps = parts.map(([w, c, t]) => ({ id: `${id}~${w}`, c, t, st: o?.h || o?.s.includes(w) && set ? 'ok' : !set ? '' : st[`${id}~${w}~${c}~${t}`] || 'q' }));      // la pieza guarda color y forma: si cambian el pedido, lo ya impreso no cuenta
    jobs.push({ id, s, k, make, n, o, set, ps, st: !set && !o?.h ? 'no' : ps.every(p => p.st === 'ok') ? 'ok' : ps.some(p => p.st === 'on') ? 'on' : 'q', since });
  };
  for (const s of students) {
    for (const p of prizes) if (p.im && s.total >= p.at) add(s, p.k, p.im, p.n, s.prizes[p.k]?.on);
    const n = Math.ceil(COMPS.filter(c => master(s, c)).length / 4); for (let i = 1; i <= n; i++) add(s, 'base' + i, 'base', 'Base de trofeos' + (n > 1 ? ` ${i}` : ''), P3.o[`${s.id}~base${i}`]?.d);
  }
  for (const j of jobs) for (const p of j.ps) if (p.st === 'q' && P3.fil[p.c]) P3.fil[p.c].wait += PIECES[p.t][2];
}
const PURGE = 1;      // gramos que se pierden al partir cada placa (estimación)
function grams(l) { const n = l.filter(p => PIECES[p.t]); return n.length ? PURGE + n.reduce((a, p) => a + PIECES[p.t][2], 0) : 0; }
const left3 = c => P3.fil[c] ? Math.max(0, P3.fil[c].g - P3.fil[c].used) : null, free3 = c => P3.fil[c] ? left3(c) - P3.fil[c].wait : null;      // lo que queda y lo que queda sin comprometer
const LOW = 80, gr = n => n >= 1000 ? `${String(+(n / 1000).toFixed(2)).replace('.', ',')} kg` : `${Math.max(0, Math.floor(n))} g`;
const level = c => { const f = free3(c); return f === null ? 'x' : f < 7 ? 'no' : f < LOW ? 'low' : 'ok'; };
const pid = p => `${p.id}~${p.c}~${p.t}`, jobOf = (s, k) => jobs.find(j => j.s.id === s && j.k === k);
const setOrder = (id, v) => putConf('impresion', [[['o', id], { f: v.f || '', a: v.a || '', b: v.b || '', h: !!v.h, d: !!v.d, s: v.s || '' }]]);
const setPlate = (l, v) => putConf('impresion', [[['l', l.id], { c: l.c, i: l.i, t: l.t, m: l.m, s: l.s, x: l.x || [], ...v }]]);
const hmin = n => { n = Math.max(1, Math.round(n)); return n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`; };
const mount = l => l.length ? BASE_MIN + l.reduce((a, p) => a + PIECES[p.t][1], 0) : 0, room = l => l.reduce((a, p) => a + 1 / PIECES[p.t][3], 0), gram = grams;
/* Placas de un solo color. Primero va el color que ya está puesto y después el que tiene más piezas, así cada filamento se carga una sola vez. */
function plates() {
  const q = jobs.filter(j => j.set).sort((a, b) => a.o.at - b.o.at).flatMap(j => j.ps.filter(p => p.st === 'q')), g = {}; q.forEach(p => (g[p.c] ??= []).push(p));
  const cs = Object.keys(g).sort((a, b) => (b === P3.puesto) - (a === P3.puesto) || g[b].length - g[a].length || (a < b ? -1 : 1)), out = [];
  for (const c of cs) { let cur = []; for (const p of g[c]) { if (room([...cur, p]) > 1.001) { out.push({ c, l: cur }); cur = []; } cur.push(p); } if (cur.length) out.push({ c, l: cur }); }
  return out;
}
function costs(pl) {      // todo junto contra imprimir cada pedido apenas se pide
  let c = P3.puesto, sw = 0, t = 0; for (const p of pl) { if (c && p.c !== c) sw++; c = p.c; t += mount(p.l); }
  let c2 = P3.puesto, sw2 = 0, t2 = 0, n2 = 0; for (const j of jobs.filter(j => j.set).sort((a, b) => a.o.at - b.o.at)) { const g = {}; j.ps.filter(p => p.st === 'q').forEach(p => (g[p.c] ??= []).push(p)); for (const k of Object.keys(g).sort((a, b) => (b === c2) - (a === c2))) { if (c2 && k !== c2) sw2++; c2 = k; n2++; t2 += mount(g[k]); } }
  return { t: t + SWAP_MIN * (pl.length + sw), sw, n: pl.length, t2: t2 + SWAP_MIN * (n2 + sw2), sw2, n2, g: pl.reduce((a, p) => a + gram(p.l), 0) };
}
const TIMES = [['clase', 'Hasta que termine la clase'], ['30', '30 min'], ['60', '1 hora'], ['120', '2 horas'], ['0', 'Sin límite']];
function windowMin() {      // minutos disponibles, o null si no hay límite
  if (ui.tm && ui.tm !== 'clase') return +ui.tm || null; const t = today(), l = sched[t.day].l; if (!t.camp || !l.length) return null;
  const left = Math.max(...l.map(b => b.b)) - mins(); return left > 0 ? left : null;
}
function advise(pl) {      // qué conviene poner ahora: la primera placa, recortada a lo que alcanza a salir
  if (!pl.length) return null; const w = windowMin(); let best = null;
  for (const p of pl) { let l = p.l; if (w) { l = []; for (const x of p.l) if (mount([...l, x]) <= w) l.push(x); } if (!l.length) continue; const each = mount(l) / l.length, full = room(l), v = l.length * (p.c === P3.puesto || !P3.puesto ? 1.25 : 1); if (!best || v > best.v) best = { c: p.c, l, v, each, full, cut: l.length < p.l.length }; }
  if (!best) return { no: 'time', w }; best.w = w; best.wait = best.l.length < 3 && best.full < .25; return best;
}
const sw = (c, n = '') => `<i class="sw" style="background:${TINTS[c]?.[1] || 'transparent'}"></i>${n}`;
const shortG = (l, c) => left3(c) !== null && gram(l) > left3(c) ? ` <b class="flag">Ojo: usa ${Math.ceil(gram(l))} g y quedan unos ${gr(left3(c))}.</b>` : '';
const files = l => { const g = {}; l.forEach(p => { g[p.t] = (g[p.t] || 0) + 1; }); return `<ul class="fl">${Object.entries(g).map(([t, n]) => `<li><b>${n} ×</b> ${PIECES[t][0]}</li>`).join('')}</ul>`; };
const pcs = n => n === 1 ? '1 pieza' : `${n} piezas`;
const light = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .55 + 255 * .45).toString(16).padStart(2, '0')).join('');
function art(make, f, a, b) {      // dibujo del pedido con sus colores
  const h = c => TINTS[c]?.[1] || '#ffffff', K = 'stroke="#26222b" stroke-width=".9" stroke-linejoin="round"', none = c => c ? '' : ' stroke-dasharray="2 2"';
  if (make === 'deluxe') { const s = KEYART[f || 'engrane']; return `<svg class="art" viewBox="-39 -47 78 80" role="img" aria-label="Marco ${SHAPES[f || 'engrane'].toLowerCase()}: arriba ${tn(a)}, abajo ${tn(b)}"><path d="${s}" fill="${h(b)}" ${K}${none(b)} fill-rule="evenodd" transform="translate(4 2.6)"/><path d="${KEYART.P}" fill="#d9b487" ${K} fill-rule="evenodd"/><path d="${KEYART.G}" fill="#4a2a10" fill-rule="evenodd"/><circle cy="-35" r="8.4" fill="none" stroke="#26222b" stroke-width="3.4"/><circle cy="-35" r="8.4" fill="none" stroke="#dcd8ce" stroke-width="1.8"/><path d="${s}" fill="${h(a)}" ${K}${none(a)} fill-rule="evenodd"/></svg>`; }
  const k = 'stroke="#26222b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"', c = h(a), l = light(c), R = (x, y, w, q, r, z = c) => `<rect x="${x}" y="${y}" width="${w}" height="${q}" rx="${r}" fill="${z}" ${k}/>`;
  if (make === 'base') return `<svg class="art" viewBox="-80 -78 160 100" role="img" aria-label="Base de trofeos: ${tn(a)}">${[-54, -18, 18, 54].map(x => `<path transform="translate(${x} 0)" d="M-12-58h24v18q0 12-9 15v11h7v14h-20v-14h7v-11q-9-3-9-15z" fill="#d9b487" ${k}/>`).join('')}${R(-75, -4, 150, 22, 4)}<text y="12" text-anchor="middle" font-size="12" font-weight="800" fill="${['blanco', 'amarillo', 'naranjo', 'celeste'].includes(a) || !a ? '#26222b' : '#fff'}">Mis Maestrías</text></svg>`;
  const arm = (x, g) => `<g transform="translate(${x} -108) rotate(${g})"><path d="M-14-46v-22q0-5 5-5h4v11q0 5 5 5t5-5v-11h4q5 0 5 5v22q0 6-6 6h-16q-6 0-6-6z" fill="${c}" ${k}/>${R(-10, -44, 20, 40, 5)}${R(-12.5, -14, 25, 27, 8)}</g>`, leg = x => `${R(x - 10, -44, 20, 30, 5)}${R(x - 18, -22, 36, 24, 9)}`;
  return `<svg class="art" viewBox="-88 -200 176 210" role="img" aria-label="Flexirobot: ${tn(a)}">${leg(-20.5)}${leg(20.5)}${R(-11, -136, 22, 18, 2, l)}${arm(-56, -7)}${arm(56, 7)}${R(-42, -124, 84, 72, 12)}<path d="M-20-101h40" ${k}/>${R(-35, -72, 29, 30, 8, l)}${R(6, -72, 29, 30, 8, l)}${R(-40, -190, 80, 58, 15)}<path d="M-19-172l9 9-9 9-9-9z" fill="#26222b" ${k}/><rect x="11" y="-171" width="16" height="16" rx="1.5" fill="#26222b" ${k}/><path d="M-8-147q8 7 16 0" fill="none" ${k}/></svg>`;
}
const colorsOf = j => j.o?.h ? 'Ya estaba impreso' : !j.set ? 'Falta elegir colores' : j.make === 'deluxe' ? `${SHAPES[j.o.f]}: ${sw(j.o.a, tn(j.o.a))} arriba, ${sw(j.o.b, tn(j.o.b))} abajo` : sw(j.o.a, tn(j.o.a));
const J3 = { no: 'Elegir colores', q: 'En cola', on: 'Imprimiendo', ok: 'Listo para entregar' };
const jobBtn = (j, long) => `<button class="btn${j.st === 'no' ? '' : ' alt'} jb" data-a="color" data-s="${esc(j.s.id)}" data-k="${esc(j.k)}" ${off()}>${j.st === 'no' ? 'Elegir colores' : 'Cambiar'}</button>`;
const jobRow = j => `<div class="job j-${j.st}">${art(j.make, j.o?.f, j.o?.a, j.o?.b)}<span><b>${esc(j.s.name)}</b><small>${esc(j.n)}</small><small>${colorsOf(j)}</small></span><div>${jobBtn(j)}${j.st === 'ok' ? `<button class="btn" data-a="hand" data-s="${esc(j.s.id)}" data-k="${esc(j.k)}" ${off()}>Entregado</button>` : ''}</div></div>`;
function v3D() {
  const w = off(), pl = plates(), ad = advise(pl), on = P3.l.filter(l => l.s === 'on'), c = pl.length ? costs(pl) : null, by = s => jobs.filter(j => j.st === s), n = pl.reduce((a, p) => a + p.l.length, 0); let top;
  const start = (l, col, main) => `<button class="btn${main ? '' : ' alt'}" data-a="plate" data-s="${esc(l.map(pid).join('|'))}" data-k="${col}" ${w}>Partir esta placa</button>`;
  if (on.length) top = on.map(l => { const end = l.t + l.m * 6e4, left = (end - now()) / 6e4, ps = l.i.map(x => ({ t: x.split('~').pop() })).filter(p => PIECES[p.t]); return `<div class="now3"><h2>${sw(l.c)}Imprimiendo en ${tn(l.c).toLowerCase()}</h2><p>${pcs(l.i.length)}. ${left > 0 ? `Termina cerca de las <b>${hm(end)}</b>, en ${hmin(left)}.` : `Debería estar lista desde las <b>${hm(end)}</b>.`} La partió ${esc(l.by)}.</p>${files(ps)}<div class="acts"><button class="btn" data-a="done3" data-s="${l.id}" ${w}>Terminó</button><button class="btn alt" data-a="stop3" data-s="${l.id}" ${w}>Cancelar</button></div></div>`; }).join('');
  else if (!ad) top = `<div class="empty">${jobs.length ? 'No hay piezas en cola.' : 'Cuando alguien gane un premio impreso, aparece aquí para elegir sus colores.'}</div>`;
  else if (ad.no) top = `<div class="now3 wait"><h2>No alcanza a salir ninguna pieza</h2><p>Quedan ${hmin(ad.w)}. Parte una placa cuando puedan dejar la impresora trabajando.</p></div>`;
  else top = `<div class="now3${ad.wait ? ' wait' : ''}"><h2>${ad.wait ? 'Mejor esperar a juntar más' : `${sw(ad.c)}Conviene partir la placa de color ${tn(ad.c).toLowerCase()}`}</h2><p>${ad.wait ? `Por ahora lo mejor es una placa de color ${tn(ad.c).toLowerCase()} con ${pcs(ad.l.length)}: ${hmin(mount(ad.l))}, o ${hmin(ad.each)} por pieza. Con la placa más llena, cada una sale más rápido.` : `${pcs(ad.l.length)} en ${hmin(mount(ad.l))}, unos ${hmin(ad.each)} por pieza. Lista cerca de las <b>${hm(now() + mount(ad.l) * 6e4)}</b>.${ad.cut ? ` Va recortada para salir en los ${hmin(ad.w)} que quedan.` : ''}`}${P3.puesto && ad.c !== P3.puesto ? ` Hay que cambiar el filamento: está puesto el ${tn(P3.puesto).toLowerCase()}.` : P3.puesto ? ' Es el color que ya está puesto.' : ''}${shortG(ad.l, ad.c)}</p>${files(ad.l)}<div class="acts">${start(ad.l, ad.c, !ad.wait)}</div></div>`;
  const setts = `<div class="set3"><label class="f">Filamento puesto<select data-c="puesto" ${w}><option value="">Sin indicar</option>${[...new Set([...tintsOn(), ...(P3.puesto ? [P3.puesto] : [])])].map(k => `<option value="${k}" ${k === P3.puesto ? 'selected' : ''}>${tn(k)}</option>`).join('')}</select></label><label class="f">Tiempo disponible<select data-c="tm">${TIMES.map(([k, t]) => `<option value="${k}" ${(ui.tm || 'clase') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>`;
  const plan = pl.length ? `<div class="sec"><h2>Si lo dejan para el final del día</h2><p>${c.n === 1 ? '1 placa' : `${c.n} placas`}, ${c.sw === 1 ? '1 cambio' : `${c.sw} cambios`} de filamento y unas <b>${hmin(c.t)}</b> en total, con ${Math.ceil(c.g)} g.${c.t2 - c.t > 9 ? ` Imprimir cada pedido por separado tomaría ${hmin(c.t2)}, con ${c.n2} placas y ${c.sw2} cambios.` : ''}</p><ol class="pls">${pl.map((p, i) => `<li><h3>${sw(p.c)}Placa ${i + 1}: ${tn(p.c)}</h3><p>${pcs(p.l.length)}, ${hmin(mount(p.l))}, ${Math.ceil(gram(p.l))} g. Ocupa ${Math.min(100, Math.round(room(p.l) * 100))}% de la placa.${shortG(p.l, p.c)}</p>${files(p.l)}${on.length ? '' : start(p.l, p.c)}</li>`).join('')}</ol><p class="mut sm">Tiempos del laminador para la Bambu Lab P1S, con ${SWAP_MIN} min por cada placa o cambio de filamento.</p></div>` : '';
  const G = [['no', 'Falta elegir colores'], ['ok', 'Listos para entregar'], ['on', 'Imprimiendo'], ['q', 'En cola']].map(([k, t]) => { const l = by(k); return l.length ? `<div class="sec"><h2>${t} (${l.length})</h2><div class="jobs">${l.map(jobRow).join('')}</div></div>` : ''; });
  return `${top}${setts}${G[0]}${G[1]}${filBox(w)}${plan}${G[2]}${G[3]}`;
}
const LV = { ok: '', low: 'Queda poco', no: 'No alcanza', x: '' };
function filBox(w) {      // cuánto queda de cada color y cuál conviene ofrecer
  const cs = tintsOn(), known = cs.filter(c => P3.fil[c]).sort((a, b) => free3(b) - free3(a)), good = known.filter(c => level(c) === 'ok'), top = good.filter(c => free3(c) >= free3(good[0]) * .5), care = known.filter(c => level(c) === 'low'), out = known.filter(c => level(c) === 'no'), nm = l => list(l.map(c => tn(c).toLowerCase()));
  return `<div class="sec"><h2>Filamento que queda</h2><p>${top.length ? `Conviene ofrecer primero: <b>${nm(top)}</b>.` : known.length ? 'No queda mucho de ningún color.' : ''}${care.length ? ` Queda poco de ${nm(care)}.` : ''}${out.length ? ` Ya no alcanza de ${nm(out)}.` : ''}</p><div class="fils">${cs.map(c => { const f = P3.fil[c], l = left3(c), fr = free3(c); return `<div class="fil f-${level(c)}"><div><b>${sw(c, tn(c))}</b><strong>${f ? gr(l) : 'Sin dato'}</strong></div>${f ? `<div class="fb" role="img" aria-label="Queda ${Math.round(l / Math.max(1, f.g) * 100)}% de lo anotado"><i style="width:${Math.max(0, Math.min(100, fr / Math.max(1, f.g) * 100))}%;background:${TINTS[c][1]}"></i><i class="wt" style="width:${Math.min(100, Math.min(l, f.wait) / Math.max(1, f.g) * 100)}%;background:${TINTS[c][1]}"></i></div><small>${f.wait ? `${Math.ceil(f.wait)} g son para pedidos en cola. ` : ''}${fr >= 7 ? `Alcanza para unos ${Math.floor(fr / PIECES.flexi[2])} flexirobots o ${Math.floor(fr / 3.1)} mitades de llavero.` : fr < 0 ? `Faltan ${Math.ceil(-fr)} g para lo que está en cola.` : 'No alcanza para otro premio.'}</small>` : '<small>Anota cuánto hay para llevar la cuenta.</small>'}<button class="btn alt jb" data-a="fil" data-k="${c}" ${w}>Ajustar</button></div>`; }).join('')}</div><p class="mut sm">Es aproximado: descuenta las placas que parten desde la app. Lo que impriman aparte, como los demos, hay que descontarlo con Ajustar.</p></div>`;
}
const filDlg = d => { const f = P3.fil[d.c]; return `<h2 id="dlgt">Filamento ${tn(d.c).toLowerCase()}</h2><p>${f ? `Según la cuenta, quedan unos <b>${gr(left3(d.c))}</b>.${f.at ? ` Último ajuste: ${esc(f.by)}, ${when({ at: f.at })}.` : ''}` : 'Todavía no hay un dato de este color.'}</p>
  <form id="filset"><label class="f">Hay en total, en gramos<span class="addf"><input type="number" id="filg" min="0" max="20000" step="1" inputmode="numeric" placeholder="${f ? Math.floor(left3(d.c)) : 1000}"><button class="btn">Guardar</button></span></label></form>${f ? `<form id="filout"><label class="f">O descuenta algo impreso aparte, en gramos<span class="addf"><input type="number" id="filo" min="1" max="20000" step="1" inputmode="numeric" placeholder="120"><button class="btn">Descontar</button></span></label></form>` : ''}<p class="mut sm">Si pesan el rollo, resten lo que pesa el carrete vacío.</p><div class="acts"><button class="btn alt" data-a="close">Cerrar</button></div>`; };
function setFil(c, g, msg) {      // guarda el total de ahora: las placas anteriores ya no se descuentan otra vez
  const f = P3.fil[c], old = f && { g: f.g, t: f.t }; closeDlg(); putConf('impresion', [[['f', c], { g: Math.round(g), t: now() }]]); toast(`Filamento ${tn(c).toLowerCase()}`, msg, () => putConf('impresion', [[['f', c], old || { g: '', t: 0 }]]));
}
const needG = (d, w) => d.make === 'deluxe' ? PIECES[(d.f || 'engrane') + w][2] : PIECES[d.make][2];
function mine3(d, c) { const j = jobOf(d.sid, d.kind); return j ? j.ps.filter(p => p.st === 'q' && p.c === c).reduce((a, p) => a + PIECES[p.t][2], 0) : 0; }      // lo que este mismo pedido ya tenía apartado
const enough = (d, w, c) => { const f = free3(c); return f === null || f + mine3(d, c) - (d.make === 'deluxe' && d[w === 'a' ? 'b' : 'a'] === c ? needG(d, w === 'a' ? 'b' : 'a') : 0) >= needG(d, w); };
const swatches = (d, w, t) => `<div class="b6" id="lb-${w}">${t}</div><div class="tints" role="group" aria-labelledby="lb-${w}">${[...new Set([...tintsOn(), ...Object.keys(IV.r[type3(d, w)]?.c || {}), ...(d[w] ? [d[w]] : [])])].map(k => `<button data-a="tint" data-s="${w}" data-k="${k}" aria-pressed="${d[w] === k}" class="${d[w] === k ? 'sel' : ''}" ${enough(d, w, k) || d[w] === k || stock3(d, w, k) > 0 ? '' : 'disabled'}>${sw(k)}<span>${tn(k)}</span>${stock3(d, w, k) > 0 ? `<small class="rdy">Impreso: ${stock3(d, w, k)}</small>` : P3.fil[k] ? `<small>${!enough(d, w, k) ? 'No alcanza' : level(k) === 'ok' ? gr(free3(k)) : `Queda poco`}</small>` : ''}</button>`).join('')}</div>`;
function colorDlg(d) {
  const s = S(d.sid), full = d.a && (d.make !== 'deluxe' || (d.b && d.f)), j = jobOf(d.sid, d.kind), busy = j?.ps.some(p => p.st === 'on' || (p.st === 'ok' && !j.o?.h && !j.o?.s.includes(p.id.split('~').pop()))), rdy = full ? take3(d) : ''; if (!s) return '';
  return `<h2 id="dlgt">${esc(d.n)} de ${esc(s.name)}</h2>${art(d.make, d.f, d.a, d.b)}
  ${d.make === 'deluxe' ? `<div class="b6" id="lb-f">Forma</div><div class="tints" role="group" aria-labelledby="lb-f">${Object.entries(SHAPES).map(([k, t]) => `<button data-a="shape" data-k="${k}" aria-pressed="${d.f === k}" class="${d.f === k ? 'sel' : ''}"><svg viewBox="-36 -40 72 72" aria-hidden="true"><path d="${KEYART[k]}" fill="currentColor" fill-rule="evenodd"/></svg><span>${t}</span></button>`).join('')}</div>${swatches(d, 'a', 'Color de arriba (adelante)')}${swatches(d, 'b', 'Color de abajo (atrás)')}` : swatches(d, 'a', 'Color')}
  ${busy ? '<p class="b6">Este pedido ya tiene piezas impresas o en la impresora. Si cambias algo, esa parte vuelve a la cola.</p>' : ''}
  ${rdy ? `<p class="b6">${rdy.length === (d.make === 'deluxe' ? 2 : 1) ? 'Ya está impreso: queda listo para entregar.' : `La parte de ${rdy === 'a' ? 'adelante' : 'atrás'} ya está impresa: solo se imprime la otra.`}</p>` : ''}<button class="back" data-a="have">Ya tenemos uno impreso</button>
  <div class="foot"><button class="btn seal" data-a="saveorder" ${full && writable() ? '' : 'disabled'}>${full ? 'Guardar pedido' : d.make === 'deluxe' ? 'Elige la forma y los 2 colores' : 'Elige un color'}</button><button class="btn alt" data-a="close">Cancelar</button></div>`;
}
const pieceName = x => { const [sid, , w, , t] = x.split('~'); return `${S(sid)?.name || 'Alguien'}: ${PIECES[t]?.[0] || t}`; };
function doneDlg(d) {
  const l = P3.l.find(l => l.id === d.id); if (!l) return ''; d.sel = d.sel.filter(x => l.i.includes(x));
  return `<h2 id="dlgt">Terminó la placa de color ${tn(l.c).toLowerCase()}</h2><p>Si alguna pieza salió mal, tócala: vuelve a la cola.</p><div class="grid g2">${l.i.map(x => `<button class="${d.sel.includes(x) ? 'sel' : ''}" data-a="tick" data-s="${esc(x)}" aria-pressed="${d.sel.includes(x)}"><span>${esc(pieceName(x))}${d.sel.includes(x) ? '<small>Salió mal</small>' : ''}</span></button>`).join('')}</div><div class="foot"><button class="btn seal" data-a="okplate">${!d.sel.length ? (l.i.length === 1 ? 'La pieza salió bien' : `Las ${l.i.length} salieron bien`) : `Guardar: ${l.i.length - d.sel.length} bien, ${d.sel.length} mal`}</button><button class="btn alt" data-a="close">Cerrar</button></div>`;
}
const tintTab = w => `<div class="sec narrow"><h2>Colores de filamento</h2><p>Marca los que tienen. Solo esos se ofrecen al elegir. Los pedidos ya hechos no cambian. Cuánto queda de cada uno se ve y se ajusta en Alumnos > Impresión 3D.</p><div class="tl">${Object.entries(TINTS).map(([k, [n]]) => `<label><input type="checkbox" data-c="tinton" data-k="${k}" ${P3.tint[k] ? 'checked' : ''} ${w}>${sw(k)}<b>${n}</b></label>`).join('')}</div></div>
  <div class="sec narrow"><h2>Premios que se imprimen</h2><p>Al ganarlos, piden colores y entran a la cola. Las bases de trofeos entran solas: 1 cada 4 maestrías.</p><div class="pzl">${prizes.map(p => `<label class="f">${esc(p.n)}<select data-c="pzi" data-s="${esc(p.k)}" ${w}><option value="">No se imprime</option>${Object.entries(MAKES).map(([k, n]) => `<option value="${k}" ${p.im === k ? 'selected' : ''}>Sí, como ${n.toLowerCase()}</option>`).join('')}</select></label>`).join('')}</div></div>`;
/* La base se entrega con sus copas: marca hasta 4 mini-trofeos que falten, sin contar los que ya se dieron sueltos. */
function giveBase(j) {
  if (!writable()) return; const { s } = j, o = { ...j.o }, got = Object.keys(P3.o).filter(id => id.startsWith(s.id + '~base') && P3.o[id].d).length + 1;
  const cups = COMPS.filter(c => master(s, c) && !s.trophies[c.id]?.on).slice(0, Math.max(0, got * 4 - COMPS.filter(c => s.trophies[c.id]?.on).length));
  setOrder(j.id, { ...o, d: true }); for (const c of cups) mark('trophies', c.id, [s.id], true);
  toast(s.name, `Entregado: ${j.n}${cups.length ? ` con ${cups.length === 1 ? '1 mini-trofeo' : `${cups.length} mini-trofeos`}: ${list(cups.map(c => c.n))}` : ''}`, () => { setOrder(j.id, o); for (const c of cups) mark('trophies', c.id, [s.id], false); });
}
const ACT3 = {
  color: b => { const j = jobOf(b.dataset.s, b.dataset.k); if (j) openDlg({ k: 'color', sid: j.s.id, kind: j.k, make: j.make, n: j.n, f: j.o?.f || (j.make === 'deluxe' ? 'engrane' : ''), a: j.o?.a || '', b: j.o?.b || '' }); },
  tint: b => { dlg.data[b.dataset.s] = b.dataset.k; drawDlg(); }, shape: b => { dlg.data.f = b.dataset.k; drawDlg(); },
  saveorder: () => { const d = dlg.data, id = d.sid + '~' + d.kind, old = P3.o[id], s = S(d.sid); if (!s || !d.a || (d.make === 'deluxe' && (!d.b || !d.f))) return; const tk = take3(d); closeDlg(); setOrder(id, { f: d.f, a: d.a, b: d.make === 'deluxe' ? d.b : '', s: tk }); toast(tk.length === (d.make === 'deluxe' ? 2 : 1) ? `${s.name}: ya está impreso` : `Pedido de ${s.name} en cola`, d.make === 'deluxe' ? `${SHAPES[d.f]}: ${tn(d.a).toLowerCase()} arriba, ${tn(d.b).toLowerCase()} abajo` : tn(d.a), () => setOrder(id, old || {})); },
  have: () => { const d = dlg.data, id = d.sid + '~' + d.kind, old = P3.o[id], s = S(d.sid); closeDlg(); setOrder(id, { f: d.f, a: d.a, b: d.b, h: true }); toast(`${s.name}: ya está impreso`, 'Queda listo para entregar.', () => setOrder(id, old || {})); },
  hand: b => { const j = jobOf(b.dataset.s, b.dataset.k); if (!j) return; const { s, k } = j; if (j.make === 'base') return giveBase(j); mark('prizes', k, [s.id], true); toast(s.name, 'Entregado: ' + j.n, () => mark('prizes', k, [s.id], false)); },
  plate: b => {
    const want = b.dataset.s.split('|'), c = b.dataset.k, l = jobs.flatMap(j => j.ps).filter(p => p.st === 'q' && want.includes(pid(p))); if (!l.length || !writable()) return;
    const go3 = () => { const p = { id: newId('i'), c, i: l.map(pid), t: now(), m: Math.round(mount(l)), s: 'on' }, was = P3.puesto; putConf('impresion', [[['l', p.id], { c, i: p.i, t: p.t, m: p.m, s: 'on', x: [] }], [['puesto'], c]]); scrollTo(0, 0); toast(`Placa de color ${tn(c).toLowerCase()} en marcha`, `Termina cerca de las ${hm(p.t + p.m * 6e4)}.`, () => { setPlate(p, { s: 'no' }); putConf('impresion', [[['puesto'], was]]); }); };
    P3.puesto && P3.puesto !== c ? openDlg({ k: 'ask', t: `¿Ya cambiaste el filamento a ${tn(c).toLowerCase()}?`, p: `La impresora tiene puesto el ${tn(P3.puesto).toLowerCase()}.`, y: 'Sí, partir', f: go3 }) : go3();
  },
  done3: b => { if (P3.l.some(l => l.id === b.dataset.s)) openDlg({ k: 'done3', id: b.dataset.s, sel: [] }); },
  okplate: () => { const d = dlg.data, l = P3.l.find(l => l.id === d.id); closeDlg(); if (!l) return; setPlate(l, { s: 'ok', x: d.sel }); toast('Placa terminada', d.sel.length ? `${pcs(d.sel.length)} de vuelta a la cola.` : 'Todo salió bien.', () => setPlate(l, { s: 'on', x: [] })); },
  stop3: b => { const l = P3.l.find(l => l.id === b.dataset.s); if (l) openDlg({ k: 'ask', t: '¿Cancelar esta placa?', p: `${l.i.length === 1 ? 'Su pieza vuelve' : `Sus ${l.i.length} piezas vuelven`} a la cola.`, y: 'Cancelar placa', bad: 1, f: () => { setPlate(l, { s: 'no' }); toast('Placa cancelada', '', () => setPlate(l, { s: 'on' })); } }); },
  fil: b => { if (TINTS[b.dataset.k]) openDlg({ k: 'fil', c: b.dataset.k }); },
  queue3: () => { ui.student = null; ui.tab = 'impresion'; go('alumnos'); }
};

/* ---------- Pantalla: Inventario ----------
   Las cosas de partida están en inventario.js. Lo que cambia vive en config/inventario, con las mismas marcas de los sellos (vale la más reciente):
   m.s.<cosa>  conteo: {n: total que hay, t: cuándo}. El total de ahora es ese conteo más lo que pasó después
   m.v.<id>    movimiento: {k: 'x' se perdió o rompió, i: cosa, n, t}  o  {k: 'b' devolución, p: préstamo, n, t}
   m.p.<id>    préstamo: {d: 'in' nos prestaron | 'out' prestamos, i: cosa (o x: texto), n, q: quién, t}
   m.g.<id>    gasto: {c: en qué, n: pesos, q: quién pagó, t}      m.a.pres  presupuesto
   m.r.<id>    impresión suelta: {y: tipo, x: nombre si es otra cosa, c: color, n: +/-, t, f: gramos de filamento}
   m.d.<cosa>  {d: [uso por día], sp: repuesto}      m.c.<cosa>  {n: nombre} cosa agregada      m.q.<cosa>  true si se quitó
   Cualquier registro con x === true (o q) quedó anulado. «Borrar todos los sellos» no toca nada de esto. */
const INV = window.INVENTARIO, MIO = 'Agregadas por ustedes';
const PR3 = { flexi: 'Flexirobot', base: 'Base de trofeos', engranea: 'Marco engranaje, adelante', engraneb: 'Marco engranaje, atrás', chipa: 'Marco chip, adelante', chipb: 'Marco chip, atrás', tuercaa: 'Marco tuerca, adelante', tuercab: 'Marco tuerca, atrás', helices: 'Hélice', brazo: 'Brazo de Don Saludos', varita: 'Varita mágica' };
const G3 = t => PIECES[t]?.[2] || (PR3[t] ? 7 : 0);
let IV = { it: [], by: {}, loans: [], ex: [], lost: [], r: {}, pres: 0, raw: {} };
const looseLog = m => Object.entries(obj(obj(m).r)).map(([id, x]) => ({ id, by: latest(x, 0)?.by, ...obj(latest(x, 0)?.v) })).filter(e => e.x0 !== true && typeof e.y === 'string' && num(e.n) && okTint(e.c));
function computeI(m, vis) {
  m = obj(m); const all = k => Object.entries(obj(m[k])).map(([id, x]) => { const e = latest(x, 0); return e && { id, by: e.by, at: e.at, v: obj(e.v) }; }).filter(Boolean), one = (k, id) => latest(obj(m[k])[id], 0)?.v, has = (k, id) => latest(obj(m[k])[id], 0);
  const mv = all('v').filter(e => ['x', 'b'].includes(e.v.k) && num(e.v.n) > 0).map(e => ({ id: e.id, by: e.by, k: e.v.k, i: e.v.i, p: e.v.p, n: e.v.n, t: num(e.v.t) }));
  const pl = Object.fromEntries(INV.prestamos.map(p => [p.id, { ...p, d: 'in', t: INV.t, by: '' }]));
  for (const e of all('p')) { if (e.v.x0 === true) delete pl[e.id]; else if (num(e.v.n) > 0 && e.v.q) pl[e.id] = { id: e.id, by: e.by, d: e.v.d === 'out' ? 'out' : 'in', i: String(e.v.i || ''), x: String(e.v.x || ''), n: e.v.n, q: String(e.v.q), t: num(e.v.t) }; }
  const loans = Object.values(pl).map(p => ({ ...p, left: Math.max(0, p.n - mv.filter(v => v.k === 'b' && v.p === p.id).reduce((a, v) => a + v.n, 0)) }));
  // Lo impreso y sin dueño: lo anotado a mano, más las piezas de placas que ya no calzan con su pedido, menos las que tomó algún pedido
  const r = {}, add = (t, c, n, x) => { const k = t === 'otro' ? 'o~' + norm(x || '') : t; if (!k) return; r[k] ??= { t, n: PR3[t] || x, c: {} }; r[k].c[c] = (r[k].c[c] || 0) + n; };
  for (const e of looseLog(m)) if (PR3[e.y] || (e.y === 'otro' && e.x)) add(e.y, e.c, e.n, String(e.x || ''));
  for (const p of new Set(P3.l.filter(l => l.s === 'ok').flatMap(l => l.i.filter(x => !l.x.includes(x))))) { const [s, k, w, c, t] = p.split('~'), o = P3.o[s + '~' + k]; if (okTint(c) && PR3[t] && !(o && !o.h && !o.s.includes(w) && (w === 'b' ? o.b : o.a) === c && (w === 'x' || t === o.f + w))) add(t, c, 1); }
  for (const [id, o] of Object.entries(P3.o)) for (const w of o.s) { const c = w === 'b' ? o.b : o.a, t = w === 'x' ? (/~base\d+$/.test(id) ? 'base' : 'flexi') : o.f + w; if (c && PR3[t]) add(t, c, -1); }
  for (const k in r) { for (const c in r[k].c) if (r[k].c[c] <= 0) delete r[k].c[c]; r[k].tot = Object.values(r[k].c).reduce((a, n) => a + n, 0); }
  const base = INV.cosas.concat(all('c').filter(e => e.v.n).map(e => ({ id: e.id, n: String(e.v.n).slice(0, 40), c: MIO, s: null, sp: 0, d: [0, 0, 0, 0, 0], nota: '', im: -1 })));
  const it = base.filter(b => one('q', b.id) !== true).map(b => {
    const c = obj(one('s', b.id)), ed = obj(one('d', b.id)), set = has('s', b.id), t0 = set ? num(c.t) : INV.t; let s = set ? (typeof c.n === 'number' ? c.n : null) : b.s;
    const mine = loans.filter(p => p.i === b.id), out = mine.filter(p => p.d === 'out').reduce((a, p) => a + p.left, 0), lost = mv.filter(v => v.k === 'x' && v.i === b.id);
    if (b.r) s = r[b.r]?.tot || 0;
    else if (s !== null) {
      s -= lost.filter(v => v.t > t0).reduce((a, v) => a + v.n, 0);
      for (const p of mine) if (p.d === 'in') { if (p.t > t0) s += p.n; s -= mv.filter(v => v.k === 'b' && v.p === p.id && v.t > t0).reduce((a, v) => a + v.n, 0); }
      if (b.id === 'llavero') s -= students.filter(x => num(x.prizes.p10?.on && x.prizes.p10.at) > t0).length;
      s = Math.max(0, s);
    }
    const d = Array.isArray(ed.d) && ed.d.length === 5 ? ed.d.map(n => Math.max(0, num(n))) : b.d.map(n => b.id === 'llavero' && n ? Math.max(0, n - given('p10').length) : n);
    return { ...b, t0, tot: s, out, on: s === null ? null : Math.max(0, s - out), d, sp: typeof ed.sp === 'number' ? ed.sp : b.sp, lost: lost.reduce((a, v) => a + v.n, 0), from: mine.filter(p => p.d === 'in' && p.left) };
  });
  const gs = Object.fromEntries(INV.gastos.map(g => [g.id, { ...g, t: INV.t, by: '' }])); for (const e of all('g')) { if (e.v.x0 === true) delete gs[e.id]; else if (num(e.v.n) > 0) gs[e.id] = { id: e.id, c: String(e.v.c || 'Gasto'), n: e.v.n, q: String(e.v.q || ''), t: num(e.v.t), by: e.by }; }
  const pres = one('a', 'pres');
  IV = { it, by: Object.fromEntries(it.map(x => [x.id, x])), loans, ex: Object.values(gs).sort((a, b) => b.t - a.t), lost: mv.filter(v => v.k === 'x').sort((a, b) => b.t - a.t), r, pres: typeof pres === 'number' && pres > 0 ? pres : INV.presupuesto };
}
const putI = (k, id, v) => putConf('inventario', [[[k, id], v]]);
const clp = n => (n < 0 ? '-' : '') + '$' + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, '.'), nu = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const restDays = () => { const t = today(); return DAYS.map(d => d.n).filter(n => !t.camp || n >= t.day); };
const need = (x, d) => d ? x.d[d - 1] : Math.max(...restDays().map(n => x.d[n - 1]));
const estI = (x, d) => { const n = need(x, d); return x.on === null ? 'sc' : x.on < n ? 'fa' : n && x.on < n + x.sp ? 'ju' : 'bi'; };
const ESTI = { fa: 'Faltan', ju: 'Justo', bi: 'Bien', sc: 'Sin contar' };
const sayI = (x, d) => { const n = need(x, d), e = estI(x, d), k = x.on - n; return e === 'sc' ? 'Sin contar' : e === 'fa' ? `${k === -1 ? 'Falta' : 'Faltan'} ${nu(-k)}` : e === 'ju' ? (k ? `Alcanza, con ${nu(k)} de repuesto` : 'Justo, sin repuesto') : n ? (k ? `Bien, sobra${k === 1 ? '' : 'n'} ${nu(k)}` : 'Bien') : 'De repuesto'; };
const pic = im => im >= 0 ? `<i class="ph" style="background-size:${INV.cols * 100}% ${INV.filas * 100}%;background-position:${im % INV.cols / (INV.cols - 1) * 100}% ${Math.floor(im / INV.cols) / (INV.filas - 1) * 100}%"></i>` : '<i class="ph no"></i>';
const dayI = () => { const d = ui.iday; return d === 0 || (d >= 1 && d <= 5) ? d : today().day; };
const inDay = d => IV.it.filter(x => !d || x.d[d - 1] > 0);
function rowI(x, d) {
  const w = off(), n = need(x, d), D = `data-s="${esc(x.id)}"`, e = estI(x, d);
  return `<div class="iv v-${e}"><button class="ivn" data-a="item" ${D}>${pic(x.im)}<span><b>${esc(x.n)}</b><small class="st">${sayI(x, d)}</small><small>${n ? `${n === 1 ? 'Se usa' : 'Se usan'} ${nu(n)}` : 'Sin uso fijo'}${x.out ? `. ${nu(x.out)} afuera` : ''}</small></span></button>${x.r ? `<div class="stp3"><strong>${nu(x.on)}</strong><button class="btn alt jb" data-a="imp3" data-k="${x.r}" ${w}>Sumar</button></div>` : `<div class="stp2"><button data-a="less" ${D} aria-label="${esc(x.n)}: se perdió o se rompió 1" ${w || !x.on ? 'disabled' : ''}>−</button><button class="num" data-a="item" ${D} aria-label="${esc(x.n)}: ${x.on === null ? 'sin contar' : `hay ${x.on}`}. Tocar para cambiar">${x.on === null ? '?' : nu(x.on)}</button><button data-a="more" ${D} aria-label="${esc(x.n)}: hay 1 más" ${w}>+</button></div>`}</div>`;
}
const fold = (c, d) => d && (c === 'Pasaportes y premios' || c === 'Sala y herramientas' || (c === 'Materiales del proyecto' && d < 4)) ? 1 : 0;
const li = n => /^Arduino/.test(n) ? n : low(n);
function rowsI() {
  const d = dayI(), q = norm(ui.iq || ''), l = q ? IV.it.filter(x => norm(x.n).includes(q)) : inDay(d).filter(x => !ui.ie || (ui.ik || []).includes(x.id) || estI(x, d) === ui.ie), g = {}; for (const x of l) (g[x.c] ??= []).push(x);
  const flat = q || ui.ie || !d, ord = Object.entries(g).sort((a, b) => fold(a[0], d) - fold(b[0], d));      // con el día elegido, los componentes van a la vista y lo demás parte cerrado
  return ord.map(([c, l]) => {
    const op = flat || (ui.ig?.[d + c] ?? !fold(c, d)), k = {}; l.forEach(x => { const e = estI(x, q ? 0 : d); k[e] = (k[e] || 0) + 1; });
    return `${flat ? `<h3 class="ivc">${esc(c)}</h3>` : `<button class="ivg" data-a="igr" data-k="${esc(c)}" aria-expanded="${op}"><span><b>${esc(c)}</b><small>${l.length === 1 ? '1 cosa' : `${l.length} cosas`}${k.fa ? `, <em>${k.fa === 1 ? '1 no alcanza' : `${k.fa} no alcanzan`}</em>` : ''}${k.sc ? `, ${k.sc} sin contar` : ''}</small></span><i>${op ? '−' : '+'}</i></button>`}${op ? `<div class="ivs">${l.map(x => rowI(x, q ? 0 : d)).join('')}</div>` : ''}`;
  }).join('') || `<div class="empty">${q ? 'No hay nada con ese nombre.' : 'Nada en este grupo.'}</div>`;
}
const goods = () => { const k = tintsOn().filter(c => P3.fil[c] && level(c) === 'ok').sort((a, b) => free3(b) - free3(a)); return k.filter(c => free3(c) >= free3(k[0]) * .5); };
function box3(w) {
  const l = Object.entries(IV.r).filter(([, x]) => x.tot).sort((a, b) => (Object.keys(PR3).indexOf(a[1].t) + 1 || 99) - (Object.keys(PR3).indexOf(b[1].t) + 1 || 99)), q = jobs.filter(j => j.st === 'q').length, p = jobs.filter(j => j.st === 'on').length, g = goods(), no = jobs.filter(j => j.st === 'no').length;
  return `<section class="sec" id="i-3d"><div class="ih"><h2>Impreso en 3D, listo para ofrecer</h2><button class="btn" data-a="imp3" ${w}>Agregar</button></div>
  ${l.length ? `<div class="r3s">${l.map(([k, x]) => `<div class="r3"><b>${esc(x.n)}</b><div>${Object.entries(x.c).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<span class="r3c">${sw(c)}<span>${tn(c)}</span><button data-a="r3" data-k="${esc(k)}" data-s="${c}" data-n="-1" aria-label="${esc(x.n)} ${tn(c).toLowerCase()}: uno menos" ${w}>−</button><strong>${nu(n)}</strong><button data-a="r3" data-k="${esc(k)}" data-s="${c}" data-n="1" aria-label="${esc(x.n)} ${tn(c).toLowerCase()}: uno más" ${w}>+</button></span>`).join('')}</div></div>`).join('')}</div>` : '<p class="mut">No hay nada anotado. Agrega aquí lo que impriman sin pedido, con su color.</p>'}
  <p>${g.length ? `Para imprimir de nuevo, conviene ofrecer <b>${list(g.map(c => tn(c).toLowerCase()))}</b>: es de lo que más filamento queda.` : 'Queda poco filamento de todos los colores.'}${q || p || no ? ` Pedidos: ${[no && `${no} sin color`, q && `${q} en cola`, p && `${p} imprimiendo`].filter(Boolean).join(', ')}.` : ''}</p><div><button class="btn alt" data-a="queue3">Ver pedidos y filamento</button></div></section>`;
}
function boxLoans(w) {
  const act = IV.loans.filter(p => p.left), nm = p => p.i ? IV.by[p.i]?.n || INV.cosas.find(x => x.id === p.i)?.n || p.i : p.x, grp = (d, t, no, b) => { const g = {}; act.filter(p => p.d === d).forEach(p => (g[norm(p.q)] ??= []).push(p)); const E = Object.entries(g);
    return `<h3>${t}</h3>${E.length ? E.map(([k, l]) => { const key = d + k, op = (ui.iop || []).includes(key); return `<div class="ln"><button class="lnh" data-a="iop" data-k="${esc(key)}" aria-expanded="${op}"><b>${esc(l[0].q)}</b><span>${l.length === 1 ? `${nu(l[0].left)} ${esc(li(nm(l[0])))}` : `${l.length} cosas, ${nu(l.reduce((a, p) => a + p.left, 0))} en total`}</span><i>${op ? '−' : '+'}</i></button>${op ? `<ul>${l.map(p => `<li><span><b>${nu(p.left)}</b> ${esc(nm(p))}${p.left < p.n ? `<small>de ${nu(p.n)}</small>` : ''}</span><button class="btn alt jb" data-a="back1" data-s="${esc(p.id)}" ${w}>${b}</button></li>`).join('')}${l.length > 1 ? `<li><span></span><button class="btn alt jb" data-a="backall" data-k="${esc(key)}" ${w}>Todo devuelto</button></li>` : ''}</ul>` : ''}</div>`; }).join('') : `<p class="mut">${no}</p>`}`; };
  return `<section class="sec" id="i-pr"><div class="ih"><h2>Prestado</h2><button class="btn" data-a="prest" ${w}>Anotar</button></div>${grp('in', 'Nos prestaron, hay que devolverlo', 'No queda nada por devolver.', 'Devolver')}${grp('out', 'Prestamos nosotros', 'No hay nada prestado afuera.', 'Volvió')}</section>`;
}
function boxCash(w) {
  const t = IV.ex.reduce((a, g) => a + g.n, 0), k = IV.pres - t, by = {}; IV.ex.forEach(g => { const q = g.q || 'Sin nombre'; by[q] = (by[q] || 0) + g.n; });
  return `<section class="sec" id="i-ga"><div class="ih"><h2>Gastos</h2><button class="btn" data-a="gasto" ${w}>Anotar</button></div>
  <div class="cash${k < 0 ? ' over' : ''}"><strong>${clp(t)}</strong><span>${k < 0 ? `${clp(-k)} sobre el presupuesto de ${clp(IV.pres)}` : `Quedan ${clp(k)} de ${clp(IV.pres)}`}</span><div class="fb" role="img" aria-label="Gastado: ${Math.round(t / IV.pres * 100)}% del presupuesto"><i style="width:${Math.min(100, t / IV.pres * 100)}%"></i></div></div>
  <p class="who2">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([q, n]) => `<span>${esc(q)}: <b>${clp(n)}</b></span>`).join('')}</p>
  <ul class="gs">${IV.ex.map(g => `<li><button data-a="gasto" data-s="${esc(g.id)}" ${w}><span><b>${esc(g.c)}</b><small>${esc(g.q || 'Falta poner quién pagó')}, ${dm(g.t)}</small></span><strong>${clp(g.n)}</strong></button></li>`).join('')}</ul><div><button class="back" data-a="pres" ${w}>Cambiar el presupuesto</button></div></section>`;
}
function boxLost(w) {
  const g = {}; IV.lost.forEach(v => (g[v.i] ??= []).push(v)); const nm = i => INV.cosas.find(x => x.id === i)?.n || IV.by[i]?.n || 'Algo que ya no está en la lista', E = Object.entries(g).map(([i, l]) => [i, l, l.reduce((a, v) => a + v.n, 0)]).sort((a, b) => b[2] - a[2]);
  return `<section class="sec" id="i-lo"><div class="ih"><h2>Perdido o roto</h2></div>${E.length ? `<ul class="gs">${E.map(([i, l, n]) => `<li><div><span><b>${esc(nm(i))}</b><small>${esc(Object.entries(l.reduce((a, v) => { const k = `${dkey(v.t) === dkey(now()) ? 'hoy' : 'el ' + dm(v.t)} (${v.by})`; a[k] = (a[k] || 0) + v.n; return a; }, {})).slice(0, 5).map(([k, n]) => `${n} ${k}`).join(', '))}</small></span><strong>${nu(n)}</strong><button class="btn alt jb" data-a="found1" data-s="${esc(i)}" ${w}>Apareció 1</button></div></li>`).join('')}</ul>` : '<p class="mut">Nada todavía. Cada vez que alguien toca − en una cosa, se suma aquí.</p>'}</section>`;
}
function vInv() {
  const w = off(), d = dayI(), l = inDay(d), c = { fa: 0, ju: 0, bi: 0, sc: 0 }; l.forEach(x => c[estI(x, d)]++);
  const t = IV.ex.reduce((a, g) => a + g.n, 0), miss = IV.it.filter(x => estI(x, 0) === 'fa').length, ins = IV.loans.filter(p => p.d === 'in' && p.left).reduce((a, p) => a + p.left, 0), outs = IV.loans.filter(p => p.d === 'out' && p.left).reduce((a, p) => a + p.left, 0), lo = IV.lost.reduce((a, v) => a + v.n, 0), r = Object.values(IV.r).reduce((a, x) => a + x.tot, 0), cs = [...new Set(Object.values(IV.r).flatMap(x => Object.keys(x.c)))];
  const tile = (a, k, n, t, s, x = '') => `<button class="tl2 ${x}" data-a="${a}" data-k="${k}"><small>${t}</small><strong>${n}</strong><span>${s}</span></button>`;
  return `<h1>Inventario</h1><div class="tls">${tile('ijump', 'i-ga', clp(t), 'Gastado', t > IV.pres ? `${clp(t - IV.pres)} de más` : `de ${clp(IV.pres)}`, t > IV.pres ? 'bad' : '')}${tile('imiss', '', miss, 'Por conseguir', miss ? 'cosas no alcanzan' : 'todo alcanza', miss ? 'bad' : '')}${tile('ijump', 'i-pr', nu(ins), 'Por devolver', outs ? `y ${nu(outs)} que prestamos` : 'cosas prestadas')}${tile('ijump', 'i-lo', nu(lo), 'Perdido o roto', 'en total')}${tile('ijump', 'i-3d', nu(r), 'Impreso en 3D', cs.length ? cs.map(c => sw(c)).join('') : 'listo para ofrecer', 'wd')}</div>
  <div class="igrid"><section id="i-st"><div class="days id6" role="group" aria-label="Qué se usa cada día">${DAYS.map(x => `<button class="d${x.n}" data-a="iday" data-d="${x.n}" aria-pressed="${d === x.n}">${x.wd[0].toUpperCase() + x.wd.slice(1, 3)}<small>${x.date}</small></button>`).join('')}<button class="d5" data-a="iday" data-d="0" aria-pressed="${d === 0}">Todo<small>el camp</small></button></div>
  <h2 class="idt">${d ? `Lo que se usa el ${DAYS[d - 1].wd}: ${DAYS[d - 1].theme}` : 'Todas las cosas'}</h2>
  <div class="chs" role="group" aria-label="Filtrar por estado">${Object.entries(ESTI).map(([k, n]) => `<button class="v-${k}" data-a="iest" data-k="${k}" aria-pressed="${ui.ie === k}"><b>${c[k]}</b> ${n}</button>`).join('')}</div>
  <label class="f">Buscar en todo el inventario<input type="search" id="iq" value="${esc(ui.iq || '')}" autocomplete="off"></label>
  <p class="mut sm">Toca <b>−</b> si algo se perdió o se rompió, y <b>+</b> si hay uno más. Para contar de nuevo o prestar, toca el nombre.</p>
  <div id="irows">${rowsI()}</div><div class="acts" style="margin-top:14px"><button class="btn alt" data-a="cosa" ${w}>Agregar una cosa</button></div></section>
  <div>${box3(w)}${boxLoans(w)}${boxCash(w)}${boxLost(w)}</div></div>`;
}
/* Diálogos */
const people = () => [...new Set([...helpers.map(h => h.name), 'PreIng'])];
const whole = (id, v, x = '') => `<input type="number" id="${id}" value="${v}" min="0" max="99999" step="1" inputmode="numeric" autocomplete="off" ${x}>`;
const DLGI = {
  item: d => { const x = IV.by[d.i]; if (!x) return '<p>Esa cosa ya no está en la lista.</p><button class="btn" data-a="close">Cerrar</button>'; const w = off();
    return `<div class="ith">${pic(x.im)}<div><h2 id="dlgt">${esc(x.n)}</h2><p>${sayI(x, dayI())}${dayI() ? ` para el ${DAYS[dayI() - 1].wd}` : ''}.${x.nota ? ` ${esc(x.nota)}` : ''}</p></div></div>
    ${x.r ? `<div><button class="btn" data-a="imp3" data-k="${x.r}" ${w}>Agregar impresas</button></div>` : `<form id="fcount"><label class="f">Contar de nuevo: cuántas hay aquí<span class="addf">${whole('icount', x.on ?? '', w)}<button class="btn" ${w}>Guardar</button></span></label>${x.out ? `<p class="mut sm">Sin contar las ${nu(x.out)} que están prestadas afuera.</p>` : ''}</form>
    <div class="qty"><label class="f">O anota un cambio${whole('iqty', 1, w)}</label><div class="acts"><button class="btn alt" data-a="idelta" data-n="1" ${w}>Llegaron</button><button class="btn alt" data-a="idelta" data-n="-1" ${w}>Se perdieron</button><button class="btn alt" data-a="iprest" ${w}>Prestar</button></div></div>`}
    ${x.from.length ? `<p>De estas, hay que devolver ${esc(list(x.from.map(p => `${nu(p.left)} a ${p.q}`)))}.</p>` : ''}${x.lost ? `<p>Perdidas o rotas hasta ahora: ${nu(x.lost)}.</p>` : ''}
    <form id="fdays"><div class="b6">Cuántas se usan cada día</div><div class="d5i">${DAYS.map((y, i) => `<label>${y.wd[0].toUpperCase() + y.wd.slice(1, 3)}${whole('id' + i, x.d[i], w)}</label>`).join('')}<label>Extra${whole('idsp', x.sp, w)}</label></div><div class="acts"><button class="btn alt" ${w}>Guardar uso</button><button type="button" class="btn rm" data-a="irm" ${w}>Quitar de la lista</button></div></form>
    <div class="foot"><button class="btn alt" data-a="close">Cerrar</button></div>`; },
  prest: d => `<h2 id="dlgt">Anotar un préstamo</h2><div class="tog" role="group" aria-label="Tipo de préstamo"><button data-a="pdir" data-k="in" aria-pressed="${d.d === 'in'}">Nos prestan</button><button data-a="pdir" data-k="out" aria-pressed="${d.d === 'out'}">Prestamos</button></div>
    <form id="fprest"><label class="f">Qué<select id="pi" data-c="pitem"><option value="">Elige</option>${Object.entries(IV.it.filter(x => !x.r).reduce((g, x) => { (g[x.c] ??= []).push(x); return g; }, {})).map(([c, l]) => `<optgroup label="${esc(c)}">${l.map(x => `<option value="${esc(x.id)}" ${d.i === x.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</optgroup>`).join('')}<option value="*" ${d.i === '*' ? 'selected' : ''}>Otra cosa</option></select></label>
    ${d.i === '*' ? `<label class="f">Nombre<input type="text" id="px" maxlength="40" autocomplete="off" value="${esc(d.x || '')}"></label>` : ''}<label class="f">Cuántas${whole('pn', d.n || 1)}</label><label class="f">${d.d === 'in' ? 'Quién las presta' : 'A quién'}<input type="text" id="pq" maxlength="30" list="gente" autocomplete="off" value="${esc(d.q || '')}"></label><datalist id="gente">${[...people(), ...(d.d === 'out' ? [...Array(10)].map((_, i) => 'Equipo ' + (i + 1)) : [])].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <p class="mut sm">${d.d === 'in' ? 'Se suman al inventario y quedan por devolver.' : 'Se descuentan de lo que hay aquí hasta que vuelvan.'}</p><p class="err" id="ierr" role="alert"></p><div class="foot"><button class="btn seal">Guardar</button><button type="button" class="btn alt" data-a="close">Cancelar</button></div></form>`,
  dev: d => { const p = IV.loans.find(p => p.id === d.p); if (!p) return ''; return `<h2 id="dlgt">${p.d === 'in' ? 'Devolver a' : 'Volvió de'} ${esc(p.q)}</h2><p>${esc(p.i ? IV.by[p.i]?.n || p.i : p.x)}. ${p.d === 'in' ? 'Quedan por devolver' : 'Quedan afuera'}: ${nu(p.left)}.</p><form id="fdev"><label class="f">Cuántas${whole('dn', p.left)}</label>${p.d === 'out' && p.i ? '<label class="show"><input type="checkbox" id="dl">El resto se perdió o se rompió</label>' : ''}<p class="err" id="ierr" role="alert"></p><div class="foot"><button class="btn seal">Guardar</button><button type="button" class="btn alt" data-a="close">Cancelar</button></div></form>`; },
  gasto: d => { const g = IV.ex.find(g => g.id === d.g), P = [...new Set([...people(), ...(g?.q ? [g.q] : [])])], q = g ? g.q : who; return `<h2 id="dlgt">${g ? 'Cambiar gasto' : 'Anotar un gasto'}</h2><form id="fgasto"><label class="f">En qué<input type="text" id="gc" maxlength="60" autocomplete="off" value="${esc(g?.c || '')}"></label><label class="f">Cuánto, en pesos<input type="text" id="gn" inputmode="numeric" autocomplete="off" value="${g ? nu(g.n) : ''}" placeholder="4.990"></label><label class="f">Quién pagó<select id="gq"><option value="">Sin indicar</option>${P.map(n => `<option ${n === q ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><p class="err" id="ierr" role="alert"></p>${g ? '<div><button type="button" class="btn rm" data-a="gdel">Quitar este gasto</button></div>' : ''}<div class="foot"><button class="btn seal">Guardar</button><button type="button" class="btn alt" data-a="close">Cancelar</button></div></form>`; },
  pres: () => `<h2 id="dlgt">Presupuesto</h2><form id="fpres"><label class="f">Total, en pesos<span class="addf"><input type="text" id="gp" inputmode="numeric" autocomplete="off" value="${nu(IV.pres)}"><button class="btn">Guardar</button></span></label><p class="err" id="ierr" role="alert"></p></form><div class="acts"><button class="btn alt" data-a="close">Cancelar</button></div>`,
  cosa: () => `<h2 id="dlgt">Agregar una cosa</h2><form id="fcosa"><label class="f">Nombre<input type="text" id="cn" maxlength="40" autocomplete="off"></label><label class="f">Cuántas hay${whole('ch', '')}</label><div class="b6">Cuántas se usan cada día (opcional)</div><div class="d5i">${DAYS.map((y, i) => `<label>${y.wd[0].toUpperCase() + y.wd.slice(1, 3)}${whole('cd' + i, '')}</label>`).join('')}</div><p class="err" id="ierr" role="alert"></p><div class="foot"><button class="btn seal">Agregar</button><button type="button" class="btn alt" data-a="close">Cancelar</button></div></form>`,
  imp3: d => {
    const T = [['flexi', 'Flexirobot'], ['base', 'Base de trofeos'], ...Object.entries(SHAPES).map(([k, n]) => [k, 'Marco deluxe: ' + n.toLowerCase()]), ['helices', 'Hélice'], ['brazo', 'Brazo de Don Saludos'], ['varita', 'Varita mágica'], ['otro', 'Otra cosa']], two = !!SHAPES[d.y], ok = d.a || (two && d.b), g = grams3(d);
    const pick = (w, t) => `<div class="b6" id="li-${w}">${t}</div><div class="tints" role="group" aria-labelledby="li-${w}">${tintsOn().map(k => `<button type="button" data-a="t3" data-s="${w}" data-k="${k}" aria-pressed="${d[w] === k}" class="${d[w] === k ? 'sel' : ''}">${sw(k)}<span>${tn(k)}</span></button>`).join('')}</div>`;
    return `<h2 id="dlgt">Agregar impresas</h2><label class="f">Qué<select data-c="y3">${T.map(([k, n]) => `<option value="${k}" ${d.y === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${d.y === 'otro' ? `<label class="f">Nombre<input type="text" id="x3" maxlength="40" autocomplete="off" value="${esc(d.x || '')}"></label>` : ''}${two ? pick('a', 'Color de adelante') + pick('b', 'Color de atrás') + '<p class="mut sm">Si solo hay una mitad, deja la otra sin color.</p>' : pick('a', 'Color')}
    <div class="stp"><span class="b6">Cuántas</span><div><button type="button" data-a="n3" data-n="-1" aria-label="Una menos" ${d.n > 1 ? '' : 'disabled'}>−</button><b>${d.n}</b><button type="button" data-a="n3" data-n="1" aria-label="Una más">+</button></div></div>
    ${g ? `<label class="show"><input type="checkbox" data-c="f3" ${d.f ? 'checked' : ''}>Descontar unos ${Math.ceil(g)} g de filamento</label>` : ''}<div class="foot"><button class="btn seal" data-a="save3" ${ok && writable() ? '' : 'disabled'}>${ok ? 'Agregar' : 'Elige un color'}</button><button class="btn alt" data-a="close">Cancelar</button></div>`; }
};
const parts3 = d => SHAPES[d.y] ? [['a', d.y + 'a'], ['b', d.y + 'b']].filter(([w]) => d[w]).map(([w, t]) => [t, d[w]]) : d.a ? [[d.y, d.a]] : [];
const grams3 = d => parts3(d).reduce((a, [t]) => a + G3(t) * d.n, 0);
const cash = v => { v = String(v).replace(/[$.\s]/g, ''); return /^\d{1,8}$/.test(v) && +v > 0 ? +v : 0; }, whole0 = id => { const v = $(id)?.value.trim(); return /^\d{1,5}$/.test(v) ? +v : null; }, ierr = t => { if ($('ierr')) $('ierr').textContent = t; };
function setCount(x, on, msg) {      // guarda el total: lo de aquí más lo que está prestado afuera
  const old = { n: x.tot, t: x.t0 }, raw = latest(obj(obj(srv.config.inventario?.m).s)[x.id], 0)?.v || { n: INV.cosas.find(c => c.id === x.id)?.s ?? null, t: INV.t };
  putI('s', x.id, { n: on + x.out, t: now() }); toast(x.n, msg || `Hay ${nu(on)}${old.n === null ? '' : `, antes ${nu(Math.max(0, old.n - x.out))}`}.`, () => putI('s', x.id, raw));
}
function lose(x, n) {      // toques seguidos de − quedan en un solo registro
  const last = IV.lost.find(v => v.i === x.id && v.by === who && v.t > x.t0 && now() - v.t < 60000), id = last?.id || newId('v'), was = last ? last.n : 0, t = last ? last.t : Math.max(now(), x.t0 + 1);
  putI('v', id, { k: 'x', i: x.id, n: was + n, t }); toast(x.n, `${was + n === 1 ? '1 perdida o rota' : `${nu(was + n)} perdidas o rotas`}. Quedan ${nu(x.on - n)}.`, () => putI('v', id, { k: 'x', i: x.id, n: was, t }));
}
const giveBack = l => putConf('inventario', l.map(([p, n]) => [['v', newId('b')], { k: 'b', p: p.id, n, t: now() }]));
const FORMI = {
  fcount: () => { const x = IV.by[dlg.data?.i], n = whole0('icount'); if (!x || n === null) return toast('Escribe cuántas hay', 'Un número entero.'); closeDlg(); setCount(x, n); },
  fdays: () => { const x = IV.by[dlg.data?.i], d = [0, 1, 2, 3, 4].map(i => whole0('id' + i) ?? 0), sp = whole0('idsp') ?? 0; if (!x) return; const old = { d: x.d, sp: x.sp }; closeDlg(); putI('d', x.id, { d, sp }); toast(x.n, 'Uso por día guardado.', () => putI('d', x.id, old)); },
  fprest: () => {
    const d = dlg.data, i = $('pi').value, x = i === '*' ? $('px').value.trim() : '', n = whole0('pn'), q = $('pq').value.replace(/\s+/g, ' ').trim(), it = IV.by[i]; if (!i || (i === '*' && !x)) return ierr('Falta elegir qué cosa.'); if (!n) return ierr('Escribe cuántas.'); if (!q) return ierr(d.d === 'in' ? 'Escribe quién las presta.' : 'Escribe a quién.');
    if (d.d === 'out' && it && it.on !== null && n > it.on) return ierr(`Aquí hay ${nu(it.on)}.`); const id = newId('p'), v = { d: d.d, i: it ? i : '', x, n, q, t: Math.max(now(), (it?.t0 || 0) + 1) }; closeDlg(); putI('p', id, v); toast('Préstamo anotado', `${nu(n)} ${it ? li(it.n) : x}, ${d.d === 'in' ? 'de' : 'para'} ${q}.`, () => putI('p', id, { x0: true }));
  },
  fdev: () => { const p = IV.loans.find(p => p.id === dlg.data?.p), n = whole0('dn'), lost = $('dl')?.checked; if (!p) return; if (n === null || n > p.left || (!n && !lost)) return ierr(`Escribe un número entre 1 y ${p.left}.`); closeDlg(); const r = lost ? p.left - n : 0, a = newId('b'), b = newId('v'), t = now(); putConf('inventario', [[['v', a], { k: 'b', p: p.id, n: n + r, t }], ...(r ? [[['v', b], { k: 'x', i: p.i, n: r, t }]] : [])]); toast(p.d === 'in' ? `Devuelto a ${p.q}` : `Volvió de ${p.q}`, `${nu(n)}${r ? `, y ${nu(r)} se anotaron como perdidas` : p.left - n ? `. Quedan ${nu(p.left - n)}` : ', todo'}.`, () => putConf('inventario', [[['v', a], { k: 'b', p: p.id, n: 0, t }], ...(r ? [[['v', b], { k: 'x', i: p.i, n: 0, t }]] : [])])); },
  fgasto: () => { const g = IV.ex.find(g => g.id === dlg.data?.g), c = $('gc').value.replace(/\s+/g, ' ').trim(), n = cash($('gn').value), q = $('gq').value; if (!c) return ierr('Escribe en qué se gastó.'); if (!n) return ierr('Escribe el monto en pesos, solo números.'); const id = g?.id || newId('g'); closeDlg(); putI('g', id, { c, n, q, t: g?.t || now() }); toast(g ? 'Gasto cambiado' : 'Gasto anotado', `${c}: ${clp(n)}${q ? `, ${q}` : ''}.`, () => putI('g', id, g ? { c: g.c, n: g.n, q: g.q, t: g.t } : { x0: true })); },
  fpres: () => { const n = cash($('gp').value), old = IV.pres; if (!n) return ierr('Escribe el monto en pesos, solo números.'); closeDlg(); putI('a', 'pres', n); toast('Presupuesto', clp(n), () => putI('a', 'pres', old)); },
  fcosa: () => { const n = $('cn').value.replace(/\s+/g, ' ').trim(), h = whole0('ch'), d = [0, 1, 2, 3, 4].map(i => whole0('cd' + i) ?? 0); if (!n) return ierr('Escribe el nombre.'); if (IV.it.some(x => norm(x.n) === norm(n))) return ierr('Ya hay algo con ese nombre.'); const id = newId('x'); closeDlg(); putConf('inventario', [[['c', id], { n }], [['d', id], { d, sp: 0 }], ...(h === null ? [] : [[['s', id], { n: h, t: now() }]])]); toast(`${n} agregado`, d.some(Boolean) ? '' : 'Lo encuentras en Todo.', () => putI('q', id, true)); }
};
const ACTI = {
  iday: b => { ui.iday = +b.dataset.d; ui.ie = ''; ui.ik = []; ui.iq = ''; render(true); },
  iest: b => { const k = b.dataset.k; ui.ie = ui.ie === k ? '' : k; ui.iq = ''; ui.ik = ui.ie ? inDay(dayI()).filter(x => estI(x, dayI()) === k).map(x => x.id) : []; render(true); },      // la lista queda fija mientras se corrige, para que nada salte bajo el dedo
  imiss: () => { ui.iday = 0; ui.ie = ''; ACTI.iest({ dataset: { k: 'fa' } }); $('i-st')?.scrollIntoView({ block: 'start' }); },
  ijump: b => $(b.dataset.k)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }),
  igr: b => { const d = dayI(), c = b.dataset.k; ui.ig = { ...ui.ig, [d + c]: !(ui.ig?.[d + c] ?? !fold(c, d)) }; render(true); },
  iop: b => { const k = b.dataset.k, l = ui.iop || []; ui.iop = l.includes(k) ? l.filter(x => x !== k) : [...l, k]; render(true); },
  less: b => { const x = IV.by[b.dataset.s]; if (x?.on > 0) { lose(x, 1); render(true); } },
  more: b => {
    const x = IV.by[b.dataset.s]; if (!x) return; const last = IV.lost.find(v => v.i === x.id && v.by === who && v.t > x.t0 && now() - v.t < 60000);
    if (last) { putI('v', last.id, { k: 'x', i: x.id, n: last.n - 1, t: last.t }); toast(x.n, `Hay ${nu(x.on + 1)}. Se quitó 1 de las perdidas.`); } else setCount(x, (x.on || 0) + 1); render(true);
  },
  item: b => openDlg({ k: 'item', i: b.dataset.s }),
  idelta: b => { const x = IV.by[dlg.data?.i], n = whole0('iqty'); if (!x || !n) return toast('Escribe cuántas'); if (+b.dataset.n < 0 && (x.on === null || n > x.on)) return toast(x.on === null ? 'Primero cuenta cuántas hay' : `Aquí hay ${nu(x.on)}`); closeDlg(); +b.dataset.n < 0 ? lose(x, n) : setCount(x, (x.on || 0) + n, `Llegaron ${nu(n)}. Ahora hay ${nu((x.on || 0) + n)}.`); },
  iprest: () => { const i = dlg.data.i, n = whole0('iqty') || 1; openDlg({ k: 'prest', d: 'out', i, n, q: '' }); },
  irm: () => { const x = IV.by[dlg.data?.i]; if (x) openDlg({ k: 'ask', t: `¿Quitar ${li(x.n)}?`, p: 'Sale de la lista para todos.', y: 'Quitar', bad: 1, f: () => { putI('q', x.id, true); toast(`${x.n}: fuera de la lista`, '', () => putI('q', x.id, false)); } }); },
  prest: () => openDlg({ k: 'prest', d: 'in', i: '', n: 1, q: '' }),
  pdir: b => { const d = dlg.data; keepP(d); d.d = b.dataset.k; drawDlg(); },
  back1: b => { const p = IV.loans.find(p => p.id === b.dataset.s); if (p) openDlg({ k: 'dev', p: p.id }); },
  backall: b => { const k = b.dataset.k, l = IV.loans.filter(p => p.left && p.d + norm(p.q) === k); if (l.length) openDlg({ k: 'ask', t: `¿Todo devuelto ${l[0].d === 'in' ? 'a' : 'por'} ${l[0].q}?`, p: `${l.length} cosas, ${nu(l.reduce((a, p) => a + p.left, 0))} en total.${l[0].d === 'in' ? ' Se descuentan del inventario.' : ''}`, y: 'Sí, todo', f: () => { giveBack(l.map(p => [p, p.left])); toast('Todo devuelto', l[0].q); } }); },
  gasto: b => openDlg({ k: 'gasto', g: b.dataset.s || '' }), pres: () => openDlg({ k: 'pres' }), cosa: () => openDlg({ k: 'cosa' }),
  gdel: () => { const g = IV.ex.find(g => g.id === dlg.data?.g); closeDlg(); if (g) { putI('g', g.id, { x0: true }); toast('Gasto quitado', `${g.c}: ${clp(g.n)}`, () => putI('g', g.id, { c: g.c, n: g.n, q: g.q, t: g.t })); } },
  found1: b => { const v = IV.lost.find(v => v.i === b.dataset.s), x = IV.by[v?.i]; if (!v) return; const w = [[['v', v.id], { k: 'x', i: v.i, n: v.n - 1, t: v.t }]]; if (x && x.tot !== null && v.t <= x.t0) w.push([['s', x.id], { n: x.tot + 1, t: now() }]); putConf('inventario', w); toast(x?.n || 'Listo', 'Apareció 1: vuelve al inventario.'); },
  imp3: b => { const k = b.dataset.k; openDlg({ k: 'imp3', y: k || 'flexi', a: '', b: '', n: 1, f: true, x: '' }); },
  t3: b => { const d = dlg.data, w = b.dataset.s; d[w] = d[w] === b.dataset.k ? '' : b.dataset.k; drawDlg(); }, n3: b => { const d = dlg.data; d.n = Math.max(1, Math.min(99, d.n + +b.dataset.n)); drawDlg(); },
  save3: () => {
    const d = dlg.data, x = (d.x || '').replace(/\s+/g, ' ').trim(), l = parts3(d).map(([y, c]) => [newId('r'), { y, x: y === 'otro' ? x : '', c, n: d.n, t: now(), f: d.f ? G3(y) * d.n : 0 }]); if (!l.length) return; if (d.y === 'otro' && !x) { toast('Escribe el nombre'); return $('x3')?.focus(); }
    closeDlg(); putConf('inventario', l.map(([id, v]) => [['r', id], v])); toast(d.y === 'otro' ? x : SHAPES[d.y] ? `Marco ${SHAPES[d.y].toLowerCase()}` : PR3[d.y], `${d.n === 1 ? '1 más' : `${d.n} más`} en ${list(l.map(([, v]) => tn(v.c).toLowerCase()))}.`, () => putConf('inventario', l.map(([id]) => [['r', id], { x0: true }])));
  },
  r3: b => { const x = IV.r[b.dataset.k], c = b.dataset.s, n = +b.dataset.n; if (!x) return; const id = newId('r'); putI('r', id, { y: x.t, x: x.t === 'otro' ? x.n : '', c, n, t: now(), f: 0 }); toast(`${x.n}, ${tn(c).toLowerCase()}`, n > 0 ? 'Uno más.' : 'Uno menos.', () => putI('r', id, { x0: true })); render(true); }
};
const keepP = d => { d.i = $('pi')?.value ?? d.i; d.n = whole0('pn') || d.n; d.q = $('pq')?.value ?? d.q; d.x = $('px')?.value ?? d.x; };
/* Los pedidos usan primero lo que ya está impreso. stock3: cuántas piezas sueltas hay, sumando la que este mismo pedido ya había tomado */
const type3 = (d, w) => d.make === 'deluxe' ? (d.f || 'engrane') + w : d.make, slot3 = (d, w) => d.make === 'deluxe' ? w : 'x';
const stock3 = (d, w, c) => { const o = P3.o[d.sid + '~' + d.kind], mine = o && o.s.includes(slot3(d, w)) && (w === 'b' ? o.b : o.a) === c && (d.make !== 'deluxe' || o.f === d.f) ? 1 : 0; return (IV.r[type3(d, w)]?.c[c] || 0) + mine; };
const take3 = d => (d.make === 'deluxe' ? ['a', 'b'] : ['a']).filter(w => { const p = jobOf(d.sid, d.kind)?.ps.find(p => p.id.endsWith('~' + slot3(d, w))), o = P3.o[d.sid + '~' + d.kind]; return !(p && p.c === d[w] && p.t === type3(d, w) && ['ok', 'on'].includes(p.st) && !o?.h && !o?.s.includes(slot3(d, w))) && stock3(d, w, d[w]) > 0; }).map(w => slot3(d, w)).join('');

/* ---------- Pantalla: Proyecto final (los únicos equipos fijos) ---------- */
function vProy() {
  if (!students.length) return `<h1>Proyecto final</h1>${nobody()}`;
  const loose = students.filter(s => !s.team);
  return `<h1>Proyecto final</h1><p class="how">Estos son los únicos equipos fijos. Los componentes que marques dan la maestría de Oro a sus integrantes.</p><div class="acts" style="margin-bottom:14px"><button class="btn" data-a="teamnew" ${off()}>Crear equipo</button><button class="btn alt" data-a="tocups">Copas en láser</button></div>${loose.length ? `<div class="att calm" style="margin-top:0"><span><b>Sin equipo (${loose.length}):</b> ${esc(names(loose.map(s => s.name)))}</span></div>` : ''}
  <div class="cards big2">${teams.map(t => {
    const on = COMPS.filter(c => t.finals[c.id]?.on), op = ui.open === t.id, ps = byTeam[t.id];
    return `<section class="card"><div class="ct"><h3>${esc(t.name)}</h3><button class="btn alt" data-a="teamedit" data-t="${esc(t.id)}" ${off()}>Editar</button></div>${t.note ? `<p class="b6">${esc(t.note)}</p>` : ''}<p class="${ps.length ? '' : 'mut'}">${esc(list(ps.map(s => s.name))) || 'Sin integrantes'}</p>
    ${op ? `<p class="sm mut" style="margin:10px 0 8px">Licencia: al menos 2 integrantes con el Bronce de ese componente.</p><div class="chips">${COMPS.map(c => { const o = t.finals[c.id]?.on; return `<button class="chip d${c.day}${o ? ' on' : ''}" data-a="final" data-t="${esc(t.id)}" data-c="${c.id}" aria-pressed="${!!o}" ${off()}>${o ? CHECK : ''}<span>${esc(c.n)}${!o && licence(t, c) < 2 ? '<br><small>Sin licencia</small>' : ''}</span></button>`; }).join('')}</div>` : on.length ? `<div class="chips" style="margin-top:8px">${on.map(c => `<span class="tag d${c.day}">${esc(c.n)}</span>`).join('')}</div>` : ''}
    ${ps.length ? `<button class="more" data-a="open" data-t="${esc(t.id)}" aria-expanded="${op}">${op ? 'Cerrar' : 'Marcar componentes'}</button>` : ''}</section>`;
  }).join('') || '<div class="empty">Crea un equipo y elige a sus integrantes.</div>'}</div>`;
}
function saveTeam() {
  const d = dlg.data; if (d?.k !== 'team' || !writable()) return; const name = d.name.trim().slice(0, 24), note = d.note.trim().slice(0, 80); if (!name) return $('tmname')?.focus();
  const t = T(d.team), id = t?.id || newId('eq'), had = t ? byTeam[t.id].map(s => s.id) : [], out = [];
  if (!t) Store.addMany([['teams/' + id, { name, order: Math.max(0, ...teams.map(x => x.order)) + 1, note, noteAt: Math.max(now(), num(conf.resetAt) + 1) }]]).catch(e => { problem = e.code; render(); });
  else { if (name !== t.name) out.push(plainOp('teams/' + id, 'name', name)); if (note !== t.note) out.push(plainOp('teams/' + id, 'note', note)); }
  for (const s of MINUS(d.sel, had)) out.push(plainOp('students/' + s, 'team', id));
  for (const s of MINUS(had, d.sel)) out.push(plainOp('students/' + s, 'team', ''));
  closeDlg(); if (out.length) queue(out); else render(true); toast(name, t ? 'Equipo guardado' : 'Equipo creado');
}

/* ---------- Pantalla: Asistencia ---------- */
const flow = cur => tabs(cur, 'flow', [['asistencia', '1. Pasar lista'], ['trios', '2. Equipos']]);
function setRoll(day, vals) {      // vals: [[alumno, true | false | null]]
  if (!writable() || !vals.length) return; const cur = obj(srv.config['lista-' + day]?.m);
  const t = Math.max(now(), num(conf.resetAt) + 1, ...vals.map(([id]) => Math.max(num(latest(cur[id], 0)?.at), ...ops.filter(o => o.path === 'config/lista-' + day && o.guard[1] === id).map(o => o.at)) + 1));
  queue(vals.map(([id, on]) => ({ path: 'config/lista-' + day, create: true, at: t, guard: ['m', id, dev, 'at'], set: [[['m', id, dev], { on, by: who, at: t }]] })));
}
function vRoll() {
  const d = DAYS[ui.day - 1], top = `<div class="lhead rh"><h1>Asistencia</h1>${students.length ? '<button class="btn alt" data-a="exp" data-k="xlsx">Descargar Excel</button>' : ''}</div><div class="frow">${flow('asistencia')}${dayPills()}</div>${dayWarn()}`; if (!students.length) return top + nobody();
  const h = here(d.n).length, g = gone(d.n).length, u = unmarked(d.n).length, w = off();
  const next = u ? '' : `<div class="rdone"><b>Lista del ${d.wd} completa</b>${d.n < 5 ? `<button class="btn" data-a="flow" data-k="trios">${trios[d.n] ? 'Ver los equipos' : 'Armar los equipos'}</button>` : ''}</div>`;
  return `${top}<div class="rsum" id="rsum"><span><b>${h}</b> ${h === 1 ? 'presente' : 'presentes'}</span><span><b>${g}</b> ${g === 1 ? 'ausente' : 'ausentes'}</span><span><b>${u}</b> sin marcar</span></div>
  ${u ? `<div class="acts rbulk"><button class="btn alt" data-a="rollall" data-k="p" ${w}>${u === students.length ? 'Todos presentes' : 'El resto, presentes'}</button>${u < students.length ? `<button class="btn alt" data-a="rollall" data-k="a" ${w}>El resto, ausentes</button>` : ''}</div>` : next}
  <div class="rl">${students.map(s => { const v = roll[d.n][s.id], b = (on, l) => `<button data-a="roll" data-s="${esc(s.id)}" data-k="${on ? 'p' : 'a'}" class="${on ? 'ye' : 'no'}" aria-pressed="${v === on}" aria-label="${esc(s.name)}: ${l.toLowerCase()}" ${w}>${l}</button>`; return `<div class="${v === undefined ? 'un' : ''}"><b>${esc(s.name)}</b>${b(true, 'Presente')}${b(false, 'Ausente')}</div>`; }).join('')}</div>${u ? '' : `<div class="rend">${next}</div>`}`;
}

/* ---------- Pantalla: Horario ---------- */
const tm = m => Math.floor(m / 60) + ':' + p2(m % 60), mins = () => { const d = new Date(now()); return d.getHours() * 60 + d.getMinutes(); };
const dur = n => n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + n % 60 + ' min' : '');
const endOf = l => Math.max(...l.map(b => b.b));
const isToday = d => today().day === d;      // antes del camp muestra el lunes, así se puede ensayar
function nowIn(d) { if (!isToday(d)) return {}; const m = mins(), l = sched[d].l; return { m, cur: l.filter(b => m >= b.a && m < b.b).pop(), next: l.find(b => b.a > m) }; }
function saveSched(day, l, msg, sub) {
  if (!writable()) return; const old = sched[day], put = x => { const n = Math.max(now(), sched[day].at + 1); queue([{ path: 'config/horario-' + day, create: true, at: n, guard: ['at'], set: [[['b'], x], [['by'], who], [['at'], n]] }]); };
  put(l); toast(msg, sub || '', () => put(old.l), day);
}
const push = (l, from, by, skip) => l.map(b => b.id !== skip && b.a >= from ? { ...b, a: b.a + by, b: b.b + by } : b);
function stretch(day, id, by) {
  const l = sched[day].l, x = l.find(b => b.id === id); if (!x) return; by = Math.max(by, 5 - (x.b - x.a)); if (!by) return toast('Un bloque dura al menos 5 minutos');
  const r = push(l, x.b, by, id).map(b => b.id === id ? { ...b, b: b.b + by } : b); if (endOf(r) > 1439) return;
  saveSched(day, r, `${x.t}: ${by > 0 ? '+' : '−'}${Math.abs(by)} min`, `Termina a las ${tm(x.b + by)}. Lo que sigue se corrió.`);
}
function vHor() {
  const d = DAYS[ui.day - 1], S1 = sched[d.n], l = S1.l, { m, cur, next } = nowIn(d.n), w = off();
  if (ui.hmode === 'proyector') {
    const main = clockBox(m, cur, next);
    return `<div class="ph d${d.n}"><img src="icons/koi.png" alt=""><span class="pill">Día ${d.n}</span><h1>${esc(d.theme)}</h1><strong class="clock" id="clock">${tm(mins())}</strong><div class="tools"><button class="btn alt" data-a="go" data-v="proyector">Horario y avance</button><button class="btn alt" data-a="full">Pantalla completa</button>${EXIT}</div></div>
    ${main ? `<div class="hnow k${(cur || next)?.k || 'o'}">${main}</div>` : ''}<ol class="hrow">${l.map(b => `<li class="k${b.k}${b === cur ? ' cur' : m >= b.b ? ' past' : ''}"><span>${tm(b.a)} a ${tm(b.b)}</span><b>${esc(b.t)}</b></li>`).join('')}</ol>`;
  }
  const late = endOf(l.length ? l : PLAN[d.n]) - endOf(PLAN[d.n]);
  return `<div class="lhead"><h1>Horario</h1>${dayPills()}<div class="tog" role="group" aria-label="Modo"><button data-a="hmode" data-m="ayudantes" aria-pressed="true">Editar</button><button data-a="hmode" data-m="proyector" aria-pressed="false">Proyector</button></div></div>${dayWarn()}
  ${late > 0 ? `<div class="warn hw"><span>El día termina a las ${tm(endOf(l))}, ${dur(late)} después de lo planificado.</span></div>` : ''}
  <p class="how">Con −5 y +5 cambia cuánto dura un bloque y se corre todo lo que sigue. Toca el nombre para editarlo.</p>
  <ol class="hl">${l.map((b, i) => { const x = i && l.slice(0, i).find(o => o.b > b.a), D = `data-s="${esc(b.id)}"`; return `<li class="k${b.k}${b === cur ? ' cur' : ''}"><button class="hb" data-a="block" ${D} ${w}><span class="ht">${tm(b.a)} a ${tm(b.b)}</span><b>${esc(b.t)}</b><small>${dur(b.b - b.a)}${b.n ? ` · ${esc(b.n)}` : ''}</small>${b === cur ? `<em>Ahora, ${b.b - m === 1 ? 'queda' : 'quedan'} ${b.b - m} min</em>` : ''}${x ? `<em class="flag">Se cruza con ${esc(x.t)}</em>` : ''}</button><div class="pm"><button data-a="stretch" ${D} data-n="-5" aria-label="${esc(b.t)}: 5 minutos menos" ${w}>−5</button><button data-a="stretch" ${D} data-n="5" aria-label="${esc(b.t)}: 5 minutos más" ${w}>+5</button></div></li>`; }).join('')}</ol>${l.length ? '' : '<div class="empty">Este día no tiene bloques.</div>'}
  <div class="acts" style="margin-top:14px"><button class="btn" data-a="block" data-s="" ${w}>Agregar bloque</button>${S1.at && JSON.stringify(l) !== JSON.stringify(PLAN[d.n]) ? `<button class="btn alt" data-a="hreset" ${w}>Volver al horario original</button>` : ''}</div>${S1.at ? `<p class="mut sm" style="margin-top:10px">Último cambio: ${esc(S1.by)}, ${dkey(S1.at) === dkey(now()) ? '' : dm(S1.at) + ' '}a las ${hm(S1.at)}.</p>` : ''}`;
}
function saveBlock() {
  const d = dlg.data, v = i => $(i).value.trim(), t2 = x => /^\d\d:\d\d/.test(x) ? +x.slice(0, 2) * 60 + +x.slice(3, 5) : NaN, a = t2(v('bka')), b = t2(v('bkb')), t = v('bkt'), er = x => { $('bkerr').textContent = x; };
  if (!t) return er('Falta el nombre.'); if (!(a >= 0 && b >= 0)) return er('Faltan las horas.'); if (b <= a) return er('El término tiene que ser después del inicio.');
  let l = sched[d.day].l; const old = l.find(x => x.id === d.id); if (d.id && !old) { closeDlg(); return toast('Ese bloque ya no existe'); }
  const nb = { id: d.id || 'x' + now().toString(36), a, b, t, n: v('bkn'), k: $('bkk').value };
  if ($('bkpush').checked) l = old ? push(l, old.b, b - old.b, d.id) : push(l, a, b - Math.min(b, ...l.filter(x => x.a >= a).map(x => x.a)), '');
  l = l.filter(x => x.id !== d.id).concat(nb); if (l.some(x => x.a < 0) || endOf(l) > 1439) return er('Con ese cambio el día se pasa de la medianoche.');
  closeDlg(); saveSched(d.day, l.sort((x, y) => x.a - y.a || x.b - y.b), old ? 'Bloque cambiado' : 'Bloque agregado', `${t}, de ${tm(a)} a ${tm(b)}`);
}

/* ---------- Ayudantes ---------- */
function addHelper(n) {      // devuelve el nombre que quedó, o '' si no se pudo
  n = n.replace(/\s+/g, ' ').trim().slice(0, 20); if (!n || auth !== 'in') return ''; const same = helpers.find(h => norm(h.name) === norm(n)); if (same) return same.name;
  const k = Object.keys(HELPERS).find(k => norm(HELPERS[k]) === norm(n)) || 'h' + now().toString(36) + Math.random().toString(36).slice(2, 5); if (HELPERS[k]) n = HELPERS[k];
  setHelper(k, n, true); return n;
}
function setHelper(k, name, on) { const n = Math.max(now(), num(srv.config.ayudantes?.h?.[k]?.at) + 1); queue([{ path: 'config/ayudantes', create: true, at: n, guard: ['h', k, 'at'], set: [[['h', k], { name, on, at: n }]] }]); }
const helperPick = () => helpers.map(h => `<button class="btn${who === h.name ? '' : ' alt'}" data-a="iam" data-n="${esc(h.name)}">${esc(h.name)}</button>`).join('');

/* ---------- Pantalla: Equipos del día (sorteo del día, sin repetir compañeros) ---------- */
const DN = () => Math.min(ui.day, 4);
const KEY2 = (a, b) => a < b ? a + ',' + b : b + ',' + a;
function met(day) {           // parejas que ya trabajaron juntas en los otros días
  const r = new Set();
  for (const d in trios) if (+d !== day) for (const g of trios[d].g) g.forEach((a, i) => g.slice(i + 1).forEach(b => r.add(KEY2(a, b))));
  return r;
}
const repeats = (g, m) => g.flatMap(x => x.flatMap((a, i) => x.slice(i + 1).filter(b => m.has(KEY2(a, b))).map(b => [a, b])));
const sizeOf = d => { const n = Math.round(num(conf['size' + d])); return n >= 2 && n <= 10 ? n : 3; };
function split(n, k) {        // reparte n personas en equipos de k, con 1 de diferencia como máximo y sin dejar a nadie solo
  let g = Math.max(1, Math.round(n / k)); while (g > 1 && Math.floor(n / g) < 2) g--;
  return Array.from({ length: g }, (_, i) => Math.floor(n / g) + (i < n % g ? 1 : 0));
}
const plan = (n, k) => { const c = {}; split(n, k).forEach(z => { c[z] = (c[z] || 0) + 1; }); return list(Object.keys(c).sort((a, b) => b - a).map(z => `${c[z]} ${c[z] === 1 ? 'equipo' : 'equipos'} de ${z}`)); };
function draw(ids, day) {
  const n = ids.length, m = met(day), rnd = k => Math.floor(Math.random() * k), sizes = split(n, sizeOf(day)), tm = Object.fromEntries(students.map(s => [s.id, s.team]));
  if (sizes.length < 2) return n ? [ids.slice()] : [];
  // Repetir compañero pesa mucho; coincidir con el equipo del proyecto, poco.
  const cost = x => { let c = 0; for (let i = 0; i < x.length; i++) for (let j = 0; j < i; j++) { if (m.has(KEY2(x[i], x[j]))) c += 100; const t = tm[x[i]]; if (t && t === tm[x[j]]) c++; } return c; };
  let best = null, bc = Infinity;
  for (let r = 0; r < 25 && bc > 0; r++) {
    const p = ids.slice(); for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1); [p[i], p[j]] = [p[j], p[i]]; }
    let o = 0; const g = sizes.map(z => p.slice(o, o += z)), cs = g.map(cost); let c = cs.reduce((a, b) => a + b, 0);
    for (let k = 0; k < 4000 && c > 0; k++) {
      const a = rnd(g.length), b = rnd(g.length); if (a === b) continue; const i = rnd(g[a].length), j = rnd(g[b].length);
      [g[a][i], g[b][j]] = [g[b][j], g[a][i]]; const ca = cost(g[a]), cb = cost(g[b]), nc = c - cs[a] - cs[b] + ca + cb;
      if (nc <= c) { c = nc; cs[a] = ca; cs[b] = cb; } else [g[a][i], g[b][j]] = [g[b][j], g[a][i]];
    }
    if (c < bc) { bc = c; best = g.map(x => x.slice()); }
  }
  return best;
}
function saveTrios(day, g, out) {
  const n = Math.max(now(), num(conf.resetAt) + 1, num(trios[day]?.at) + 1);
  return queue([{ path: 'config/trios-' + day, create: true, at: n, guard: ['at'], set: [[['g'], g.filter(x => x.length).map(x => x.join(','))], [['out'], out], [['by'], who], [['at'], n]] }]);
}
let spin = null, picked = null;
const outNow = () => gone(ui.day).map(s => s.id);
function startSpin() {
  if (spin || !writable()) return; const day = ui.day; if (!rollDone(day)) return toast('Primero hay que pasar la lista', `Quedan ${unmarked(day).length} sin marcar.`);
  const out = outNow(), ids = here(day).map(s => s.id); if (ids.length < 2) return toast('Se necesitan al menos 2 presentes');
  const g = draw(ids, day); picked = null; saveTrios(day, g, out);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return render(true);
  spin = { g, t0: now(), pool: ids.map(id => S(id)?.name || '') }; render(true); scrollTo(0, 0);
  const STEP = Math.min(380, 3800 / g.length), WAIT = 2000, t0 = performance.now(), iv = setInterval(() => {
    const t = performance.now() - t0, open = Math.floor((t - WAIT) / STEP), cards = document.querySelectorAll('.tr.sp');
    if (t > WAIT + STEP * g.length + 500 || !spin) { clearInterval(iv); spin = null; render(true); try { navigator.vibrate?.(60); } catch (e) {} return; }
    cards.forEach((c, i) => { const on = i <= open; if (on && c.classList.contains('ok')) return; c.classList.toggle('ok', on); c.querySelectorAll('span').forEach((s, j) => { s.textContent = on ? S(g[i][j])?.name || '' : spin.pool[Math.floor(Math.random() * spin.pool.length)]; }); });
  }, 80);
}
function vTrios() {
  const top = `<div class="frow">${flow('trios')}${dayPills()}</div>${dayWarn()}`, d = DAYS[ui.day - 1]; if (!students.length) return `<h1>Equipos</h1>${top}${nobody()}`;
  if (d.n === 5) return `<h1>Equipos</h1>${top}<div class="sec"><p>El viernes cada quien trabaja con su equipo del proyecto final.</p><div class="acts"><button class="btn" data-a="go" data-v="proyecto">Ver los equipos</button></div></div>`;
  const wheel = `<div class="wh${spin ? ' go' : ''}" aria-hidden="true"><div class="ws"></div><img src="icons/koi.png" alt=""></div>`;
  if (spin) return `<h1>Equipos del ${d.wd}</h1><div class="tw d${d.n}">${wheel}<div class="trs2">${spin.g.map((x, i) => `<section class="tr sp"><h3>Equipo ${i + 1}</h3>${x.map(() => '<span></span>').join('')}</section>`).join('')}</div></div>`;
  const t = trios[d.n], out = gone(d.n), miss = unmarked(d.n).length, np = here(d.n).length;
  if (!t && miss) return `<h1>Equipos del ${d.wd}</h1>${top}<div class="tw one d${d.n} locked">${wheel}<div><p class="lead"><b>Primero hay que pasar la lista del ${d.wd}.</b></p><p>${miss === students.length ? 'La ruleta arma los equipos solo con quienes vinieron.' : `Quedan ${miss} sin marcar.`}</p><p style="margin-top:14px"><button class="btn spinb" data-a="flow" data-k="asistencia">Pasar lista</button></p></div></div>`;
  const k = sizeOf(d.n), size = `<div class="stp"><b>Personas por equipo</b><div><button data-a="size" data-n="${k - 1}" data-s="menos" aria-label="Menos" ${k > 2 ? off() : 'disabled'}>−</button><strong id="size">${k}</strong><button data-a="size" data-n="${k + 1}" data-s="mas" aria-label="Más" ${k < 10 ? off() : 'disabled'}>+</button></div><span class="sm" id="plan">${np} ${np === 1 ? 'presente' : 'presentes'}: ${np ? plan(np, k) : 'nadie'}${t ? '. Se aplica al sortear de nuevo.' : ''}</span></div>`;
  const go1 = miss ? `<div><p class="sm b6">Para sortear de nuevo hay que completar la lista: ${miss === 1 ? 'queda 1' : `quedan ${miss}`} sin marcar.</p><button class="btn alt" data-a="flow" data-k="asistencia">Pasar lista</button></div>` : `<button class="btn spinb" data-a="spin" ${off()}>${t ? 'Sortear de nuevo' : 'Girar la ruleta'}</button>`;
  const abs = out.length ? `<p class="abs sm"><b>${out.length === 1 ? 'Ausente' : 'Ausentes'}:</b> ${esc(list(out.map(s => s.name)))}</p>` : '';
  if (!t) return `<h1>Equipos del ${d.wd}</h1>${top}<div class="tw one d${d.n}">${wheel}<div><p class="lead">${d.n === 4 ? 'El jueves trabajan con su equipo del proyecto. Si prefieren, también se puede sortear.' : 'La ruleta evita repetir compañeros de otros días.'}</p>${size}${go1}${abs}</div></div>`;
  const inG = new Set(t.g.flat()), loose = students.filter(s => !inG.has(s.id) && !out.includes(s)), left = out.filter(s => inG.has(s.id)), rp = repeats(t.g, met(d.n)), nm = id => S(id).name;
  const p = id => `<button class="${picked === id ? 'sel' : ''}" data-a="swap" data-s="${esc(id)}" aria-pressed="${picked === id}" ${off()}>${esc(nm(id))}</button>`;
  return `<div class="lhead"><h1>Equipos del ${d.wd}</h1>${wide.matches ? '<button class="btn alt" data-a="full">Pantalla completa</button>' : ''}</div>${top}
  ${rp.length ? `<div class="att" style="margin-bottom:12px"><span><b>Se repiten:</b> ${esc(rp.slice(0, 4).map(([a, b]) => `${nm(a)} con ${nm(b)}`).join('; '))}${rp.length > 4 ? ` y ${rp.length - 4} parejas más` : ''}</span></div>` : ''}
  ${left.length ? `<div class="att" style="margin-bottom:12px"><span><b>${left.length === 1 ? 'Está ausente' : 'Están ausentes'} y ${left.length === 1 ? 'sigue' : 'siguen'} en un equipo:</b> ${esc(list(left.map(s => s.name)))}</span><button data-a="dropgone" ${off()}><b>Sacar de los equipos</b></button></div>` : ''}
  <p class="how">${picked && S(picked) ? `<b>${esc(nm(picked))}:</b> toca a otra persona para intercambiarlas, o un equipo para moverla ahí.` : 'Para un cambio, toca a una persona.'}</p>
  <div class="trs2 d${d.n}">${t.g.map((x, i) => `<section class="tr"><h3>${picked && !x.includes(picked) ? `<button data-a="moveto" data-i="${i}">Mover al equipo ${i + 1}</button>` : `Equipo ${i + 1}`}</h3>${x.map(p).join('')}</section>`).join('')}</div>
  ${loose.length ? `<div class="loose"><b>Sin equipo</b>${loose.map(s => p(s.id)).join('')}</div>` : ''}<div class="again2">${size}${go1}${abs}</div>`;
}
function changeTrio(f) { const t = trios[ui.day]; if (!t || !writable()) return; const g = t.g.map(x => x.slice()); f(g); picked = null; saveTrios(ui.day, g, outNow()); }
const triosNow = m => trios[today().camp ? today().day : m.day]?.g || [];
const trioBtn = () => `<button class="btn alt trb" data-a="go" data-v="${trios[ui.day] || rollDone(ui.day) ? 'trios' : 'asistencia'}">${trios[ui.day] ? `Ver equipos del ${DAYS[ui.day - 1].wd}` : rollDone(ui.day) ? 'Sortear equipos' : 'Pasar lista'}</button>`;

/* ---------- Pantalla: Ajustes ---------- */
function logItems() {
  const g = {}, put = (f, k, id, e) => { const key = [f, k, e.by, e.at, e.on].join('|'); (g[key] ??= { f, k, by: e.by, at: e.at, on: e.on, ids: [] }).ids.push(id); };
  for (const s of students) for (const f of ['stamps', 'prizes', 'trophies']) for (const k in s[f]) put(f, k, s.id, s[f][k]);
  for (const t of teams) for (const k in t.finals) put('finals', k, t.id, t.finals[k]);
  return Object.values(g).sort((a, b) => b.at - a.at).slice(0, 50);
}
function logText(x) {
  const team = x.f === 'finals', to = names(x.ids.map(i => (team ? T(i) : S(i))?.name || i)), c = C[x.k]?.n;
  if (x.f === 'stamps') return `${x.on ? 'selló' : 'quitó'} ${M[x.k]?.n || x.k} a ${to}`;
  if (team) return `${x.on ? 'marcó' : 'desmarcó'} ${c} en el proyecto final de ${to}`;
  return `${x.on ? 'entregó' : 'anuló la entrega de'} ${x.f === 'prizes' ? PZ[x.k]?.n || 'un premio' : 'mini-trofeo de ' + c} a ${to}`;
}
function prizeTab(w) {
  const old = Object.values(PZ).filter(p => !p.on), l = prizes.map(p => p.last).concat(old.map(p => p.last)).filter(Boolean).sort((a, b) => b.at - a.at)[0];
  return `<div class="sec narrow"><h2>Escala de premios</h2><p>Lo que ya entregaron queda como entregado aunque cambies la cantidad. Lo que falta por entregar sigue la escala nueva.</p>
  <div class="note"><b>El pasaporte impreso dice 10, 20 y 30 sellos</b>Si cambias la escala, avísale al curso.</div>
  <div class="pzl">${prizes.map(p => { const g = given(p.k).length, e = earned(p).length, D = `data-s="${esc(p.k)}"`; return `<div class="pz"><label class="f">Premio<input type="text" data-c="pzn" ${D} value="${esc(p.n)}" maxlength="40" autocomplete="off" enterkeyhint="done" ${w}></label><label class="f">Sellos<input type="number" data-c="pzm" ${D} value="${p.at}" min="1" max="${TOTAL}" step="1" inputmode="numeric" enterkeyhint="done" ${w}></label><p class="mut">Entregado a ${g}. Por entregar: ${e}.</p><button class="btn rm" data-a="pzrm" ${D} aria-label="Quitar ${esc(p.n)}" ${w}>Quitar</button></div>`; }).join('') || '<div class="empty">No hay premios. Agrega uno abajo.</div>'}</div>
  <h2 style="margin-top:12px">Agregar un premio</h2><form id="addpz" class="pz"><label class="f">Premio<input type="text" id="pzname" maxlength="40" autocomplete="off" ${w}></label><label class="f">Sellos<input type="number" id="pzmin" min="1" max="${TOTAL}" step="1" inputmode="numeric" ${w}></label><button class="btn" ${w}>Agregar</button></form>
  ${old.length ? `<p class="mut">Premios retirados: ${esc(list(old.map(p => p.n)))}. Si agregas uno con el mismo nombre, vuelve con sus entregas.</p>` : ''}${l ? `<p class="mut">Último cambio: ${esc(l.by)}, ${when(l)}.</p>` : ''}</div>`;
}
const okMin = v => /^\d+$/.test(String(v).trim()) && +v >= 1 && +v <= TOTAL;
const badMin = () => toast('Esa cantidad no sirve', `Escribe un número entre 1 y ${TOTAL}.`);
let shown = [], installEv = null, openUntil = 0, keyErr = '';
function vAj() {
  const w = off(), cur = ['premios', 'impresion', 'historial', 'borrar'].includes(ui.aj) ? ui.aj : 'general'; let r;
  if (cur === 'historial') { shown = logItems(); r = `<div class="sec"><h2>Últimas acciones</h2>${shown.length ? `<ul class="log">${shown.map((x, i) => `<li><span class="mut sm">${dkey(x.at) === dkey(now()) ? '' : dm(x.at) + ' '}${hm(x.at)}</span><span><b>${esc(x.by)}</b> ${esc(logText(x))}</span><button data-a="logundo" data-i="${i}" data-at="${x.at}" ${w}>Deshacer</button></li>`).join('')}</ul>` : '<p class="mut">Aún no hay acciones.</p>'}</div>`; }
  else if (cur === 'premios') r = prizeTab(w);
  else if (cur === 'impresion') r = tintTab(w);
  else if (cur === 'borrar') r = `<div class="sec narrow">${now() < openUntil ? `<div class="danger"><h2>Borrar todos los sellos</h2><p>Úsalo después de practicar. Deja en cero sellos, asistencia, equipos del día, premios entregados, pedidos de impresión, tandas de copas, componentes del proyecto final y el sexo de cada ficha. Se mantienen los nombres, los equipos del proyecto, el horario, la escala de premios y el inventario.</p><div><button class="btn bad" data-a="reset" ${w}>Borrar todos los sellos</button></div>${num(conf.resetAt) ? `<p class="sm">Último borrado: ${dm(conf.resetAt)} a las ${hm(conf.resetAt)}, por ${esc(conf.resetBy)}. <button class="back" data-a="unreset" ${w}>Recuperar lo borrado</button></p>` : ''}
    <hr><h2>Terminar el camp</h2><p>Elimina de la base de datos a todos los alumnos, equipos y sellos, y el inventario con sus gastos y préstamos. No se puede deshacer.</p><div><button class="btn bad" data-a="end" ${w}>Eliminar los datos</button></div></div><div class="acts"><button class="btn alt" data-a="lock">Bloquear</button></div>` : `<div class="danger"><h2>Zona bloqueada</h2><p>Desde aquí se borran los datos de todos. Escribe la clave del camp para abrirla por 2 minutos.</p><form id="unlock" class="addf"><input type="password" id="key2" autocomplete="off" aria-label="Clave del camp" ${w}><button class="btn" id="key2go" ${w}>Abrir</button></form><p class="err" id="kerr" role="alert">${esc(keyErr)}</p>${Store.mode === 'demo' ? '<p class="sm mut">En el modo demo la clave es demo.</p>' : ''}</div>`}</div>`;
  else r = `<div class="set"><div><div class="sec"><h2>Respaldo</h2><p>Guarda uno al cerrar cada día. Contiene los nombres: no lo subas a GitHub.</p><div class="acts"><button class="btn" data-a="exp" data-k="json">Guardar respaldo</button><button class="btn alt" data-a="exp" data-k="csv">Planilla CSV</button><button class="btn alt" data-a="exp" data-k="xlsx">Asistencia en Excel</button></div><label class="f">Recuperar un respaldo<input type="file" id="imp" data-c="imp" accept=".json,application/json" ${w}></label></div></div>
    <div><div class="sec"><h2>Ayudantes</h2><p>Para entrar, usan la misma clave del camp y eligen su nombre.</p><div class="hp">${helpers.map(h => `<div><b>${esc(h.name)}</b>${h.name === who ? '<span class="mut sm">Este dispositivo</span>' : `<button class="btn rm" data-a="rmhelp" data-s="${esc(h.id)}" aria-label="Quitar a ${esc(h.name)}" ${w}>Quitar</button>`}</div>`).join('')}</div><form id="addhelp" class="addf"><input type="text" id="helpname" maxlength="20" autocomplete="off" placeholder="Nombre" aria-label="Nombre del ayudante" ${w}><button class="btn" ${w}>Agregar</button></form></div>
    <div class="sec"><h2>Aviso de rato sin sellos</h2><p>En la vista En vivo aparece quien pase este tiempo sin sellos nuevos, solo durante los bloques de tipo Misiones del Horario. No cuenta a quienes están ausentes.</p><label class="f" style="max-width:220px">Minutos<select id="stuck" data-c="stuck" ${w}>${[10, 15, 20, 25, 30, 40].map(n => `<option ${n === stuckMin() ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <div class="sec"><h2>Este dispositivo</h2><div class="acts">${installEv ? '<button class="btn" data-a="install">Instalar la app</button>' : ''}<button class="btn alt" data-a="who">Cambiar quién eres</button><button class="btn alt" data-a="logout">${Store.mode === 'demo' ? 'Salir del modo demo' : 'Cerrar sesión'}</button></div><p class="mut sm">Versión ${esc(VERSION)}</p></div></div></div>`;
  return `<h1>Ajustes</h1>${tabs(cur, 'aj', [['general', 'General'], ['premios', 'Premios'], ['impresion', 'Impresión 3D'], ['historial', 'Historial'], ['borrar', 'Borrar datos']])}${r}`;
}
const backup = () => ({ app: 'sellos-del-camp', v: 3, savedAt: now(), roll, premios: Object.values(PZ).map(({ k, n, at, on, im }) => ({ k, n, at, on, im })), impresion: { pedidos: P3.o, placas: P3.l, colores: P3.tint, filamento: Object.fromEntries(Object.entries(P3.fil).filter(([, f]) => f.at).map(([k, f]) => [k, { g: f.g, t: f.t }])) }, copas: PC.l.map(({ id, c, t }) => ({ id, c, t })), inventario: Object.entries(obj(srv.config.inventario?.m)).flatMap(([k, o]) => Object.keys(obj(o)).map(id => [k, id, latest(o[id], 0)?.v])).filter(x => x[2] !== undefined), teams: teams.map(({ id, name, order, note, finals }) => ({ id, name, order, note, finals })), students: students.map(({ id, name, team, order, stamps, prizes, trophies }) => ({ id, name, team, order, sexo: sex[id], stamps, prizes, trophies })) });
function csv() {
  const q = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  return '\ufeff' + [['Alumno', 'Equipo del proyecto', 'Total', ...DAYS.map(d => `Asistencia ${d.wd}`), ...MISSIONS.map(m => `Día ${m.day}: ${m.n}`)], ...students.map(s => [s.name, T(s.team)?.name || '', s.total, ...DAYS.map(d => ({ true: 'Presente', false: 'Ausente' })[roll[d.n][s.id]] || ''), ...MISSIONS.map(m => has(s, m.id) ? 1 : 0)])].map(r => r.map(q).join(';')).join('\r\n');
}
/* ---------- Asistencia en Excel ----------
   Un .xlsx es un zip con archivos XML. Aquí se escribe a mano, sin comprimir, para no depender de internet ni de otra librería. */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? n >>> 1 ^ 0xEDB88320 : n >>> 1; return n >>> 0; });
function zip(files) {      // [[nombre, texto]] a bytes
  const te = new TextEncoder(), le = (...a) => a.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => v / 2 ** (8 * i) & 255)), body = [], dir = []; let pos = 0, dlen = 0;
  for (const [name, text] of files) {
    const n = te.encode(name), b = te.encode(text); let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; c = (c ^ 0xFFFFFFFF) >>> 0;
    const meta = le([20, 2], [2048, 2], [0, 2], [0, 2], [0x5C21, 2], [c, 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]);      // fecha fija: 1/1/2026
    const d = le([0x02014b50, 4], [20, 2]).concat(meta, le([0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]), [...n]); dir.push(new Uint8Array(d)); dlen += d.length;
    const h = new Uint8Array(le([0x04034b50, 4]).concat(meta, [...n])); body.push(h, b); pos += h.length + b.length;
  }
  return new Blob([...body, ...dir, new Uint8Array(le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [dlen, 4], [pos, 4], [0, 2]))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const HEAD = ['N°', 'Nombre', ...DAYS.map(d => dayTag(d)), 'Días presente', '% de asistencia'], rollText = v => v === true ? 'Presente' : v === false ? 'Ausente' : 'Sin registro';
function sheet() {      // solo asistencia: va a otras personas, así que no lleva sexo, sellos ni premios
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', SM = `xmlns="${NS}spreadsheetml/2006/main"`, ss = [], idx = new Map();
  const str = v => { v = String(v).replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD]/g, ''); if (!idx.has(v)) { idx.set(v, ss.length); ss.push(v); } return idx.get(v); };
  const t = (ref, v, st) => `<c r="${ref}" s="${st}" t="s"><v>${str(v)}</v></c>`, n = (ref, v, st) => `<c r="${ref}" s="${st}"><v>${v}</v></c>`, f = (ref, fx, v, st) => v === '' ? `<c r="${ref}" s="${st}" t="str"><f>${esc(fx)}</f><v></v></c>` : `<c r="${ref}" s="${st}"><f>${esc(fx)}</f><v>${v}</v></c>`;
  const row = (r, c, h) => `<row r="${r}"${h ? ` ht="${h}" customHeight="1"` : ''}>${c}</row>`, D = 'CDEFG', r0 = 6, r1 = r0 + students.length - 1, tr = r1 + 1, dt = new Date(now()), rows = [];
  rows.push(row(1, t('A1', 'Introducción a la Robótica y el mundo Maker, Academia STEM UC', 1), 24), row(2, t('A2', 'Asistencia del lunes 11 al viernes 15 de enero de 2027', 2)), row(3, t('A3', `Generado el ${p2(dt.getDate())}/${p2(dt.getMonth() + 1)}/${dt.getFullYear()} a las ${hm(dt)}`, 2)), row(5, HEAD.map((h, i) => t('ABCDEFGHI'[i] + 5, h, 3)).join(''), 32));
  students.forEach((s, i) => {
    const r = r0 + i, v = DAYS.map(d => roll[d.n][s.id]), h = v.filter(x => x === true).length, k = v.filter(x => x !== undefined).length, g = `C${r}:G${r}`;
    rows.push(row(r, n('A' + r, i + 1, 5) + t('B' + r, s.name, 4) + v.map((x, j) => t(D[j] + r, rollText(x), x === true ? 6 : x === false ? 7 : 8)).join('') + f('H' + r, `COUNTIF(${g},"Presente")`, h, 5) + f('I' + r, `IF(COUNTIF(${g},"Presente")+COUNTIF(${g},"Ausente")=0,"",H${r}/(COUNTIF(${g},"Presente")+COUNTIF(${g},"Ausente")))`, k ? h / k : '', 9)));
  });
  rows.push(row(tr, `<c r="A${tr}" s="10"/>` + t('B' + tr, 'Total de presentes', 10) + DAYS.map((d, j) => { const g = `${D[j]}${r0}:${D[j]}${r1}`; return f(D[j] + tr, `IF(COUNTIF(${g},"Presente")+COUNTIF(${g},"Ausente")=0,"",COUNTIF(${g},"Presente"))`, here(d.n).length + gone(d.n).length ? here(d.n).length : '', 11); }).join('') + `<c r="H${tr}" s="11"/><c r="I${tr}" s="11"/>`, 20));
  rows.push(row(tr + 2, t('A' + (tr + 2), 'El % se calcula sobre los días en que se pasó lista. Los días sin registro no cuentan.', 12)));
  const xf = (font, fill, border, al, num = 0) => `<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${al}/></xf>`, C1 = ' horizontal="center"', font = (sz, rgb, x = '') => `<font>${x}<sz val="${sz}"/><color rgb="FF${rgb}"/><name val="Calibri"/><family val="2"/></font>`, fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`, side = ['left', 'right', 'top', 'bottom'].map(k => `<${k} style="thin"><color rgb="FFC9CCDA"/></${k}>`).join('');
  const styles = `${X}<styleSheet ${SM}><fonts count="6">${font(11, '211D33')}${font(15, '27419D', '<b/>')}${font(11, '5A566B')}${font(11, 'FFFFFF', '<b/>')}${font(11, '211D33', '<b/>')}${font(11, '9C0F36', '<b/>')}</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('27419D')}${fill('E3EEFF')}${fill('FBDDE3')}${fill('EDEFF7')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${side}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="13">${[xf(0, 0, 0, ''), xf(1, 0, 0, ''), xf(2, 0, 0, ''), xf(3, 2, 1, C1 + ' wrapText="1"'), xf(0, 0, 1, ' horizontal="left" indent="1"'), xf(0, 0, 1, C1), xf(0, 3, 1, C1), xf(5, 4, 1, C1), xf(2, 0, 1, C1), xf(0, 0, 1, C1, 9), xf(4, 5, 1, ' horizontal="left" indent="1"'), xf(4, 5, 1, C1), xf(2, 0, 0, '')].join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const cols = [5, 32, 13, 13, 13, 13, 13, 11, 16].map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
  const ws = `${X}<worksheet ${SM}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:I${tr + 2}"/><sheetViews><sheetView showGridLines="0" tabSelected="1" workbookViewId="0"><pane xSplit="2" ySplit="5" topLeftCell="C6" activePane="bottomRight" state="frozen"/><selection pane="topRight" activeCell="C1" sqref="C1"/><selection pane="bottomLeft" activeCell="A6" sqref="A6"/><selection pane="bottomRight" activeCell="C6" sqref="C6"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="17" customHeight="1"/><cols>${cols}</cols><sheetData>${rows.join('')}</sheetData><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  const REL = NS + 'package/2006/relationships', OD = NS + 'officeDocument/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return zip([['[Content_Types].xml', `${X}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${CT}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="${CT}sharedStrings+xml"/></Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${REL}"><Relationship Id="rId1" Type="${OD}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook ${SM} xmlns:r="${OD}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets><sheet name="Asistencia" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">Asistencia!$5:$5</definedName></definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${REL}"><Relationship Id="rId1" Type="${OD}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${OD}/styles" Target="styles.xml"/><Relationship Id="rId3" Type="${OD}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', ws], ['xl/styles.xml', styles],
    ['xl/sharedStrings.xml', `${X}<sst ${SM} uniqueCount="${ss.length}">${ss.map(v => `<si><t xml:space="preserve">${esc(v)}</t></si>`).join('')}</sst>`]]);
}
const plain = () => [HEAD.slice(0, 7), ...students.map((s, i) => [i + 1, /^[=+\-@]/.test(s.name) ? "'" + s.name : s.name, ...DAYS.map(d => rollText(roll[d.n][s.id]))])].map(r => r.join('\t')).join('\n');
function save(kind) {
  if (kind === 'xlsx' && !students.length) return toast('Todavía no hay alumnos');
  const d = new Date(), xl = kind === 'xlsx', name = xl ? 'Asistencia Academia Robotica 2027.xlsx' : `sellos-${dkey(d)}-${p2(d.getHours())}${p2(d.getMinutes())}.${kind}`, data = xl ? plain() : kind === 'csv' ? csv() : JSON.stringify(backup());
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(xl ? sheet() : new Blob([data], { type: kind === 'csv' ? 'text/csv' : 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } catch (e) {}
  // La descarga no avisa si falló: siempre se ofrece copiar.
  if (dlg.data?.k === 'word') { dlg.data.saved = true; const n = $('saved'); if (n) n.textContent = `Se descargó ${name}. Revisa que esté en tus descargas.`; wordOk(); } else openDlg({ k: 'copy', text: data, name, note: xl ? rollGap() : '' });
}
function rollGap() { const t = today(), l = DAYS.filter(d => (!t.camp || d.n <= t.day) && unmarked(d.n).length); return l.length ? `Falta completar la lista de: ${list(l.map(d => d.wd))}. Ahí aparece «Sin registro».` : ''; }
const wordOk = () => { const b = $('bgo'), d = dlg.data; if (b) b.disabled = !(d?.saved && $('bword').value.trim().toUpperCase() === d.w); };

/* ---------- Diálogos ---------- */
const dlg = $('dlg'); dlg.data = null; let dlgShield = 0, dlgHtml = '';
const mustAnswer = () => dlg.data?.k === 'who' && !who;
function openDlg(d) { if (veil && ['seal', 'team', 'color', 'done3'].includes(d.k)) return; if (veil && d.k === 'copy') d.text = ''; dlg.data = d; dlgHtml = ''; drawDlg(); if (dlg.data && !dlg.open) { dlg.showModal(); dlg.scrollTop = 0; dlgShield = now() + 350; } }
function closeDlg() { dlg.data = null; if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { if (mustAnswer()) dlg.showModal(); else { dlg.data = null; render(); } });
dlg.addEventListener('cancel', e => { if (mustAnswer()) e.preventDefault(); });
dlg.addEventListener('click', e => { if (e.target === dlg && now() > dlgShield && !mustAnswer() && !['word', 'team', 'block', 'gasto', 'prest', 'cosa', 'imp3'].includes(dlg.data?.k)) dlg.close(); });
const WORDS = {
  BORRAR: { t: 'Borrar todos los sellos', p: 'También se borran la asistencia, los equipos del día, los pedidos de impresión y el sexo de cada ficha. Los nombres, los equipos del proyecto y la escala de premios se mantienen.', y: 'Borrar sellos' },
  TERMINAR: { t: 'Eliminar los datos del camp', p: 'Se eliminan alumnos, equipos, sellos e inventario para siempre, en todos los dispositivos.', y: 'Eliminar todo' }
};
const again = d => (ui.last || []).filter(id => { const s = S(id); return s && !has(s, d.m); });
function drawDlg() {
  const d = dlg.data; if (!d) return; let h = ''; const cancel = '<button class="btn alt" data-a="close">Cancelar</button>';
  if (d.k === 'who') h = `<h2 id="dlgt">¿Quién eres?</h2><p>Tu nombre queda junto a cada sello que pongas desde este dispositivo.</p><div class="pick" id="pick">${helperPick()}</div><form id="newhelp"><label class="f">¿No estás en la lista? Escribe tu nombre<span class="addf"><input type="text" id="helpme" maxlength="20" autocomplete="off"><button class="btn">Agregarme</button></span></label></form>`;
  if (d.k === 'seal') {
    const m = M[d.m], free = students.filter(s => !has(s, m.id)), had = students.filter(s => has(s, m.id)); d.sel = d.sel.filter(id => free.some(s => s.id === id));
    const n = d.sel.length, l = again(d), offer = l.length && MINUS(l, d.sel).length;
    h = `<div class="d${m.day}"><div><p><span class="pill">Día ${m.day}</span>${today().camp && today().day !== m.day ? ` hoy es Día ${today().day}` : ''}</p><h2 id="dlgt" style="margin-top:6px">${esc(m.n)}</h2></div>
    ${offer ? `<button class="btn alt again" data-a="again">Los mismos de recién: ${esc(names(l.map(i => S(i).name)))}</button>` : ''}
    ${free.length && triosNow(m).length ? `<div class="tsc" role="group" aria-label="Elegir un equipo de hoy">${triosNow(m).map((x, i) => { const f = x.filter(id => !has(S(id), m.id)); return f.length ? `<button data-a="trio" data-s="t${i}" data-i="${i}" class="${f.every(id => d.sel.includes(id)) ? 'sel' : ''}"><b>Equipo ${i + 1}</b>${esc(list(f.map(id => S(id).name)))}</button>` : ''; }).join('')}</div>` : ''}
    ${free.length ? `<div class="grid">${free.map(s => { const on = d.sel.includes(s.id); return `<button class="${on ? 'sel' : ''}" data-a="tick" data-s="${esc(s.id)}" aria-pressed="${on}">${on ? CHECK : ''}<span>${esc(s.name)}${goneToday(s) ? '<small>Ausente</small>' : ''}</span></button>`; }).join('')}</div>` : '<p><b>Todos ya tienen este sello.</b></p>'}
    ${had.length ? `<details ${d.had ? 'open' : ''}><summary data-a="had">Ya lo tienen (${had.length})</summary><p class="sm">${esc(list(had.map(s => s.name)))}. Para corregir, entra a Alumnos.</p></details>` : ''}
    <div class="foot">${free.length ? `<button class="btn seal" id="seal" data-a="seal" ${n && writable() ? '' : 'disabled'}>${!n ? 'Elige a quiénes sellar' : n === 1 ? `Sellar a ${esc(S(d.sel[0]).name)}` : `Sellar a ${n}`}</button>` : ''}<button class="btn alt" data-a="close">Cerrar</button></div></div>`;
  }
  if (d.k === 'color') h = colorDlg(d);
  if (d.k === 'done3') h = doneDlg(d);
  if (d.k === 'fil') h = filDlg(d);
  if (DLGI[d.k]) h = DLGI[d.k](d);
  if (d.k === 'team') h = `<h2 id="dlgt">${d.team ? 'Editar equipo' : 'Crear equipo'}</h2><label class="f">Nombre del equipo<input type="text" id="tmname" maxlength="24" value="${esc(d.name)}" autocomplete="off"></label><label class="f">Proyecto (opcional)<input type="text" id="tmnote" maxlength="80" value="${esc(d.note)}" autocomplete="off"></label><p class="b6">Integrantes (${d.sel.length})</p>
    <div class="grid d5">${students.map(s => { const on = d.sel.includes(s.id), o = s.team && s.team !== d.team ? T(s.team) : null; return `<button class="${on ? 'sel' : ''}" data-a="tick" data-s="${esc(s.id)}" aria-pressed="${on}">${on ? CHECK : ''}<span>${esc(s.name)}${o ? `<small>${esc(o.name)}</small>` : ''}</span></button>`; }).join('')}</div>${d.team ? `<div><button class="btn rm" data-a="rmteam">Quitar este equipo</button></div>` : ''}<div class="foot"><button class="btn seal" data-a="saveteam">Guardar</button>${cancel}</div>`;
  if (d.k === 'block') { const b = d.b, z = m => p2(Math.floor(m / 60)) + ':' + p2(m % 60); h = `<h2 id="dlgt">${d.id ? 'Editar bloque' : 'Agregar bloque'}</h2><label class="f">Nombre<input type="text" id="bkt" maxlength="40" value="${esc(b.t)}" autocomplete="off"></label><div class="two2"><label class="f">Inicio<input type="time" id="bka" value="${z(b.a)}"></label><label class="f">Término<input type="time" id="bkb" value="${z(b.b)}"></label></div><label class="f">Tipo<select id="bkk">${Object.entries(KINDS).map(([k, n]) => `<option value="${k}" ${k === b.k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="f">Detalle (opcional)<input type="text" id="bkn" maxlength="80" value="${esc(b.n)}" autocomplete="off"></label><label class="show"><input type="checkbox" id="bkpush" checked>Correr también lo que sigue</label><p class="err" id="bkerr" role="alert"></p>${d.id ? '<div><button class="btn rm" data-a="rmblock">Quitar este bloque</button></div>' : ''}<div class="foot"><button class="btn seal" data-a="saveblock">Guardar</button>${cancel}</div>`; }
  if (d.k === 'ask') h = `<h2 id="dlgt">${esc(d.t)}</h2><p>${esc(d.p)}</p><div class="acts"><button class="btn${d.bad ? ' bad' : ''}" data-a="yes">${esc(d.y)}</button>${cancel}</div>`;
  if (d.k === 'word') { const w = WORDS[d.w]; h = `<h2 id="dlgt">${w.t}</h2><p>${w.p}</p><p class="b6">1. Guarda un respaldo</p><div><button class="btn" data-a="exp" data-k="json">Guardar respaldo</button></div><p id="saved" class="sm b6"></p><label class="f">2. Escribe ${d.w} para confirmar<input type="text" id="bword" autocomplete="off" autocapitalize="characters"></label><div class="acts"><button class="btn bad" id="bgo" data-a="doword" disabled>${w.y}</button>${cancel}</div>`; }
  if (d.k === 'copy') h = `<h2 id="dlgt">Archivo listo</h2><p>Busca <b>${esc(d.name)}</b> en tus descargas.${d.text ? ` Si no aparece, copia el texto y ${/xlsx$/.test(d.name) ? 'pégalo en una planilla' : 'guárdalo en un documento'}.` : ''}</p>${d.note ? `<p class="b6">${esc(d.note)}</p>` : ''}${d.text ? `<textarea id="ctext" rows="5" readonly aria-label="Contenido del archivo">${esc(d.text)}</textarea>` : ''}<div class="acts">${d.text ? '<button class="btn" data-a="copy">Copiar</button>' : ''}<button class="btn alt" data-a="close">Cerrar</button></div>`;
  if (d.k === 'exit') h = '<h2 id="dlgt">¿Salir del proyector?</h2><p>Vas al Horario, que no tiene nombres.</p><div class="acts"><button class="btn" data-a="close" autofocus>Seguir proyectando</button><button class="btn alt" data-a="leave">Salir</button></div>';
  if (h === dlgHtml) return; dlgHtml = h;
  const f = dlg.contains(document.activeElement) ? document.activeElement.dataset : {}, key = f.a ? `[data-a="${f.a}"]${f.s ? `[data-s="${CSS.escape(f.s)}"]` : ''}` : '', y = dlg.scrollTop, sx = $('sheet').querySelector('.tsc')?.scrollLeft || 0;
  $('sheet').innerHTML = h; if (key) $('sheet').querySelector(key)?.focus({ preventScroll: true }); dlg.scrollTop = y; const sc = $('sheet').querySelector('.tsc'); if (sc) sc.scrollLeft = sx;
}

/* ---------- Entrada ---------- */
let gateHtml = '', loginErr = '';
const LOGIN = {
  'network-request-failed': 'No hay señal. La primera vez necesitas internet para entrar; después la app abre sin conexión.',
  'too-many-requests': 'Demasiados intentos. Espera unos minutos y prueba de nuevo.',
  'user-disabled': 'El usuario del camp está desactivado en Firebase.',
  'operation-not-allowed': 'Falta activar Correo electrónico/contraseña en Firebase Authentication.'
};
const loginText = c => LOGIN[c] || (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c) ? 'Esa clave no es correcta.' : `Firebase no aceptó la conexión (${c}). Revisa firebase-config.js.`);
function paintGate() {
  let h = '';
  if (Store.mode === 'error') h = `<img src="icons/logo.png" alt="RoboKoi Academy"><h1>Falta configurar la app</h1><p>${esc(Store.error)}</p><p><a href="?demo">Probar en modo demo</a></p>`;
  else if (auth === 'wait') h = `<img src="icons/logo.png" alt="RoboKoi Academy"><p>${problem ? esc(loginText(problem)) : 'Abriendo'}</p>${slow ? '<p><a href="?demo">Probar en modo demo</a></p>' : ''}`;
  else if (auth === 'out') h = `<img src="icons/logo.png" alt="RoboKoi Academy"><h1>Sellos del camp</h1><form id="login"><label class="f">Clave del camp<input type="password" id="clave" autocomplete="current-password" required></label><label class="show"><input type="checkbox" id="ver">Mostrar la clave</label><p class="err" id="lerr" role="alert"></p><button class="btn" id="enter">Entrar</button></form><p class="mut sm">Se pide una sola vez en cada dispositivo.</p><p><a href="?demo">Probar en modo demo</a></p>`;
  if (h !== gateHtml) { gateHtml = h; $('gate').innerHTML = h; }
  $('gate').hidden = auth === 'in'; $('app').hidden = auth !== 'in';
  if ($('lerr')) $('lerr').textContent = loginErr;
}
document.addEventListener('submit', async e => {
  e.preventDefault(); if (Object.hasOwn(FORMI, e.target.id)) { if (writable()) FORMI[e.target.id](); return; }
  if (e.target.id === 'addform') {
    const i = $('addname'), n = i.value.trim(); if (!n || !writable()) return;
    const x = addNames([[n, ui.nsx]]); if (x.dup.length) toast(`Ya hay alguien llamado ${n}`, 'Agrega una inicial para distinguirlos.'); else { i.value = ''; ui.nsx = ''; paintNsx(); toast(x.upd ? `${n} ya estaba: se agregó su sexo` : `${n} quedó en la lista`); }
    return i.focus();
  }
  if (e.target.id === 'newhelp') { const n = addHelper($('helpme').value); if (!n) return; who = n; LS.set(P + 'who', who); closeDlg(); return render(true); }
  if (e.target.id === 'addhelp') {
    const v = $('helpname').value.trim(); if (!v || !writable()) return; const dup = helpers.some(h => norm(h.name) === norm(v)), n = addHelper(v);
    if (dup) return toast(`${n} ya está en la lista`); $('helpname').value = ''; lastHtml = ''; render(true); $('helpname').focus(); return toast(`${n} quedó en la lista`, 'Entra con la misma clave del camp.');
  }
  if (e.target.id === 'filset' || e.target.id === 'filout') {
    const out = e.target.id === 'filout', v = $(out ? 'filo' : 'filg').value.trim(), c = dlg.data?.c; if (!writable() || !TINTS[c]) return; if (!/^\d+$/.test(v) || +v > 20000 || (out && !+v)) return toast('Escribe los gramos', 'Un número entero, sin punto.');
    const g = out ? Math.max(0, left3(c) - +v) : +v; return setFil(c, g, out ? `Se descontaron ${gr(+v)}. Quedan unos ${gr(g)}.` : `Quedan ${gr(g)}.`);
  }
  if (e.target.id === 'addpz') {
    const n = $('pzname').value.replace(/\s+/g, ' ').trim().slice(0, 40), v = $('pzmin').value; if (!writable()) return; if (!n) return $('pzname').focus(); if (!okMin(v)) { $('pzmin').focus(); return badMin(); }
    const same = Object.values(PZ).filter(p => norm(p.n) === norm(n)); if (same.some(p => p.on)) return toast(`Ya hay un premio llamado ${n}`, 'Cambia su cantidad en la lista.');
    const old = same[0], k = old?.k || newId('z'); document.activeElement?.blur?.(); $('pzname').value = $('pzmin').value = ''; lastHtml = '';
    setPrize(k, { n, min: +v, on: true }); render(true); return toast(old ? `${n} volvió a la lista` : `${n} agregado`, `Se gana con ${+v} ${+v === 1 ? 'sello' : 'sellos'}.`, () => setPrize(k, { on: false }));
  }
  if (e.target.id === 'unlock') {
    const b = $('key2go'), v = $('key2').value.trim(); if (!v || b.disabled) return; b.disabled = true; keyErr = '';
    try { await Store.check(v); openUntil = now() + 120000; setTimeout(() => render(true), 120500); } catch (x) { keyErr = x.code === 'network-request-failed' ? 'Sin señal no se puede comprobar la clave.' : loginText(x.code); }
    document.activeElement?.blur?.(); lastHtml = ''; return render(true);
  }
  if (e.target.id !== 'login') return;
  const b = $('enter'), v = $('clave').value.trim(); if (!v || b.disabled) return;
  loginErr = ''; $('lerr').textContent = ''; b.disabled = true; b.textContent = 'Entrando';
  try { await Store.login(v); } catch (x) { loginErr = loginText(x.code); }
  if ($('enter')) { $('enter').disabled = false; $('enter').textContent = 'Entrar'; } render();
});

/* ---------- Dibujo ---------- */
let lastHtml = '', down = false, waiting = false;
const typing = () => { const a = document.activeElement; return a?.closest?.('#main') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox'; };
function render(force) {
  paintGate(); if (auth !== 'in') return;
  const t = today(), k = dkey(now()); if (ui.day === null || ui.dayOn !== k) { ui.day = t.day; ui.dayOn = k; }
  paintStatus(); $('who').textContent = who || '¿Quién eres?';
  for (const b of [...$('nav').children, $('gear')]) if (b.dataset.v === (ui.view === 'trios' ? 'asistencia' : ui.view)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  document.body.classList.toggle('proj', onAir());
  try { sessionStorage.setItem(P + 'ui', JSON.stringify(ui)); } catch (e) {}
  if (down && !force) { waiting = true; return; }          // no redibujar bajo un dedo apoyado
  if (dlg.data && !['word', 'copy', 'team', 'block', 'fil'].includes(dlg.data.k) && !DLGI[dlg.data.k]) { if (dlg.data.k === 'who' && $('pick')) { const l = helperPick(); if ($('pick').innerHTML !== l) $('pick').innerHTML = l; } else drawDlg(); }
  if (typing() && !force) { waiting = true; if (['addname', 'paste'].includes(document.activeElement.id) && $('edlist')) { const l = editList(); if ($('edlist').innerHTML !== l) $('edlist').innerHTML = l; } return; }      // no tocar un campo en uso
  waiting = false;
  const h = veil && naming() ? vCover() : ({ sellar: vSellar, 'en-vivo': vVivo, alumnos: vEst, proyecto: vProy, trios: vTrios, asistencia: vRoll, horario: vHor, inventario: vInv, ajustes: vAj }[ui.view] || vSellar)();
  if (h === lastHtml) return; lastHtml = h;
  const a = document.activeElement, ds = a?.closest?.('#main') && a.dataset, key = ds && Object.entries(ds).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('');
  $('main').innerHTML = h; fit(); if (key) $('main').querySelector(key)?.focus({ preventScroll: true });
}
addEventListener('pointerdown', () => { down = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { down = false; if (waiting) setTimeout(render, 30); }), true);
addEventListener('focusout', () => setTimeout(() => waiting && render()));
wide.addEventListener('change', () => render(true));
const hashOf = () => ui.view === 'en-vivo' && ui.mode === 'proyector' ? 'proyector' : ui.view === 'horario' && ui.hmode === 'proyector' ? 'horario-proyector' : ui.view;
const onAir = () => /proyector$/.test(hashOf());
const naming = () => ui.view !== 'horario' && !onAir() && !(ui.view === 'ajustes' && ui.aj !== 'historial');      // las vistas que pueden nombrar a un alumno
const vCover = () => `<div class="cov"><img src="icons/koi.png" alt=""><h1>Esta parte muestra nombres.</h1><p class="lead">¿Ya dejaste de proyectar?</p><div class="acts"><button class="btn" data-a="reveal">Sí, mostrar nombres</button><button class="btn alt" data-a="go" data-v="proyector">Volver al proyector</button></div></div>`;
function scrub() {      // no deja nada de un alumno en la página: ni ficha abierta, ni diálogo, ni aviso
  ui.student = null; ui.back = null; picked = null; spin = null; clearTimeout(toastT); undoFn = null; $('live').innerHTML = '';
  if (!mustAnswer() && dlg.data?.k !== 'block') { closeDlg(); $('sheet').innerHTML = ''; }
}
function cast() { veil = true; LS.set(CAST, '1'); scrub(); }
function clean() { cast(); const t = today(); if (t.camp) { ui.day = t.day; ui.dayOn = dkey(now()); } }      // al entrar al proyector: activa el seguro y muestra el día de hoy
function recheck() { if (!veil && LS.get(CAST)) { veil = true; scrub(); render(true); } }
const blank = () => { $('main').innerHTML = $('sheet').innerHTML = $('live').innerHTML = lastHtml = ''; if (!mustAnswer()) closeDlg(); };
addEventListener('storage', e => { if (e.key === CAST || e.key === null) recheck(); });
// Una página que el navegador guarda entera (atrás, pestaña congelada) se guarda vacía: al volver se dibuja según el seguro.
addEventListener('pagehide', e => { if (e.persisted) blank(); });
addEventListener('pageshow', e => { if (e.persisted) { recheck(); render(true); } });
document.addEventListener('freeze', blank); document.addEventListener('resume', () => { recheck(); render(true); });
const setHash = () => { try { history.replaceState(null, '', location.pathname + location.search + '#' + hashOf()); } catch (e) {} };
function go(v) {
  if (v === 'proyector') { v = 'en-vivo'; ui.mode = 'proyector'; } else if (v === 'en-vivo') ui.mode = 'ayudantes'; else if (v === 'horario-proyector') { v = 'horario'; ui.hmode = 'proyector'; } else if (v === 'horario') ui.hmode = 'ayudantes';
  if (!['sellar', 'en-vivo', 'alumnos', 'proyecto', 'trios', 'asistencia', 'horario', 'inventario', 'ajustes'].includes(v)) v = innerWidth >= 900 ? 'en-vivo' : 'sellar';
  if (v !== 'ajustes') openUntil = 0; if (v !== 'trios') picked = null;
  const ch = ui.view !== v; ui.view = v; if (onAir()) clean(); setHash(); render(true); if (ch) scrollTo(0, 0); awake();
}
addEventListener('hashchange', () => go(location.hash.slice(1)));
let lock = null;
async function awake() { try { if (/proyector$/.test(hashOf()) && !document.hidden) lock = lock && !lock.released ? lock : await navigator.wakeLock?.request('screen'); else if (lock) { await lock.release(); lock = null; } } catch (e) {} }

/* ---------- Salir del proyector: hay que mantener apretado ---------- */
const HOLD = 1500; let hold = null, pressed = false, held = false;
function leave() {      // siempre al Horario, que no tiene nombres
  held = !!hold; if (hold) clearInterval(hold.iv); hold = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  cast(); ui.mode = ui.hmode = 'ayudantes'; ui.view = 'horario'; left = now(); shield = now() + 700; setHash(); render(true); scrollTo(0, 0); awake();
}
function press(b, e) {
  if (e.button || hold) return; pressed = true; const t0 = performance.now(), bar = b.querySelector('i'), step = matchMedia('(prefers-reduced-motion:reduce)').matches ? 500 : 0;
  hold = { b, iv: setInterval(() => { const t = performance.now() - t0; if (t >= HOLD) return leave(); bar.style.width = Math.min(100, (step ? Math.floor(t / step) * step : t) / HOLD * 100) + '%'; }, 40) };
}
function release(say) { if (!hold) return; clearInterval(hold.iv); hold.b.querySelector('i').style.width = 0; hold = null; if (say) toast('Mantén apretado para salir'); }
document.addEventListener('pointerdown', e => { pressed = false; const b = e.target.closest?.('[data-a=salir]'); if (b) press(b, e); });
document.addEventListener('pointerup', () => { if (held) { held = false; shield = Math.max(shield, now() + 300); } release(true); });
document.addEventListener('pointercancel', () => release(true));
document.addEventListener('pointermove', e => { if (hold) { const r = hold.b.getBoundingClientRect(); if (e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) release(true); } });
document.addEventListener('contextmenu', e => { if (e.target.closest?.('[data-a=salir]')) e.preventDefault(); });
addEventListener('blur', () => release()); document.addEventListener('visibilitychange', () => document.hidden && release());

/* ---------- Acciones ---------- */
const ACT = {
  go: b => { if (b.dataset.v === 'alumnos') { ui.student = null; ui.q = ''; } go(b.dataset.v); },
  who: () => openDlg({ k: 'who' }), iam: b => { who = b.dataset.n; LS.set(P + 'who', who); closeDlg(); render(true); },
  day: b => { ui.day = +b.dataset.d; ui.dayOn = dkey(now()); render(true); },
  m: b => openDlg({ k: 'seal', m: b.dataset.m, sel: [] }),
  tick: b => { const o = dlg.data.sel, i = o.indexOf(b.dataset.s); i < 0 ? o.push(b.dataset.s) : o.splice(i, 1); drawDlg(); },
  again: () => { const d = dlg.data; for (const id of again(d)) if (!d.sel.includes(id)) d.sel.push(id); drawDlg(); },
  had: () => { dlg.data.had = !dlg.data.had; },
  spin: () => trios[ui.day] ? openDlg({ k: 'ask', t: '¿Sortear de nuevo?', p: `Se reemplazan los equipos del ${DAYS[ui.day - 1].wd}.`, y: 'Sortear', f: startSpin }) : startSpin(),
  size: b => { const n = +b.dataset.n; if (n >= 2 && n <= 10) setPlain('config/app', 'size' + ui.day, n, true); },
  flow: b => { go(b.dataset.k); scrollTo(0, 0); },
  roll: b => { const on = b.dataset.k === 'p', id = b.dataset.s; if (roll[ui.day][id] !== on) setRoll(ui.day, [[id, on]]); },
  rollall: b => { const day = ui.day, on = b.dataset.k === 'p', l = unmarked(day).map(s => s.id); setRoll(day, l.map(id => [id, on])); toast(l.length === 1 ? '1 alumno marcado' : `${l.length} alumnos marcados`, on ? 'Presentes' : 'Ausentes', () => setRoll(day, l.filter(id => roll[day][id] === on).map(id => [id, null])), day); },
  dropgone: () => { const l = outNow(); changeTrio(g => g.forEach((x, i) => { g[i] = x.filter(id => !l.includes(id)); })); },
  // Un clic sin dedo ni mouse viene del teclado o de un lector de pantalla: se confirma en dos pasos. El toque se maneja en press().
  salir: (b, e) => { if (e.detail === 0 || !pressed) openDlg({ k: 'exit' }); pressed = false; },
  leave: () => leave(),
  reveal: () => { veil = false; LS.del(CAST); render(true); scrollTo(0, 0); },
  hmode: b => { if (b.dataset.m !== 'proyector' && document.fullscreenElement) document.exitFullscreen().catch(() => {}); ui.hmode = b.dataset.m; onAir() ? clean() : left = now(); setHash(); render(true); scrollTo(0, 0); awake(); },
  stretch: b => stretch(ui.day, b.dataset.s, +b.dataset.n),
  block: b => { const l = sched[ui.day].l, x = l.find(x => x.id === b.dataset.s), e = Math.min(l.length ? endOf(l) : 570, 1420); openDlg({ k: 'block', day: ui.day, id: x?.id || '', b: x || { a: e, b: e + 15, t: '', n: '', k: 'o' } }); },
  saveblock: saveBlock,
  rmblock: () => { const d = dlg.data, l = sched[d.day].l, x = l.find(x => x.id === d.id); closeDlg(); if (x) saveSched(d.day, l.filter(y => y !== x), `${x.t} quitado`, 'Los demás bloques no cambian de hora.'); },
  hreset: () => { const day = ui.day; openDlg({ k: 'ask', t: '¿Volver al horario original?', p: `Se quitan los cambios del ${DAYS[day - 1].wd}.`, y: 'Volver', f: () => saveSched(day, PLAN[day], 'Horario original') }); },
  rmhelp: b => { const h = helpers.find(h => h.id === b.dataset.s); if (!h) return; setHelper(h.id, h.name, false); toast(`${h.name} salió de la lista`, 'Los sellos que puso se mantienen.', () => setHelper(h.id, h.name, true)); },
  swap: b => { const id = b.dataset.s; if (!picked || picked === id) { picked = picked === id ? null : id; return render(true); }
    const a = picked; changeTrio(g => { const f = x => g.findIndex(y => y.includes(x)), i = f(a), j = f(id), pi = i < 0 ? -1 : g[i].indexOf(a), pj = j < 0 ? -1 : g[j].indexOf(id); if (i >= 0) g[i][pi] = id; if (j >= 0) g[j][pj] = a; }); },
  moveto: b => { const a = picked, i = +b.dataset.i; changeTrio(g => { const t = g[i]; g.forEach(x => { const k = x.indexOf(a); if (k >= 0) x.splice(k, 1); }); t.push(a); }); },
  trio: b => { const d = dlg.data; for (const id of triosNow(M[d.m])[+b.dataset.i] || []) if (S(id) && !has(S(id), d.m) && !d.sel.includes(id)) d.sel.push(id); drawDlg(); },
  seal, close: () => dlg.close(),
  undo: () => { const f = undoFn; undoFn = null; clearTimeout(toastT); $('live').innerHTML = ''; if (f) { f(); toast('Deshecho'); } },
  mode: b => { if (b.dataset.m !== 'proyector' && document.fullscreenElement) document.exitFullscreen().catch(() => {}); ui.mode = b.dataset.m; onAir() ? clean() : left = now(); setHash(); render(true); scrollTo(0, 0); awake(); },
  full: async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (e) { toast('Aquí no se puede usar pantalla completa', 'Prueba con la tecla F11.'); } },
  open: b => { ui.open = ui.open === b.dataset.t ? null : b.dataset.t; render(true); },
  prizes: () => { ui.student = null; ui.tab = 'premios'; go('alumnos'); }, tocups: () => { ui.student = null; ui.tab = 'copas'; go('alumnos'); }, toedit: () => { ui.student = null; ui.tab = 'editar'; go('alumnos'); },
  tab: b => { ui.tab = b.dataset.k; render(true); }, aj: b => { if (b.dataset.k !== 'borrar') openUntil = 0; ui.aj = b.dataset.k; keyErr = ''; render(true); }, lock: () => { openUntil = 0; render(true); },
  student: b => { const id = b.dataset.s; if (id) { ui.back = ui.view; ui.student = id; go('alumnos'); render(true); scrollTo(0, 0); } else { ui.student = null; const v = ui.back; ui.back = null; go(v || 'alumnos'); } },
  fix: b => {
    const s = S(b.dataset.s), m = M[b.dataset.m], on = !has(s, m.id), f = () => { mark('stamps', m.id, [s.id], on); toast(`${s.name}: ${m.n}`, on ? 'Sello puesto' : 'Sello quitado', () => mark('stamps', m.id, [s.id], !on), m.day); };
    on ? f() : openDlg({ k: 'ask', t: '¿Quitar este sello?', p: `${m.n}, de ${s.name}.`, y: 'Quitar sello', bad: 1, f });
  },
  final: b => {
    const t = T(b.dataset.t), c = C[b.dataset.c], on = !t.finals[c.id]?.on, l = licence(t, c), f = () => { mark('finals', c.id, [t.id], on); toast(t.name, on ? `${c.n}: maestría de Oro` : `${c.n}: ya no está en el proyecto`, () => mark('finals', c.id, [t.id], !on), c.day); };
    on && l < 2 ? openDlg({ k: 'ask', t: `${t.name} no tiene licencia`, p: `${l === 1 ? 'Solo 1 integrante tiene' : 'Nadie tiene'} el Bronce de ${c.n}, y se necesitan 2. Márcalo solo si el pasaporte de papel lo respalda.`, y: 'Marcar igual', f }) : f();
  },
  sex: b => { const id = b.dataset.s, v = b.dataset.k; if (S(id) && (sex[id] || '') !== v) setSex([[id, v]]); },
  sexl: b => { const id = b.dataset.s, v = sex[id] === b.dataset.k ? '' : b.dataset.k; if (S(id)) setSex([[id, v]]); },      // desde la lista: tocar el marcado lo borra
  nsx: b => { ui.nsx = ui.nsx === b.dataset.k ? '' : b.dataset.k; paintNsx(); $('addname')?.focus(); },
  pzrm: b => {
    const p = PZ[b.dataset.s]; if (!p) return; const g = given(p.k).length, e = earned(p).length, f = () => { setPrize(p.k, { on: false }); toast(`${p.n} quitado`, g ? 'Las entregas se siguen viendo en cada ficha.' : '', () => setPrize(p.k, { on: true })); };
    g || e ? openDlg({ k: 'ask', t: `¿Quitar ${p.n}?`, p: [g ? `${g === 1 ? '1 persona ya lo tiene' : `${g} personas ya lo tienen`}: su entrega se mantiene en la ficha, como premio retirado.` : 'Nadie lo ha recibido.', e ? `${e === 1 ? '1 persona lo ganó' : `${e} personas lo ganaron`} y no lo ha${e === 1 ? '' : 'n'} recibido: deja de aparecer en Premios por entregar.` : ''].filter(Boolean).join(' '), y: 'Quitar premio', bad: 1, f }) : f();
  },
  yes: () => { const f = dlg.data?.f; closeDlg(); f?.(); },
  rmst: b => {
    const s = S(b.dataset.s); if (!s) return; const f = () => removeDocs(['students/' + s.id], `${s.name} salió de la lista`, s.total ? `Tenía ${s.total} ${s.total === 1 ? 'sello' : 'sellos'}` : '');
    s.total ? openDlg({ k: 'ask', t: `¿Quitar a ${s.name}?`, p: `Tiene ${s.total} ${s.total === 1 ? 'sello' : 'sellos'}, que se quitan también.`, y: 'Quitar', bad: 1, f }) : f();
  },
  dummies: () => { const l = students.filter(isDummy); openDlg({ k: 'ask', t: `¿Quitar ${l.length} nombres de ejemplo?`, p: 'Son los que creó la app y no tienen sellos.', y: 'Quitarlos', f: () => removeDocs(l.map(s => 'students/' + s.id), `${l.length} nombres de ejemplo quitados`, '') }); },
  paste: () => {
    const x = addNames(ui.paste.split(/\r?\n/).map(splitSex)); if (!x.add.length && !x.dup.length && !x.upd) return toast('La lista está vacía');
    ui.paste = ''; render(true); toast(x.upd && !x.add.length ? `Sexo agregado a ${x.upd} ${x.upd === 1 ? 'alumno' : 'alumnos'}` : x.add.length === 1 ? '1 alumno agregado' : `${x.add.length} alumnos agregados`, x.dup.length ? `Repetidos sin agregar: ${names(x.dup)}. Ponles una inicial.` : '');
  },
  teamnew: () => { let i = teams.length + 1; while (teams.some(t => t.name === 'Equipo ' + i)) i++; openDlg({ k: 'team', team: null, name: 'Equipo ' + i, note: '', sel: [] }); },
  teamedit: b => { const t = T(b.dataset.t); if (t) openDlg({ k: 'team', team: t.id, name: t.name, note: t.note, sel: byTeam[t.id].map(s => s.id) }); },
  saveteam: saveTeam,
  rmteam: () => { const t = T(dlg.data.team), ps = byTeam[t.id].map(s => s.id); openDlg({ k: 'ask', t: `¿Quitar ${t.name}?`, p: ps.length ? 'Sus integrantes quedan sin equipo y conservan sus sellos.' : 'No tiene integrantes.', y: 'Quitar equipo', bad: 1, f: () => removeDocs(['teams/' + t.id], `${t.name} quitado`, '') }); },
 exp: b => save(b.dataset.k),
  copy: async () => { const a = $('ctext'); a.select(); let ok = true; try { await navigator.clipboard.writeText(a.value); } catch (e) { try { ok = document.execCommand('copy'); } catch (_) { ok = false; } } document.querySelector('[data-a=copy]').textContent = ok ? 'Copiado' : 'Usa Copiar del menú'; },
  logundo: b => { const x = shown[+b.dataset.i]; if (!x || String(x.at) !== b.dataset.at) return; if (mark(x.f, x.k, x.ids, !x.on).length) toast('Acción deshecha', logText({ ...x, on: !x.on }), () => mark(x.f, x.k, x.ids, x.on)); },
  reset: () => now() < openUntil && openDlg({ k: 'word', w: 'BORRAR' }), end: () => now() < openUntil && openDlg({ k: 'word', w: 'TERMINAR' }),
  doword: async () => {
    const w = dlg.data?.w; if (!w || !dlg.data.saved || $('bword').value.trim().toUpperCase() !== w || !writable()) return;
    if (Store.mode === 'real' && (navigator.onLine === false || !isLive())) { closeDlg(); return toast('Sin conexión', 'Para borrar necesitas señal.'); }
    closeDlg(); openUntil = 0;
    if (w === 'BORRAR') {   // un solo cambio: lo marcado hasta esta hora deja de contar, también lo que siga en cola en otros teléfonos
      const n = Math.max(now(), num(conf.resetSet) + 1, ...students.flatMap(s => ['stamps', 'prizes', 'trophies'].flatMap(f => Object.values(s[f]).map(e => e.at))), ...['sexo', ...DAYS.map(d => 'lista-' + d.n)].flatMap(c => Object.values(obj(srv.config[c]?.m)).map(x => num(latest(x, 0)?.at))), ...Object.values(P3.o).map(o => o.at), ...P3.l.map(l => l.at));
      queue([{ path: 'config/app', create: true, at: n, guard: ['resetSet'], set: [[['resetAt'], n], [['resetPrev'], num(conf.resetAt)], [['resetBy'], who], [['resetSet'], n]] }]);
      return toast('Todo quedó en cero', 'Los nombres y equipos se mantienen.');
    }
    try { await Store.wipe(); toast('Datos eliminados', 'Cierra sesión en cada dispositivo para borrar también su copia local.'); } catch (e) { toast('No se pudo eliminar', 'Revisa la conexión y prueba de nuevo.'); }
  },
  unreset: () => openDlg({ k: 'ask', t: '¿Recuperar lo borrado?', p: 'Vuelven los sellos y premios que había antes del último borrado.', y: 'Recuperar', f: () => { const n = Math.max(now(), num(conf.resetSet) + 1); queue([{ path: 'config/app', create: true, at: n, guard: ['resetSet'], set: [[['resetAt'], num(conf.resetPrev)], [['resetPrev'], 0], [['resetBy'], who], [['resetSet'], n]] }]); toast('Sellos recuperados'); } }),
  retry: () => { problem = ''; Store.retry?.(); ops.forEach(o => { if (o.failed) o.failed = false; }); deliver(ops.filter(o => !o.sent)); render(true); },
  logout: () => {
    if (Store.mode === 'demo') return Store.logout();
    if (ops.length) return toast('Hay cambios sin enviar', 'Espera a que el estado diga Guardado.');
    openDlg({ k: 'ask', t: '¿Cerrar sesión?', p: 'Se borran los datos de este dispositivo. Para volver a entrar necesitarás la clave y señal.', y: 'Cerrar sesión', f: async () => { ready = false; clearTimeout(mirrorT); for (const k of LS.keys()) if (k.startsWith(P)) LS.del(k); try { sessionStorage.removeItem(P + 'ui'); } catch (e) {} await Store.logout(); } });
  },
  install: async () => { const e = installEv; installEv = null; try { await e.prompt(); } catch (x) {} render(true); },
  update: () => applyUpdate(),
  ...ACT3, ...ACTC, ...ACTI
};
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-a]'); if (!b || b.disabled) return;
  if (now() < shield || (dlg.contains(b) && now() < dlgShield)) return;     // segundo toque de un doble toque
  if (['student', 'fix'].includes(b.dataset.a) ? onAir() || now() < left + 800 : e.detail > 1 && now() < left + 800) return;     // desde el proyector, o por un doble toque en Salir, no se abre una ficha
  if (b.dataset.a === 'reveal' && e.detail > 1) return;
  ACT[b.dataset.a]?.(b, e);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; $('found').innerHTML = found(); lastHtml = ''; }
  if (t.id === 'iq') { ui.iq = t.value; $('irows').innerHTML = rowsI(); lastHtml = ''; }
  if (t.id === 'x3') dlg.data.x = t.value;
  if (t.id === 'paste') ui.paste = t.value;
  if (t.id === 'bword') wordOk();
  if (t.id === 'tmname') dlg.data.name = t.value;
  if (t.id === 'tmnote') dlg.data.note = t.value;
  if (t.id === 'ver') $('clave').type = t.checked ? 'text' : 'password';
});
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset?.c, v = (t.value || '').trim(); if (!c) return;
  if (c === 'give') { const s = S(t.dataset.s), { f, k } = t.dataset, on = t.checked; lastHtml = ''; if (f === 'base') { const j = jobOf(s.id, k); return j && giveBase(j); } mark(f, k, [s.id], on); toast(s.name, (on ? 'Entregado: ' : 'Sin entregar: ') + (f === 'prizes' ? (PZ[k]?.n || 'premio') : 'mini-trofeo de ' + C[k].n), () => mark(f, k, [s.id], !on)); }
  if (c === 'sname') { const o = S(t.dataset.s); if (!o) return; if (!v || v === o.name) { t.value = o.name; return; } if (students.some(x => x !== o && norm(x.name) === norm(v))) { t.value = o.name; return toast(`Ya hay alguien llamado ${v}`, 'Agrega una inicial para distinguirlos.'); } const old = o.name, p = 'students/' + o.id; setPlain(p, 'name', v); toast('Nombre cambiado', `${old} ahora es ${v}`, () => setPlain(p, 'name', old)); }
  if (c === 'pzn') { const p = PZ[t.dataset.s], n = v.replace(/\s+/g, ' ').slice(0, 40); if (!p) return; if (!n || n === p.n) { t.value = p.n; return; } if (Object.values(PZ).some(x => x !== p && norm(x.n) === norm(n))) { t.value = p.n; return toast(`Ya hay un premio llamado ${n}`); } const o = p.n; setPrize(p.k, { n }); toast('Premio cambiado', `${o} ahora es ${n}`, () => setPrize(p.k, { n: o })); }
  if (c === 'pzm') { const p = PZ[t.dataset.s]; if (!p) return; if (!okMin(v)) { t.value = p.at; return badMin(); } if (+v === p.at) return; const o = p.at; setPrize(p.k, { min: +v }); toast(p.n, `Ahora se gana con ${+v} ${+v === 1 ? 'sello' : 'sellos'}, antes con ${o}.`, () => setPrize(p.k, { min: o })); }
  if (c === 'pzi') { t.blur(); setPrize(t.dataset.s, { im: MAKES[v] ? v : '' }); }
  if (c === 'cupset') { const k = t.dataset.k, v = Math.round(+t.value); lastHtml = ''; if (t.value === '' || !(v >= CUPR[k][0] && v <= CUPR[k][1])) { t.value = PC.a[k]; return toast(`Escribe un número entre ${CUPR[k][0]} y ${CUPR[k][1]}`); } if (v !== PC.a[k]) putConf('copas', [[['a', k], v]]); }
  if (c === 'tinton') { const k = t.dataset.k, on = t.checked; if (!on && tintsOn().length === 1) { t.checked = true; return toast('Tiene que quedar al menos un color'); } lastHtml = ''; putConf('impresion', [[['c', k], on]]); }
  if (c === 'puesto') { t.blur(); putConf('impresion', [[['puesto'], okTint(v) ? v : '']]); }
  if (c === 'pitem') { keepP(dlg.data); drawDlg(); }
  if (c === 'y3') { Object.assign(dlg.data, { y: v, a: '', b: '' }); drawDlg(); }
  if (c === 'f3') dlg.data.f = t.checked;
  if (c === 'tm') { ui.tm = v; t.blur(); render(true); }
  if (c === 'stuck') { t.blur(); setPlain('config/app', 'stuckMin', +t.value, true); }
  if (c === 'imp') importFile(t);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && ['pzn', 'pzm', 'sname'].includes(e.target.dataset?.c)) e.target.blur(); });
async function importFile(inp) {
  const f = inp.files?.[0]; if (!f) return; let b; try { b = JSON.parse(await f.text()); } catch (e) {} inp.value = ''; inp.blur();
  if (b?.app !== 'sellos-del-camp' || !Array.isArray(b.students)) return toast('Ese archivo no es un respaldo', 'Usa el archivo .json que guarda esta app.');
  const out = [], docs = [], rst = num(conf.resetAt), okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
  const marks = (o, ok) => { const r = {}; for (const k in obj(o)) if (ok(k) && o[k]?.on === true) r[k] = { [dev]: { on: true, by: String(o[k].by ?? '').slice(0, 20), at: Math.max(num(o[k].at), rst + 1) } }; return r; }, txt = (v, n) => String(v ?? '').trim().slice(0, n), okPz = k => !!PZ[k] || (Array.isArray(b.premios) && okId(k) && b.premios.some(p => p?.k === k));
  for (const s of b.students) if (okId(s?.id) && txt(s.name, 40) && !srv.students[s.id]) docs.push(['students/' + s.id, { name: txt(s.name, 40), team: txt(s.team, 40), order: num(s.order), stamps: marks(s.stamps, k => M[k]), prizes: marks(s.prizes, okPz), trophies: marks(s.trophies, k => C[k]) }]);
  for (const t of Array.isArray(b.teams) ? b.teams : []) if (okId(t?.id) && txt(t.name, 24) && !srv.teams[t.id]) docs.push(['teams/' + t.id, { name: txt(t.name, 24), order: num(t.order), note: txt(t.note, 80), noteAt: rst + 1, finals: marks(t.finals, k => C[k]) }]);
  const pz = (Array.isArray(b.premios) ? b.premios : []).filter(p => okId(p?.k) && txt(p.n, 40) && okMin(p.at) && typeof p.on === 'boolean' && !obj(srv.config.premios?.m)[p.k] && !(PZ[p.k]?.n === txt(p.n, 40) && PZ[p.k].at === p.at && PZ[p.k].on === p.on));     // un premio ya editado aquí no se toca
  const add = (col, x, field, ok) => { const cur = col === 'students' ? S(x?.id) : T(x?.id); if (!cur) return; for (const k in obj(x[field])) { const e = x[field][k]; if (!ok(k) || e?.on !== true || cur[field][k]?.on) continue; const n = Math.max(num(e.at), num(latest(srv[col][x.id]?.[field]?.[k], 0)?.at) + 1, rst + 1); out.push({ path: col + '/' + x.id, at: n, guard: [field, k, dev, 'at'], set: [[[field, k, dev], { on: true, by: String(e.by ?? '').slice(0, 20), at: n }]] }); } };
  for (const s of b.students) { add('students', s, 'stamps', k => M[k]); add('students', s, 'prizes', okPz); add('students', s, 'trophies', k => C[k]); }
  for (const t of Array.isArray(b.teams) ? b.teams : []) add('teams', t, 'finals', k => C[k]);
  const back = new Set([...students.map(s => s.id), ...docs.map(x => x[0].split('/')[1])]), rl = [];
  for (const { n: d } of DAYS) for (const [id, on] of Object.entries(obj(obj(b.roll)[d]))) if (back.has(id) && typeof on === 'boolean' && roll[d][id] === undefined) rl.push([d, id, on]);
  const sx = b.students.filter(s => back.has(s?.id) && ['h', 'm'].includes(s.sexo) && !sex[s.id]).map(s => [s.id, s.sexo]);
  const i3 = [...Object.entries(obj(b.impresion?.pedidos)).filter(([id, v]) => /^[\w-]{1,40}~\w{1,20}$/.test(id) && back.has(id.split('~')[0]) && !P3.o[id] && (okTint(v?.a) || v?.h === true)).map(([id, v]) => [['o', id], { f: SHAPES[v.f] ? v.f : '', a: okTint(v.a) ? v.a : '', b: okTint(v.b) ? v.b : '', h: v.h === true, d: v.d === true, s: /^[abx]{1,2}$/.test(v.s) ? v.s : '' }]), ...(Array.isArray(b.impresion?.placas) ? b.impresion.placas : []).filter(l => okId(l?.id) && okTint(l.c) && Array.isArray(l.i) && l.s === 'ok' && !P3.l.some(x => x.id === l.id)).map(l => [['l', l.id], { c: l.c, i: l.i.map(String).slice(0, 60), t: num(l.t), m: num(l.m), s: 'ok', x: Array.isArray(l.x) ? l.x.map(String).slice(0, 60) : [] }]), ...Object.entries(obj(b.impresion?.filamento)).filter(([k, v]) => TINTS[k] && !P3.fil[k]?.at && num(v?.g) >= 0 && num(v?.t) > 0).map(([k, v]) => [['f', k], { g: num(v.g), t: num(v.t) }])];
  const cu = (Array.isArray(b.copas) ? b.copas : []).filter(l => okId(l?.id) && !obj(srv.config.copas?.m?.l)[l.id]).map(l => [['l', l.id], { c: Object.fromEntries(Object.entries(obj(l.c)).filter(([k, n]) => C[k] && num(n) > 0).map(([k, n]) => [k, Math.floor(num(n))])), t: num(l.t) }]);
  const iv = (Array.isArray(b.inventario) ? b.inventario : []).filter(x => Array.isArray(x) && /^[svpgardcq]$/.test(x[0]) && okId(x[1]) && JSON.stringify(x[2] ?? '').length < 400 && !obj(obj(srv.config.inventario?.m)[x[0]])[x[1]]).map(([k, id, v]) => [[k, id], v]);
  if (!iv.length && !out.length && !docs.length && !rl.length && !pz.length && !sx.length && !cu.length && !i3.length) return toast('No hay nada que recuperar', 'Todo lo del respaldo ya está marcado.');
  openDlg({ k: 'ask', t: 'Recuperar respaldo', p: `Respaldo del ${dm(num(b.savedAt))}. Se agregan ${out.length} marcas y ${docs.length} alumnos o equipos que hoy no están${rl.length ? `, y ${rl.length} datos de asistencia` : ''}.${pz.length ? ` Vuelve la escala de premios (${pz.length}).` : ''}${sx.length ? ` Vuelve el sexo de ${sx.length} ${sx.length === 1 ? 'ficha' : 'fichas'}.` : ''} ${i3.length ? ` Vuelven ${i3.length} datos de impresión 3D.` : ''}${cu.length ? ` Vuelven ${cu.length} tandas de copas.` : ''}${iv.length ? ` ${iv.length === 1 ? 'Vuelve 1 dato' : `Vuelven ${iv.length} datos`} del inventario.` : ''} No se quita ni se cambia nada más.`, y: 'Recuperar', f: () => { if (!writable()) return; if (docs.length) Store.addMany(docs).catch(e => { problem = e.code; render(); }); const g = {}; out.forEach(o => (g[o.path] ??= []).push(o)); for (const k in g) queue(g[k]); for (const { n: d } of DAYS) setRoll(d, rl.filter(x => x[0] === d).map(x => [x[1], x[2]])); setSex(sx); putConf('impresion', i3); putConf('copas', cu); putConf('inventario', iv); putConf('premios', pz.flatMap(p => [[[p.k, 'n'], txt(p.n, 40)], [[p.k, 'min'], p.at], [[p.k, 'on'], p.on], ...(p.im === '' || MAKES[p.im] ? [[[p.k, 'im'], p.im]] : [])])); toast('Respaldo recuperado'); } });
}

/* ---------- Versión nueva: se instala en segundo plano y se aplica solo si alguien toca Actualizar ---------- */
let reg = null, asked = false;
const ask = w => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data); w.postMessage('version', [c.port2]); setTimeout(ok, 2000, null); });
async function newWorker(w) { if (await ask(w) === VERSION) w.postMessage('activar'); else $('upd').hidden = false; }   // misma versión que esta página: no hace falta recargar
function applyUpdate() { asked = true; $('updgo').textContent = 'Actualizando'; if (reg?.waiting) { reg.waiting.postMessage('activar'); setTimeout(() => location.reload(), 4000); } else location.reload(); }
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', async () => { if (asked) return location.reload(); const c = navigator.serviceWorker.controller; if (had && c && await ask(c) !== VERSION) $('upd').hidden = false; });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    reg = r; if (r.waiting) newWorker(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) newWorker(w); }); });
  }).catch(() => {});
  const look = () => reg?.update().catch(() => {}); setInterval(look, 20 * 60000); addEventListener('online', look); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; render(); });

/* ---------- Inicio ---------- */
let mirrorT = 0, slowT = 0, resumed = false;
function armSlow() { if (slowT) return; slowT = setTimeout(() => { slowT = 0; if (!isLive()) { slow = true; render(); } }, 10000); }
for (const e of ['online', 'offline']) addEventListener(e, () => render());
document.addEventListener('visibilitychange', () => { if (!document.hidden) { recheck(); compute(); render(); awake(); } });
setInterval(() => { compute(); render(); }, 15000);
let minute = -1; setInterval(() => { if ((ui.view === 'horario' || onAir()) && mins() !== minute) { minute = mins(); render(); } }, 1000);   // el reloj proyectado cambia justo con el minuto
const nav900 = matchMedia('(min-width:900px)'), place = () => nav900.matches ? $('navslot').append($('nav')) : $('upd').before($('nav')); nav900.addEventListener('change', place); place();
if (Store.mode === 'demo') { $('demo').hidden = false; $('demo').innerHTML = `Modo demo: nada se comparte, los datos quedan solo en este navegador.${Store.configured ? ' <a href="./">Salir</a>' : ''}`; }
compute(); go(ui.view ? hashOf() : location.hash.slice(1)); armSlow();
Store.start?.({
  auth(s) {
    if (s === 'in') { auth = 'in'; LS.set(P + 'dentro', '1'); if (!who && !dlg.open) { render(true); openDlg({ k: 'who' }); } }
    else { auth = 'out'; ready = false; ui.student = null; $('main').innerHTML = $('sheet').innerHTML = lastHtml = ''; resumed = false; LS.del(P + 'dentro'); LS.del(P + 'copia'); for (const c in srv) { srv[c] = {}; fresh[c] = seen[c] = false; } closeDlg(); }
    compute(); render(true);
  },
  data(col, docs, { cached }) {
    if (auth !== 'in') return;
    const empty = !Object.keys(docs).length;
    if (!(cached && empty && !seen[col] && Object.keys(srv[col]).length)) srv[col] = docs;     // una copia vacía no borra lo que ya se ve
    fresh[col] = !cached; seen[col] = true;
    if (isLive()) { slow = false; if (problem === 'unavailable') problem = ''; } else armSlow();
    if (!resumed && seen.students && seen.teams && seen.config) { resumed = ready = true; resume(); }
    compute(); render();
    if (!cached && Store.mode === 'real') { clearTimeout(mirrorT); mirrorT = setTimeout(() => LS.set(P + 'copia', JSON.stringify(srv)), 800); }
  },
  problem(code) { problem = code; render(true); }
});
window.SELLOS = { DAYS, PLAN, MISSIONS, COMPS, PRIZES, VERSION, split };
})();
