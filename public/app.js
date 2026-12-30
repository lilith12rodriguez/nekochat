'use strict';
/* NekoChat para Vercel: estado compartido vía /api/state (Postgres),
   con respaldo en el teléfono si no hay base de datos. */
const GENRES = ['Romance 💗','LGBTQ 🌈','Fanfic ✨','Drama 😭','Comedia 😂','Terror 👻','Misterio 🔍','Fantasía 🐉','Escuela 🎒','Amistad 🤝'];
const CREATOR = 'lenwan';
const STICKERS = ['🐱','😻','🥹','😂','😭','😡','🥰','😲','💗','✨','🔥','👑','🌙','📚','🎉','💌'];
const SHOP = [
  {id:'marco-plata',name:'Marco Plata brillante',price:90,icon:'🤍'},
  {id:'marco-amatista',name:'Marco Amatista',price:110,icon:'💜'},
  {id:'marco-cerezo',name:'Marco Cerezo',price:60,icon:'🌸'},
  {id:'marco-galaxia',name:'Marco Galaxia',price:60,icon:'🌌'},
  {id:'nombre-rosa',name:'Nombre rosa',price:50,icon:'💗'},
  {id:'banner-galaxia',name:'Banner galaxia',price:80,icon:'🌠'},
  {id:'burbujas-corazon',name:'Burbujas de corazones',price:70,icon:'💬'},
  {id:'impulsar',name:'Impulsar mi obra 1 día',price:30,icon:'🚀'},
  {id:'luna-portada',name:'Portada con Luna editora',price:60,icon:'🐱'},
  {id:'voto-extra',name:'Voto extra en concursos',price:20,icon:'🗳️'},
];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function hash(pw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nekochat:' + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function seed() {
  const ex = [
    ['Romance 💗','El chico de la biblioteca','📚','linear-gradient(135deg,#ff8fbf,#c084fc)'],
    ['LGBTQ 🌈','Colores de verano','🌈','linear-gradient(135deg,#fda4af,#93c5fd)'],
    ['Drama 😭','La carta que nunca llegó','💌','linear-gradient(135deg,#64748b,#334155)'],
    ['Comedia 😂','Mi gato manda en casa','🐱','linear-gradient(135deg,#fde68a,#fca5a5)'],
    ['Terror 👻','No contestes a las 3 a.m.','👻','linear-gradient(135deg,#312e81,#0f172a)'],
    ['Misterio 🔍','La llave del cuarto 13','🗝️','linear-gradient(135deg,#134e4a,#0f766e)'],
    ['Fantasía 🐉','La última luna','🌙','linear-gradient(135deg,#7c3aed,#db2777)'],
    ['Escuela 🎒','Nuevo en la escuela','🎒','linear-gradient(135deg,#38bdf8,#818cf8)'],
    ['Amistad 🤝','Siempre nosotras','🤝','linear-gradient(135deg,#fbbf24,#f472b6)'],
  ];
  return {
    users: [
      {id:'u-neko',name:'NekoChat 🐱',username:'nekochat',pass:'',avatar:'🐱',coins:0,following:[],owned:[],official:true},
      {id:'u-creator',name:'Amalia',username:CREATOR,pass:'',avatar:'👑',coins:999,following:[],owned:[],creator:true},
    ],
    stories: ex.map(([g,title,icon,cover],i) => ({
      id:'s'+i,title,genres:[g],author:'nekochat',icon,cover,example:true,
      synopsis:'Cuentito de ejemplo del equipo de NekoChat para que empieces a leer.',
      likes:[],views:0,created:Date.now()-i*86400000,
      chapters:[1,2].map(n => ({id:'c'+i+'-'+n,title:'Capítulo '+n,messages:[
        {who:'Narración',text:'Todo empezó con un mensaje que no esperaba…',side:'narr'},
        {who:'Luna',text:'¿Estás despierta? Tengo que contarte algo 🥹',side:'left'},
        {who:'Yo',text:'Sipi, dime 👀',side:'right'},
        {who:'Luna',text:'Es que hoy pasó algo que lo cambió todo.',side:'left'},
        {who:'Narración',text:'Y así, sin saberlo, empezó la historia… (continúa)',side:'narr'},
      ]})),
    })),
    manhwas: [], comments: [], posts: [], support: [], contests: [], dms: [],
  };
}
let S = null;              // estado compartido
let me = null;             // usuaria actual
let view = {name:'discover'};
let saveTimer = null, sharedDb = false;

