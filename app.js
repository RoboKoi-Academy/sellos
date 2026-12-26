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
const PRIZES = [{ at: 10, k: 'p10', n: 'Llavero del campamento' }, { at: 20, k: 'p20', n: 'Mini robot 3D' }, { at: 35, k: 'p35', n: 'Llavero de edición especial' }];
const BLOCK = { from: 10 * 60 + 15, to: 11 * 60 + 30 };   // bloque de misiones, en minutos del día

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
const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"/></svg>';

/* ---------- Estado ---------- */
const ui = { view: null, day: null, dayOn: null, team: null, mode: 'ayudantes', open: null, tab: 'lista', q: '', student: null, paste: '', editTeam: null };
try { Object.assign(ui, json(sessionStorage.getItem(P + 'ui')) || {}); } catch (e) {}
let who = LS.get(P + 'who');
let dev = LS.get(P + 'dev'); if (!dev) { dev = Math.random().toString(36).slice(2, 8); LS.set(P + 'dev', dev); }
let auth = LS.get(P + 'dentro') ? 'in' : 'wait', ready = false, slow = false, problem = '', lsOk = true;
const srv = { students: {}, teams: {}, config: {} }, fresh = { students: false, teams: false, config: false }, seen = { students: false, teams: false, config: false };
let students = [], teams = [], conf = {}, byTeam = {};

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
    if (e.code === 'not-found') items.forEach(drop);                       // el estudiante o equipo ya no existe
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
function latest(m, rst) { let r = null; for (const k in obj(m)) { const e = m[k]; if (e && typeof e === 'object' && num(e.at) > rst && (!r || e.at > r.at || (e.at === r.at && k > r.k))) r = { on: e.on === true, by: String(e.by ?? ''), at: e.at, id: e.id, k }; } return r; }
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
  teams = Object.entries(v.teams).map(([id, t]) => ({ id, name: String(t.name ?? id), order: num(t.order), help: latest(t.help, rst) || {}, mission: latest(t.mission, rst) || {}, note: num(t.noteAt) > rst ? String(t.note ?? '') : '', finals: live(t.finals) }))
    .sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  teams.forEach((t, i) => { t.no = i + 1; }); const tid = new Set(teams.map(t => t.id));
  students = Object.entries(v.students).map(([id, s]) => ({ id, name: String(s.name ?? id), team: tid.has(s.team) ? s.team : '', order: num(s.order), stamps: live(s.stamps), prizes: live(s.prizes), trophies: live(s.trophies) }))
    .sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  byTeam = {}; teams.forEach(t => { byTeam[t.id] = []; });
  for (const s of students) { s.total = MISSIONS.filter(m => has(s, m.id)).length; if (s.team) byTeam[s.team].push(s); }
}
const T = id => teams.find(t => t.id === id), S = id => students.find(s => s.id === id);
const has = (s, m) => !!s.stamps[m]?.on;
const count = (t, m) => byTeam[t.id].filter(s => has(s, m)).length;
const bronze = (s, c) => has(s, c.b.id) && has(s, c.d.id), silver = (s, c) => c.minis.some(m => has(s, m)), gold = (s, c) => !!T(s.team)?.finals[c.id]?.on;
const licence = (t, c) => byTeam[t.id].filter(s => bronze(s, c)).length;
function today() { const k = dkey(now()); return k < '2027-01-11' ? { day: 1, camp: false } : k > '2027-01-15' ? { day: 5, camp: false } : { day: +k.slice(8) - 10, camp: true }; }
const stuckMin = () => { const n = num(conf.stuckMin); return n >= 5 && n <= 60 ? n : 15; };
function pulse(t) {       // tiempo desde el último sello de hoy, y si el equipo está atascado
  const n = now(), k = dkey(n), td = today(), d = new Date(n), mins = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60, ps = byTeam[t.id]; let last = 0, stuck = 0;
  for (const s of ps) for (const m of MISSIONS) { const e = s.stamps[m.id]; if (e?.on && e.at > last && dkey(e.at) === k) last = e.at; }
  if (td.camp && td.day < 5 && mins >= BLOCK.from && mins < BLOCK.to && ps.length) {
    const start = new Date(n).setHours(0, BLOCK.from, 0, 0), w = (n - Math.max(start, last)) / 6e4;
    if (w > stuckMin() && ps.some(s => DAYS[td.day - 1].ms.some(m => !has(s, m.id)))) stuck = Math.floor(w);
  }
  return { ago: last ? Math.max(0, Math.floor((n - last) / 6e4)) : null, stuck };
}
const curMission = t => { const m = t.mission; if (!m.on || !M[m.id] || dkey(m.at) !== dkey(now())) return null; return byTeam[t.id].length && count(t, m.id) === byTeam[t.id].length ? null : M[m.id]; };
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
function setTeam(t, field, val) { if (!t || !writable()) return; const n = after(t[field]); queue([{ path: 'teams/' + t.id, at: n, guard: [field, dev, 'at'], set: [[[field, dev], { ...val, by: who, at: n }]] }]); }
function plainOp(path, field, val, create) { const [c, id] = path.split('/'), n = Math.max(now(), num(srv[c][id]?.[field + 'At']) + 1, num(conf.resetAt) + 1); return { path, at: n, guard: [field + 'At'], set: [[[field], val], [[field + 'At'], n]], ...(create ? { create } : {}) }; }
const setPlain = (path, field, val, create) => { if (writable()) queue([plainOp(path, field, val, create)]); };
let sealing = 0, shield = 0;
function seal() {
  const sh = dlg.data; if (!sh || sh.k !== 'seal' || now() < sealing) return;
  const t = T(sh.team), m = M[sh.m]; if (!t || !m) return;
  const ids = byTeam[t.id].filter(s => !has(s, m.id) && !sh.off.includes(s.id)).map(s => s.id); if (!ids.length) return;
  sealing = now() + 600; closeDlg(); shield = now() + 500;
  const done = mark('stamps', m.id, ids, true); if (!done.length) return;
  try { navigator.vibrate?.([40, 40, 70]); } catch (e) {}
  toast(`${t.name}: ${m.n}`, `Sellado a ${list(done.map(i => S(i).name))}`, () => mark('stamps', m.id, done, false), m.day);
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
  else if (slow && !isLive() && !teams.length) b = box('', 'Los datos están tardando en llegar', 'Revisa la conexión. La app sigue intentando.');
  if (bannerHtml !== b) { bannerHtml = b; $('banner').innerHTML = b; }
}