async function loadState() {
  try {
    const r = await fetch('/api/state');
    const j = await r.json();
    sharedDb = !j.local;
    if (j.data && j.data.stories) { S = j.data; return; }
  } catch {}
  try { const raw = localStorage.getItem('nekochat-state'); if (raw) { S = JSON.parse(raw); return; } } catch {}
  S = seed(); save();
}
function save() {
  try { localStorage.setItem('nekochat-state', JSON.stringify(S)); } catch {}
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try { await fetch('/api/state', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(S)}); } catch {}
  }, 600);
}
const user = u => S.users.find(x => x.username === u);
const isCreator = () => me && me.username === CREATOR;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 3200); }
function go(name, params = {}) { view = {name, ...params}; render(); window.scrollTo(0, 0); }
function needLogin() { if (!me) { toast('Crea tu cuenta para hacer eso 🐱'); go('account'); return true; } return false; }
function unreadSupport() {
  if (!me) return 0;
  if (isCreator()) return S.support.filter(m => m.status === 'pendiente').length;
  return S.support.filter(m => m.from === me.username && m.reply && !m.seenReply).length;
}
function nameHtml(u) {
  const x = typeof u === 'string' ? user(u) : u;
  if (!x) return esc(u);
  if (x.username === CREATOR) return `<span class="creator-name">👑 ${esc(x.name)}</span>`;
  return esc(x.name);
}
function avatarHtml(x, big) {
  const frame = x && x.username === CREATOR ? ' frame-creator' : '';
  return `<div class="avatar${big ? ' big' : ''}${frame}">${esc(x ? x.avatar || '🐱' : '🐱')}</div>`;
}
function genreTags(w) {
  return (w.genres || []).map(g => `<span class="tag">${esc(g)}</span>`).join('') +
    (w.bl ? '<span class="tag bl">BL 💙</span>' : '') + (w.adult ? '<span class="tag adult">+18 🔞</span>' : '');
}
function workCard(w, kind) {
  return `<div class="work" onclick="openWork('${kind}','${w.id}')">
    <div class="cover" style="background:${esc(w.cover || 'linear-gradient(135deg,#7c3aed,#db2777)')}">${w.coverImg ? `<img src="${w.coverImg}" style="width:100%;height:100%;object-fit:cover">` : esc(w.icon || '🐱')}</div>
    <div class="info"><h3>${esc(w.title)}</h3><div class="meta">por ${nameHtml(w.author)} · ❤️ ${(w.likes || []).length}</div>${genreTags(w)}</div></div>`;
}

/* ---------- Vistas ---------- */
let discoverGenre = 'Todos', manhwaSection = 'normal', searchQ = '';
function vDiscover() {
  const list = S.stories.filter(s =>
    (discoverGenre === 'Todos' || (s.genres || []).includes(discoverGenre)) &&
    (!searchQ || (s.title + ' ' + s.author).toLowerCase().includes(searchQ)));
  const trend = [...S.stories].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
  return `<h2>Descubrir 📚</h2>
  <input placeholder="🔍 Buscar por título o autora" value="${esc(searchQ)}" oninput="searchQ=this.value.toLowerCase();render(true)">
  <div class="chips">${['Todos', ...GENRES].map(g => `<button class="${discoverGenre === g ? 'on' : ''}" onclick="discoverGenre='${g}';render()">${g}</button>`).join('')}</div>
  <div class="card"><h3>🔥 Tendencias de la semana</h3>${trend.map((s, i) => `<div class="kv"><span>${i + 1}. ${esc(s.title)}</span><span class="meta">👀 ${s.views || 0}</span></div>`).join('')}</div>
  <div class="grid">${list.map(s => workCard(s, 'story')).join('') || '<div class="empty">Todavía no hay obras aquí 🥹</div>'}</div>`;
}
function progressOf(kind, id) {
  if (!me) return null;
  return (me.progress || {})[kind + ':' + id] || null;
}
function vLibrary() {
  if (!me) return `<div class="empty">Crea tu cuenta para guardar tu Biblioteca 🐱<br><br><button class="primary" onclick="go('account')">Crear cuenta</button></div>`;
  const items = [];
  for (const s of S.stories) { const p = progressOf('story', s.id); if (p) items.push({w: s, kind: 'story', p, total: s.chapters.length}); }
  for (const m of S.manhwas) { const p = progressOf('manhwa', m.id); if (p) items.push({w: m, kind: 'manhwa', p, total: m.chapters.length}); }
  const favs = [...S.stories.filter(s => (me.favorites || []).includes(s.id)).map(w => ({w, kind: 'story'})),
                ...S.manhwas.filter(m => (me.favorites || []).includes(m.id)).map(w => ({w, kind: 'manhwa'}))];
  const row = ({w, kind, p, total}) => `<div class="card row" onclick="openWork('${kind}','${w.id}')">
    <div class="avatar">${esc(w.icon || '🐱')}</div><div style="flex:1"><b>${esc(w.title)}</b>
    <div class="meta">${p >= total ? 'Terminada ✅' : 'Vas en el capítulo ' + (p + 1) + ' de ' + total}</div>
    <div class="progress"><i style="width:${total ? Math.min(100, p / total * 100) : 0}%"></i></div></div></div>`;
  return `<h2>Mi Biblioteca 📖</h2><h3>Seguir leyendo</h3>
  ${items.filter(i => i.p < i.total).map(row).join('') || '<div class="empty">Aún no empiezas ninguna obra</div>'}
  <h3>Terminadas</h3>${items.filter(i => i.p >= i.total).map(row).join('') || '<div class="empty">Ninguna todavía</div>'}
  <h3>⭐ Favoritas</h3><div class="grid">${favs.map(f => workCard(f.w, f.kind)).join('') || '<div class="empty">Sin favoritas</div>'}</div>`;
}
function vManhwas() {
  const sec = manhwaSection;
  const list = S.manhwas.filter(m =>
    sec === 'adult' ? m.adult : sec === 'bl' ? (m.bl && !m.adult) : (!m.bl && !m.adult));
  const btn = (id, label) => `<button class="${sec === id ? 'on' : ''}" onclick="manhwaSection='${id}';render()">${label}</button>`;
  return `<h2>Manhwas 🌙</h2>
  <div class="chips">${btn('normal', 'Manhwas')}${btn('bl', 'BL 💙')}${btn('adult', '+18 🔞')}</div>
  ${sec === 'adult' ? '<div class="card">🔞 Sección solo para mayores de edad. Las portadas se tapan hasta que confirmes.</div>' : ''}
  ${isCreator() ? `<button class="gold" onclick="go('uploadManhwa')">⬆️ Subir manhwa (solo creadora)</button>` : ''}
  <h3>Recomendados</h3><div class="grid">${list.map(m => workCard(m, 'manhwa')).join('') || '<div class="empty">Todavía no hay manhwas aquí 🥹</div>'}</div>`;
}
function vCommunity() {
  return `<h2>Comunidad 💬</h2>
  ${me ? `<div class="card"><textarea id="postText" rows="2" placeholder="Promociona tu obra o saluda…"></textarea>
    <div class="row"><button class="primary" onclick="publishPost()">Publicar</button>
    <button onclick="stickerPicker(t=>{document.getElementById('postText').value+=t})">🦄 Stickers</button></div></div>` : ''}
  <div class="card"><h3>🏆 Concursos</h3>
    ${S.contests.map(c => `<div class="kv"><span>${esc(c.title)} · premio ${c.prize} 🪙</span><span class="meta">${c.entries.length} obras</span></div>`).join('') || '<p class="small">Sin concursos por ahora</p>'}
    ${isCreator() ? `<input id="contestTitle" placeholder="Título del concurso"><button class="gold" onclick="createContest()">Crear concurso (solo tú)</button>` : ''}
  </div>
  ${S.posts.slice().reverse().map(p => `<div class="card"><div class="row">${avatarHtml(user(p.author))}<div><b>${nameHtml(p.author)}</b><div class="meta">@${esc(p.author)}</div></div></div>
    <p style="margin:.6rem 0">${esc(p.text)}</p>
    ${(p.replies || []).map(r => `<p class="small">↳ <b>${nameHtml(r.author)}:</b> ${esc(r.text)}</p>`).join('')}
    ${me ? `<div class="row"><input id="reply-${p.id}" placeholder="Responder…" style="flex:1"><button onclick="replyPost('${p.id}')">Enviar</button></div>` : ''}
  </div>`).join('') || '<div class="empty">Sé la primera en publicar 🐱</div>'}`;
}
function vAuthors() {
  const authors = S.users.filter(u => S.stories.some(s => s.author === u.username) || S.manhwas.some(m => m.author === u.username));
  return `<h2>Autoras ✍️</h2>${authors.map(u => `<div class="card row" onclick="go('profile',{username:'${u.username}'})">
    ${avatarHtml(u)}<div style="flex:1"><b>${nameHtml(u)}</b><div class="meta">@${esc(u.username)} · ${S.stories.filter(s => s.author === u.username).length} obras · ${S.users.filter(x => (x.following || []).includes(u.username)).length} seguidoras</div></div></div>`).join('') || '<div class="empty">Aún no hay autoras con obras</div>'}`;
}
function vProfile(username) {
  const u = user(username); if (!u) return '<div class="empty">No existe</div>';
  const works = S.stories.filter(s => s.author === username);
  const manhwas = S.manhwas.filter(m => m.author === username);
  const following = me && (me.following || []).includes(username);
  return `<div class="card" style="text-align:center">${avatarHtml(u, true)}
    <h2>${nameHtml(u)}</h2><div class="meta">@${esc(u.username)}${u.username === CREATOR ? ' · 👑 Creadora de NekoChat' : ''}${u.official ? ' · Cuenta oficial' : ''}</div>
    <div class="row" style="justify-content:center;margin:.6rem 0"><span>Seguidos <b>${(u.following || []).length}</b></span><span>Seguidores <b>${S.users.filter(x => (x.following || []).includes(username)).length}</b></span></div>
    ${me && me.username !== username ? `<button class="primary" onclick="toggleFollow('${username}')">${following ? 'Siguiendo ✓' : 'Seguir'}</button>
    <button onclick="openDm('${username}')">💬 Mensaje</button>` : ''}
  </div>
  <h3>Trabajos</h3><div class="grid">${works.map(s => workCard(s, 'story')).join('')}${manhwas.map(m => workCard(m, 'manhwa')).join('') || ''}</div>
  ${!works.length && !manhwas.length ? '<div class="empty">Todavía no publica obras</div>' : ''}`;
}