/* ---------- Piezas ---------- */
const seg = (n, t) => t && n >= t ? `<span class="seg">${CHECK}</span>` : `<span class="seg">${Array.from({ length: Math.max(t, 1) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const dayPills = () => `<div class="days" role="group" aria-label="Día">${DAYS.map(d => `<button class="d${d.n}" data-a="day" data-d="${d.n}" aria-pressed="${ui.day === d.n}">Día ${d.n}<small>${d.wd.slice(0, 3)} ${d.date}</small></button>`).join('')}</div>`;
const dayWarn = () => { const t = today(); return t.camp && t.day !== ui.day ? `<div class="warn" id="daywarn"><span>Estás en el Día ${ui.day} (${DAYS[ui.day - 1].wd}). Hoy es Día ${t.day}.</span><button class="btn" data-a="day" data-d="${t.day}">Ir a hoy</button></div>` : ''; };
const off = () => writable() ? '' : 'disabled';
const helpBtn = (t, txt) => `<button class="btn help" data-a="help" data-t="${esc(t.id)}" aria-pressed="${!!t.help.on}" ${off()}>${t.help.on ? txt || 'Quitar ayuda' : 'Pide ayuda'}</button>`;
const noTeams = () => `<div class="empty">${fresh.teams && fresh.students && !Object.keys(srv.students).length ? `<p>Todavía no hay equipos.</p><p style="margin-top:12px"><button class="btn" id="mk" data-a="create" ${off()}>Crear 10 equipos y 30 estudiantes</button></p>` : 'Cargando equipos'}</div>`;
const mission = (t, m, label) => { const n = count(t, m.id), k = byTeam[t.id].length; return `<button class="ms${k && n === k ? ' full' : ''}${curMission(t) === m ? ' now' : ''}" data-a="m" data-t="${esc(t.id)}" data-m="${m.id}" aria-label="${esc(m.n)}: ${n} de ${k}">${label}${seg(n, k)}</button>`; };
const wideM = (t, m) => { const n = count(t, m.id), k = byTeam[t.id].length; return `<button class="mini${k && n === k ? ' full' : ''}${curMission(t) === m ? ' now' : ''}" data-a="m" data-t="${esc(t.id)}" data-m="${m.id}"><span>${esc(m.n)}</span><small>${m.lv ? 'Nivel ' + m.lv : ''}</small>${seg(n, k)}</button>`; };
const missionRows = (t, d) => `<div class="rows">${d.ms.filter(m => m.kind === 'x').map(m => wideM(t, m)).join('')}${d.cs.map(c => `<div class="comp"><h3>${c.s}</h3>${mission(t, c.b, 'Básica')}${mission(t, c.d, 'Desafío')}</div>`).join('')}</div><div class="rows">${d.mm.map(m => wideM(t, m)).join('')}</div>`;

/* ---------- Pantalla: Sellar ---------- */
function vSellar() {
  if (!teams.length) return dayPills() + noTeams();
  const d = DAYS[ui.day - 1], t = T(ui.team); let r = '<div class="empty">Toca un equipo para ver sus misiones.</div>';
  if (t) {
    const cm = curMission(t);
    r = `<div class="thead d${d.n}" id="tname"><div><h2>${esc(t.name)}</h2><p class="sub sm"><span class="pill">Día ${d.n}</span> ${cm ? `En ${esc(cm.n)}` : esc(d.theme)}</p></div>${helpBtn(t)}</div>` +
      (d.n === 5 ? finals(t) : `<div class="d${d.n} two">${missionRows(t, d)}</div>`);
  }
  return `<div class="sell"><div>${dayPills()}${dayWarn()}<div class="teams">${teams.map(x => `<button data-a="team" data-t="${esc(x.id)}" aria-pressed="${ui.team === x.id}" aria-label="${esc(x.name)}"><b>${x.no}</b><span>${x.name === 'Equipo ' + x.no ? 'Equipo' : esc(x.name)}</span>${x.help.on ? '<em></em>' : ''}</button>`).join('')}</div>${d.n === 5 ? `<button class="btn" style="margin-top:14px;width:100%" data-a="prizes">${pending()}</button>` : ''}</div><div>${r}</div></div>`;
}
const pending = (l = due()) => l.length ? `Premios por entregar (${l.length})` : 'Premios por entregar';
const finals = t => { const l = due().filter(x => x.s.team === t.id); return `${l.length ? `<h2 style="margin-bottom:8px">Por entregar</h2><div class="sl" style="margin-bottom:20px">${l.map(x => give(x.s, x.f, x.k, x.n, false, true)).join('')}</div>` : ''}<h2 style="margin-bottom:8px">Proyecto final</h2><p style="margin-bottom:12px;max-width:68ch">Marca los componentes que el equipo usa en su proyecto final. Cada marca da la maestría de Oro a sus integrantes. Para sellar una misión pendiente, elige arriba el día de esa misión.</p><div class="chips">${COMPS.map(c => { const on = t.finals[c.id]?.on; return `<button class="chip d${c.day}${on ? ' on' : ''}" data-a="final" data-t="${esc(t.id)}" data-c="${c.id}" aria-pressed="${!!on}" ${off()}>${on ? CHECK : ''}<span>${esc(c.n)}${!on && licence(t, c) < 2 ? '<br>Sin licencia' : ''}</span></button>`; }).join('')}</div>`; };

/* ---------- Pantalla: En vivo ---------- */
const wide = matchMedia('(min-width:1100px)');
const cell = (t, m, quiet, proj) => { const n = count(t, m.id), k = byTeam[t.id].length, cls = `c${k && n === k ? ' full' : ''}${!proj && curMission(t) === m ? ' now' : ''}`, l = `${esc(t.name)}, ${esc(m.n)}: ${n} de ${k}`; return quiet ? `<div class="${cls}" role="img" aria-label="${l}">${seg(n, k)}</div>` : `<button class="${cls}" data-a="m" data-t="${esc(t.id)}" data-m="${m.id}" aria-label="${l}">${seg(n, k)}</button>`; };
const ago = p => p.stuck ? `<span class="flag">Atascado<br>${p.stuck} min</span>` : p.ago === null ? 'Sin sellos hoy' : p.ago < 1 ? 'Recién' : `Hace ${p.ago < 120 ? p.ago + ' min' : Math.floor(p.ago / 60) + ' h'}`;
function board(d, proj) {
  if (d.n === 5) return finalBoard(proj);
  if (!wide.matches) return `<div class="cards">${teams.map(t => card(t, d, proj)).join('')}</div>`;
  const xs = d.ms.filter(m => m.kind === 'x'), L = 15, R = proj ? 0 : 17, u = (100 - L - R) / (xs.length * 1.7 + d.cs.length * 2 + d.mm.length * 1.7), col = x => `<col style="width:${(x * u).toFixed(2)}%">`;
  return `<table class="live"><colgroup><col style="width:${L}%">${proj ? '' : '<col style="width:9%">'}${xs.map(() => col(1.7)).join('')}${d.cs.map(() => col(1) + col(1)).join('')}${d.mm.map(() => col(1.7)).join('')}${proj ? '' : '<col style="width:8%">'}</colgroup>
  <thead><tr><th rowspan="2" style="text-align:left">Equipo</th>${proj ? '' : '<th rowspan="2">Último sello</th>'}${xs.map(m => `<th rowspan="2" class="g">${m.s}</th>`).join('')}${d.cs.map(c => `<th colspan="2" class="g">${c.s}</th>`).join('')}${d.mm.map(m => `<th rowspan="2" class="g">${m.s}</th>`).join('')}${proj ? '' : '<th rowspan="2">Ayuda</th>'}</tr><tr>${d.cs.map(() => '<th class="bd">B</th><th class="bd">D</th>').join('')}</tr></thead>
  <tbody>${teams.map(t => {
    const cm = proj ? null : curMission(t), sub = cm ? 'En ' + cm.n : proj ? '' : t.note;
    return `<tr><th scope="row">${proj ? `<span>${esc(t.name)}</span>` : `<button data-a="teamdlg" data-t="${esc(t.id)}"><span>${esc(t.name)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`}</th>${proj ? '' : `<td class="st" style="text-align:center">${ago(pulse(t))}</td>`}${d.ms.map(m => `<td>${cell(t, m, proj, proj)}</td>`).join('')}${proj ? '' : `<td>${helpBtn(t, 'Listo')}</td>`}</tr>`;
  }).join('')}</tbody></table>`;
}
function card(t, d, proj) {
  const p = proj ? null : pulse(t), cm = proj ? null : curMission(t), op = !proj && ui.open === t.id, g = (l, a) => a.length ? `<span>${l}</span><div>${a.map(m => cell(t, m, true, proj)).join('')}</div>` : '';
  return `<section class="card${p && (t.help.on || p.stuck) ? ' need' : ''}"><div class="ct"><div><h3>${esc(t.name)}</h3>${proj ? '' : `<p class="sm mut">${ago(p).replace('<br>', ' ')}${cm ? `, en ${esc(cm.n)}` : ''}</p>${t.note ? `<p class="sm">${esc(t.note)}</p>` : ''}`}</div>${proj ? '' : helpBtn(t, 'Listo')}</div>
  ${op ? `<div style="margin-top:10px;display:grid;gap:8px">${missionRows(t, d)}<button class="btn alt" data-a="teamdlg" data-t="${esc(t.id)}">Escribir una nota</button></div>` : `<div class="strip">${g('Reto', d.ms.filter(m => m.kind === 'x'))}${g('Básicas', d.cs.map(c => c.b))}${g('Desafíos', d.cs.map(c => c.d))}${g('Minis', d.mm)}</div>`}
  ${proj ? '' : `<button class="more" data-a="open" data-t="${esc(t.id)}" aria-expanded="${op}">${op ? 'Cerrar' : 'Ver misiones'}</button>`}</section>`;
}
const finalBoard = proj => `${proj ? '' : `<div class="acts" style="margin:4px 0 14px"><button class="btn" data-a="prizes">${pending()}</button></div>`}<div class="cards">${teams.map(t => `<section class="card${!proj && t.help.on ? ' need' : ''}"><div class="ct"><h3>${esc(t.name)}</h3>${proj ? '' : helpBtn(t, 'Listo')}</div><div class="chips" style="margin-top:8px">${COMPS.filter(c => t.finals[c.id]?.on).map(c => `<span class="tag d${c.day}">${esc(c.n)}</span>`).join('') || '<span class="mut sm">Proyecto en construcción</span>'}</div>${proj ? '' : `<button class="more" data-a="tofinal" data-t="${esc(t.id)}">Marcar componentes</button>`}</section>`).join('')}</div>`;
function vVivo() {
  const d = DAYS[ui.day - 1];
  if (ui.mode === 'proyector') {
    const k = dkey(now()); let hoy = 0, dia = 0;
    for (const s of students) for (const m of MISSIONS) { const e = s.stamps[m.id]; if (e?.on) { if (dkey(e.at) === k) hoy++; if (m.day === d.n && s.team) dia++; } }
    const all = d.ms.length * students.filter(s => s.team).length;
    return `<div class="ph d${d.n}"><img src="icons/koi.png" alt=""><span class="pill">Día ${d.n}</span><h1>${esc(d.theme)}</h1>${d.ms.length ? '<p class="sub">B Básica · D Desafío</p>' : ''}<div class="tools"><button class="btn alt" data-a="full">Pantalla completa</button><button class="btn alt" data-a="mode" data-m="ayudantes">Salir</button></div></div>
    <div class="sum d${d.n}"><strong id="hoy">${hoy}</strong><div><p>${hoy === 1 ? 'Sello' : 'Sellos'} del curso hoy</p>${all ? `<span class="b6">Avance del curso en el Día ${d.n}</span><div class="bar" role="img" aria-label="${dia} de ${all} sellos en las misiones del día"><i style="width:${(dia / all * 100).toFixed(1)}%"></i></div>` : ''}</div></div>
    ${teams.length ? `<div class="d${d.n} fill">${board(d, true)}</div>` : noTeams()}`;
  }
  const att = teams.map(t => ({ t, p: pulse(t) })).filter(x => x.t.help.on || x.p.stuck);
  return `<div class="lhead"><div><h1>Avance en vivo</h1><p class="sub">${d.n === 5 ? 'Componentes del proyecto final' : `${esc(d.theme)} · B Básica · D Desafío`}</p></div>${dayPills()}<div class="tog" role="group" aria-label="Modo"><button data-a="mode" data-m="ayudantes" aria-pressed="true">Ayudantes</button><button data-a="mode" data-m="proyector" aria-pressed="false">Proyector</button></div></div>
  ${dayWarn()}${teams.length ? `<div class="att${att.length ? '' : ' calm'}" id="att">${att.length ? '<b>Vayan a ver a</b>' + att.map(({ t, p }) => { const cm = curMission(t); return `<div><span><b>${esc(t.name)}</b> <span class="flag">${[t.help.on && `Pidió ayuda ${hm(t.help.at)}`, p.stuck && `Atascado ${p.stuck} min`].filter(Boolean).join(' · ')}</span>${cm ? `<br>En ${esc(cm.n)}` : ''}</span>${t.help.on ? `<button class="btn alt" data-a="help" data-t="${esc(t.id)}" ${off()}>Listo</button>` : ''}</div>`; }).join('') : 'Ningún equipo pide ayuda ni está atascado.'}</div><div class="d${d.n}">${board(d, false)}</div>` : noTeams()}`;
}

/* ---------- Pantalla: Estudiantes ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const master = (s, c) => bronze(s, c) && silver(s, c) && gold(s, c);
function due() {
  const r = [], o = id => T(id)?.no ?? 99;
  for (const s of students) { for (const p of PRIZES) if (s.total >= p.at && !s.prizes[p.k]?.on) r.push({ s, f: 'prizes', k: p.k, n: p.n }); for (const c of COMPS) if (master(s, c) && !s.trophies[c.id]?.on) r.push({ s, f: 'trophies', k: c.id, n: 'Mini-trofeo de ' + c.n }); }
  return r.sort((a, b) => o(a.s.team) - o(b.s.team) || a.s.order - b.s.order);
}
const give = (s, f, k, n, on, named) => `<div class="give"><span>${named ? `<b>${esc(s.name)}</b> <span class="sm">${esc(T(s.team)?.name || 'Sin equipo')}</span><br>` : ''}${esc(n)}</span><label><input type="checkbox" data-c="give" data-s="${esc(s.id)}" data-f="${f}" data-k="${k}" ${on ? 'checked' : ''} ${off()}>Entregado</label></div>`;
const nextPrize = s => { const p = PRIZES.find(p => s.total < p.at); return p ? `${p.at - s.total === 1 ? 'Falta 1 sello' : `Faltan ${p.at - s.total} sellos`} para ${p.n[0].toLowerCase() + p.n.slice(1)}` : 'Alcanzó todos los premios'; };
function vEst() {
  if (ui.student && S(ui.student)) return ficha(S(ui.student));
  const dl = due(), tab = (k, n) => `<button data-a="tab" data-k="${k}" aria-pressed="${ui.tab === k}">${n}</button>`; let r;
  if (ui.tab === 'premios') r = dl.length ? `<div class="sl">${dl.map(x => give(x.s, x.f, x.k, x.n, false, true)).join('')}</div>` : '<div class="empty">No hay premios por entregar.</div>';
  else if (ui.tab === 'licencias') r = `<p style="margin-bottom:12px;max-width:68ch">Un equipo puede usar un componente en su proyecto final cuando al menos 2 integrantes tienen su Bronce (Básica y Desafío).</p><div class="cards">${teams.map(t => { const l = COMPS.map(c => [c, licence(t, c)]), ch = (x, k) => x.map(([c]) => `<span class="tag ${k} d${c.day}">${esc(c.n)}</span>`).join(''), b = l.filter(x => x[1] === 1); return `<section class="card"><h3>${esc(t.name)}</h3><p class="sm b6" style="margin:8px 0 6px">Puede usar</p><div class="chips">${ch(l.filter(x => x[1] >= 2), '') || '<span class="mut sm">Todavía ninguno</span>'}</div>${b.length ? `<p class="sm b6" style="margin:12px 0 6px">Le falta el Bronce de una persona más</p><div class="chips">${ch(b, 'no')}</div>` : ''}</section>`; }).join('')}</div>`;
  else r = `<label class="f">Buscar por nombre<input type="search" id="q" value="${esc(ui.q)}" autocomplete="off"></label><div id="found">${found()}</div>`;
  return `<h1>Estudiantes</h1><div class="tabs">${tab('lista', 'Por equipo')}${tab('premios', `Premios por entregar${dl.length ? ` (${dl.length})` : ''}`)}${tab('licencias', 'Licencias')}</div>${r}`;
}
function found() {
  const q = norm(ui.q.trim()), f = students.filter(s => !q || norm(s.name).includes(q));
  if (!f.length) return students.length ? '<div class="empty">Nadie con ese nombre.</div>' : noTeams();
  return [...teams, { id: '', name: 'Sin equipo' }].map(t => { const x = f.filter(s => s.team === t.id); return x.length ? `<div class="sec t"><h2>${esc(t.name)}</h2><div class="sl">${x.map(s => `<button class="st1" data-a="student" data-s="${esc(s.id)}"><b>${esc(s.name)}</b><span class="n">${s.total}/${TOTAL}</span><small class="mut">${nextPrize(s)}</small></button>`).join('')}</div></div>` : ''; }).join('');
}
function ficha(s) {
  const dot = (v, l) => `<span class="dot${v ? ' on' : ''}" role="img" aria-label="${l}: ${v ? 'sí' : 'no'}"></span>`;
  return `<button class="back" data-a="student" data-s="">Volver a la lista</button><h1>${esc(s.name)}</h1><p class="sub">${esc(T(s.team)?.name || 'Sin equipo')}</p>
  <div class="set"><div><div class="sec"><p><span class="big">${s.total}</span> de ${TOTAL} sellos</p><p>${nextPrize(s)}.</p>${PRIZES.filter(p => s.total >= p.at || s.prizes[p.k]?.on).map(p => give(s, 'prizes', p.k, p.n, s.prizes[p.k]?.on)).join('')}${COMPS.filter(c => master(s, c) || s.trophies[c.id]?.on).map(c => give(s, 'trophies', c.id, 'Mini-trofeo de ' + c.n, s.trophies[c.id]?.on)).join('')}</div>
  <div class="sec"><h2>Maestrías</h2><table class="mt"><tr><th>Componente</th><th>Bronce</th><th>Plata</th><th>Oro</th></tr>${COMPS.map(c => `<tr class="d${c.day}"><td>${esc(c.n)}</td><td>${dot(bronze(s, c), 'Bronce')}</td><td>${dot(silver(s, c), 'Plata')}</td><td>${dot(gold(s, c), 'Oro')}</td></tr>`).join('')}</table></div></div>
  <div class="sec"><h2>Corregir sellos</h2><p>Toca una misión para poner o quitar su sello.</p>${DAYS.slice(0, 4).map(d => `<div class="d${d.n}"><p style="margin-bottom:8px"><span class="pill">Día ${d.n}</span></p><div class="chips">${d.ms.map(m => `<button class="chip${has(s, m.id) ? ' on' : ''}" data-a="fix" data-s="${esc(s.id)}" data-m="${m.id}" aria-pressed="${has(s, m.id)}" ${off()}>${has(s, m.id) ? CHECK : ''}${esc(m.n)}</button>`).join('')}</div></div>`).join('')}</div></div>`;
}

/* ---------- Pantalla: Ajustes ---------- */
function logItems() {
  const g = {}, put = (f, k, id, e) => { const key = [f, k, e.by, e.at, e.on].join('|'); (g[key] ??= { f, k, by: e.by, at: e.at, on: e.on, ids: [] }).ids.push(id); };
  for (const s of students) for (const f of ['stamps', 'prizes', 'trophies']) for (const k in s[f]) put(f, k, s.id, s[f][k]);
  for (const t of teams) for (const k in t.finals) put('finals', k, t.id, t.finals[k]);
  return Object.values(g).sort((a, b) => b.at - a.at).slice(0, 50);
}
function logText(x) {
  const team = x.f === 'finals', n = list(x.ids.map(i => (team ? T(i) : S(i))?.name || i)), tm = team ? '' : T(S(x.ids[0])?.team)?.name, to = n + (tm ? ` (${tm})` : ''), c = C[x.k]?.n;
  if (x.f === 'stamps') return `${x.on ? 'selló' : 'quitó'} ${M[x.k]?.n || x.k} a ${to}`;
  if (team) return `${x.on ? 'marcó' : 'desmarcó'} ${c} en el proyecto final de ${to}`;
  return `${x.on ? 'entregó' : 'anuló la entrega de'} ${x.f === 'prizes' ? PRIZES.find(p => p.k === x.k)?.n : 'mini-trofeo de ' + c} a ${to}`;
}
let shown = [], installEv = null;
function vAj() {
  const t = T(ui.editTeam) || teams[0], w = off(), opt = v => teams.map(x => `<option value="${esc(x.id)}" ${x.id === v ? 'selected' : ''}>${esc(x.name)}</option>`).join(''), loose = students.filter(s => !s.team);
  shown = logItems();
  const edit = s => `<div class="edit"><input type="text" id="n-${esc(s.id)}" data-c="sname" data-s="${esc(s.id)}" value="${esc(s.name)}" maxlength="40" aria-label="Nombre" autocomplete="off" ${w}><select id="t-${esc(s.id)}" data-c="steam" data-s="${esc(s.id)}" aria-label="Equipo de ${esc(s.name)}" ${w}>${opt(s.team)}<option value="" ${s.team ? '' : 'selected'}>Sin equipo</option></select></div>`;
  return `<h1>Ajustes</h1><div class="set"><div>
  <div class="sec"><h2>Equipos y estudiantes</h2><p>Son menores de edad: basta con el nombre de pila, sin apellido.</p>${t ? `<div class="panel"><label class="f">Equipo<select id="eteam" data-c="eteam">${opt(t.id)}</select></label><label class="f">Nombre del equipo<input type="text" id="tn-${esc(t.id)}" data-c="tname" data-t="${esc(t.id)}" value="${esc(t.name)}" maxlength="24" autocomplete="off" ${w}></label><p class="sm b6">Integrantes, y equipo al que pertenecen</p>${byTeam[t.id].map(edit).join('') || '<p class="mut">Sin integrantes.</p>'}<button class="btn alt" data-a="addst" data-t="${esc(t.id)}" ${w}>Agregar estudiante</button>${loose.length ? `<p class="sm b6">Sin equipo</p>${loose.map(edit).join('')}` : ''}</div>` : noTeams()}</div>
  <div class="sec"><h2>Pegar una lista</h2><p>Un nombre por línea, en orden: los 3 primeros van al Equipo 1, los 3 siguientes al Equipo 2. También sirve <b>3, Sofía</b> para indicar el número de equipo.</p><textarea id="paste" rows="5" aria-label="Lista de nombres">${esc(ui.paste)}</textarea><div class="acts"><button class="btn" data-a="paste" ${w}>Revisar lista</button></div></div>
  <div class="sec"><h2>Aviso de equipo atascado</h2><p>Avisa si un equipo pasa este tiempo sin sellos, solo entre 10:15 y 11:30 de lunes a jueves. El viernes no avisa.</p><label class="f" style="max-width:220px">Minutos<select id="stuck" data-c="stuck" ${w}>${[10, 15, 20, 25, 30].map(n => `<option ${n === stuckMin() ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
  <div class="sec"><h2>Este dispositivo</h2><div class="acts">${installEv ? '<button class="btn" data-a="install">Instalar la app</button>' : ''}<button class="btn alt" data-a="who">Cambiar quién eres</button><button class="btn alt" data-a="logout">${Store.mode === 'demo' ? 'Salir del modo demo' : 'Cerrar sesión'}</button></div><p class="mut sm">Versión ${esc(VERSION)}</p></div>
  </div><div>
  <div class="sec"><h2>Respaldo</h2><p>Guarda uno al cerrar cada día. Contiene los nombres: no lo subas a GitHub.</p><div class="acts"><button class="btn" data-a="exp" data-k="json">Guardar respaldo</button><button class="btn alt" data-a="exp" data-k="csv">Planilla CSV</button></div><label class="f">Recuperar un respaldo<input type="file" id="imp" data-c="imp" accept=".json,application/json" ${w}></label></div>
  <div class="sec"><h2>Últimas acciones</h2>${shown.length ? `<ul class="log">${shown.map((x, i) => `<li><span class="mut sm">${dkey(x.at) === dkey(now()) ? '' : dm(x.at) + ' '}${hm(x.at)}</span><span><b>${esc(x.by)}</b> ${esc(logText(x))}</span><button data-a="logundo" data-i="${i}" data-at="${x.at}" ${w}>Deshacer</button></li>`).join('')}</ul>` : '<p class="mut">Aún no hay acciones.</p>'}</div>
  <div class="sec"><div class="danger"><h2>Borrar todos los sellos</h2><p>Úsalo después de practicar. Deja en cero sellos, premios entregados, avisos y proyecto final de todos los equipos. Los nombres se mantienen.</p><div><button class="btn bad" data-a="reset" ${w}>Borrar todos los sellos</button></div>${num(conf.resetAt) ? `<p class="sm">Último borrado: ${dm(conf.resetAt)} a las ${hm(conf.resetAt)}, por ${esc(conf.resetBy)}. <button class="back" data-a="unreset" ${w}>Recuperar lo borrado</button></p>` : ''}
  <hr><h2>Terminar el camp</h2><p>Elimina de la base de datos a todos los estudiantes, equipos y sellos. No se puede recuperar.</p><div><button class="btn bad" data-a="end" ${w}>Eliminar los datos</button></div></div></div>
  </div></div>`;
}
const backup = () => ({ app: 'sellos-del-camp', v: 1, savedAt: now(), teams: teams.map(({ id, name, order, finals }) => ({ id, name, order, finals })), students: students.map(({ id, name, team, order, stamps, prizes, trophies }) => ({ id, name, team, order, stamps, prizes, trophies })) });
function csv() {
  const q = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, no = s => T(s.team)?.no ?? 99;
  return '\ufeff' + [['Equipo', 'Estudiante', 'Total', ...MISSIONS.map(m => `Día ${m.day}: ${m.n}`)], ...[...students].sort((a, b) => no(a) - no(b) || a.order - b.order).map(s => [T(s.team)?.name || '', s.name, s.total, ...MISSIONS.map(m => has(s, m.id) ? 1 : 0)])].map(r => r.map(q).join(';')).join('\r\n');
}
function save(kind) {
  const d = new Date(), name = `sellos-${dkey(d)}-${p2(d.getHours())}${p2(d.getMinutes())}.${kind}`, data = kind === 'csv' ? csv() : JSON.stringify(backup());
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: kind === 'csv' ? 'text/csv' : 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } catch (e) {}
  // La descarga no avisa si falló: siempre se ofrece copiar.
  if (dlg.data?.k === 'word') { const n = $('saved'); if (n) n.textContent = `Se descargó ${name}.`; } else openDlg({ k: 'copy', text: data, name });
}

/* ---------- Diálogos ---------- */
const dlg = $('dlg'); dlg.data = null; let dlgShield = 0, dlgHtml = '';
const mustAnswer = () => dlg.data?.k === 'who' && !who;
function openDlg(d) { dlg.data = d; dlgHtml = ''; drawDlg(); if (dlg.data && !dlg.open) { dlg.showModal(); dlgShield = now() + 350; } }
function closeDlg() { dlg.data = null; if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { if (mustAnswer()) dlg.showModal(); else { const n = $('tnote'); if (n && dlg.data?.k === 'team') saveNote(); dlg.data = null; render(); } });
dlg.addEventListener('cancel', e => { if (mustAnswer()) e.preventDefault(); });
dlg.addEventListener('click', e => { if (e.target === dlg && now() > dlgShield && !mustAnswer() && dlg.data?.k !== 'word') dlg.close(); });
function saveNote() { const t = T(dlg.data.team), v = $('tnote').value.trim(); if (t && v !== t.note) setPlain('teams/' + t.id, 'note', v); }
const WORDS = {
  BORRAR: { t: 'Borrar todos los sellos', p: 'Los nombres se mantienen.', y: 'Borrar sellos' },
  TERMINAR: { t: 'Eliminar los datos del camp', p: 'Se eliminan estudiantes, equipos y sellos para siempre, en todos los dispositivos.', y: 'Eliminar todo' }
};
function drawDlg() {
  const d = dlg.data; if (!d) return; let h = ''; const cancel = '<button class="btn alt" data-a="close">Cancelar</button>';
  if (d.k === 'who') h = `<h2 id="dlgt">¿Quién eres?</h2><p>Tu nombre queda junto a cada sello que pongas desde este dispositivo.</p><div class="pick">${['Mati', 'Coni', 'Máximo', 'Otro'].map(n => `<button class="btn${who === n ? '' : ' alt'}" data-a="iam" data-n="${n}">${n}</button>`).join('')}</div>`;
  if (d.k === 'seal') {
    const t = T(d.team), m = M[d.m]; if (!t) return closeDlg();
    const ps = byTeam[t.id], free = ps.filter(s => !has(s, m.id)), n = free.filter(s => !d.off.includes(s.id)).length;
    h = `<div class="d${m.day}"><div><p><span class="pill">Día ${m.day}</span> <b>${esc(t.name)}</b>${today().camp && today().day !== m.day ? ` · hoy es Día ${today().day}` : ''}</p><h2 id="dlgt" style="margin-top:6px">${esc(m.n)}</h2></div>
    <div class="ppl">${ps.map(s => { const e = s.stamps[m.id], on = has(s, m.id), no = d.off.includes(s.id); return `<button class="${on ? 'has' : no ? '' : 'sel'}" data-a="tick" data-s="${esc(s.id)}" ${on ? 'disabled' : ''} aria-pressed="${on || !no}"><span class="ring">${on || !no ? CHECK : ''}</span>${esc(s.name)}<small>${on ? `Ya lo tiene, ${hm(e.at)}` : no ? 'No sellar' : 'Sellar'}</small></button>`; }).join('')}</div>
    ${free.length ? `<button class="btn seal" id="seal" data-a="seal" ${n && writable() ? '' : 'disabled'}>${!n ? 'Elige a quién sellar' : n === ps.length && n > 1 ? `Sellar a los ${n}` : n === 1 ? 'Sellar a 1 persona' : `Sellar a ${n} personas`}</button>` : ps.length ? '<p><b>Todo el equipo ya tiene este sello.</b> Para corregirlo, entra a Estudiantes.</p>' : '<p>Este equipo no tiene integrantes.</p>'}
    <div class="acts">${free.length ? `<button class="btn alt" data-a="cur" ${off()}>${curMission(t) === m ? 'Ya no están en esta' : 'Están en esta misión'}</button>` : ''}<button class="btn alt" data-a="close">Cerrar</button></div></div>`;
  }
  if (d.k === 'team') { const t = T(d.team); if (!t) return closeDlg(); const cm = curMission(t); h = `<h2 id="dlgt">${esc(t.name)}</h2><p>${esc(list(byTeam[t.id].map(s => s.name)))}</p>${cm ? `<p>Están en <b>${esc(cm.n)}</b>.</p>` : ''}<label class="f">Nota para ayudantes<input type="text" id="tnote" maxlength="80" value="${esc(t.note)}" autocomplete="off" ${off()}></label><div class="acts">${helpBtn(t)}<button class="btn alt" data-a="close">Cerrar</button></div>`; if (dlgHtml && document.activeElement?.id === 'tnote') return; }
  if (d.k === 'ask') h = `<h2 id="dlgt">${esc(d.t)}</h2><p>${esc(d.p)}</p>${d.html || ''}<div class="acts"><button class="btn${d.bad ? ' bad' : ''}" data-a="yes">${esc(d.y)}</button>${cancel}</div>`;
  if (d.k === 'word') { const w = WORDS[d.w]; h = `<h2 id="dlgt">${w.t}</h2><p>${w.p} Primero guarda un respaldo.</p><div><button class="btn" data-a="exp" data-k="json">Guardar respaldo</button></div><p id="saved" class="sm b6"></p><label class="f">Escribe ${d.w} para confirmar<input type="text" id="bword" autocomplete="off" autocapitalize="characters"></label><div class="acts"><button class="btn bad" id="bgo" data-a="doword" disabled>${w.y}</button>${cancel}</div>`; }
  if (d.k === 'copy') h = `<h2 id="dlgt">Archivo listo</h2><p>Busca <b>${esc(d.name)}</b> en tus descargas. Si no aparece, copia el texto y guárdalo en un documento.</p><textarea id="ctext" rows="5" readonly aria-label="Contenido del archivo">${esc(d.text)}</textarea><div class="acts"><button class="btn" data-a="copy">Copiar</button><button class="btn alt" data-a="close">Cerrar</button></div>`;
  if (h === dlgHtml) return; dlgHtml = h;
  const f = dlg.contains(document.activeElement) ? document.activeElement.dataset : {}, key = f.a ? `[data-a="${f.a}"]${f.s ? `[data-s="${CSS.escape(f.s)}"]` : ''}` : '';
  $('sheet').innerHTML = h; if (key) $('sheet').querySelector(key)?.focus();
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
  e.preventDefault(); if (e.target.id !== 'login') return;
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
  for (const b of $('nav').children) if (b.dataset.v === ui.view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  document.body.classList.toggle('proj', ui.view === 'en-vivo' && ui.mode === 'proyector');
  try { sessionStorage.setItem(P + 'ui', JSON.stringify(ui)); } catch (e) {}
  if (down && !force) { waiting = true; return; }          // no redibujar bajo un dedo apoyado
  if (dlg.data && !['word', 'copy'].includes(dlg.data.k)) drawDlg();
  if (typing() && !force) { waiting = true; return; }      // no tocar un campo en uso
  waiting = false;
  const h = ({ sellar: vSellar, 'en-vivo': vVivo, estudiantes: vEst, ajustes: vAj }[ui.view] || vSellar)();
  if (h === lastHtml) return; lastHtml = h;
  const a = document.activeElement, ds = a?.closest?.('#main') && a.dataset, key = ds && Object.entries(ds).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('');
  $('main').innerHTML = h; if (key) $('main').querySelector(key)?.focus({ preventScroll: true });
}
addEventListener('pointerdown', () => { down = true; }, true);
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { down = false; if (waiting) setTimeout(render, 30); }), true);
addEventListener('focusout', () => setTimeout(() => waiting && render()));
wide.addEventListener('change', () => render(true));
const hashOf = () => ui.view === 'en-vivo' && ui.mode === 'proyector' ? 'proyector' : ui.view;
const setHash = () => { try { history.replaceState(null, '', location.pathname + location.search + '#' + hashOf()); } catch (e) {} };
function go(v) {
  if (v === 'proyector') { v = 'en-vivo'; ui.mode = 'proyector'; } else if (v === 'en-vivo') ui.mode = 'ayudantes';
  if (!['sellar', 'en-vivo', 'estudiantes', 'ajustes'].includes(v)) v = innerWidth >= 900 ? 'en-vivo' : 'sellar';
  const ch = ui.view !== v; ui.view = v; setHash(); render(true); if (ch) scrollTo(0, 0); awake();
}
addEventListener('hashchange', () => go(location.hash.slice(1)));
let lock = null;
async function awake() { try { if (hashOf() === 'proyector' && !document.hidden) lock = lock && !lock.released ? lock : await navigator.wakeLock?.request('screen'); else if (lock) { await lock.release(); lock = null; } } catch (e) {} }