function openWork(kind, id) { go('work', {kind, id}); }
function getWork(kind, id) { return (kind === 'story' ? S.stories : S.manhwas).find(w => w.id === id); }
function vWork(kind, id) {
  const w = getWork(kind, id); if (!w) return '<div class="empty">Obra no encontrada</div>';
  const liked = me && (w.likes || []).includes(me.username);
  const fav = me && (me.favorites || []).includes(id);
  return `<button class="ghost" onclick="go('${kind === 'story' ? 'discover' : 'manhwas'}')">← Volver</button>
  <div class="card"><div class="cover" style="height:190px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:4.5rem;background:${esc(w.cover || '#4b2a7a')};overflow:hidden">${w.coverImg ? `<img src="${w.coverImg}" style="width:100%;height:100%;object-fit:cover">` : esc(w.icon || '🐱')}</div>
  <h2>${esc(w.title)}</h2><div class="meta">por <a href="#" onclick="go('profile',{username:'${w.author}'});return false" style="color:var(--pink2)">${nameHtml(w.author)}</a> · ❤️ ${(w.likes || []).length} · 👀 ${w.views || 0}${w.status ? ' · ' + esc(w.status) : ''}</div>
  ${genreTags(w)}<p style="margin:.7rem 0">${esc(w.synopsis || '')}</p>
  <div class="row"><button class="primary" onclick="readChapter('${kind}','${id}',0)">▶ Leer ahora · Cap. 1</button>
  <button onclick="toggleLike('${kind}','${id}')">${liked ? '❤️ Te gusta' : '🤍 Me gusta'}</button>
  <button onclick="toggleFav('${id}')">${fav ? '⭐ Favorita' : '☆ Favorita'}</button>
  <button onclick="reportWork('${kind}','${id}')">🚩 Reportar</button></div></div>
  <h3>Capítulos</h3>${w.chapters.map((c, i) => `<div class="card row" onclick="readChapter('${kind}','${id}',${i})"><b style="flex:1">${esc(c.title)}</b><span>›</span></div>`).join('')}
  <h3>Comentarios</h3>
  ${S.comments.filter(c => c.workId === id).map(c => `<div class="card"><b>${nameHtml(c.author)}</b><p>${esc(c.text)}</p></div>`).join('') || '<p class="small">Sin comentarios todavía</p>'}
  ${me ? `<div class="row"><input id="commentText" placeholder="Di algo…" style="flex:1">
    <button onclick="stickerPicker(t=>sendComment('${id}',t))">🦄</button>
    <button class="primary" onclick="sendComment('${id}')">Enviar</button></div>` : '<p class="small">Crea tu cuenta para comentar</p>'}`;
}
function readChapter(kind, id, idx) {
  const w = getWork(kind, id); if (!w || !w.chapters[idx]) return;
  w.views = (w.views || 0) + 1;
  if (me) { me.progress = me.progress || {}; me.progress[kind + ':' + id] = Math.max(me.progress[kind + ':' + id] || 0, idx); me.streak = me.streak || 0; }
  save(); go('reader', {kind, id, idx});
}
function vReader(kind, id, idx) {
  const w = getWork(kind, id); const c = w && w.chapters[idx];
  if (!c) return '<div class="empty">Capítulo no encontrado</div>';
  const next = idx + 1 < w.chapters.length
    ? `<button class="primary" style="width:100%;padding:1rem" onclick="readChapter('${kind}','${id}',${idx + 1})">Siguiente capítulo →</button>`
    : '<div class="empty">Este es el último capítulo por ahora 🐱</div>';
  const bar = `<div class="card row"><button onclick="toggleLike('${kind}','${id}')">❤️ ${(w.likes || []).length}</button>
    <button onclick="go('work',{kind:'${kind}',id:'${id}'})">💬 Comentarios</button>
    <button onclick="gift('${kind}','${id}')">🎁 Regalo 10 🪙</button></div>${next}`;
  if (kind === 'manhwa') {
    const body = c.pdf
      ? `<div class="reader"><iframe src="${c.pdf}"></iframe></div>`
      : `<div class="reader">${(c.pages || []).map(p => `<img src="${p}">`).join('')}</div>`;
    return `<button class="ghost" onclick="go('work',{kind:'manhwa',id:'${id}'})">← ${esc(w.title)}</button><h2>${esc(c.title)}</h2>${body}${bar}`;
  }
  return `<button class="ghost" onclick="go('work',{kind:'story',id:'${id}'})">← ${esc(w.title)}</button><h2>${esc(c.title)}</h2>
  <div class="chat">${c.messages.map(m => m.side === 'narr'
    ? `<div class="msg narr">${esc(m.text)}</div>`
    : `<div class="msg ${m.side === 'right' ? 'right' : 'left'}"><div class="who">${esc(m.who)}</div>${m.img ? `<img src="${m.img}">` : ''}${esc(m.text)}</div>`).join('')}</div>${bar}`;
}
function genrePicker(selected) {
  return `<label>Géneros (puedes poner varios)</label><div class="chips" style="flex-wrap:wrap;overflow:visible">
  ${GENRES.map(g => `<button type="button" class="genre-chip ${selected.includes(g) ? 'on' : ''}" data-g="${g}" onclick="this.classList.toggle('on')">${g} ✓</button>`).join('')}</div>`;
}
const pickedGenres = () => [...document.querySelectorAll('.genre-chip.on')].map(b => b.dataset.g);
function vCreate() {
  if (needLoginSilent()) return loginPrompt('crear tu cuentito');
  return `<h2>Crear ✍️</h2>
  ${isCreator() ? `<div class="row"><button class="primary">Chat stories</button><button class="gold" onclick="go('uploadManhwa')">Manhwas (solo tú)</button></div>` : ''}
  <div class="card"><label>Título</label><input id="stTitle" placeholder="El nombre de tu historia">
  <label>Sinopsis</label><textarea id="stSyn" rows="2"></textarea>
  ${genrePicker(['Romance 💗'])}
  <label>Portada (emoji)</label><input id="stIcon" value="🐱" maxlength="4">
  <h3>Capítulo 1</h3><p class="small">Escribe un mensaje por línea. Empieza con el nombre y dos puntos. Usa “Yo:” para tus mensajes y “Narración:” para narrar.</p>
  <textarea id="stMsgs" rows="8" placeholder="Narración: Todo empezó un lunes…&#10;Luna: ¿Estás despierta? 🥹&#10;Yo: Sipi, dime 👀"></textarea>
  <div class="row"><button onclick="lunaHelp()">🐱 Luna editora, ayúdame</button>
  <button class="primary" onclick="publishStory()">Publicar obra</button></div>
  <p id="lunaOut" class="small"></p></div>
  <h3>Mis obras</h3>${S.stories.filter(s => s.author === me.username).map(s => workCard(s, 'story')).join('') || '<div class="empty">Todavía no tienes obras</div>'}`;
}
function needLoginSilent() { return !me; }
function loginPrompt(what) { return `<div class="empty">Crea tu cuenta para ${what} 🐱<br><br><button class="primary" onclick="go('account')">Crear cuenta</button></div>`; }
function vUploadManhwa() {
  if (!isCreator()) return '<div class="empty">Solo la creadora sube manhwas 👑</div>';
  return `<h2>Subir manhwa 👑</h2><div class="card">
  <label>Título (mismo título = mismo manhwa, nuevo capítulo)</label><input id="mhTitle">
  <label>Capítulo</label><input id="mhChapter" value="Capítulo 1">
  <label>Sinopsis</label><textarea id="mhSyn" rows="2"></textarea>
  ${genrePicker(['Romance 💗'])}
  <label>¿Es BL?</label><select id="mhBl"><option value="">No, normal</option><option value="1">Sí, es BL 💙</option></select>
  <label>¿Es +18?</label><select id="mhAdult"><option value="">No</option><option value="1">Sí, +18 🔞</option></select>
  <label>Estado</label><select id="mhStatus"><option>En curso</option><option>Finalizada</option></select>
  <label>Archivo PDF (ligero, menos de 3 MB)</label><input type="file" id="mhFile" accept="application/pdf,image/*">
  <p class="small">Sube solo manhwas tuyos o con permiso, para que no te los bajen por derechos de autor.</p>
  <button class="gold" onclick="publishManhwa()">Publicar manhwa</button></div>
  <h3>Mis manhwas subidos</h3><div class="grid">${S.manhwas.map(m => workCard(m, 'manhwa')).join('') || '<div class="empty">Ninguno todavía</div>'}</div>`;
}

function vAccount() {
  if (!me) return `<h2>Mi cuenta 🐱</h2><div class="card"><h3>Crear cuenta nueva</h3>
    <label>Tu nombre</label><input id="acName" placeholder="Amalia">
    <label>@usuario</label><input id="acUser" placeholder="lenwan">
    <label>Contraseña</label><input id="acPass" type="password">
    <button class="primary" style="width:100%" onclick="register()">Crear mi cuenta</button>
    <p class="small" style="margin-top:.6rem">¿Ya tienes cuenta?</p>
    <label>@usuario</label><input id="liUser"><label>Contraseña</label><input id="liPass" type="password">
    <button style="width:100%" onclick="login()">Entrar</button>
    <button class="ghost" style="width:100%;margin-top:.5rem" onclick="go('discover')">Entrar como invitada (solo leer)</button></div>`;
  const supportBadge = unreadSupport();
  return `<h2>Mi cuenta 🐱</h2>
  <div class="card" style="text-align:center">${avatarHtml(me, true)}<h2>${nameHtml(me)}</h2>
  <div class="meta">@${esc(me.username)}${isCreator() ? ' · 👑 Creadora de NekoChat' : ''}</div>
  <div class="row" style="justify-content:center;margin:.7rem 0">
    <span>🪙 <b>${me.coins || 0}</b> monedas</span><span>🔥 Racha</span><span>⭐ ${(me.favorites || []).length} favoritas</span></div>
  <div class="row" style="justify-content:center">
    <button class="gold" onclick="go('shop')">🛍️ Tienda de monedas</button>
    <button onclick="checkin()">✅ Check-in diario +20 🪙</button>
    <button onclick="go('profile',{username:'${me.username}'})">Ver mi perfil</button></div></div>
  <div class="card">
    <div class="kv"><span>💌 Ayuda y soporte ${supportBadge ? `<span class="badge">${supportBadge}</span>` : ''}</span><button onclick="go('support')">Abrir</button></div>
    <div class="kv"><span>💬 Mensajes</span><button onclick="go('authors')">Autoras</button></div>
    <div class="kv"><span>✍️ Área de Escritura y Datos</span><button onclick="go('create')">Abrir</button></div>
    ${isCreator() ? `<div class="kv"><span>👑 Panel de creadora</span><button class="gold" onclick="go('panel')">Abrir</button></div>` : ''}
    <div class="kv"><span>⚙️ Ajustes</span><button onclick="go('settings')">Abrir</button></div>
  </div>
  <p class="small">${sharedDb ? '✅ Base de datos compartida conectada: las cuentas de todas se guardan juntas.' : '⚠️ Modo local: falta conectar la base de datos gratis (ver README).'}</p>`;
}
function vShop() {
  if (!me) return loginPrompt('comprar con monedas');
  return `<h2>🛍️ Tienda de monedas</h2><p>Tienes <b>${me.coins || 0} 🪙</b> · Las monedas se ganan gratis en la app. Leer siempre es gratis.</p>
  ${isCreator() ? '<div class="card">👑 Lo único de creadora (tu insignia, marco dorado con corona y alas, nombre dorado) ya es tuyo y no le aparece a ninguna usuaria.</div>' : ''}
  ${SHOP.map(i => `<div class="card row"><div class="avatar">${i.icon}</div><div style="flex:1"><b>${i.name}</b><div class="meta">${i.price} 🪙 · te quedarían ${(me.coins || 0) - i.price} 🪙</div></div>
    ${(me.owned || []).includes(i.id) ? '<span class="tag">Tuyo ✓</span>' : `<button class="gold" onclick="buy('${i.id}')">Comprar</button>`}</div>`).join('')}`;
}
function vSupport() {
  if (!me) return loginPrompt('escribir a soporte');
  if (isCreator()) return `<h2>💌 Soporte (tu bandeja)</h2>
    ${S.support.slice().reverse().map(m => `<div class="card"><b>${nameHtml(m.from)}</b> <span class="meta">@${esc(m.from)} · ${m.status}</span>
      <p style="margin:.5rem 0">${esc(m.text)}</p>
      ${m.reply ? `<p class="small">Tu respuesta: ${esc(m.reply)}</p>` : `<div class="row"><input id="rep-${m.id}" placeholder="Responder…" style="flex:1"><button class="primary" onclick="replySupport('${m.id}')">Responder</button></div>`}
    </div>`).join('') || '<div class="empty">Sin mensajes de soporte</div>'}`;
  S.support.forEach(m => { if (m.from === me.username && m.reply) m.seenReply = true; }); save();
  return `<h2>💌 Ayuda y soporte</h2><div class="card"><p class="small">Escríbele a la creadora si algo no te funciona.</p>
    <textarea id="supText" rows="3" placeholder="Hola, no me funciona…"></textarea>
    <button class="primary" onclick="sendSupport()">Enviar a la creadora</button></div>
    ${S.support.filter(m => m.from === me.username).slice().reverse().map(m => `<div class="card"><p>${esc(m.text)}</p>
      ${m.reply ? `<p class="small">👑 Respuesta de la creadora: ${esc(m.reply)}</p>` : '<p class="small">Pendiente de respuesta…</p>'}</div>`).join('')}`;
}
function vPanel() {
  if (!isCreator()) return '<div class="empty">Solo la creadora 👑</div>';
  const reports = S.posts.filter(p => p.reported).length + S.stories.filter(s => s.reported).length;
  return `<h2>👑 Panel de creadora</h2><div class="card">
    <div class="kv"><span>Cuentas</span><b>${S.users.length}</b></div>
    <div class="kv"><span>Obras publicadas</span><b>${S.stories.length}</b></div>
    <div class="kv"><span>Manhwas</span><b>${S.manhwas.length}</b></div>
    <div class="kv"><span>Comentarios</span><b>${S.comments.length}</b></div>
    <div class="kv"><span>Soporte pendiente</span><b>${unreadSupport()}</b></div>
    <div class="kv"><span>Reportes</span><b>${reports}</b></div></div>
  <button class="gold" onclick="go('support')">💌 Ver soporte</button>
  <button onclick="go('uploadManhwa')">⬆️ Subir manhwa</button>`;
}
function vSettings() {
  return `<button class="ghost" onclick="go('account')">← Volver</button><h2>⚙️ Ajustes</h2>
  <div class="card"><h3>Ajustes de lectura 🌙</h3>
  <label>Tamaño de letra</label><select onchange="document.body.style.fontSize=this.value">
    <option value="16px">Normal</option><option value="18px">Grande</option><option value="14px">Chica</option></select>
  <label>Fondo</label><select onchange="document.body.style.background=this.value">
    <option value="">Normal morado</option><option value="#000">Negro</option><option value="#2b2118">Sepia</option></select></div>
  <div class="card"><h3>Términos y privacidad</h3><p class="small">NekoChat es para leer y crear cuentitos. La sección +18 es solo para mayores de edad. Puedes reportar y bloquear. Las monedas se ganan gratis; leer es gratis.</p></div>
  ${me ? `<button class="primary" style="width:100%;margin-top:1rem" onclick="logout()">Cerrar sesión de @${esc(me.username)}</button>` : ''}`;
}
function vDm(username) {
  const msgs = S.dms.filter(d => (d.from === me.username && d.to === username) || (d.from === username && d.to === me.username));
  return `<button class="ghost" onclick="go('profile',{username:'${username}'})">← Volver</button><h2>💬 ${nameHtml(username)}</h2>
  <div class="chat">${msgs.map(d => `<div class="msg ${d.from === me.username ? 'right' : 'left'}">${esc(d.text)}</div>`).join('') || '<div class="empty">Salúdala 🐱</div>'}</div>
  <div class="row"><input id="dmText" placeholder="Di algo…" style="flex:1">
  <button onclick="stickerPicker(t=>sendDm('${username}',t))">🦄</button>
  <button class="primary" onclick="sendDm('${username}')">Enviar</button></div>`;
}