/* ---------- Acciones ---------- */
const ACT = {
  go: b => { if (b.dataset.v === 'estudiantes') { ui.student = null; ui.q = ''; } go(b.dataset.v); },
  who: () => openDlg({ k: 'who' }), iam: b => { who = b.dataset.n; LS.set(P + 'who', who); closeDlg(); render(true); },
  day: b => { ui.day = +b.dataset.d; ui.dayOn = dkey(now()); render(true); },
  team: b => { ui.team = b.dataset.t; render(true); if (innerWidth < 900) $('tname')?.scrollIntoView({ block: 'start', behavior: 'instant' }); },
  m: b => openDlg({ k: 'seal', team: b.dataset.t, m: b.dataset.m, off: [] }),
  teamdlg: b => openDlg({ k: 'team', team: b.dataset.t }),
  tick: b => { const o = dlg.data.off, i = o.indexOf(b.dataset.s); i < 0 ? o.push(b.dataset.s) : o.splice(i, 1); drawDlg(); },
  seal, close: () => dlg.close(),
  undo: () => { const f = undoFn; undoFn = null; clearTimeout(toastT); $('live').innerHTML = ''; if (f) { f(); toast('Deshecho'); } },
  cur: () => { const d = dlg.data, t = T(d.team), on = curMission(t)?.id !== d.m; closeDlg(); setTeam(t, 'mission', { id: d.m, on }); toast(t.name, on ? `Están en ${M[d.m].n}` : 'Sin misión marcada'); },
  help: b => { const t = T(b.dataset.t); if (!t) return; const on = !t.help.on; setTeam(t, 'help', { on }); toast(t.name, on ? 'Pidió ayuda' : 'Ya no necesita ayuda', () => setTeam(T(t.id), 'help', { on: !on })); },
  mode: b => { if (b.dataset.m !== 'proyector' && document.fullscreenElement) document.exitFullscreen().catch(() => {}); ui.mode = b.dataset.m; setHash(); render(true); scrollTo(0, 0); awake(); },
  full: async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (e) { toast('Aquí no se puede usar pantalla completa', 'Prueba con la tecla F11.'); } },
  open: b => { ui.open = ui.open === b.dataset.t ? null : b.dataset.t; render(true); },
  prizes: () => { ui.student = null; ui.tab = 'premios'; go('estudiantes'); }, tofinal: b => { ui.team = b.dataset.t; ui.day = 5; ui.dayOn = dkey(now()); go('sellar'); },
  tab: b => { ui.tab = b.dataset.k; render(true); }, student: b => { ui.student = b.dataset.s || null; render(true); scrollTo(0, 0); },
  fix: b => {
    const s = S(b.dataset.s), m = M[b.dataset.m], on = !has(s, m.id), f = () => { mark('stamps', m.id, [s.id], on); toast(`${s.name}: ${m.n}`, on ? 'Sello puesto' : 'Sello quitado', () => mark('stamps', m.id, [s.id], !on), m.day); };
    on ? f() : openDlg({ k: 'ask', t: '¿Quitar este sello?', p: `${m.n}, de ${s.name}.`, y: 'Quitar sello', bad: 1, f });
  },
  final: b => {
    const t = T(b.dataset.t), c = C[b.dataset.c], on = !t.finals[c.id]?.on, l = licence(t, c), f = () => { mark('finals', c.id, [t.id], on); toast(t.name, on ? `${c.n}: maestría de Oro` : `${c.n}: ya no está en el proyecto`, () => mark('finals', c.id, [t.id], !on), c.day); };
    on && l < 2 ? openDlg({ k: 'ask', t: `${t.name} no tiene licencia`, p: `${l === 1 ? 'Solo 1 integrante tiene' : 'Nadie tiene'} el Bronce de ${c.n}, y se necesitan 2. Márcalo solo si el pasaporte de papel lo respalda.`, y: 'Marcar igual', f }) : f();
  },
  yes: () => { const f = dlg.data?.f; closeDlg(); f?.(); },
  create: async b => { b.disabled = true; b.textContent = 'Creando equipos'; try { await Store.create(); } catch (e) { if (e.code === 'permission-denied') problem = e.code; toast('No se pudieron crear', e.code === 'permission-denied' ? 'Faltan las reglas en Firebase.' : 'Revisa la conexión y prueba de nuevo.'); lastHtml = ''; render(true); } },
  addst: b => { if (!Object.keys(srv.teams).length) return; const id = 'x' + now().toString(36) + Math.random().toString(36).slice(2, 5); Store.add('students/' + id, { name: 'Estudiante nuevo', team: b.dataset.t, order: 1000 + students.length }).catch(() => toast('No se pudo agregar', 'Prueba de nuevo.')); toast('Estudiante agregado', 'Escribe su nombre de pila.'); },
  paste: reviewPaste, exp: b => save(b.dataset.k),
  copy: async () => { const a = $('ctext'); a.select(); let ok = true; try { await navigator.clipboard.writeText(a.value); } catch (e) { try { ok = document.execCommand('copy'); } catch (_) { ok = false; } } document.querySelector('[data-a=copy]').textContent = ok ? 'Copiado' : 'Usa Copiar del menú'; },
  logundo: b => { const x = shown[+b.dataset.i]; if (!x || String(x.at) !== b.dataset.at) return; if (mark(x.f, x.k, x.ids, !x.on).length) toast('Acción deshecha', logText({ ...x, on: !x.on }), () => mark(x.f, x.k, x.ids, x.on)); },
  reset: () => openDlg({ k: 'word', w: 'BORRAR' }), end: () => openDlg({ k: 'word', w: 'TERMINAR' }),
  doword: async () => {
    const w = dlg.data?.w; if (!w || $('bword').value.trim().toUpperCase() !== w || !writable()) return;
    if (Store.mode === 'real' && (navigator.onLine === false || !isLive())) { closeDlg(); return toast('Sin conexión', 'Para borrar necesitas señal.'); }
    closeDlg();
    if (w === 'BORRAR') {   // un solo cambio: lo marcado hasta esta hora deja de contar, también lo que siga en cola en otros teléfonos
      const n = Math.max(now(), num(conf.resetSet) + 1, ...students.flatMap(s => ['stamps', 'prizes', 'trophies'].flatMap(f => Object.values(s[f]).map(e => e.at))));
      queue([{ path: 'config/app', create: true, at: n, guard: ['resetSet'], set: [[['resetAt'], n], [['resetPrev'], num(conf.resetAt)], [['resetBy'], who], [['resetSet'], n]] }]);
      return toast('Todo quedó en cero', 'Los nombres se mantienen.');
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
  update: () => applyUpdate()
};
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-a]'); if (!b || b.disabled) return;
  if (now() < shield || (dlg.contains(b) && now() < dlgShield)) return;     // segundo toque de un doble toque
  ACT[b.dataset.a]?.(b);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; $('found').innerHTML = found(); lastHtml = ''; }
  if (t.id === 'paste') ui.paste = t.value;
  if (t.id === 'bword') $('bgo').disabled = t.value.trim().toUpperCase() !== dlg.data?.w;
  if (t.id === 'ver') $('clave').type = t.checked ? 'text' : 'password';
});
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset?.c, v = (t.value || '').trim(); if (!c) return;
  if (c === 'give') { const s = S(t.dataset.s), { f, k } = t.dataset, on = t.checked; lastHtml = ''; mark(f, k, [s.id], on); toast(s.name, (on ? 'Entregado: ' : 'Sin entregar: ') + (f === 'prizes' ? PRIZES.find(p => p.k === k).n : 'mini-trofeo de ' + C[k].n), () => mark(f, k, [s.id], !on)); }
  if (c === 'sname' || c === 'tname') { const o = c === 'sname' ? S(t.dataset.s) : T(t.dataset.t); if (!v || v === o.name) { t.value = o.name; return; } const old = o.name, p = (c === 'sname' ? 'students/' : 'teams/') + o.id; setPlain(p, 'name', v); toast('Nombre cambiado', `${old} ahora es ${v}`, () => setPlain(p, 'name', old)); }
  if (c === 'steam') { const s = S(t.dataset.s), old = s.team; t.blur(); setPlain('students/' + s.id, 'team', t.value); toast(s.name, t.value ? `Ahora está en ${T(t.value).name}` : 'Quedó sin equipo', () => setPlain('students/' + s.id, 'team', old)); }
  if (c === 'eteam') { ui.editTeam = t.value; t.blur(); render(true); }
  if (c === 'stuck') { t.blur(); setPlain('config/app', 'stuckMin', +t.value, true); }
  if (c === 'imp') importFile(t);
});
function reviewPaste() {
  const lines = ui.paste.split(/\r?\n/).map(l => l.trim()).filter(Boolean); if (!lines.length) return toast('La lista está vacía');
  const slots = {}; teams.forEach(t => { slots[t.no] = [...byTeam[t.id]]; }); const all = teams.flatMap(t => slots[t.no]), plan = [], bad = [], re = /^(?:equipo\s*)?(\d+)\s*[,;\t]\s*(\S.*)$/i, numbered = lines.every(l => re.test(l)); let i = 0;
  if (numbered) for (const k in slots) slots[k] = [...slots[k]];
  for (const l of lines) { let s, n = l; if (numbered) { const m = l.match(re); n = m[2]; s = slots[m[1]]?.shift(); } else s = all[i++]; n = n.trim().slice(0, 40); s ? plan.push([s, n]) : bad.push(n); }
  const by = teams.map(t => { const x = plan.filter(p => p[0].team === t.id); return x.length ? `<li><b>${esc(t.name)}:</b> ${esc(x.map(p => p[1]).join(', '))}</li>` : ''; }).join('');
  openDlg({ k: 'ask', t: `Cambiar ${plan.length} ${plan.length === 1 ? 'nombre' : 'nombres'}`, p: bad.length ? `No hay cupo para: ${bad.join(', ')}. Agrega antes esos estudiantes.` : 'Los sellos de cada cupo se mantienen.', html: `<ul style="margin:0;padding-left:20px">${by}</ul>`, y: 'Cambiar nombres', f: () => { const old = plan.map(([s]) => [s, s.name]), run = p => writable() && queue(p.map(([s, n]) => plainOp('students/' + s.id, 'name', n))); run(plan); ui.paste = ''; render(true); toast('Lista aplicada', `${plan.length} nombres`, () => run(old)); } });
}
async function importFile(inp) {
  const f = inp.files?.[0]; if (!f) return; let b; try { b = JSON.parse(await f.text()); } catch (e) {} inp.value = ''; inp.blur();
  if (b?.app !== 'sellos-del-camp' || !Array.isArray(b.students)) return toast('Ese archivo no es un respaldo', 'Usa el archivo .json que guarda esta app.');
  const out = [], rst = num(conf.resetAt);
  const add = (col, x, field, ok) => { const cur = col === 'students' ? S(x?.id) : T(x?.id); if (!cur) return; for (const k in obj(x[field])) { const e = x[field][k]; if (!ok(k) || e?.on !== true || cur[field][k]?.on) continue; const n = Math.max(num(e.at), num(latest(srv[col][x.id]?.[field]?.[k], 0)?.at) + 1, rst + 1); out.push({ path: col + '/' + x.id, at: n, guard: [field, k, dev, 'at'], set: [[[field, k, dev], { on: true, by: String(e.by ?? '').slice(0, 20), at: n }]] }); } };
  for (const s of b.students) { add('students', s, 'stamps', k => M[k]); add('students', s, 'prizes', k => PRIZES.some(p => p.k === k)); add('students', s, 'trophies', k => C[k]); }
  for (const t of Array.isArray(b.teams) ? b.teams : []) add('teams', t, 'finals', k => C[k]);
  if (!out.length) return toast('No hay nada que recuperar', 'Todo lo del respaldo ya está marcado.');
  openDlg({ k: 'ask', t: 'Recuperar respaldo', p: `Se agregarán ${out.length} marcas que hoy no están (respaldo del ${dm(num(b.savedAt))}). No se quita ningún sello ni se cambian nombres.`, y: 'Recuperar', f: () => { if (!writable()) return; const g = {}; out.forEach(o => (g[o.path] ??= []).push(o)); for (const k in g) queue(g[k]); toast('Respaldo recuperado', `${out.length} marcas`); } });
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) { compute(); render(); awake(); } });
setInterval(() => { compute(); render(); }, 15000);
const nav900 = matchMedia('(min-width:900px)'), place = () => nav900.matches ? $('navslot').append($('nav')) : $('upd').before($('nav')); nav900.addEventListener('change', place); place();
if (Store.mode === 'demo') { $('demo').hidden = false; $('demo').innerHTML = `Modo demo: nada se comparte, los datos quedan solo en este navegador.${Store.configured ? ' <a href="./">Salir</a>' : ''}`; }
compute(); go(ui.view ? hashOf() : location.hash.slice(1)); armSlow();
Store.start?.({
  auth(s) {
    if (s === 'in') { auth = 'in'; LS.set(P + 'dentro', '1'); if (!who && !dlg.open) { render(true); openDlg({ k: 'who' }); } }
    else { auth = 'out'; ready = false; resumed = false; LS.del(P + 'dentro'); LS.del(P + 'copia'); for (const c in srv) { srv[c] = {}; fresh[c] = seen[c] = false; } closeDlg(); }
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
window.SELLOS = { DAYS, MISSIONS, COMPS, PRIZES, VERSION };
})();