/* ---------- Acciones ---------- */
async function register() {
  const name = document.getElementById('acName').value.trim();
  const username = document.getElementById('acUser').value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  const pass = document.getElementById('acPass').value;
  if (!name || !username || pass.length < 4) return toast('Pon tu nombre, @usuario y una contraseña de 4 o más 🥹');
  if (username === 'nekochat') return toast('Ese usuario es la cuenta oficial 🐱');
  const existing = user(username);
  if (existing && existing.pass) return toast('Ese @usuario ya existe, entra con tu contraseña');
  const hashed = await hash(pass);
  if (existing) { existing.name = name; existing.pass = hashed; me = existing; }
  else { me = {id: uid(), name, username, pass: hashed, avatar: '🐱', coins: 50, following: [], owned: [], favorites: [], progress: {}}; S.users.push(me); }
  localStorage.setItem('nekochat-me', me.username); save();
  toast('¡Bienvenida a NekoChat, ' + name + '! 🥳'); go('discover');
}
async function login() {
  const username = document.getElementById('liUser').value.trim().toLowerCase();
  const pass = document.getElementById('liPass').value;
  const u = user(username);
  if (!u || !u.pass || u.pass !== await hash(pass)) return toast('Usuario o contraseña no coinciden 🥹');
  me = u; localStorage.setItem('nekochat-me', me.username);
  toast('Hola de nuevo, ' + me.name + ' 🐱'); go('discover');
}
function logout() { me = null; localStorage.removeItem('nekochat-me'); go('account'); }
function toggleFollow(username) {
  if (needLogin()) return;
  me.following = me.following || [];
  const i = me.following.indexOf(username);
  if (i >= 0) me.following.splice(i, 1); else { me.following.push(username); toast('Ahora sigues a @' + username + ' 💗'); }
  save(); render();
}
function toggleLike(kind, id) {
  if (needLogin()) return;
  const w = getWork(kind, id); w.likes = w.likes || [];
  const i = w.likes.indexOf(me.username);
  if (i >= 0) w.likes.splice(i, 1); else w.likes.push(me.username);
  save(); render();
}
function toggleFav(id) {
  if (needLogin()) return;
  me.favorites = me.favorites || [];
  const i = me.favorites.indexOf(id);
  if (i >= 0) me.favorites.splice(i, 1); else me.favorites.push(id);
  save(); render();
}
function gift(kind, id) {
  if (needLogin()) return;
  if ((me.coins || 0) < 10) return toast('No te alcanzan las monedas 🥹 Haz check-in diario');
  me.coins -= 10; const w = getWork(kind, id); w.gifts = (w.gifts || 0) + 1;
  save(); toast('🎁 ¡Regalo enviado!'); render();
}
function reportWork(kind, id) { const w = getWork(kind, id); w.reported = true; save(); toast('Gracias, la creadora lo revisará 🚩'); }
function sendComment(workId, sticker) {
  const text = sticker || document.getElementById('commentText').value.trim();
  if (!text) return;
  S.comments.push({id: uid(), workId, author: me.username, text, at: Date.now()});
  me.coins = (me.coins || 0) + 2; save(); render();
}
function publishPost() {
  const text = document.getElementById('postText').value.trim(); if (!text) return;
  S.posts.push({id: uid(), author: me.username, text, replies: [], at: Date.now()}); save(); render();
}
function replyPost(id) {
  const input = document.getElementById('reply-' + id); const text = input.value.trim(); if (!text) return;
  const p = S.posts.find(x => x.id === id); p.replies = p.replies || [];
  p.replies.push({author: me.username, text}); save(); render();
}
function createContest() {
  const title = document.getElementById('contestTitle').value.trim(); if (!title) return;
  S.contests.push({id: uid(), title, prize: 200, entries: []}); save(); render();
}
function openDm(username) { if (needLogin()) return; go('dm', {username}); }
function sendDm(username, sticker) {
  const text = sticker || document.getElementById('dmText').value.trim(); if (!text) return;
  S.dms.push({id: uid(), from: me.username, to: username, text, at: Date.now()}); save(); render();
}
function stickerPicker(cb) {
  const m = document.getElementById('modal');
  m.innerHTML = `<div class="sheet"><h3>🦄 Stickers</h3><p class="small">Toca uno y se manda</p>
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(64px,1fr))">
    ${STICKERS.map(s => `<button style="font-size:2rem;background:#fff;border-radius:16px;padding:.4rem" onclick="closeModal();window._stickerCb('${s}')">${s}</button>`).join('')}
    </div><button class="ghost" style="width:100%;margin-top:.8rem" onclick="closeModal()">Cerrar</button></div>`;
  window._stickerCb = cb;
  m.onclick = e => { if (e.target === m) closeModal(); };
}
function closeModal() { document.getElementById('modal').innerHTML = ''; }
function lunaHelp() {
  const text = document.getElementById('stMsgs').value;
  const lines = text.split('\n').filter(Boolean);
  const out = document.getElementById('lunaOut');
  if (!lines.length) { out.textContent = '🐱 Luna: escribe primero unos mensajes y te ayudo a pulirlos.'; return; }
  out.textContent = '🐱 Luna editora: tienes ' + lines.length + ' mensajes. Consejo: termina el capítulo con una frase de suspenso, como “Y entonces tocaron la puerta…”, para que quieran seguir leyendo. Revisa que cada línea empiece con el nombre y dos puntos.';
}
function parseMessages(text) {
  return text.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.indexOf(':');
    if (i < 0) return {who: 'Narración', text: l, side: 'narr'};
    const who = l.slice(0, i).trim(), msg = l.slice(i + 1).trim();
    return {who, text: msg, side: who.toLowerCase() === 'narración' || who.toLowerCase() === 'narracion' ? 'narr' : who.toLowerCase() === 'yo' ? 'right' : 'left'};
  });
}
function publishStory() {
  const title = document.getElementById('stTitle').value.trim();
  const msgs = parseMessages(document.getElementById('stMsgs').value);
  const genres = pickedGenres();
  if (!title || !msgs.length) return toast('Pon título y al menos un mensaje 🥹');
  if (!genres.length) return toast('Elige al menos un género');
  const story = {id: uid(), title, genres, author: me.username,
    icon: document.getElementById('stIcon').value || '🐱',
    cover: 'linear-gradient(135deg,#ff8fbf,#7c3aed)',
    synopsis: document.getElementById('stSyn').value.trim(),
    likes: [], views: 0, created: Date.now(),
    chapters: [{id: uid(), title: 'Capítulo 1', messages: msgs}]};
  S.stories.unshift(story); me.coins = (me.coins || 0) + 30; save();
  toast('¡Obra publicada! +30 🪙'); openWork('story', story.id);
}
function publishManhwa() {
  const title = document.getElementById('mhTitle').value.trim();
  const file = document.getElementById('mhFile').files[0];
  if (!title || !file) return toast('Pon título y elige el PDF 🥹');
  if (file.size > 3_000_000) return toast('El archivo pesa más de 3 MB; comprímelo un poquito 🥹');
  const reader = new FileReader();
  reader.onload = () => {
    const chapter = {id: uid(), title: document.getElementById('mhChapter').value.trim() || 'Capítulo 1',
      pdf: file.type === 'application/pdf' ? reader.result : null,
      pages: file.type.startsWith('image/') ? [reader.result] : []};
    let m = S.manhwas.find(x => x.title.toLowerCase() === title.toLowerCase());
    if (m) { m.chapters.push(chapter); }
    else {
      m = {id: uid(), title, author: CREATOR, icon: '🌙', cover: 'linear-gradient(135deg,#312e81,#db2777)',
        synopsis: document.getElementById('mhSyn').value.trim(), genres: pickedGenres(),
        bl: !!document.getElementById('mhBl').value, adult: !!document.getElementById('mhAdult').value,
        status: document.getElementById('mhStatus').value, likes: [], views: 0, chapters: [chapter]};
      S.manhwas.unshift(m);
    }
    save(); toast('¡Manhwa publicado! 🌙'); openWork('manhwa', m.id);
  };
  reader.readAsDataURL(file);
}
function buy(id) {
  const item = SHOP.find(i => i.id === id);
  if ((me.coins || 0) < item.price) return toast('Te faltan monedas: cuesta ' + item.price + ' 🪙 y tienes ' + (me.coins || 0));
  me.coins -= item.price; me.owned = me.owned || []; me.owned.push(id);
  save(); toast('¡Comprado! ' + item.icon); render();
}
function checkin() {
  const today = new Date().toDateString();
  if (me.lastCheckin === today) return toast('Ya hiciste check-in hoy 🐱 Vuelve mañana');
  me.lastCheckin = today; me.coins = (me.coins || 0) + 20; save();
  toast('+20 🪙 ¡Check-in hecho!'); render();
}
function sendSupport() {
  const text = document.getElementById('supText').value.trim(); if (!text) return;
  S.support.push({id: uid(), from: me.username, text, status: 'pendiente', at: Date.now()});
  save(); toast('Mensaje enviado a la creadora 💌'); render();
}
function replySupport(id) {
  const m = S.support.find(x => x.id === id);
  m.reply = document.getElementById('rep-' + id).value.trim();
  if (!m.reply) return;
  m.status = 'respondido'; m.seenReply = false; save(); toast('Respuesta enviada 💌'); render();
}

/* ---------- Render ---------- */
function render(keepFocus) {
  const app = document.getElementById('app');
  const active = keepFocus ? document.activeElement : null;
  const sel = active && active.selectionStart;
  const views = {
    discover: vDiscover, library: vLibrary, manhwas: vManhwas, community: vCommunity,
    authors: vAuthors, create: vCreate, account: vAccount, shop: vShop, support: vSupport,
    panel: vPanel, settings: vSettings, uploadManhwa: vUploadManhwa,
    profile: () => vProfile(view.username), work: () => vWork(view.kind, view.id),
    reader: () => vReader(view.kind, view.id, view.idx), dm: () => vDm(view.username),
  };
  app.innerHTML = (views[view.name] || vDiscover)();
  if (keepFocus) { const inp = app.querySelector('input'); if (inp) { inp.focus(); try { inp.setSelectionRange(sel, sel); } catch {} } }
  document.getElementById('topbar').innerHTML = `
    <span class="logo">🐱 NekoChat</span><span class="spacer"></span>
    ${me ? `<button class="gold" onclick="go('shop')">🛍️ ${me.coins || 0} 🪙</button>
    <button onclick="go('support')">💌${unreadSupport() ? ` <span class="badge">${unreadSupport()}</span>` : ''}</button>` : ''}`;
  const nav = [['discover','🔍','Descubrir'],['library','📖','Biblioteca'],['manhwas','🌙','Manhwas'],['create','✍️','Crear'],['community','💬','Comunidad'],['account','🐱','Mi cuenta']];
  document.getElementById('bottomnav').innerHTML = nav.map(([n, ic, label]) =>
    `<button class="${view.name === n ? 'on' : ''}" onclick="go('${n}')"><span class="ic">${ic}</span>${label}</button>`).join('');
}
(async () => {
  await loadState();
  const saved = localStorage.getItem('nekochat-me');
  if (saved) me = user(saved) || null;
  render();
  setTimeout(() => document.getElementById('splash').classList.add('hide'), 900);
  if (me && unreadSupport()) setTimeout(() => toast(isCreator() ? '💌 Tienes mensajes de soporte sin responder' : '💌 La creadora te respondió en soporte'), 1400);
})();
