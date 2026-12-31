'use strict';
/* NekoChat para Vercel — reconstrucción fiel de la app diseñada con Vanesa.
   Estado compartido vía /api/state (Postgres) con respaldo local. */
const GENRES=['Romance 💗','LGBTQ 🌈','Fanfic ✨','Drama 😭','Comedia 😂','Terror 👻','Misterio 🔍','Fantasía 🐉','Escuela 🎒','Amistad 🤝'];
const CREATOR='lenwan';
const BUBBLE_COLORS=['#3f2070','#ff5fa2','#7c3aed','#2563eb','#0891b2','#059669','#d97706','#db2777','#475569','#111827'];
const FRAMES=[
 {id:'escritora',name:'Escritora',price:0,icon:'🪶',desc:'Azul con pluma y libro'},
 {id:'rosa',name:'Rosa dulce',price:0,icon:'🎀',desc:'Moño y rosas'},
 {id:'cerezo',name:'Cerezo',price:60,icon:'🌸',desc:'Flores de cerezo cayendo'},
 {id:'galaxia',name:'Galaxia',price:60,icon:'🪐',desc:'Luna y planeta con anillo'},
 {id:'neon',name:'Neón',price:80,icon:'⚡',desc:'Brillo cian y rosa'},
 {id:'corazones',name:'Corazones',price:70,icon:'💗',desc:'Rodeado de corazones'},
 {id:'estrellas',name:'Estrellas',price:90,icon:'⭐',desc:'Índigo con estrellas doradas'},
 {id:'plata',name:'Plata brillante',price:90,icon:'🤍',desc:'Anillo plateado luminoso'},
 {id:'amatista',name:'Amatista',price:110,icon:'🔮',desc:'Morado joya'},
 {id:'dorado',name:'Dorado real',price:120,icon:'👑',desc:'Corona y alas doradas'},
];
const SHOP=[
 {id:'nombre-rosa',name:'Nombre rosa',price:50,icon:'💗',kind:'name'},{id:'nombre-cian',name:'Nombre cian',price:50,icon:'💙',kind:'name'},
 {id:'nombre-arcoiris',name:'Nombre arcoíris',price:90,icon:'🌈',kind:'name'},
 {id:'banner-galaxia',name:'Banner galaxia',price:80,icon:'🌠',kind:'banner'},{id:'banner-atardecer',name:'Banner atardecer',price:80,icon:'🌇',kind:'banner'},
 {id:'banner-cerezo',name:'Banner cerezo',price:80,icon:'🌸',kind:'banner'},
 {id:'burbujas-corazon',name:'Burbujas de corazones',price:70,icon:'💬',kind:'bubble'},
 {id:'look-princesa',name:'Vestido de princesa',price:100,icon:'👗',kind:'look'},{id:'look-bruja',name:'Traje de brujita',price:100,icon:'🧙‍♀️',kind:'look'},
 {id:'look-gamer',name:'Look gamer',price:80,icon:'🎧',kind:'look'},
 {id:'impulsar',name:'Impulsar mi obra 1 día',price:30,icon:'🚀',kind:'boost'},
 {id:'luna-portada',name:'Portada bonita con Luna',price:60,icon:'🐱',kind:'luna'},
 {id:'luna-revision',name:'Revisión profunda con Luna',price:40,icon:'🔍',kind:'luna'},
 {id:'voto-extra',name:'Voto extra en concursos',price:20,icon:'🗳️',kind:'vote'},
];
const STICKER_PACKS=[
 {id:'avatar',name:'Mi avatar',price:0,items:[['saluda','¡Hola!'],['rie','¡Ja ja!'],['llora','Nooo 🥹'],['enoja','¡Oye!'],['ama','¡Me encanta!'],['sorprende','¡¿Qué?!'],['apoya','¡Sigue!'],['corazon','Te quiero']]},
 {id:'gatitos',name:'Gatitos básicos',price:0,items:[['saluda','¡Hola!'],['rie','¡Ja ja!'],['llora','Ay no'],['ama','¡Me encanta!'],['sorprende','¡Guau!'],['apoya','¡Tú puedes!']]},
 {id:'luna-fiesta',name:'Luna celebrando',price:60,items:[['regalo','¡Sorpresa!'],['confeti','¡Fiesta!'],['fuegos','¡A celebrar!'],['varita','¡Magia!'],['sobre','Para ti 💌'],['petardo','¡Boom!']]},
 {id:'luna-gatitos',name:'Luna y gatitos',price:50,items:[['saluda','¡Hola, hola!'],['ama','¡Me encanta!'],['rie','¡Ja ja!'],['apoya','¡Sigue así!'],['corazon','Miau 💗'],['sorprende','¡Miau?!']]},
 {id:'parejita',name:'Parejita',price:70,items:[['ama','Te quiero'],['corazon','Contigo 💗'],['saluda','Hola, amor'],['sorprende','¡Mi corazón!']]},
 {id:'chica',name:'Chica expresiva',price:50,items:[['rie','¡Ja ja!'],['llora','No puede ser'],['enoja','¡Ya basta!'],['ama','¡Me encanta!'],['sorprende','¡¿En serio?!']]},
 {id:'horoscopo',name:'Horóscopo',price:50,items:[['estrella','Tu suerte brilla'],['luna','La luna te cuida'],['magia','Energía bonita'],['corazon','Amor en camino']]},
 {id:'apoya',name:'Apoya a la autora',price:0,items:[['apoya','¡Sigue!'],['ama','¡Me encanta!'],['estrella','¡Obra hermosa!'],['confeti','¡Nuevo capítulo!']]},
];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayKey=()=>new Date().toISOString().slice(0,10);
async function hash(pw){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('nekochat:'+pw));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function defaultLook(){return{skin:'#ffd9c2',hair:'#5b3427',hairStyle:'largo',outfit:'#ff5fa2',outfitStyle:'vestido',accessory:'mono',eyes:'#3b214f'}}
const AVATARS=[
 {id:'rosa-vestido',label:'Vestido rosa',tag:'Vestidos 👗',hair:'#db2777',outfit:'#ff5fa2',hairStyle:'largo',outfitStyle:'vestido',accessory:'mono'},
 {id:'coletas-rosa',label:'Coletas rosas',tag:'Vestidos 👗',hair:'#ff8fbf',outfit:'#f9a8d4',hairStyle:'coletas',outfitStyle:'vestido',accessory:'flor'},
 {id:'cafe-uniforme',label:'Uniforme café',tag:'Uniforme 🎒',hair:'#5b3427',outfit:'#7c2d12',hairStyle:'largo',outfitStyle:'uniforme',accessory:'mono'},
 {id:'chico-uniforme',label:'Uniforme chico',tag:'Uniforme 🎒',hair:'#5b3427',outfit:'#1e3a8a',hairStyle:'corto',outfitStyle:'uniforme',accessory:'mono'},
 {id:'morada-bruja',label:'Brujita morada',tag:'Brujita 🧙‍♀️',hair:'#7c3aed',outfit:'#4c1d95',hairStyle:'largo',outfitStyle:'bruja',accessory:'sombrero'},
 {id:'negra-gotica',label:'Gótica negra',tag:'Brujita 🧙‍♀️',hair:'#111827',outfit:'#111827',hairStyle:'largo',outfitStyle:'bruja',accessory:'luna'},
 {id:'chico-gamer',label:'Gamer azul',tag:'Gamer 🎧',hair:'#111827',outfit:'#2563eb',hairStyle:'corto',outfitStyle:'gamer',accessory:'audifonos'},
 {id:'azul-corto',label:'Azul corto',tag:'Gamer 🎧',hair:'#2563eb',outfit:'#0ea5e9',hairStyle:'corto',outfitStyle:'gamer',accessory:'audifonos'},
 {id:'verde-mono',label:'Moño verde',tag:'Vestidos 👗',hair:'#065f46',outfit:'#059669',hairStyle:'mono',outfitStyle:'vestido',accessory:'mono'},
 {id:'pelirroja',label:'Pelirroja',tag:'Suéter 🧶',hair:'#c2410c',outfit:'#ea580c',hairStyle:'largo',outfitStyle:'vestido',accessory:'flor'},
 {id:'dorada-fiesta',label:'Fiesta dorada',tag:'Fiesta ✨',hair:'#d97706',outfit:'#f59e0b',hairStyle:'largo',outfitStyle:'vestido',accessory:'flor'},
 {id:'luna-pijama',label:'Pijama luna',tag:'Pijama 🌙',hair:'#a78bfa',outfit:'#7c3aed',hairStyle:'largo',outfitStyle:'bruja',accessory:'luna'}];
function avatarImg(look){const a=AVATARS.find(x=>x.id===(look&&look.avatarId));if(a)return '/art/avatars/'+a.id+'.webp';
 return (look&&(look.outfitStyle==='gamer'||look.hair==='#111827'))?'/art/avatars/chico-gamer.webp':'/art/avatars/rosa-vestido.webp'}
function lookOfAvatar(a){return{...defaultLook(),avatarId:a.id,hair:a.hair,outfit:a.outfit,hairStyle:a.hairStyle,outfitStyle:a.outfitStyle,accessory:a.accessory}}
function seed(){
 const ex=[
  ['Romance 💗','El chico de la biblioteca','📚','#ff8fbf','#7c3aed','Mía siempre se sienta en la misma mesa. Hoy alguien dejó un papelito en su libro favorito…'],
  ['LGBTQ 🌈','Colores de verano','🌈','#fda4af','#38bdf8','Dos chicas, un campamento y un verano que ninguna de las dos quiere que termine.'],
  ['Drama 😭','La carta que nunca llegó','💌','#64748b','#1e293b','Diez años después, la carta apareció en la puerta equivocada.'],
  ['Comedia 😂','Mi gato manda en casa','🐱','#fde68a','#f472b6','Michi decidió que la casa es suya. La humana solo paga la renta.'],
  ['Terror 👻','No contestes a las 3 a.m.','👻','#312e81','#020617','Cada noche a las 3, un número desconocido escribe: “ya estoy adentro”.'],
  ['Misterio 🔍','La llave del cuarto 13','🗝️','#134e4a','#0f766e','En el hotel no existe el cuarto 13. Pero alguien dejó su llave en recepción.'],
  ['Fantasía 🐉','La última luna','🌙','#7c3aed','#db2777','Cuando la última luna se apague, la dragona dormida despertará.'],
  ['Escuela 🎒','Nuevo en la escuela','🎒','#38bdf8','#818cf8','Primer día, escuela nueva y el chico más callado se sienta junto a ti.'],
  ['Amistad 🤝','Siempre nosotras','🤝','#fbbf24','#f472b6','Tres amigas, un pacto y el último verano antes de separarse.'],
 ];
 const chars=[{name:'Yo',color:'#ff5fa2',look:{...defaultLook(),hair:'#3b214f',outfit:'#ff5fa2'}},{name:'Luna',color:'#7c3aed',look:{...defaultLook(),hair:'#8b5cf6',outfit:'#7c3aed',accessory:'luna'}}];
 return{
  users:[
   {id:'u-neko',name:'NekoChat 🐱',username:'nekochat',pass:'',coins:0,points:0,coupons:0,following:[],owned:[],official:true,look:{...defaultLook(),hair:'#8b5cf6',outfit:'#7c3aed',accessory:'luna'},frame:'galaxia'},
   {id:'u-creator',name:'Amalia',username:CREATOR,pass:'',coins:999,points:999,coupons:0,following:[],owned:[],creator:true,look:{...defaultLook(),hair:'#ff5fa2',hairStyle:'coletas',outfit:'#a855f7',outfitStyle:'idol',accessory:'flor',eyes:'#ff5fa2',expr:'timido',room:'jardin'},frame:'creadora',nameStyle:'dorado'}],
  stories:ex.map(([g,title,icon,c1,c2,syn],i)=>({id:'s'+i,coverImg:'covers/'+['biblioteca','colores','carta','gato','terror','llave','luna','escuela','amigas'][i]+'.jpg',title,genres:[g],author:'nekochat',icon,cover:`linear-gradient(135deg,${c1},${c2})`,c1,c2,example:true,synopsis:syn,likes:[],views:0,gifts:0,created:Date.now()-i*86400000,updateDay:['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'][i%7],characters:chars,
   chapters:[1,2].map(n=>({id:'c'+i+'-'+n,title:'Capítulo '+n+' · '+(n===1?'Todo empieza con un mensaje':'Lo que nadie vio'),poll:{q:'¿Qué crees que pase después?',options:['Va a decir la verdad','Va a huir','Alguien los descubre'],votes:{}},
    messages:[
     {who:'Narración',text:'Todo empezó con un mensaje que no esperaba…',side:'narr'},
     {who:'Luna',text:'¿Estás despierta? Tengo que contarte algo 🥹',side:'left',mode:'phone'},
     {who:'Yo',text:'Sipi, dime 👀',side:'right',mode:'phone'},
     {who:'Luna',text:'Es que hoy pasó algo que lo cambió todo.',side:'left',mode:'phone'},
     {who:'Narración',text:'Respiré hondo. Afuera, la noche estaba demasiado tranquila.',side:'narr'},
     {who:'Yo',text:'Cuéntame todo, sin saltarte nada.',side:'right'},
     {who:'Luna',text:'Primero prométeme que no le dirás a nadie…',side:'left'},
     {who:'Narración',text:'Y así, sin saberlo, empezó la historia…',side:'narr'}]}))})),
  manhwas:[],comments:[],posts:[],support:[],contests:[],dms:[],notifs:[],fanMessages:[]};
}
let S=null,me=null,view={name:'discover'},saveTimer=null,sharedDb=false;
let discoverGenre='Todos',manhwaSection='normal',searchQ='',libraryTab='seguir',profileTab='trabajos';
let readerState=null,phoneState=null,draft=null,editorState=null,adultConfirmed=sessionStorage.getItem('neko-adult')==='1';
function normalize(){
 S.notifs=S.notifs||[];S.fanMessages=S.fanMessages||[];S.dms=S.dms||[];S.contests=S.contests||[];
 S.users.forEach(u=>{u.look=u.look||defaultLook();u.owned=u.owned||[];u.following=u.following||[];u.favorites=u.favorites||[];u.progress=u.progress||{};u.blocked=u.blocked||[];u.stickerPacks=u.stickerPacks||['avatar','gatitos','apoya'];u.points=u.points||0;u.coupons=u.coupons||0;u.reading=u.reading||{brightness:1,font:16,bg:'normal'};u.streakDays=u.streakDays||[]});
 S.stories.forEach(s=>{const ci=['biblioteca','colores','carta','gato','terror','llave','luna','escuela','amigas'][parseInt(String(s.id).slice(1))];if(s.example&&ci&&(!s.coverImg||s.coverImg.startsWith('covers/')))s.coverImg='covers/'+ci+'.jpg';s.genres=s.genres||[s.genre||'Romance 💗'];s.characters=s.characters||[];s.likes=s.likes||[];s.chapters=s.chapters||[]});
 S.manhwas.forEach(m=>{m.genres=m.genres||['Romance 💗'];m.likes=m.likes||[];m.chapters=m.chapters||[]});
}
async function loadState(){
 try{const r=await fetch('/api/state');const j=await r.json();sharedDb=!j.local;if(j.data&&j.data.stories){S=j.data;normalize();return}}catch{}
 try{const raw=localStorage.getItem('nekochat-state');if(raw){S=JSON.parse(raw);normalize();return}}catch{}
 S=seed();normalize();save();
}
function save(){try{localStorage.setItem('nekochat-state',JSON.stringify(S))}catch{}clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{try{await fetch('/api/state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(S)})}catch{}},500)}
const user=u=>S.users.find(x=>x.username===u);
const isCreator=()=>!!me&&me.username===CREATOR;
const followersOf=u=>S.users.filter(x=>(x.following||[]).includes(u)).length;
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3400)}
function go(name,params={}){view={name,...params};render();window.scrollTo(0,0)}
function needLogin(){if(!me){toast('Crea tu cuenta para hacer eso 🐱');go('account');return true}return false}
function loginPrompt(what){return `<div class="empty"><span class="big-ic">🐱</span>Crea tu cuenta para ${what}.<br><br><button class="primary" onclick="go('account')">Crear cuenta nueva</button><br><button class="ghost" style="margin-top:.6rem" onclick="go('discover')">Seguir como invitada</button></div>`}
function notify(to,kind,text,link){if(to&&(!me||to!==me.username))S.notifs.unshift({id:uid(),to,kind,text,link:link||null,at:Date.now(),seen:false})}
function unreadNotifs(){return me?S.notifs.filter(n=>n.to===me.username&&!n.seen).length:0}
function unreadSupport(){if(!me)return 0;if(isCreator())return S.support.filter(m=>m.status==='pendiente').length;return S.support.filter(m=>m.from===me.username&&m.reply&&!m.seenReply).length}
function nameHtml(u){const x=typeof u==='string'?user(u):u;if(!x)return esc(u);if(x.username===CREATOR)return `<span class="creator-name">👑 ${esc(x.name)}</span>`;const cls=x.nameStyle==='rosa'?'name-rosa':x.nameStyle==='cian'?'name-cian':x.nameStyle==='arcoiris'?'name-arcoiris':'';return cls?`<span class="${cls}">${esc(x.name)}</span>`:esc(x.name)}
/* Arte: Luna, avatares chibi y portadas dibujadas en SVG */
function lunaSvg(cls=''){const src=cls.includes('tutorial')?'/art/luna-tutorial.webp':cls.includes('editora')?'/art/luna-editora.webp':'/art/luna-carga.webp';return `<img class="${cls} luna-img" src="${src}" alt="Luna, la gatita de NekoChat" loading="lazy">`}
function chibiSvg(look={},expr='feliz'){
 const l={...defaultLook(),...look};
 const mouth=expr==='rie'?'<path d="M88 104 Q100 118 112 104 Q100 112 88 104" fill="#7f1d3a"/>':expr==='llora'?'<path d="M90 112 Q100 104 110 112" fill="none" stroke="#7f1d3a" stroke-width="4" stroke-linecap="round"/><path d="M70 92 q-6 14 0 20 q7-6 0-20 M130 92 q6 14 0 20 q-7-6 0-20" fill="#7dd3fc"/>':expr==='enoja'?'<path d="M90 110 H110" stroke="#7f1d3a" stroke-width="4" stroke-linecap="round"/><path d="M66 78 L86 86 M134 78 L114 86" stroke="#3b214f" stroke-width="5" stroke-linecap="round"/>':expr==='sorprende'?'<ellipse cx="100" cy="108" rx="8" ry="11" fill="#7f1d3a"/>':'<path d="M89 104 Q100 113 111 104" fill="none" stroke="#7f1d3a" stroke-width="4" stroke-linecap="round"/>';
 const hairBack=l.hairStyle==='corto'?`<path d="M48 88 Q42 28 100 24 Q158 28 152 88 L136 92 Q142 48 100 44 Q58 48 64 92 Z" fill="${l.hair}"/>`
  :l.hairStyle==='coletas'?`<ellipse cx="38" cy="112" rx="20" ry="52" fill="${l.hair}"/><ellipse cx="162" cy="112" rx="20" ry="52" fill="${l.hair}"/><path d="M46 92 Q44 24 100 22 Q156 24 154 92 Q132 52 100 50 Q68 52 46 92Z" fill="${l.hair}"/>`
  :l.hairStyle==='mono'?`<circle cx="100" cy="24" r="24" fill="${l.hair}"/><path d="M46 92 Q44 28 100 26 Q156 28 154 92 Q132 54 100 52 Q68 54 46 92Z" fill="${l.hair}"/>`
  :`<path d="M42 168 Q34 30 100 22 Q166 30 158 168 L132 168 Q142 84 128 58 Q100 44 72 58 Q58 84 68 168Z" fill="${l.hair}"/>`;
 const outfit=l.outfitStyle==='uniforme'?`<path d="M66 138 L100 124 L134 138 L142 190 H58Z" fill="${l.outfit}"/><path d="M84 132 L100 150 L116 132 L108 126 H92Z" fill="#fff"/><path d="M96 142 h8 l-4 24Z" fill="#db2777"/>`
  :l.outfitStyle==='bruja'?`<path d="M64 140 Q100 124 136 140 L150 192 H50Z" fill="${l.outfit}"/><path d="M100 132 l7 14 15 2-11 10 3 15-14-8-14 8 3-15-11-10 15-2Z" fill="#ffd166"/>`
  :l.outfitStyle==='gamer'?`<path d="M64 140 Q100 124 136 140 L142 192 H58Z" fill="${l.outfit}"/><rect x="78" y="152" width="44" height="26" rx="8" fill="#111827"/><circle cx="90" cy="165" r="4" fill="#5eead4"/><circle cx="110" cy="165" r="4" fill="#ff5fa2"/>`
  :`<path d="M72 136 Q100 124 128 136 L148 192 H52Z" fill="${l.outfit}"/><path d="M72 136 Q100 154 128 136 L122 124 H78Z" fill="#fff" opacity=".85"/><circle cx="100" cy="162" r="7" fill="#ffd166"/>`;
 const acc=l.accessory==='corona'?'<path d="M72 34 L84 12 L100 30 L116 10 L128 34 L122 46 H78Z" fill="#ffd166" stroke="#d97706" stroke-width="3"/><circle cx="100" cy="34" r="5" fill="#ff5fa2"/>'
  :l.accessory==='luna'?'<path d="M140 28 a20 20 0 1 0 12 28 a24 24 0 0 1 -12 -28" fill="#ffd166"/>'
  :l.accessory==='flor'?'<g fill="#ff8fbf"><circle cx="142" cy="48" r="10"/><circle cx="128" cy="58" r="10"/><circle cx="156" cy="58" r="10"/><circle cx="142" cy="68" r="10"/></g><circle cx="142" cy="58" r="7" fill="#ffd166"/>'
  :l.accessory==='audifonos'?'<path d="M48 92 Q50 34 100 32 Q150 34 152 92" fill="none" stroke="#111827" stroke-width="10"/><rect x="36" y="84" width="24" height="42" rx="12" fill="#38bdf8"/><rect x="140" y="84" width="24" height="42" rx="12" fill="#38bdf8"/>'
  :l.accessory==='sombrero'?'<ellipse cx="100" cy="48" rx="66" ry="15" fill="#312e81"/><path d="M72 48 L88 4 H116 L130 48Z" fill="#4c1d95"/><rect x="72" y="38" width="58" height="12" fill="#ffd166"/>'
  :'<path d="M126 38 L154 24 L150 54Z M126 38 L102 22 L104 54Z" fill="#ff5fa2"/><circle cx="126" cy="40" r="9" fill="#db2777"/>';
 const hearts=expr==='ama'?'<path d="M34 70 c-12-16-34 2-18 18 l18 14 18-14 c16-16-6-34-18-18Z" fill="#ff5fa2"/><path d="M166 58 c-9-12-26 1-14 14 l14 11 14-11 c12-13-5-26-14-14Z" fill="#ff8fbf"/>':'';
 return `<svg viewBox="0 0 200 200" role="img" aria-label="Avatar chibi">${hairBack}
 <path d="M64 142 Q48 164 42 184 M136 142 Q152 164 158 184" stroke="${l.skin}" stroke-width="17" stroke-linecap="round" fill="none"/>${outfit}
 <ellipse cx="100" cy="88" rx="50" ry="52" fill="${l.skin}"/>
 <path d="M50 82 Q58 38 100 38 Q142 38 150 82 Q128 56 100 58 Q72 56 50 82Z" fill="${l.hair}"/>
 <ellipse cx="78" cy="90" rx="8" ry="12" fill="${l.eyes}"/><ellipse cx="122" cy="90" rx="8" ry="12" fill="${l.eyes}"/>
 <circle cx="81" cy="85" r="3" fill="#fff"/><circle cx="125" cy="85" r="3" fill="#fff"/>
 <circle cx="63" cy="104" r="9" fill="#ff8fbf" opacity=".55"/><circle cx="137" cy="104" r="9" fill="#ff8fbf" opacity=".55"/>${mouth}${acc}${hearts}</svg>`;
}
function avatarHtml(x,size=''){
 if(!x)return `<div class="avatar-wrap ${size}"><div class="avatar">${lunaSvg()}</div></div>`;
 const frame=x.username===CREATOR?'creadora':(x.frame||'escritora');
 const inner=x.photo?`<img src="${x.photo}" alt="Foto de ${esc(x.name)}">`:`<img src="${avatarImg(x.look)}" alt="Avatar chibi de ${esc(x.name)}">`;
 const luxe=['dorado','creadora','galaxia','estrellas','amatista'].includes(frame);
 return `<div class="avatar-wrap ${size}"><div class="avatar">${inner}</div>${luxe?'<span class="frame-wings" aria-hidden="true"></span><span class="frame-sparkles" aria-hidden="true">✦&nbsp;&nbsp;✦</span>':''}<div class="frame-ring frame-${frame}"></div></div>`;
}
/* Portadas ilustradas estilo anime/manhwa, propias de NekoChat */
function animeBust(x,y,s,hair,outfit,opts={}){
 const skin=opts.skin||'#ffd9c2',eye=opts.eye||'#4a2436',boy=opts.boy;
 const hairBack=boy?`<path d="M-52 -18 Q-58 -88 0 -92 Q58 -88 52 -18 L38 -26 Q42 -62 18 -70 L26 -48 L4 -66 L-8 -46 L-24 -64 L-30 -42 Q-44 -54 -38 -24Z" fill="${hair}"/>`
  :`<path d="M-58 118 Q-72 -70 0 -92 Q72 -70 58 118 L34 118 Q46 20 34 -34 Q0 -58 -34 -34 Q-46 20 -34 118Z" fill="${hair}"/>
    <path d="M-58 118 Q-64 40 -52 -6 M58 118 Q64 40 52 -6" stroke="rgba(255,255,255,.28)" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 return `<g transform="translate(${x} ${y}) scale(${s})">${hairBack}
 <path d="M-46 118 Q-40 62 0 56 Q40 62 46 118Z" fill="${outfit}"/>
 <path d="M-46 118 Q-40 62 0 56 Q40 62 46 118 L30 118 Q24 76 0 72 Q-24 76 -30 118Z" fill="rgba(255,255,255,.22)"/>
 <path d="M-14 58 L0 78 L14 58 L8 52 H-8Z" fill="#fff" opacity=".9"/>
 <rect x="-11" y="34" width="22" height="30" rx="9" fill="${skin}"/>
 <ellipse cx="0" cy="-6" rx="42" ry="48" fill="${skin}"/>
 <path d="M-42 -22 Q-38 -72 0 -74 Q38 -72 42 -22 Q28 -48 8 -44 L16 -26 L-2 -42 L-14 -24 Q-30 -44 -42 -22Z" fill="${hair}"/>
 <path d="M-30 -58 Q-12 -70 12 -66" stroke="rgba(255,255,255,.45)" stroke-width="5" fill="none" stroke-linecap="round"/>
 <ellipse cx="-17" cy="-2" rx="6.5" ry="10" fill="${eye}"/><ellipse cx="17" cy="-2" rx="6.5" ry="10" fill="${eye}"/>
 <circle cx="-15" cy="-6" r="2.4" fill="#fff"/><circle cx="19" cy="-6" r="2.4" fill="#fff"/>
 <path d="M-25 -10 Q-17 -15 -9 -10 M9 -10 Q17 -15 25 -10" stroke="#2b1420" stroke-width="3.4" fill="none" stroke-linecap="round"/>
 <path d="M-24 -22 Q-17 -25 -10 -22 M10 -22 Q17 -25 24 -22" stroke="rgba(43,20,32,.55)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
 <ellipse cx="-27" cy="13" rx="9" ry="5.5" fill="#ff8fbf" opacity=".55"/><ellipse cx="27" cy="13" rx="9" ry="5.5" fill="#ff8fbf" opacity=".55"/>
 ${opts.sad?'<path d="M-8 24 Q0 19 8 24" stroke="#9d3b57" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="M-8 21 Q0 28 8 21" stroke="#9d3b57" stroke-width="3.2" fill="none" stroke-linecap="round"/>'}
 ${opts.bow?'<path d="M30 -62 L56 -76 L52 -48Z M30 -62 L8 -78 L10 -50Z" fill="#ff5fa2"/><circle cx="30" cy="-62" r="7" fill="#db2777"/>':''}
 ${opts.hat?'<ellipse cx="0" cy="-62" rx="62" ry="13" fill="#312e81"/><path d="M-30 -62 L-14 -112 H22 L34 -62Z" fill="#4c1d95"/><rect x="-30" y="-72" width="64" height="11" fill="#ffd166"/>':''}
 </g>`;
}
function coverScene(w){
 const id=w.id||'',g=(w.genres||[])[0]||'';
 const books=Array.from({length:14},(_,i)=>`<rect x="${8+i*21}" y="${26+(i%3)*4}" width="15" height="${58-(i%3)*7}" rx="2" fill="${['#db2777','#7c3aed','#f59e0b','#0ea5e9','#10b981','#ef4444'][i%6]}" opacity=".92"/><rect x="${11+i*21}" y="${34+(i%3)*4}" width="9" height="4" fill="#fff" opacity=".55"/>`).join('');
 const stars=Array.from({length:26},(_,i)=>`<circle cx="${(i*47)%300}" cy="${(i*31)%150}" r="${1+(i%3)*.7}" fill="#fff" opacity="${.35+(i%4)*.15}"/>`).join('');
 const hearts='<path d="M238 52 c-10-14-30 1-16 15 l16 12 16-12 c14-14-6-29-16-15Z" fill="#ff5fa2"/><path d="M52 74 c-7-10-22 1-12 11 l12 9 12-9 c10-10-5-21-12-11Z" fill="#ffb7d5"/>';
 if(id==='s0'||/biblioteca/i.test(w.title))return `<rect width="300" height="400" fill="#3b1d12"/>${books}<rect y="92" width="300" height="10" fill="#6b3a1e"/>${books.replaceAll('y="2','y="11').replaceAll('y="3','y="12')}
  <rect x="196" y="118" width="88" height="150" rx="8" fill="#fde68a" opacity=".28"/><path d="M196 268 L284 118 M240 268 L284 190" stroke="#fde68a" stroke-width="3" opacity=".35"/>
  <rect y="292" width="300" height="108" fill="#4a2413"/><rect y="292" width="300" height="14" fill="#8a5427"/>
  ${animeBust(96,238,1.05,'#6b3427','#ff8fbf',{bow:true})}${animeBust(214,226,.98,'#241827','#334155',{boy:true})}
  <rect x="128" y="318" width="58" height="40" rx="4" fill="#fff7ed" transform="rotate(-6 157 338)"/><path d="M157 330 c-6-8-18 1-10 9 l10 7 10-7 c8-8-4-17-10-9Z" fill="#ff5fa2"/>${hearts}`;
 if(id==='s1'||/verano/i.test(w.title))return `<rect width="300" height="400" fill="#7dd3fc"/><circle cx="248" cy="62" r="34" fill="#ffd166"/><circle cx="248" cy="62" r="48" fill="#ffd166" opacity=".25"/>
  <path d="M-20 190 A170 170 0 0 1 320 190" fill="none" stroke="#ef4444" stroke-width="13" opacity=".8"/><path d="M-6 190 A156 156 0 0 1 306 190" fill="none" stroke="#f59e0b" stroke-width="12" opacity=".8"/><path d="M8 190 A142 142 0 0 1 292 190" fill="none" stroke="#10b981" stroke-width="11" opacity=".75"/><path d="M22 190 A128 128 0 0 1 278 190" fill="none" stroke="#8b5cf6" stroke-width="10" opacity=".7"/>
  <path d="M0 292 Q80 252 160 286 T300 278 V400 H0Z" fill="#34d399"/><path d="M28 318 L92 238 L156 318Z" fill="#f59e0b"/><path d="M66 318 L92 272 L118 318Z" fill="#78350f"/>
  ${animeBust(196,252,1.02,'#3b214f','#ff5fa2',{bow:true})}${animeBust(104,272,.9,'#b45309','#38bdf8')}${hearts}`;
 if(id==='s2'||/carta/i.test(w.title))return `<rect width="300" height="400" fill="#1e293b"/>${stars}
  ${Array.from({length:34},(_,i)=>`<path d="M${(i*29)%300} ${(i*43)%300} l-7 22" stroke="#93c5fd" stroke-width="2" opacity=".55"/>`).join('')}
  <rect x="18" y="70" width="70" height="190" fill="#0f172a"/><rect x="214" y="52" width="68" height="208" fill="#111827"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${28+(i%2)*34}" y="${88+Math.floor(i/2)*28}" width="18" height="16" fill="#fde68a" opacity="${i%3?.85:.25}"/>`).join('')}
  <path d="M0 330 Q150 300 300 330 V400 H0Z" fill="#0b1220"/><ellipse cx="150" cy="356" rx="120" ry="18" fill="#38bdf8" opacity=".18"/>
  ${animeBust(118,248,1.05,'#241827','#64748b',{sad:true})}
  <path d="M42 196 Q118 128 194 196 Q150 176 118 190 Q84 176 42 196Z" fill="#334155"/><path d="M118 188 V286" stroke="#e2e8f0" stroke-width="5"/>
  <g transform="rotate(-8 222 286)"><rect x="176" y="252" width="96" height="64" rx="7" fill="#fff7ed"/><path d="M176 258 L224 296 L272 258" fill="none" stroke="#db2777" stroke-width="5"/><path d="M224 282 c-6-8-18 1-10 9 l10 7 10-7 c8-8-4-17-10-9Z" fill="#ff5fa2"/></g>`;
 if(id==='s3'||/gato/i.test(w.title))return `<rect width="300" height="400" fill="#fdf2f8"/><rect width="300" height="250" fill="#fbcfe8"/>
  <rect x="26" y="42" width="86" height="104" rx="10" fill="#bae6fd"/><path d="M69 42 V146 M26 94 H112" stroke="#fff" stroke-width="6"/><circle cx="88" cy="66" r="13" fill="#ffd166"/>
  <rect x="196" y="52" width="72" height="88" rx="8" fill="#fff"/><path d="M232 76 c-12-16-36 2-20 18 l20 15 20-15 c16-16-8-34-20-18Z" fill="#ff5fa2"/>
  <rect x="18" y="282" width="264" height="86" rx="26" fill="#db2777"/><rect x="18" y="252" width="264" height="58" rx="26" fill="#f472b6"/>
  ${animeBust(82,258,.82,'#6b3427','#fde68a',{bow:true})}
  <g transform="translate(196 238)"><path d="M-58 -34 L-70 -86 L-26 -58 M58 -34 L70 -86 L26 -58" fill="#8b5cf6" stroke="#4c1d95" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="0" cy="8" rx="72" ry="64" fill="#8b5cf6" stroke="#4c1d95" stroke-width="5"/><ellipse cx="0" cy="30" rx="42" ry="36" fill="#c4b5fd"/>
  <path d="M-34 -66 L-22 -92 L-6 -70 L8 -94 L22 -70 L36 -90 L40 -62Z" fill="#ffd166" stroke="#d97706" stroke-width="3"/>
  <circle cx="-26" cy="-2" r="9" fill="#24103f"/><circle cx="26" cy="-2" r="9" fill="#24103f"/><circle cx="-23" cy="-5" r="3" fill="#fff"/><circle cx="29" cy="-5" r="3" fill="#fff"/>
  <ellipse cx="0" cy="14" rx="7" ry="5" fill="#ff8fbf"/><path d="M-8 24 Q0 31 8 24" stroke="#24103f" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="-48" cy="18" r="11" fill="#ff8fbf" opacity=".65"/><circle cx="48" cy="18" r="11" fill="#ff8fbf" opacity=".65"/></g>${hearts}`;
 if(id==='s4'||/3 a\.m|contestes/i.test(w.title))return `<rect width="300" height="400" fill="#070312"/>${stars}
  <rect x="196" y="36" width="76" height="300" rx="6" fill="#160b2e"/><rect x="206" y="52" width="56" height="268" fill="#0b0620"/><circle cx="252" cy="196" r="6" fill="#ffd166"/>
  <path d="M206 320 L262 320 L300 400 L150 400Z" fill="#fde68a" opacity=".14"/>
  <ellipse cx="234" cy="150" rx="24" ry="58" fill="#000" opacity=".88"/><circle cx="226" cy="118" r="4" fill="#ff3355"/><circle cx="243" cy="118" r="4" fill="#ff3355"/>
  <rect x="24" y="52" width="92" height="118" rx="8" fill="#111827"/><path d="M24 140 Q70 96 116 140 V170 H24Z" fill="#1f2937"/><circle cx="92" cy="80" r="16" fill="#e5e7eb" opacity=".8"/>
  ${animeBust(112,252,1.06,'#17101f','#475569',{sad:true})}
  <g transform="rotate(-8 196 318)"><rect x="168" y="272" width="56" height="96" rx="12" fill="#0f172a" stroke="#e2e8f0" stroke-width="3"/><rect x="176" y="284" width="40" height="62" rx="6" fill="#1e3a5f"/><text x="196" y="322" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">3:00</text></g>
  <path d="M224 300 L300 268 L300 400 L224 356Z" fill="#fef9c3" opacity=".16"/>`;
 if(id==='s5'||/llave|casillero|cuarto 13/i.test(w.title))return `<rect width="300" height="400" fill="#042f2e"/>
  ${Array.from({length:5},(_,i)=>`<rect x="${14+i*58}" y="34" width="48" height="300" rx="6" fill="${i===2?'#0f766e':'#134e4a'}" stroke="#5eead4" stroke-width="2"/><rect x="${24+i*58}" y="58" width="28" height="7" fill="#042f2e"/><rect x="${24+i*58}" y="74" width="28" height="7" fill="#042f2e"/><circle cx="${50+i*58}" cy="196" r="5" fill="#ffd166"/>`).join('')}
  <rect x="126" y="48" width="48" height="40" rx="7" fill="#ffd166"/><text x="150" y="78" text-anchor="middle" font-size="27" font-weight="900" fill="#451a03">13</text>
  <path d="M0 348 H300 V400 H0Z" fill="#021c1b"/><path d="M40 400 L132 348 M260 400 L176 348" stroke="#5eead4" stroke-width="3" opacity=".4"/>
  ${animeBust(104,262,1.02,'#17101f','#1e3a5f')}
  <circle cx="196" cy="252" r="34" fill="#bae6fd" opacity=".28" stroke="#e0f2fe" stroke-width="7"/><path d="M220 278 L252 316" stroke="#92400e" stroke-width="13" stroke-linecap="round"/>
  <g transform="translate(244 118) rotate(24)"><circle r="21" fill="none" stroke="#ffd166" stroke-width="9"/><rect x="-5" y="16" width="10" height="58" fill="#ffd166"/><rect x="5" y="48" width="22" height="9" fill="#ffd166"/><rect x="5" y="64" width="17" height="9" fill="#ffd166"/></g>`;
 if(id==='s6'||/última luna|dragon/i.test(w.title))return `<rect width="300" height="400" fill="#1e1040"/>${stars}
  <path d="M228 34 a58 58 0 1 0 34 82 a72 72 0 0 1 -34 -82" fill="#ffd166"/><circle cx="70" cy="76" r="24" fill="#f5d0fe" opacity=".85"/>
  <path d="M-10 190 Q70 110 138 158 Q104 128 150 96 Q132 150 196 150 Q252 150 282 104 Q286 176 224 202 Q140 236 62 214 Q8 200 -10 190Z" fill="#312e81"/>
  <path d="M196 150 Q238 104 286 112 Q252 132 246 168 Q224 146 196 150Z" fill="#4c1d95"/><circle cx="258" cy="132" r="5" fill="#ffd166"/>
  <path d="M62 214 L38 252 L78 238 M150 224 L136 264 L176 240" fill="#312e81"/>
  <path d="M0 330 Q80 286 160 322 T300 314 V400 H0Z" fill="#120826"/>
  ${animeBust(128,266,1.04,'#8b5cf6','#4c1d95',{hat:true})}
  <path d="M214 250 l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" fill="#ffe9a8"/><path d="M52 250 l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#ffe9a8"/>`;
 if(id==='s7'||/escuela/i.test(w.title))return `<rect width="300" height="400" fill="#bae6fd"/><circle cx="44" cy="52" r="26" fill="#ffd166"/>
  <ellipse cx="226" cy="58" rx="52" ry="20" fill="#fff" opacity=".9"/><ellipse cx="96" cy="92" rx="44" ry="16" fill="#fff" opacity=".75"/>
  <rect x="42" y="128" width="216" height="150" fill="#fda4af"/><path d="M30 132 L150 74 L270 132Z" fill="#7c3aed"/><circle cx="150" cy="112" r="19" fill="#fff"/><path d="M150 98 V112 L162 118" stroke="#312e81" stroke-width="4" fill="none"/>
  ${Array.from({length:8},(_,i)=>`<rect x="${62+(i%4)*48}" y="${152+Math.floor(i/4)*52}" width="30" height="34" rx="4" fill="#e0f2fe" stroke="#fff" stroke-width="3"/>`).join('')}
  <rect x="128" y="226" width="44" height="52" fill="#6b3427"/><path d="M0 306 Q150 282 300 306 V400 H0Z" fill="#86efac"/>
  ${animeBust(104,282,.98,'#3b214f','#2563eb',{bow:true})}${animeBust(206,282,.95,'#17101f','#f8fafc',{boy:true})}
  <rect x="42" y="306" width="42" height="52" rx="14" fill="#ff5fa2"/><rect x="54" y="322" width="18" height="20" rx="6" fill="#ffd166"/>${hearts}`;
 if(id==='s8'||/siempre nosotras|amigas/i.test(w.title))return `<rect width="300" height="400" fill="#fda4af"/><circle cx="150" cy="238" r="58" fill="#ffd166"/><circle cx="150" cy="238" r="82" fill="#ffd166" opacity=".25"/>
  <path d="M0 150 Q90 96 180 138 T300 124 V400 H0Z" fill="#c084fc" opacity=".55"/><path d="M0 318 Q90 282 180 312 T300 302 V400 H0Z" fill="#4c1d95"/>
  ${animeBust(76,268,.9,'#6b3427','#ff5fa2',{bow:true})}${animeBust(152,252,1,'#17101f','#f59e0b')}${animeBust(228,268,.9,'#8b5cf6','#38bdf8')}
  <path d="M104 322 Q128 302 152 322 Q176 302 200 322" stroke="#ffd166" stroke-width="6" fill="none" stroke-linecap="round"/>${hearts}`;
 const pal={'Romance 💗':['#ff8fbf','#7c3aed','#6b3427','#ff5fa2'],'Terror 👻':['#312e81','#020617','#17101f','#475569'],'Fantasía 🐉':['#7c3aed','#db2777','#8b5cf6','#4c1d95'],'Misterio 🔍':['#134e4a','#0f766e','#17101f','#1e3a5f'],'Comedia 😂':['#fde68a','#f472b6','#b45309','#f59e0b'],'Drama 😭':['#64748b','#1e293b','#241827','#64748b'],'Escuela 🎒':['#38bdf8','#818cf8','#3b214f','#2563eb'],'LGBTQ 🌈':['#fda4af','#38bdf8','#3b214f','#ff5fa2'],'Amistad 🤝':['#fbbf24','#f472b6','#6b3427','#f59e0b'],'Fanfic ✨':['#c084fc','#db2777','#8b5cf6','#db2777']}[g]||['#7c3aed','#db2777','#3b214f','#ff5fa2'];
 return `<rect width="300" height="400" fill="${pal[0]}"/><circle cx="248" cy="66" r="52" fill="${pal[1]}" opacity=".55"/><circle cx="36" cy="330" r="76" fill="#1c0a33" opacity=".32"/>${stars}
 <path d="M0 318 Q80 272 160 310 T300 296 V400 H0Z" fill="#1c0a33" opacity=".48"/>
 ${animeBust(112,252,1.08,pal[2],pal[3],{bow:true})}${animeBust(216,262,.92,'#241827',pal[1],{boy:true})}${hearts}
 <path d="M42 92 l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z M254 176 l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#ffe9a8"/>`;
}
function coverArt(w){
 if(w.coverImg)return `<img src="${w.coverImg}" alt="Portada de ${esc(w.title)}">`;
 return `<svg class="cover-art" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-label="Portada ilustrada de ${esc(w.title)}">${coverScene(w)}
 <rect y="286" width="300" height="114" fill="url(#fade${String(w.id||'x').replace(/[^a-zA-Z0-9_-]/g,'')})"/>
 <defs><linearGradient id="fade${String(w.id||'x').replace(/[^a-zA-Z0-9_-]/g,'')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120826" stop-opacity="0"/><stop offset="1" stop-color="#120826" stop-opacity=".88"/></linearGradient></defs></svg>`;
}
function genreTags(w){return (w.genres||[]).map(g=>`<span class="tag">${esc(g)}</span>`).join('')+(w.bl?'<span class="tag bl">BL 💙</span>':'')+(w.adult?'<span class="tag adult">+18 🔞</span>':'')+(w.example?'<span class="tag gold">Ejemplo NekoChat</span>':'')}
function isBlocked(username){return me&&(me.blocked||[]).includes(username)}
function workCard(w,kind){
 const blur=w.adult&&!adultConfirmed?' blurred':'';
 return `<article class="work" onclick="openWork('${kind}','${w.id}')" tabindex="0">
 <div class="cover${blur}">${coverArt(w)}<span class="cover-badge genre-badge">${esc((w.genres||[])[0]||(kind==='manhwa'?'🌙 Manhwa':'💬 Chat story'))}</span><div class="cover-title">${esc(w.title)}<small>por ${esc(user(w.author)?.name||w.author)} · 🔥 ${(w.likes||[]).length}</small></div></div>
 <div class="info"><h3>${esc(w.title)}</h3><div class="meta">por ${nameHtml(w.author)} · ❤️ ${(w.likes||[]).length} · 👀 ${w.views||0}</div>${genreTags(w)}</div></article>`;
}
/* ---------- Descubrir / Biblioteca / Manhwas ---------- */
function visibleStories(){return S.stories.filter(s=>!isBlocked(s.author)&&!(s.scheduledAt&&s.scheduledAt>Date.now()&&(!me||s.author!==me.username)))}
let discoverTab='chats';
function bigCard(w,kind='story'){
 return `<article class="big-card" onclick="openWork('${kind}','${w.id}')" tabindex="0">
 <div class="cover big-cover">${coverArt(w)}<span class="cover-badge genre-badge">${esc((w.genres||[])[0]||'Chat story')}</span>
 <div class="cover-title big-title">${esc(w.title)}<small>por ${esc(user(w.author)?.name||w.author)} · 🔥 ${(w.likes||[]).length} · 👀 ${w.views||0}</small></div></div></article>`;
}
function popCard(w,kind='story'){
 return `<article class="pop-card" onclick="openWork('${kind}','${w.id}')" tabindex="0">
 <div class="cover pop-cover">${coverArt(w)}</div><h3>${esc(w.title)}</h3>
 <div class="meta">por ${esc(user(w.author)?.name||w.author)}</div></article>`;
}
function vDiscover(){
 const filtered=visibleStories().filter(s=>(discoverGenre==='Todos'||(s.genres||[]).includes(discoverGenre))&&(!searchQ||(s.title+' '+s.author+' '+(user(s.author)?.name||'')).toLowerCase().includes(searchQ)));
 const recent=[...filtered].sort((a,b)=>(b.created||0)-(a.created||0));
 const popular=[...filtered].sort((a,b)=>((b.views||0)+(b.likes||[]).length*3+(b.gifts||0)*5)-((a.views||0)+(a.likes||[]).length*3+(a.gifts||0)*5));
 const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
 const tabBody=discoverTab==='novelas'
  ? `<div class="sec-head"><h2>📚 Novelas</h2></div><p class="small">Las mismas historias, para leerlas capítulo por capítulo como novela.</p><div class="grid">${filtered.map(s=>workCard(s,'story')).join('')||'<div class="empty">Todavía no hay novelas aquí 🥹</div>'}</div>`
  : discoverTab==='audio'
  ? `<div class="sec-head"><h2>🎧 Audio</h2></div><p class="small">Escucha cualquier cuentito en voz alta, mensaje por mensaje.</p>${filtered.map(s=>`<div class="card row"><div class="cover" style="width:64px;height:80px;border-radius:14px;flex:0 0 auto">${coverArt(s)}</div><div class="grow"><b>${esc(s.title)}</b><div class="meta">por ${esc(user(s.author)?.name||s.author)} · ${s.chapters.length} capítulos</div></div><button class="primary" onclick="speakWork('${s.id}')">🔊 Escuchar</button></div>`).join('')||'<div class="empty">Todavía no hay audios aquí 🥹</div>'}`
  : `
 <div class="sec-head"><h2>🎀 Recomendaciones<br>Recientes</h2><button class="more-btn" onclick="toast('Estas son las más recientes 🐱')">Más ›</button></div>
 <div class="h-scroll">${recent.map(s=>bigCard(s)).join('')||'<div class="empty">Todavía no hay obras aquí 🥹</div>'}</div>
 <div class="sec-head"><h2>🔥 Populares ahora</h2><button class="more-btn" onclick="toast('Estas son las populares ahora 🔥')">Más ›</button></div>
 <div class="h-scroll pop-scroll">${popular.map(s=>popCard(s)).join('')||'<div class="empty">Todavía no hay obras aquí 🥹</div>'}</div>
 <div class="card"><h3>📅 Calendario de actualizaciones</h3><div class="calendar">${days.map(d=>{const works=visibleStories().filter(s=>s.updateDay===d);return `<div class="day"><b>${d}</b>${works.length?works.slice(0,2).map(s=>`<span onclick="openWork('story','${s.id}')">${esc(s.title)}</span>`).join('<br>'):'<span>—</span>'}</div>`}).join('')}</div></div>
 <h2>${discoverGenre==='Todos'?'Para ti':esc(discoverGenre)}</h2>
 <div class="grid">${filtered.map(s=>workCard(s,'story')).join('')||'<div class="empty"><span class="big-ic">🥹</span>Todavía no hay obras aquí.</div>'}</div>`;
 return `<div class="discover-tabs">
  ${[['chats','ChatS'],['novelas','Novelas'],['audio','Audio']].map(([id,l])=>`<button class="${discoverTab===id?'on':''}" onclick="discoverTab='${id}';render()">${l}</button>`).join('')}
  <span class="spacer"></span>
  <button class="icon-btn plain" aria-label="Buscar" onclick="document.getElementById('discoverSearch')?.focus()">🔍</button>
  <button class="icon-btn plain" aria-label="Géneros" onclick="go('authors')">▦</button>
  <button class="gold-bag" onclick="go('shop')" aria-label="Tienda de monedas">🛍️<span>${me?(me.coins||0):0} 🪙</span></button></div>
 <div class="searchbar discover-search"><input id="discoverSearch" aria-label="Buscar" placeholder="🔍 Busca por obra o autora..." value="${esc(searchQ)}" oninput="searchQ=this.value.toLowerCase();render(true)">
 <select aria-label="Género" onchange="discoverGenre=this.value;render()"><option value="Todos" ${discoverGenre==='Todos'?'selected':''}>Género ▾</option>${GENRES.map(g=>`<option ${discoverGenre===g?'selected':''}>${g}</option>`).join('')}</select></div>
 ${tabBody}`;
}
function progressOf(kind,id){return me?(me.progress||{})[kind+':'+id]??null:null}
function downloads(){try{return JSON.parse(localStorage.getItem('nekochat-downloads')||'[]')}catch{return[]}}
function vLibrary(){
 if(!me)return loginPrompt('guardar tu Biblioteca');
 const items=[];
 for(const s of S.stories){const p=progressOf('story',s.id);if(p!==null)items.push({w:s,kind:'story',p,total:s.chapters.length})}
 for(const m of S.manhwas){const p=progressOf('manhwa',m.id);if(p!==null)items.push({w:m,kind:'manhwa',p,total:m.chapters.length})}
 const favs=[...S.stories.filter(s=>(me.favorites||[]).includes(s.id)).map(w=>({w,kind:'story'})),...S.manhwas.filter(m=>(me.favorites||[]).includes(m.id)).map(w=>({w,kind:'manhwa'}))];
 const lists=me.favLists||[];
 const row=({w,kind,p,total})=>`<div class="card row" onclick="openWork('${kind}','${w.id}')"><div class="cover" style="width:74px;height:92px;border-radius:15px;flex:0 0 auto">${coverArt(w)}</div>
  <div class="grow"><b>${esc(w.title)}</b><div class="meta">${kind==='manhwa'?'🌙 Manhwa':'💬 Chat story'}${w.bl?' · BL 💙':''} · ${p>=total?'Terminada ✅':'Vas en el capítulo '+(p+1)+' de '+total}</div>
  <div class="progress"><i style="width:${total?Math.min(100,(p+(p>=total?0:0))/total*100):0}%"></i></div>
  <button class="primary" style="margin-top:.55rem" onclick="event.stopPropagation();${p>=total?`readChapter('${kind}','${w.id}',0)`:`readChapter('${kind}','${w.id}',${p})`}">${p>=total?'Leer otra vez':'Continuar'}</button></div></div>`;
 const dl=downloads();
 let body='';
 if(libraryTab==='seguir')body=items.filter(i=>i.p<i.total).map(row).join('')||'<div class="empty"><span class="big-ic">📖</span>Aún no empiezas ninguna obra.</div>';
 if(libraryTab==='terminadas')body=items.filter(i=>i.p>=i.total).map(row).join('')||'<div class="empty">Ninguna terminada todavía.</div>';
 if(libraryTab==='favoritas')body=`<div class="grid">${favs.map(f=>workCard(f.w,f.kind)).join('')||'<div class="empty">Sin favoritas todavía ⭐</div>'}</div>
  <div class="card"><h3>📚 Mis listas de favoritas</h3>${lists.map(l=>`<div class="kv"><span>${esc(l.name)}</span><span class="meta">${l.items.length} obras</span></div>`).join('')||'<p class="small">Crea listas como “Para llorar” o “Mis favoritas BL”.</p>'}
  <div class="row"><input id="favListName" placeholder="Nombre de la lista" style="flex:1;margin:0"><button class="primary" onclick="createFavList()">Crear lista</button></div></div>`;
 if(libraryTab==='descargas')body=dl.map((d,i)=>`<div class="card row"><span style="font-size:2rem">${d.kind==='manhwa'?'🌙':'💬'}</span><div class="grow"><b>${esc(d.title)}</b><div class="meta">${esc(d.chapterTitle)} · guardado en este teléfono</div></div>
  <button class="primary" onclick="openDownload(${i})">Leer</button><button class="danger" onclick="deleteDownload(${i})">Borrar</button></div>`).join('')||'<div class="empty"><span class="big-ic">⬇️</span>Sin descargas. Descarga capítulos para leer sin internet.</div>';
 return `<h2>Mi Biblioteca 📖</h2><div class="tabs">${[['seguir','Seguir leyendo'],['terminadas','Terminadas'],['favoritas','⭐ Favoritas'],['descargas','⬇️ Descargas']].map(([id,l])=>`<button class="${libraryTab===id?'on':''}" onclick="libraryTab='${id}';render()">${l}</button>`).join('')}</div>${body}`;
}
function createFavList(){const name=document.getElementById('favListName').value.trim();if(!name)return;me.favLists=me.favLists||[];me.favLists.push({id:uid(),name,items:(me.favorites||[]).slice()});save();toast('Lista creada 📚');render()}
function downloadChapter(kind,id,idx){
 const w=getWork(kind,id),c=w.chapters[idx];const dl=downloads();
 dl.unshift({kind,id,idx,title:w.title,chapterTitle:c.title,work:JSON.parse(JSON.stringify(w)),at:Date.now()});
 try{localStorage.setItem('nekochat-downloads',JSON.stringify(dl.slice(0,30)));toast('Capítulo descargado ⬇️ Queda en este teléfono')}catch{toast('No cupo la descarga en este teléfono 🥹')}
}
function openDownload(i){const d=downloads()[i];if(!d)return;if(!getWork(d.kind,d.id)){if(d.kind==='story')S.stories.push(d.work);else S.manhwas.push(d.work)}readChapter(d.kind,d.id,d.idx)}
function deleteDownload(i){const dl=downloads();dl.splice(i,1);localStorage.setItem('nekochat-downloads',JSON.stringify(dl));render()}
function vManhwas(){
 const sec=manhwaSection;
 const all=S.manhwas.filter(m=>!isBlocked(m.author));
 const inSec=m=>sec==='adult'?m.adult:sec==='bl'?(m.bl&&!m.adult):(!m.bl&&!m.adult);
 const list=all.filter(inSec).filter(m=>!searchQ||(m.title+' '+m.author).toLowerCase().includes(searchQ));
 const recommended=[...list].sort((a,b)=>(b.views||0)-(a.views||0));
 const fresh=[...list].sort((a,b)=>(b.created||0)-(a.created||0));
 const complete=list.filter(m=>m.status==='Finalizada');
 const access=(id,ic,label)=>`<button class="${sec===id?'on':''}" onclick="manhwaSection='${id}';render()"><span class="ic">${ic}</span>${label}</button>`;
 const section=(title,arr)=>arr.length?`<h3>${title}</h3><div class="grid">${arr.map(m=>workCard(m,'manhwa')).join('')}</div>`:'';
 return `<h2>Manhwas 🌙</h2>
 <input placeholder="🔍 Buscar manhwa" value="${esc(searchQ)}" oninput="searchQ=this.value.toLowerCase();render(true)">
 <div class="round-access">${access('normal','🌙','Manhwas')}${access('bl','💙','BL')}${access('adult','🔞','+18')}
 <button onclick="toast('Nuevos capítulos cada semana 🌙')"><span class="ic">✨</span>Nuevos</button>
 <button onclick="libraryTab='seguir';go('library')"><span class="ic">📖</span>Mi biblioteca</button>
 <button onclick="go('shop')"><span class="ic">🪙</span>Puntos</button></div>
 ${sec==='adult'?`<div class="card"><h3>🔞 Manhwas +18</h3><p class="small">Sección separada, solo para mayores de edad. Las portadas están tapadas hasta que confirmes.</p>
 ${adultConfirmed?'<p class="small">✅ Ya confirmaste tu mayoría de edad en este teléfono.</p>':me?'<button class="primary" onclick="confirmAdult()">Confirmo que soy mayor de edad</button>':'<p class="small">Como invitada no puedes entrar aquí. Crea tu cuenta.</p>'}</div>`:''}
 ${sec==='bl'?'<div class="card">💙 Apartado BL: aquí solo van manhwas BL normales. Los BL +18 quedan en la sección +18.</div>':''}
 ${isCreator()?'<button class="gold" style="width:100%" onclick="go(\'uploadManhwa\')">⬆️ Subir manhwa (solo tú, creadora)</button>':''}
 ${section('⭐ Recomendados',recommended)}${section('✨ Nuevos',fresh)}${section('✅ Completos',complete)}
 ${!list.length?'<div class="empty"><span class="big-ic">🌙</span>Todavía no hay manhwas aquí.<br>La creadora subirá los primeros.</div>':''}`;
}
function confirmAdult(){adultConfirmed=true;sessionStorage.setItem('neko-adult','1');render()}
/* ---------- Comunidad / Autoras / Perfil ---------- */
function postHtml(p){
 const u=user(p.author);
 return `<article class="card"><div class="row" onclick="go('profile',{username:'${p.author}'})">${avatarHtml(u)}<div class="grow"><b>${nameHtml(p.author)}</b><div class="meta">@${esc(p.author)} · ${new Date(p.at||Date.now()).toLocaleDateString('es-MX')}</div></div></div>
 <div style="margin:.65rem 0;line-height:1.5">${renderRichText(p.text)}</div>
 <div class="row"><button onclick="likePost('${p.id}')">❤️ ${(p.likes||[]).length}</button><button onclick="reportItem('post','${p.id}')">🚩 Reportar</button></div>
 ${(p.replies||[]).filter(r=>!isBlocked(r.author)).map(r=>`<p class="small" style="margin:.45rem 0 0 1rem">↳ <b>${nameHtml(r.author)}:</b> ${renderRichText(r.text)}</p>`).join('')}
 ${me?commentBar(`replyPost('${p.id}')`,`stickerPicker(t=>replyPost('${p.id}',t))`,'Responder a la autora…','reply-'+p.id):''}</article>`;
}
function renderRichText(text){
 const m=String(text||'').match(/^\[sticker:([^:]+):([^\]]+)\]$/);
 if(m)return stickerSentHtml(m[1],m[2]);
 return esc(text).replace(/\n/g,'<br>');
}
function commentBar(sendFn,stickerFn,placeholder,id){
 return `<div class="comment-bar"><input id="${id}" placeholder="${placeholder}" onkeydown="if(event.key==='Enter')${sendFn}">
 <button class="icon-btn" aria-label="Stickers" onclick="${stickerFn}">🦄</button>
 <button class="primary icon-btn" aria-label="Enviar" onclick="${sendFn}">➤</button></div>`;
}
function vCommunity(){
 const posts=S.posts.filter(p=>!isBlocked(p.author)).slice().reverse();
 return `<h2>Comunidad 💬</h2>
 ${me?`<div class="card"><div class="row">${avatarHtml(me)}<b>${nameHtml(me)}</b></div>
 <textarea id="postText" rows="3" placeholder="Promociona tu obra, pide recomendaciones o saluda…"></textarea>
 <div class="row"><button class="primary" onclick="publishPost()">Publicar</button>
 <button onclick="stickerPicker(t=>publishPost(t))">🦄 Stickers</button></div></div>`:loginPrompt('publicar en Comunidad')}
 <div class="card"><h3>🏆 Concursos de autoras</h3>
 ${S.contests.map(c=>`<div style="padding:.6rem 0;border-bottom:1px solid rgba(255,255,255,.09)"><b>${esc(c.title)}</b>
  <div class="meta">Tema: ${esc(c.theme||'Libre')} · Premio ${c.prize} 🪙 · ${c.closed?'Cerrado':'Abierto'}</div>
  ${c.entries.map(e=>{const s=S.stories.find(x=>x.id===e.storyId);return s?`<div class="kv"><span>${esc(s.title)} <span class="meta">por ${nameHtml(s.author)}</span></span><span class="row"><span class="meta">${e.votes.length} votos</span>${me&&!c.closed?`<button onclick="voteContest('${c.id}','${s.id}')">Votar</button>`:''}</span></div>`:''}).join('')}
  ${me&&!c.closed?`<div class="row" style="margin-top:.5rem"><select id="contestStory-${c.id}" style="flex:1;margin:0">${S.stories.filter(s=>s.author===me.username).map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')||'<option value="">Primero publica una obra</option>'}</select>
  <button onclick="enterContest('${c.id}')">Inscribir mi obra</button></div>`:''}
  ${isCreator()&&!c.closed?`<button class="gold" style="margin-top:.5rem" onclick="closeContest('${c.id}')">Cerrar y premiar ganadora</button>`:''}
  ${c.winner?`<p class="small">👑 Ganadora: ${esc(c.winner)}</p>`:''}</div>`).join('')||'<p class="small">Sin concursos por ahora. La creadora avisará cuando haya uno.</p>'}
 ${isCreator()?`<h3>Crear concurso (solo tú)</h3><input id="contestTitle" placeholder="Título"><input id="contestTheme" placeholder="Tema">
 <div class="row"><input id="contestPrize" type="number" value="200" style="flex:1;margin:0"><button class="gold" onclick="createContest()">Crear concurso</button></div>`:''}
 </div>
 <h3>Muro de la comunidad</h3>${posts.map(postHtml).join('')||'<div class="empty"><span class="big-ic">💬</span>Sé la primera en publicar.</div>'}`;
}
function vAuthors(){
 const authors=S.users.filter(u=>(S.stories.some(s=>s.author===u.username)||S.manhwas.some(m=>m.author===u.username))&&!isBlocked(u.username));
 return `<h2>Autoras ✍️</h2><p class="small">Solo aparecen autoras con obras publicadas.</p>
 ${authors.map(u=>`<div class="card row" onclick="go('profile',{username:'${u.username}'})">${avatarHtml(u)}
 <div class="grow"><b>${nameHtml(u)}</b><div class="meta">@${esc(u.username)}${u.username===CREATOR?' · 👑 Creadora':''}${u.official?' · Cuenta oficial':''}</div>
 <div class="meta">${S.stories.filter(s=>s.author===u.username).length} chat stories · ${S.manhwas.filter(m=>m.author===u.username).length} manhwas · ${followersOf(u.username)} seguidoras</div></div><span>›</span></div>`).join('')||'<div class="empty">Aún no hay autoras con obras</div>'}`;
}
function vProfile(username){
 const u=user(username);if(!u)return '<div class="empty">Esa cuenta no existe 🥹</div>';
 const works=S.stories.filter(s=>s.author===username),manhwas=S.manhwas.filter(m=>m.author===username);
 const moments=S.posts.filter(p=>p.author===username).slice().reverse();
 const following=me&&(me.following||[]).includes(username);
 const likes=works.reduce((a,s)=>a+(s.likes||[]).length,0)+manhwas.reduce((a,m)=>a+(m.likes||[]).length,0);
 const fanLevel=followersOf(username)>=100?'⭐⭐⭐ Fan legendaria':followersOf(username)>=20?'⭐⭐ Fan fiel':'⭐ Fan nueva';
 const bannerCls=u.banner?' banner-'+u.banner:'';
 return `<div class="profile-banner${bannerCls}">
  ${u.bannerImg?`<img class="profile-banner-bg" src="${u.bannerImg}" alt="Banner de ${esc(u.name)}">`:bannerSceneHtml(u)}
  <button class="back-arrow banner-back" onclick="historyBack()" aria-label="Volver">←</button>
  ${bannerMonaHtml(u,'profile-mona')}
  <div class="profile-banner-like"><span class="thumb">👍</span><b>${likes}</b></div>
 </div>
 <section class="card profile-head ref">
 <div class="profile-id">${avatarHtml(u,'big')}
  <div class="grow"><h2>${nameHtml(u)}</h2><div class="meta">@${esc(u.username)}${u.username===CREATOR?' · 👑 Creadora de NekoChat':''}${u.official?' · Cuenta oficial 🐱':''}</div>
  <div class="profile-badges"><span class="lv-badge">Lv${Math.max(1,Math.floor((u.points||0)/50)+1)}</span>${works.length||manhwas.length?'<span class="author-badge">✍️ Autora</span>':'<span class="author-badge">🌱 Autora nueva</span>'}${u.username===CREATOR?'<span class="creator-badge">👑 Creadora</span>':''}</div></div>
 </div>
 ${u.bio?`<p style="margin:.55rem 0;line-height:1.45">${esc(u.bio)}</p>`:''}
 <div class="profile-follow-row">
  <div class="follow-nums"><div><b>${(u.following||[]).length}</b><span>Seguidos</span></div>
  <div><b>${followersOf(username)}</b><span>Seguidores</span></div></div>
  ${me&&me.username===username?'<button class="edit-profile-btn profile-edit" onclick="go(\'settings\')">Editar perfil</button>'
   :me?`<button class="edit-profile-btn profile-edit" onclick="toggleFollow('${username}')">${following?'Siguiendo ✓':'Seguir'}</button>`:''}
 </div>
 <div class="card" style="margin:.4rem 0"><b>Nivel de fan</b><div class="meta">${fanLevel} · Grupo de fans al llegar a 100 seguidoras (${followersOf(username)}/100)</div>
 <div class="progress"><i style="width:${Math.min(100,followersOf(username))}%"></i></div>
 ${followersOf(username)>=100?`<button class="primary" style="margin-top:.6rem" onclick="go('fangroup',{username:'${username}'})">Entrar al grupo de fans</button>`:''}</div>
 ${me&&me.username!==username?`<div class="row" style="justify-content:center">
 <button onclick="openDm('${username}')">💬 Mensaje</button><button onclick="toggleBlock('${username}')">${isBlocked(username)?'Desbloquear':'🚫 Bloquear'}</button>
 <button onclick="reportItem('user','${username}')">🚩 Reportar</button></div>`:''}
 </section>
 <div class="tabs"><button class="${profileTab==='momentos'?'on':''}" onclick="profileTab='momentos';render()">Momentos</button>
 <button class="${profileTab==='trabajos'?'on':''}" onclick="profileTab='trabajos';render()">Trabajos</button></div>
 ${profileTab==='momentos'?(moments.map(postHtml).join('')||'<div class="empty">Sin momentos todavía</div>')
 :`${works.length?`<h3>💬 Chat Story · ${works.length}</h3><div class="grid">${works.map(s=>workCard(s,'story')).join('')}</div>`:''}
   ${manhwas.length?`<h3>🌙 Manhwas · ${manhwas.length}</h3><div class="grid">${manhwas.map(m=>workCard(m,'manhwa')).join('')}</div>`:''}
   ${!works.length&&!manhwas.length?'<div class="empty">Todavía no publica obras</div>':''}`}`;
}
function historyBack(){go(view.from||'discover')}
function vFanGroup(username){
 const u=user(username);if(!u||followersOf(username)<100)return '<div class="empty">El grupo de fans se abre a las 100 seguidoras 🥹</div>';
 const msgs=S.fanMessages.filter(m=>m.group===username);
 return `<button class="back-arrow" onclick="go('profile',{username:'${username}'})">←</button><h2>💗 Grupo de fans de ${nameHtml(u)}</h2>
 <div class="chat">${msgs.map(m=>`<div class="msg-row ${me&&m.author===me.username?'right':'left'}">${avatarHtml(user(m.author))}<div class="msg ${me&&m.author===me.username?'right':'left'}"><div class="who">${nameHtml(m.author)}</div>${renderRichText(m.text)}</div></div>`).join('')||'<div class="empty">Saluda al grupo 🐱</div>'}</div>
 ${me?commentBar(`sendFanMessage('${username}')`,`stickerPicker(t=>sendFanMessage('${username}',t))`,'Di algo…','fanText'):loginPrompt('escribir en el grupo')}`;
}
function sendFanMessage(group,sticker){const text=sticker||document.getElementById('fanText').value.trim();if(!text)return;S.fanMessages.push({id:uid(),group,author:me.username,text,at:Date.now()});save();render()}
/* ---------- Página de obra y lectores ---------- */
function openWork(kind,id){go('work',{kind,id,from:view.name})}
function getWork(kind,id){return (kind==='story'?S.stories:S.manhwas).find(w=>w.id===id)}
function vWork(kind,id){
 const w=getWork(kind,id);if(!w)return '<div class="empty">Obra no encontrada 🥹</div>';
 if(w.adult&&(!me||!adultConfirmed))return `<button class="back-arrow" onclick="go('manhwas')">←</button><div class="empty"><span class="big-ic">🔞</span>Este manhwa es +18.<br>${me?'Confirma tu mayoría de edad en el apartado +18 para verlo.':'Como invitada no puedes verlo. Crea tu cuenta.'}<br><br><button class="primary" onclick="manhwaSection='adult';go('manhwas')">Ir al apartado +18</button></div>`;
 const liked=me&&(w.likes||[]).includes(me.username),fav=me&&(me.favorites||[]).includes(id);
 const following=me&&(me.following||[]).includes(w.author);
 const comments=S.comments.filter(c=>c.workId===id&&!isBlocked(c.author));
 const related=(kind==='story'?S.stories:S.manhwas).filter(x=>x.id!==id&&(x.genres||[]).some(g=>(w.genres||[]).includes(g))&&!x.adult).slice(0,4);
 return `<button class="back-arrow" onclick="go('${kind==='story'?'discover':'manhwas'}')" aria-label="Volver">←</button>
 <section class="card" style="padding:0;overflow:hidden"><div class="cover" style="height:230px">${coverArt(w)}<div class="cover-title" style="font-size:1.45rem">${esc(w.title)}</div></div>
 <div style="padding:1rem"><h2>${esc(w.title)}</h2>
 <div class="meta">por <a href="#" onclick="go('profile',{username:'${w.author}'});return false">${nameHtml(w.author)}</a> · ❤️ ${(w.likes||[]).length} · 👀 ${w.views||0} · 🎁 ${w.gifts||0}${w.status?' · '+esc(w.status):''} · ⭐ ${w.rating?Number(w.rating).toFixed(1):'—'}</div>
 ${genreTags(w)}<p style="margin:.75rem 0;line-height:1.55">${esc(w.synopsis||'Sin sinopsis todavía.')}</p>
 <div class="row"><button class="primary" onclick="readChapter('${kind}','${id}',0)">▶ Leer ahora · Cap. 1</button>
 <button onclick="toggleFollow('${w.author}')">${following?'Siguiendo ✓':'Seguir autora'}</button>
 <button onclick="toggleLike('${kind}','${id}')">${liked?'❤️ Te gusta':'🤍 Me gusta'}</button>
 <button onclick="toggleFav('${id}')">${fav?'⭐ Favorita':'☆ Favorita'}</button>
 <button onclick="giftMenu('${kind}','${id}')">🎁 Regalos</button>
 <button onclick="reportItem('${kind}','${id}')">🚩 Reportar</button></div></div></section>
 <div class="row"><h3 class="grow">Capítulos · ${w.chapters.length}</h3>
 <button onclick="reverseChapters('${kind}','${id}')">Primero / Último</button></div>
 ${w.chapters.map((c,i)=>`<div class="card row" onclick="readChapter('${kind}','${id}',${i})"><b class="grow">${esc(c.title)}${c.scheduledAt&&c.scheduledAt>Date.now()?' <span class="tag">Programado 📅</span>':''}</b>
 <button onclick="event.stopPropagation();downloadChapter('${kind}','${id}',${i})">⬇️</button><span>›</span></div>`).join('')||'<div class="empty">Sin capítulos todavía</div>'}
 <h3>💬 Comentarios destacados</h3>
 ${comments.slice().reverse().map(c=>`<div class="card"><div class="row">${avatarHtml(user(c.author))}<div><b>${nameHtml(c.author)}</b><div class="meta">@${esc(c.author)}</div></div></div>
 <div style="margin-top:.55rem;line-height:1.5">${renderRichText(c.text)}</div>
 <div class="row" style="margin-top:.5rem"><button onclick="likeComment('${c.id}')">❤️ ${(c.likes||[]).length}</button><button onclick="reportItem('comment','${c.id}')">🚩 Reportar</button></div></div>`).join('')||'<p class="small">Sin comentarios todavía. Sé la primera 🐱</p>'}
 ${me?commentBar(`sendComment('${id}')`,`stickerPicker(t=>sendComment('${id}',t))`,'Di algo…','commentText'):'<p class="small">Crea tu cuenta para comentar.</p>'}
 ${related.length?`<h3>También te puede gustar</h3><div class="grid">${related.map(x=>workCard(x,kind)).join('')}</div>`:''}`;
}
function reverseChapters(kind,id){const w=getWork(kind,id);w.chapters.reverse();save();render()}
function likeComment(id){if(needLogin())return;const c=S.comments.find(x=>x.id===id);c.likes=c.likes||[];const i=c.likes.indexOf(me.username);if(i>=0)c.likes.splice(i,1);else c.likes.push(me.username);save();render()}
function markRead(kind,id,idx,total){
 if(!me)return;me.progress=me.progress||{};
 const done=idx>=total-1;
 me.progress[kind+':'+id]=done?total:Math.max(me.progress[kind+':'+id]||0,idx);
 me.streakDays=me.streakDays||[];if(!me.streakDays.includes(todayKey()))me.streakDays.push(todayKey());
}
function readChapter(kind,id,idx){
 const w=getWork(kind,id);if(!w||!w.chapters[idx])return;
 const c=w.chapters[idx];
 if(c.scheduledAt&&c.scheduledAt>Date.now()&&(!me||w.author!==me.username)){toast('Este capítulo está programado 📅');return}
 w.views=(w.views||0)+1;markRead(kind,id,idx,w.chapters.length);save();
 readerState={kind,id,idx,shown:kind==='story'?Math.min(3,c.messages.length):0,phoneDone:false,topHidden:false};
 go('reader',{kind,id,idx});
}
function charOf(w,name){return (w.characters||[]).find(c=>c.name.toLowerCase()===String(name).toLowerCase())}
function messageHtml(w,m){
 if(m.side==='narr')return `<div class="msg narr">${m.img?`<img src="${m.img}" alt="">`:''}${esc(m.text)}${m.caption?`<div class="caption">${esc(m.caption)}</div>`:''}</div>`;
 const ch=charOf(w,m.who);
 const color=m.color||ch?.color||(m.side==='right'?'#ff5fa2':'#3f2070');
 const look=ch?.look||defaultLook();
 return `<div class="msg-row ${m.side==='right'?'right':'left'}"><div class="msg-avatar"><div class="avatar-wrap"><div class="avatar">${chibiFace(look,true)}</div></div></div>
 <div class="msg ${m.side==='right'?'right':'left'}" style="--bubble:${color};background:${color}"><div class="who">${esc(m.who)}</div>
 ${m.img?`<img src="${m.img}" alt="${esc(m.caption||'Foto de la historia')}">`:''}${esc(m.text)}${m.caption?`<div class="caption">${esc(m.caption)}</div>`:''}</div></div>`;
}
function endOfChapterHtml(kind,id,idx){
 const w=getWork(kind,id),c=w.chapters[idx];
 const liked=me&&(w.likes||[]).includes(me.username),following=me&&(me.following||[]).includes(w.author);
 const poll=c.poll?`<div class="end-bar"><h3>🗳️ ${esc(c.poll.q)}</h3>${c.poll.options.map((o,i)=>{const votes=Object.values(c.poll.votes||{}).filter(v=>v===i).length;const total=Object.keys(c.poll.votes||{}).length;const pct=total?Math.round(votes/total*100):0;
  return `<button class="poll-opt" style="--pct:${pct}%" onclick="votePoll('${kind}','${id}',${idx},${i})"><i></i><span>${esc(o)} · ${votes} votos (${pct}%)</span></button>`}).join('')}</div>`:'';
 const next=idx+1<w.chapters.length
  ?`<button class="primary" style="width:100%;padding:1.05rem;font-size:1.05rem" onclick="readChapter('${kind}','${id}',${idx+1})">Siguiente capítulo →</button>`
  :'<div class="empty">Este es el último capítulo por ahora 🐱</div>';
 const reacts=['❤️','😂','🥹','😲','🔥','👏'];
 const reactBar=`<div class="end-bar react-bar"><h3>Reacciona al capítulo</h3><div class="quick-reactions big-reactions">${reacts.map(e=>{const n=Object.values(c.reactions||{}).filter(v=>v===e).length;const mine=me&&(c.reactions||{})[me.username]===e;return `<button class="${mine?'on react-on':''}" onclick="reactChapter('${kind}','${id}',${idx},'${e}')">${e}${n?' '+n:''}</button>`}).join('')}</div></div>`;
 return `${poll}${reactBar}<div class="end-bar"><h3>¿Te gustó el capítulo?</h3><div class="end-actions">
 <button onclick="toggleLike('${kind}','${id}')">${liked?'❤️ Te gusta':'🤍 Me gusta'} · ${(w.likes||[]).length}</button>
 <button onclick="toggleFollow('${w.author}')">${following?'Siguiendo ✓':'Seguir autora'}</button>
 <button onclick="giftMenu('${kind}','${id}')">🎁 Regalos</button>
 <button onclick="voteWork('${kind}','${id}')">🗳️ Votar · ${w.votes||0}</button>
 <button onclick="go('work',{kind:'${kind}',id:'${id}'})">💬 Comentarios</button>
 <button onclick="downloadChapter('${kind}','${id}',${idx})">⬇️ Descargar</button></div>
 ${me?commentBar(`sendComment('${id}',null,true)`,`stickerPicker(t=>sendComment('${id}',t,true))`,'Di algo…','commentText'):''}</div>${next}`;
}
function reactChapter(kind,id,idx,e){if(needLogin())return;const c=getWork(kind,id).chapters[idx];c.reactions=c.reactions||{};c.reactions[me.username]=c.reactions[me.username]===e?undefined:e;if(!c.reactions[me.username])delete c.reactions[me.username];save();render()}
function votePoll(kind,id,idx,opt){if(needLogin())return;const c=getWork(kind,id).chapters[idx];c.poll.votes=c.poll.votes||{};c.poll.votes[me.username]=opt;save();render();toast('Voto guardado 🗳️')}
function voteWork(kind,id){if(needLogin())return;const w=getWork(kind,id);w.voters=w.voters||[];if(w.voters.includes(me.username))return toast('Ya votaste por esta obra 🐱');w.voters.push(me.username);w.votes=(w.votes||0)+1;save();render()}
function vReader(kind,id,idx){
 const w=getWork(kind,id),c=w&&w.chapters[idx];
 if(!c)return '<div class="empty">Capítulo no encontrado 🥹</div>';
 if(!readerState||readerState.id!==id||readerState.idx!==idx)readerState={kind,id,idx,shown:kind==='story'?Math.min(3,c.messages.length):0,phoneDone:false};
 const rs=me?.reading||{brightness:1,font:16,bg:'normal'};
 const bg=rs.bg==='negro'?'#000':rs.bg==='sepia'?'linear-gradient(180deg,#3a2a1c,#241a10)':rs.bg==='noche'?'linear-gradient(180deg,#120626,#070213)':'linear-gradient(180deg,#2a1245,#1c0a33)';
 if(kind==='manhwa')return vManhwaReader(w,c,idx,bg,rs);
 const msgs=c.messages||[];
 const phoneMsgs=msgs.filter(m=>m.mode==='phone');
 const firstPhone=msgs.findIndex(m=>m.mode==='phone');
 const shown=Math.min(readerState.shown,msgs.length);
 const visible=msgs.slice(0,shown).filter(m=>m.mode!=='phone');
 const phoneReady=firstPhone>=0&&shown>firstPhone&&!readerState.phoneDone;
 const finished=shown>=msgs.length&&(!phoneMsgs.length||readerState.phoneDone);
 return `<section class="reader-screen" style="--reader-bg:${bg};--reader-bright:${rs.brightness};--reader-font:${rs.font}px" onclick="readerTap(event)">
 <div class="reader-top ${readerState.topHidden?'hidden':''}">
  <button class="icon-btn" onclick="event.stopPropagation();go('work',{kind:'story',id:'${id}'})" aria-label="Volver">←</button>
  <div class="grow"><b>${esc(w.title)}</b><div class="meta">${esc(c.title)}</div></div>
  <button class="icon-btn" onclick="event.stopPropagation();speakChapter()" aria-label="Leer en voz alta">🔊</button>
  <button class="icon-btn" onclick="event.stopPropagation();go('settings')" aria-label="Ajustes de lectura">🌙</button></div>
 <div class="reader-body">
  <div class="scene-head"><div class="scene-art">${coverArt(w)}</div><h2>${esc(c.title)}</h2><p class="small">En persona · toca para seguir</p></div>
  <div class="chat">${visible.map(m=>messageHtml(w,m)).join('')}</div>
  ${phoneReady?`<button class="phone-notif" onclick="event.stopPropagation();openPhone()">📱 <span><b>${phoneMsgs.length} mensajes nuevos</b><br><span class="meta">Toca para abrir el teléfono</span></span></button>`:''}
  ${!finished&&shown<msgs.length?'<div class="tap-pill">Toca para seguir ↓</div>':''}
  ${finished?endOfChapterHtml(kind,id,idx):''}
 </div></section>${phoneState?phoneWindowHtml(w,phoneMsgs):''}`;
}
function readerTap(e){
 if(e.target.closest('button,input,textarea,select,a,.end-bar,.comment-bar'))return;
 const w=getWork(view.kind,view.id),c=w.chapters[view.idx];
 if(readerState.shown<c.messages.length){readerState.shown++;render();
  requestAnimationFrame(()=>{const el=document.querySelector('.reader-screen');if(el)el.scrollTop=el.scrollHeight});}
}
function openPhone(){phoneState={shown:0,typing:true};render();advancePhone()}
function phoneParticipants(w,msgs){
 const names=[...new Set(msgs.map(m=>m.who).filter(n=>n.toLowerCase()!=='yo'))];
 return names.length?names:['Luna'];
}
function phoneWindowHtml(w,msgs){
 const names=phoneParticipants(w,msgs);
 const shown=msgs.slice(0,phoneState.shown);
 return `<section class="phone-window" aria-label="Teléfono de la historia">
 <div class="phone-head">${names.slice(0,3).map(n=>{const ch=charOf(w,n);return `<div class="avatar-wrap"><div class="avatar">${chibiFace(ch?.look,true)}</div></div>`}).join('')}
 <div class="grow"><b>${esc(names.join(', '))}</b><div class="meta">${names.length>1?'Grupo':'En línea'} · mensajes por teléfono</div></div>
 <button class="icon-btn" onclick="closePhone()" aria-label="Cerrar teléfono">✕</button></div>
 <div class="phone-chat">${shown.map(m=>messageHtml(w,m)).join('')}
 ${phoneState.typing?'<div class="typing"><i></i><i></i><i></i></div>':''}
 ${!phoneState.typing&&phoneState.shown>=msgs.length?'<button class="primary" onclick="closePhone()">Seguir leyendo →</button>':''}</div></section>`;
}
function advancePhone(){
 const w=getWork(view.kind,view.id),msgs=w.chapters[view.idx].messages.filter(m=>m.mode==='phone');
 if(!phoneState)return;
 if(phoneState.shown>=msgs.length){phoneState.typing=false;render();return}
 phoneState.typing=true;render();
 setTimeout(()=>{if(!phoneState)return;phoneState.shown++;phoneState.typing=phoneState.shown<msgs.length;render();
  const el=document.querySelector('.phone-chat');if(el)el.scrollTop=el.scrollHeight;
  if(phoneState.shown<msgs.length)setTimeout(advancePhone,650)},850);
}
function closePhone(){phoneState=null;if(readerState){readerState.phoneDone=true;const w=getWork(view.kind,view.id);readerState.shown=w.chapters[view.idx].messages.length}render()}
function speakWork(id){const w=getWork('story',id);if(!w)return;readChapter('story',id,0);setTimeout(()=>speakChapter(),450)}
let speaking=false;
function speakChapter(){
 if(!('speechSynthesis' in window))return toast('Este navegador no puede leer en voz alta 🥹');
 if(speaking){speechSynthesis.cancel();speaking=false;return toast('Lectura detenida 🔊')}
 const w=getWork(view.kind,view.id),c=w.chapters[view.idx];
 const text=c.messages.map(m=>m.side==='narr'?m.text:`${m.who} dice: ${m.text}`).join('. ');
 const u=new SpeechSynthesisUtterance(text);u.lang='es-MX';u.rate=me?.reading?.speed||1;
 u.onend=()=>{speaking=false};speaking=true;speechSynthesis.speak(u);toast('Leyendo en voz alta 🔊 Toca otra vez para detener');
}
/* Manhwa: lector continuo, pantalla completa, sin bloques de carga */
function pageSegments(page){
 const removals=(page.removals||[]).slice().sort((a,b)=>a.y0-b.y0);
 const segs=[];let cur=0;
 for(const r of removals){if(r.y0>cur)segs.push([cur,r.y0]);cur=Math.max(cur,r.y1)}
 if(cur<1)segs.push([cur,1]);
 return segs.length?segs:[[0,1]];
}
function manhwaPageHtml(page){
 const ratio=page.ratio||1.45;
 if(!(page.removals||[]).length)return `<div class="manhwa-page"><img src="${page.src}" alt="Página del manhwa" loading="eager"></div>`;
 return pageSegments(page).map(([y0,y1])=>`<div class="page-segment" style="aspect-ratio:1/${Math.max(.05,(y1-y0)*ratio)}">
 <img src="${page.src}" alt="Página del manhwa" style="top:${-y0/(y1-y0)*100}%;height:${100/(y1-y0)}%"></div>`).join('');
}
function vManhwaReader(w,c,idx,bg,rs){
 const pages=c.pages||[];
 const body=c.pdf&&!pages.length
  ?`<iframe class="pdf-frame" src="${c.pdf}" title="${esc(c.title)}"></iframe>`
  :`<div class="manhwa-pages">${pages.map(manhwaPageHtml).join('')||'<div class="loading-pages">Este capítulo no tiene páginas todavía 🥹</div>'}
    <div class="manhwa-end">${endOfChapterHtml('manhwa',w.id,idx)}</div></div>`;
 return `<section class="manhwa-reader" onscroll="manhwaScroll(this)">
 <div class="reader-top ${readerState.topHidden?'hidden':''}" id="manhwaTop">
  <button class="icon-btn" onclick="go('work',{kind:'manhwa',id:'${w.id}'})" aria-label="Volver">←</button>
  <div class="grow"><b>${esc(w.title)}</b><div class="meta">${esc(c.title)} · baja para seguir leyendo</div></div>
  <button class="icon-btn" onclick="toggleReaderTop()" aria-label="Mostrar u ocultar menú">☰</button></div>
 ${body}</section>`;
}
let manhwaLastY=0;
function manhwaScroll(el){const y=el.scrollTop;const top=document.getElementById('manhwaTop');if(!top)return;
 if(y>manhwaLastY+24&&y>140)top.classList.add('hidden');else if(y<manhwaLastY-24)top.classList.remove('hidden');manhwaLastY=y}
function toggleReaderTop(){document.getElementById('manhwaTop')?.classList.toggle('hidden')}
/* ---------- Crear / Área de Escritura / Subir manhwa ---------- */
function genrePicker(selected){
 return `<label>Géneros (puedes poner varios)</label><div class="chips wrap">
 ${GENRES.map(g=>`<button type="button" class="genre-chip ${selected.includes(g)?'on':''}" data-g="${g}" onclick="this.classList.toggle('on');draftDirty()">${g} ✓</button>`).join('')}</div>`;
}
const pickedGenres=()=>[...document.querySelectorAll('.genre-chip.on')].map(b=>b.dataset.g);
function blankDraft(){return{title:'',synopsis:'',icon:'🐱',genres:['Romance 💗'],updateDay:'Sábado',schedule:'',
 characters:[{name:'Yo',color:'#ff5fa2',look:defaultLook()},{name:'Personaje 2',color:'#7c3aed',look:{...defaultLook(),hair:'#312e81',outfit:'#2563eb'}}],
 messages:[{who:'Narración',text:'Todo empezó…',side:'narr',mode:'persona'},{who:'Personaje 2',text:'¿Estás despierta? 🥹',side:'left',mode:'phone'},{who:'Yo',text:'Sipi, dime 👀',side:'right',mode:'phone'}],
 existingId:'',coverImg:'',chapterTitle:'Capítulo 1',pollQ:'',savedAt:null}}
function loadDraft(){
 if(draft)return draft;
 try{const raw=localStorage.getItem('nekochat-draft-'+(me?.username||'invitada'));draft=raw?JSON.parse(raw):blankDraft()}catch{draft=blankDraft()}
 return draft;
}
function draftDirty(){
 if(!draft)return;
 const get=id=>document.getElementById(id)?.value;
 if(document.getElementById('stTitle')){draft.title=get('stTitle');draft.synopsis=get('stSyn');draft.icon=get('stIcon');draft.genres=pickedGenres();draft.updateDay=get('stDay');draft.schedule=get('stSchedule');draft.existingId=get('stExisting');draft.chapterTitle=get('stChapter');draft.pollQ=get('stPoll')}
 draft.savedAt=new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});
 try{localStorage.setItem('nekochat-draft-'+me.username,JSON.stringify(draft))}catch{}
 const el=document.getElementById('saveState');if(el)el.textContent='✓ Capítulo guardado · '+draft.savedAt;
}
function vCreate(){
 if(!me)return loginPrompt('crear tu cuentito');
 loadDraft();
 const mine=S.stories.filter(s=>s.author===me.username);
 return `<h2>Crear ✍️</h2>
 ${isCreator()?`<div class="row"><button class="primary">💬 Chat stories</button><button class="gold" onclick="go('uploadManhwa')">🌙 Manhwas (solo tú)</button></div>`:''}
 <p style="margin:.6rem 0"><span class="save-state" id="saveState">${draft.savedAt?'✓ Capítulo guardado · '+draft.savedAt:'Guardando…'}</span></p>
 <section class="card"><label>Título de la obra</label><input id="stTitle" value="${esc(draft.title)}" placeholder="El nombre de tu historia" oninput="draftDirty()">
 <label>Sinopsis</label><textarea id="stSyn" rows="2" oninput="draftDirty()">${esc(draft.synopsis)}</textarea>
 ${genrePicker(draft.genres)}
 <label>Foto de portada de tu obra 📸</label>
 <div class="row" style="align-items:flex-start">${draft.coverImg?`<div class="cover" style="width:92px;height:122px;border-radius:16px;flex:0 0 auto"><img src="${draft.coverImg}" alt="Vista previa de tu portada"></div>`:'<div class="empty" style="flex:1;margin:0">Sin foto todavía: se verá la portada dibujada.</div>'}
 <div class="grow"><label class="primary" style="border-radius:999px;padding:.58rem 1rem;cursor:pointer;display:inline-block">📷 ${draft.coverImg?'Cambiar foto':'Subir foto de portada'}<input type="file" accept="image/*" hidden onchange="storyCoverPhoto(this)"></label>
 ${draft.coverImg?'<br><button class="danger" style="margin-top:.55rem" onclick="draft.coverImg=String();draftDirty();render()">🗑️ Quitar foto</button>':''}
 <p class="small" style="margin-top:.45rem">Elige una imagen de tu galería, como en la original.</p></div></div>
 <div class="row"><div class="grow"><label>Portada (emoji)</label><input id="stIcon" value="${esc(draft.icon)}" maxlength="4" oninput="draftDirty()"></div>
 <div class="grow"><label>Actualiza cada</label><select id="stDay" onchange="draftDirty()">${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map(d=>`<option ${draft.updateDay===d?'selected':''}>${d}</option>`).join('')}</select></div></div>
 <label>Publicar en una obra que ya tengo</label><select id="stExisting" onchange="draftDirty()"><option value="">✨ Obra nueva</option>
 ${mine.map(s=>`<option value="${s.id}" ${draft.existingId===s.id?'selected':''}>${esc(s.title)} (capítulo ${s.chapters.length+1})</option>`).join('')}</select>
 <label>Título del capítulo</label><input id="stChapter" value="${esc(draft.chapterTitle)}" oninput="draftDirty()">
 <label>Programar publicación (opcional)</label><input id="stSchedule" type="datetime-local" value="${esc(draft.schedule||'')}" onchange="draftDirty()">
 <label>Encuesta al final (opcional)</label><input id="stPoll" value="${esc(draft.pollQ||'')}" placeholder="¿Qué crees que pase después?" oninput="draftDirty()"></section>
 <section class="card"><div class="row"><h3 class="grow">Personajes y color de globo</h3><button onclick="addCharacter()">＋ Personaje</button></div>
 <div class="char-grid">${draft.characters.map((c,i)=>`<div class="char-card">${avatarHtml({username:'',name:c.name,look:c.look,frame:'escritora'})}
 <input value="${esc(c.name)}" aria-label="Nombre del personaje" onchange="draft.characters[${i}].name=this.value;draftDirty();render()">
 <div class="color-dots" style="justify-content:center">${BUBBLE_COLORS.map(col=>`<button class="color-dot ${c.color===col?'on':''}" style="background:${col}" aria-label="Color ${col}" onclick="draft.characters[${i}].color='${col}';draftDirty();render()"></button>`).join('')}</div>
 <button class="ghost" style="margin-top:.55rem" onclick="dressCharacter(${i})">👗 Vestir personaje</button></div>`).join('')}</div></section>
 <section class="card"><h3>Mensajes del capítulo</h3><p class="small">En persona se lee a pantalla completa. Por teléfono llega una sola notificación y se abre la ventanita con animación.</p>
 ${draft.messages.map((m,i)=>`<div class="editor-msg"><div>
  <div class="row"><select style="flex:1;margin:0" onchange="draft.messages[${i}].who=this.value;draft.messages[${i}].side=this.value==='Narración'?'narr':this.value==='Yo'?'right':'left';draftDirty()">
   ${['Narración',...draft.characters.map(c=>c.name)].map(n=>`<option ${m.who===n?'selected':''}>${esc(n)}</option>`).join('')}</select>
  <select style="flex:1;margin:0" onchange="draft.messages[${i}].mode=this.value;draftDirty()">
   <option value="persona" ${m.mode!=='phone'?'selected':''}>En persona</option><option value="phone" ${m.mode==='phone'?'selected':''}>📱 Por teléfono</option></select></div>
  <textarea rows="2" style="margin:.5rem 0 0" oninput="draft.messages[${i}].text=this.value;draftDirty()">${esc(m.text)}</textarea>
  ${m.img?`<img src="${m.img}" style="border-radius:14px;margin-top:.5rem;max-height:220px;object-fit:cover;width:100%">`:''}
  <div class="row" style="margin-top:.5rem"><label class="ghost" style="border-radius:999px;padding:.55rem 1rem;cursor:pointer;color:var(--text)">🖼️ Foto en el mensaje
   <input type="file" accept="image/*" hidden onchange="messagePhoto(${i},this)"></label>
  <input placeholder="Descripción de la foto (opcional)" value="${esc(m.caption||'')}" style="flex:1;margin:0" oninput="draft.messages[${i}].caption=this.value;draftDirty()"></div></div>
  <div><button class="icon-btn" onclick="moveMessage(${i},-1)">↑</button><button class="icon-btn" onclick="moveMessage(${i},1)">↓</button>
  <button class="icon-btn danger" onclick="draft.messages.splice(${i},1);draftDirty();render()">✕</button></div></div>`).join('')}
 <div class="row"><button onclick="addMessage('Narración')">＋ Narración</button><button onclick="addMessage(draft.characters[1]?.name||'Personaje 2')">＋ Mensaje</button>
 <button onclick="addMessage('Yo','phone')">＋ 📱 Teléfono</button></div></section>
 <section class="card"><div class="row">${lunaSvg('editora-luna')}<h3>🐱 Luna editora</h3></div><p class="small" id="lunaOut">Luna revisa tu capítulo y te ayuda con el final de suspenso.</p>
 <div class="row"><button onclick="lunaHelp()">🐱 Luna, ayúdame</button><button onclick="lunaCover()">🎨 Portada con Luna · 60 🪙</button></div></section>
 <div class="row"><button class="ghost grow" onclick="draftDirty();toast('Borrador guardado en tu cuenta ✓')">Guardar capítulo</button>
 <button class="primary grow" style="padding:.9rem" onclick="publishStory()">${draft.schedule?'Programar capítulo 📅':'Publicar obra'}</button></div>
 <h3 style="margin-top:1.2rem">Mis obras</h3><p class="small">Aquí puedes borrar una obra completa o solo un capítulo, sin borrar toda la obra.</p>${mine.map(s=>myWorkCard(s)).join('')||'<div class="empty">Todavía no tienes obras</div>'}`;
}
function addCharacter(){draft.characters.push({name:'Personaje '+(draft.characters.length+1),color:BUBBLE_COLORS[draft.characters.length%BUBBLE_COLORS.length],look:{...defaultLook(),hair:['#db2777','#2563eb','#059669','#d97706'][draft.characters.length%4]}});draftDirty();render()}
function addMessage(who,mode='persona'){draft.messages.push({who,text:'',side:who==='Narración'?'narr':who==='Yo'?'right':'left',mode});draftDirty();render()}
function moveMessage(i,dir){const j=i+dir;if(j<0||j>=draft.messages.length)return;[draft.messages[i],draft.messages[j]]=[draft.messages[j],draft.messages[i]];draftDirty();render()}
async function fileToDataUrl(file,max=900,quality=.82){
 const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=url});
 const scale=Math.min(1,max/Math.max(img.width,img.height));
 const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 return canvas.toDataURL('image/jpeg',quality)}finally{URL.revokeObjectURL(url)}
}
async function messagePhoto(i,input){const f=input.files[0];if(!f)return;draft.messages[i].img=await fileToDataUrl(f,760);draftDirty();render()}
async function storyCoverPhoto(input){const f=input.files[0];if(!f)return;draft.coverImg=await fileToDataUrl(f,800,.85);draftDirty();toast('Foto de portada puesta 📸');render()}
async function workCoverPhoto(kind,id,input){const f=input.files[0];if(!f)return;const w=getWork(kind,id);if(!w||!me||w.author!==me.username)return toast('Solo la autora puede cambiar la portada 🥹');w.coverImg=await fileToDataUrl(f,800,.85);save();toast('Portada cambiada 📸');render()}
function removeWorkCover(kind,id){const w=getWork(kind,id);if(!w||!me||w.author!==me.username)return;w.coverImg='';save();toast('Foto de portada quitada');render()}
function lunaHelp(){
 draftDirty();const msgs=draft.messages.filter(m=>m.text.trim());
 const out=document.getElementById('lunaOut');
 if(!msgs.length){out.textContent='🐱 Luna: escribe primero unos mensajes y te ayudo a pulirlos.';return}
 const phone=msgs.filter(m=>m.mode==='phone').length;
 out.textContent=`🐱 Luna editora: tienes ${msgs.length} mensajes (${phone} por teléfono). ${draft.genres.length>1?'Bien, pusiste varios géneros: tu obra aparecerá en cada uno. ':''}Consejo: termina con suspenso, como “Y entonces tocaron la puerta…”, para que quieran el siguiente capítulo.`;
}
function lunaCover(){
 if((me.coins||0)<60)return toast('La portada con Luna cuesta 60 🪙 y tienes '+(me.coins||0));
 me.coins-=60;draft.coverByLuna=true;save();draftDirty();toast('🐱 Luna dibujó tu portada: morado, rosa y destellos');render();
}
function publishStory(){
 draftDirty();
 const msgs=draft.messages.filter(m=>m.text.trim()||m.img);
 if(!draft.title.trim()||!msgs.length)return toast('Pon título y al menos un mensaje 🥹');
 if(!draft.genres.length)return toast('Elige al menos un género');
 const chapter={id:uid(),title:draft.chapterTitle||'Capítulo 1',messages:JSON.parse(JSON.stringify(msgs)),
  scheduledAt:draft.schedule?new Date(draft.schedule).getTime():null,
  poll:draft.pollQ?{q:draft.pollQ,options:['Va a decir la verdad','Va a huir','Alguien los descubre'],votes:{}}:null};
 let story=S.stories.find(s=>s.id===draft.existingId&&s.author===me.username);
 if(story){story.chapters.push(chapter);story.characters=JSON.parse(JSON.stringify(draft.characters));if(draft.coverImg)story.coverImg=draft.coverImg;story.genres=draft.genres.slice();story.synopsis=draft.synopsis.trim()||story.synopsis}
 else{story={id:uid(),title:draft.title.trim(),genres:draft.genres.slice(),author:me.username,icon:draft.icon||'🐱',
  cover:draft.coverByLuna?'linear-gradient(135deg,#7c3aed,#ff5fa2,#ffd166)':'linear-gradient(135deg,#ff8fbf,#7c3aed)',c1:'#ff8fbf',c2:'#7c3aed',
  coverImg:draft.coverImg||'',synopsis:draft.synopsis.trim(),likes:[],views:0,gifts:0,votes:0,created:Date.now(),updateDay:draft.updateDay,
  characters:JSON.parse(JSON.stringify(draft.characters)),chapters:[chapter]};
  S.stories.unshift(story)}
 me.coins=(me.coins||0)+30;me.points=(me.points||0)+10;
 S.users.filter(u=>(u.following||[]).includes(me.username)).forEach(u=>notify(u.username,'obras',`📚 ${me.name} publicó “${story.title}”`,{kind:'story',id:story.id}));
 save();localStorage.removeItem('nekochat-draft-'+me.username);draft=null;
 toast(chapter.scheduledAt?'Capítulo programado 📅 +30 🪙':'¡Obra publicada! +30 🪙');openWork('story',story.id);
}
/* Borrar obra completa o solo un capítulo (solo la autora dueña) */
function myWorkCard(s){
 const mine=me&&s.author===me.username;
 return `<section class="card my-work"><div class="row" style="align-items:flex-start">
 <div class="cover" style="width:92px;height:122px;border-radius:16px;flex:0 0 auto">${coverArt(s)}</div>
 <div class="grow"><b>${esc(s.title)}</b><div class="meta">❤️ ${(s.likes||[]).length} · 👀 ${s.views||0} · ${s.chapters.length} capítulo(s)</div>${genreTags(s)}
 <div class="row" style="margin-top:.55rem"><button onclick="openWork('story','${s.id}')">Ver</button>
 <button onclick="go('create')">＋ Capítulo</button>
 ${mine?`<button class="danger" onclick="confirmDeleteWork('${s.id}')">🗑️ Borrar obra</button>`:''}</div>
 ${mine?`<div class="row" style="margin-top:.55rem"><label class="ghost" style="border-radius:999px;padding:.55rem 1rem;cursor:pointer;color:var(--text)">📷 ${s.coverImg?'Cambiar portada':'Poner foto de portada'}<input type="file" accept="image/*" hidden onchange="workCoverPhoto('story','${s.id}',this)"></label>${s.coverImg&&!String(s.coverImg).startsWith('covers/')?`<button class="danger" onclick="removeWorkCover('story','${s.id}')">Quitar foto</button>`:''}</div>`:''}</div></div>
 <h4 style="margin:.8rem 0 .3rem">Capítulos</h4>
 ${s.chapters.map((c,i)=>`<div class="kv"><span>${i+1}. ${esc(c.title)}${c.scheduledAt&&c.scheduledAt>Date.now()?' <span class="meta">📅 programado</span>':''}</span>
 <span class="row"><button onclick="readChapter('story','${s.id}',${i})">Leer</button>
 ${mine?`<button class="danger" onclick="confirmDeleteChapter('${s.id}','${c.id}')">🗑️ Borrar capítulo</button>`:''}</span></div>`).join('')||'<p class="small">Sin capítulos todavía.</p>'}
 </section>`;
}
function confirmDeleteWork(id){
 const s=S.stories.find(x=>x.id===id);if(!s||!me||s.author!==me.username)return toast('Solo la autora puede borrar su obra 🥹');
 document.getElementById('modal').innerHTML=`<div class="sheet"><h3>🗑️ ¿Borrar “${esc(s.title)}”?</h3>
 <p class="small" style="margin:.7rem 0">Se borra la obra completa con sus ${s.chapters.length} capítulo(s), comentarios y likes. Ya no se puede recuperar.</p>
 <div class="row"><button class="ghost grow" onclick="closeModal()">No, mejor no</button>
 <button class="danger grow" onclick="deleteWork('${s.id}')">Sí, borrar obra</button></div></div>`;
}
function deleteWork(id){
 const s=S.stories.find(x=>x.id===id);if(!s||!me||s.author!==me.username)return toast('Solo la autora puede borrar su obra 🥹');
 S.stories=S.stories.filter(x=>x.id!==id);
 S.comments=S.comments.filter(c=>c.workId!==id);
 S.contests.forEach(c=>{c.entries=(c.entries||[]).filter(e=>e.storyId!==id)});
 S.users.forEach(u=>{u.favorites=(u.favorites||[]).filter(f=>f!==id);
  (u.favLists||[]).forEach(l=>{l.items=(l.items||[]).filter(f=>f!==id)});
  if(u.progress)delete u.progress['story:'+id]});
 S.notifs=S.notifs.filter(n=>!(n.link&&n.link.id===id));
 try{const dl=downloads().filter(d=>d.id!==id);localStorage.setItem('nekochat-downloads',JSON.stringify(dl))}catch{}
 save();closeModal();toast('Obra borrada 🗑️');render();
}
function confirmDeleteChapter(storyId,chapterId){
 const s=S.stories.find(x=>x.id===storyId);if(!s||!me||s.author!==me.username)return toast('Solo la autora puede borrar capítulos 🥹');
 const c=s.chapters.find(x=>x.id===chapterId);if(!c)return;
 document.getElementById('modal').innerHTML=`<div class="sheet"><h3>🗑️ ¿Borrar solo este capítulo?</h3>
 <p class="small" style="margin:.7rem 0">Se borra “${esc(c.title)}” de “${esc(s.title)}”. Tu obra y los demás capítulos se quedan. Ya no se puede recuperar.</p>
 <div class="row"><button class="ghost grow" onclick="closeModal()">No, mejor no</button>
 <button class="danger grow" onclick="deleteChapter('${storyId}','${chapterId}')">Sí, borrar capítulo</button></div></div>`;
}
function deleteChapter(storyId,chapterId){
 const s=S.stories.find(x=>x.id===storyId);if(!s||!me||s.author!==me.username)return toast('Solo la autora puede borrar capítulos 🥹');
 const idx=s.chapters.findIndex(x=>x.id===chapterId);if(idx<0)return;
 s.chapters.splice(idx,1);
 S.users.forEach(u=>{if(u.progress&&u.progress['story:'+storyId]!=null)
  u.progress['story:'+storyId]=Math.min(u.progress['story:'+storyId],s.chapters.length)});
 save();closeModal();toast('Capítulo borrado 🗑️ Tu obra se quedó');render();
}
function vWritingArea(){
 if(!me)return loginPrompt('entrar a tu Área de Escritura');
 const mine=S.stories.filter(s=>s.author===me.username);
 const views=mine.reduce((a,s)=>a+(s.views||0),0),likes=mine.reduce((a,s)=>a+(s.likes||[]).length,0);
 const comments=S.comments.filter(c=>mine.some(s=>s.id===c.workId)).length;
 return `<button class="back-arrow" onclick="go('account')" aria-label="Volver">←</button>
 <h2>✏️ Área de Escritura y Datos</h2>
 <section class="card"><div class="row">${avatarHtml(me,'big')}<div class="grow"><b>${nameHtml(me)}</b>
 <div class="meta">${isCreator()?'👑 Creadora · ':''}AUTORA · Nivel ${Math.max(1,Math.floor(likes/10)+1)} · ${followersOf(me.username)} seguidoras</div>
 <p class="small" style="margin-top:.4rem">Mensaje del día: escribe un poquito hoy, tu historia te espera 🐱</p></div></div></section>
 <section class="card"><div class="row">${lunaSvg('editora-luna')}<h3>🐱 Mi Editora Luna</h3></div><p class="small">Luna revisa tus capítulos, te ayuda con portadas y finales de suspenso.</p>
 <button class="primary" onclick="go('create')">Escribir con Luna</button></section>
 <section class="card"><h3>📊 Estadísticas de autora</h3>
 <div class="stat-row"><div class="stat"><b>${views}</b><span class="meta">Vistas</span></div><div class="stat"><b>${likes}</b><span class="meta">Me gusta</span></div><div class="stat"><b>${comments}</b><span class="meta">Comentarios</span></div></div>
 <div class="kv"><span>Seguidoras</span><b>${followersOf(me.username)}</b></div><div class="kv"><span>Votos en tus obras</span><b>${mine.reduce((a,s)=>a+(s.votes||0),0)}</b></div></section>
 <section class="card"><h3>Mis áreas temáticas</h3>${[...new Set(mine.flatMap(s=>s.genres||[]))].map(g=>`<span class="tag">${esc(g)}</span>`).join('')||'<p class="small">Publica tu primera obra para ver tus géneros.</p>'}
 <h3 style="margin-top:1rem">Actividades recomendadas</h3><p class="small">• Termina un capítulo con suspenso<br>• Responde un comentario<br>• Programa tu próximo capítulo</p></section>
 <section class="card"><h3>💗 Mi grupo de fans</h3><p class="small">${followersOf(me.username)}/100 seguidoras para abrir tu grupo.</p>
 <div class="progress"><i style="width:${Math.min(100,followersOf(me.username))}%"></i></div>
 ${followersOf(me.username)>=100?`<button class="primary" style="margin-top:.6rem" onclick="go('fangroup',{username:'${me.username}'})">Entrar a mi grupo</button>`:''}</section>
 <div class="row"><h3 class="grow">Mis obras · ${mine.length}</h3><button class="primary" onclick="go('create')">＋ Nueva obra</button></div>
 <p class="small">Likes y comentarios se cuentan por capítulo en cada obra.</p>
 ${mine.map(s=>myWorkCard(s)).join('')||'<div class="empty"><span class="big-ic">✍️</span>Todavía no tienes obras.<br><br><button class="primary" onclick="go(\'create\')">Crear mi primera obra</button></div>'}
 ${isCreator()?`<h3>Mis manhwas subidos</h3><div class="grid">${S.manhwas.map(m=>workCard(m,'manhwa')).join('')||'<div class="empty">Ninguno todavía</div>'}</div>`:''}`;
}
/* Subir manhwa + editor quitar panel */
let uploadPages=[],uploadCover='';
function vUploadManhwa(){
 if(!isCreator())return '<div class="empty"><span class="big-ic">👑</span>Solo la creadora sube manhwas. Las autoras crean chat stories.</div>';
 return `<button class="back-arrow" onclick="go('manhwas')" aria-label="Volver">←</button><h2>Subir manhwa 👑</h2>
 <section class="card"><label>Título (mismo título = mismo manhwa, nuevo capítulo)</label><input id="mhTitle">
 <label>Capítulo</label><input id="mhChapter" value="Capítulo 1">
 <label>Sinopsis</label><textarea id="mhSyn" rows="2"></textarea>
 ${genrePicker(['Romance 💗'])}
 <div class="row"><div class="grow"><label>¿Es BL?</label><select id="mhBl"><option value="">No, normal</option><option value="1">Sí, es BL 💙</option></select></div>
 <div class="grow"><label>¿Es +18?</label><select id="mhAdult"><option value="">No</option><option value="1">Sí, +18 🔞</option></select></div>
 <div class="grow"><label>Estado</label><select id="mhStatus"><option>En curso</option><option>Finalizada</option></select></div></div>
 <label>Foto de portada del manhwa 📸</label>
 <div class="row" style="align-items:flex-start">${uploadCover?`<div class="cover" style="width:92px;height:122px;border-radius:16px;flex:0 0 auto"><img src="${uploadCover}" alt="Vista previa de la portada"></div>`:'<div class="empty" style="flex:1;margin:0">Sin foto: se usará la primera página.</div>'}
 <div class="grow"><label class="primary" style="border-radius:999px;padding:.58rem 1rem;cursor:pointer;display:inline-block">📷 ${uploadCover?'Cambiar foto':'Subir foto de portada'}<input type="file" accept="image/*" hidden onchange="manhwaCoverPhoto(this)"></label>
 ${uploadCover?'<br><button class="danger" style="margin-top:.55rem" onclick="uploadCover=String();render()">🗑️ Quitar foto</button>':''}</div></div>
 <label>PDF o imágenes de las páginas</label><input type="file" id="mhFile" accept="application/pdf,image/*" multiple onchange="loadManhwaFiles(this)">
 <p class="small" id="mhStatusText">El PDF se convierte en páginas para leer bajando, sin pasar de página en página. Sube solo manhwas tuyos o con permiso.</p>
 <div id="mhPreview">${uploadPages.length?`<p class="small">✅ ${uploadPages.length} páginas listas. Puedes quitar el panel que sobre antes de publicar.</p>
 <button onclick="openPanelEditor(-1)">✂️ Editar / quitar panel</button>`:''}</div>
 <button class="gold" style="width:100%;margin-top:.8rem" onclick="publishManhwa()">Publicar manhwa</button></section>
 <h3>Mis manhwas subidos</h3>${S.manhwas.map(m=>`<div class="card row"><div class="grow"><b>${esc(m.title)}</b><div class="meta">${m.chapters.length} capítulos${m.bl?' · BL 💙':''}${m.adult?' · +18 🔞':''}</div>${genreTags(m)}</div>
 <button onclick="openWork('manhwa','${m.id}')">Ver</button><button onclick="openPanelEditor('${m.id}')">Editar ✂️</button>
 <button onclick="toggleManhwaBl('${m.id}')">${m.bl?'Quitar BL':'Marcar BL'}</button>
 <label class="ghost" style="border-radius:999px;padding:.55rem 1rem;cursor:pointer;color:var(--text)">📷 Portada<input type="file" accept="image/*" hidden onchange="workCoverPhoto('manhwa','${m.id}',this)"></label></div>`).join('')||'<div class="empty">Ninguno todavía</div>'}`;
}
async function manhwaCoverPhoto(input){const f=input.files[0];if(!f)return;uploadCover=await fileToDataUrl(f,800,.85);toast('Foto de portada puesta 📸');render()}
function toggleManhwaBl(id){const m=S.manhwas.find(x=>x.id===id);m.bl=!m.bl;save();render()}
async function loadManhwaFiles(input){
 const files=[...input.files];if(!files.length)return;
 const status=document.getElementById('mhStatusText');status.textContent='Preparando páginas… · · ·';uploadPages=[];
 try{
  for(const f of files){
   if(f.type==='application/pdf')uploadPages.push(...await pdfToPages(f));
   else if(f.type.startsWith('image/')){const src=await fileToDataUrl(f,1000,.85);uploadPages.push({src,ratio:1.45,removals:[]})}
  }
  status.textContent=`✅ ${uploadPages.length} páginas listas para leer bajando.`;
 }catch(e){status.textContent='No pude leer ese archivo 🥹 Prueba con un PDF más ligero o imágenes.'}
 render();
}
async function pdfToPages(file){
 if(!window.pdfjsLib){
  await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});
  window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 }
 const data=await file.arrayBuffer();
 const pdf=await window.pdfjsLib.getDocument({data}).promise;
 const pages=[];
 for(let n=1;n<=Math.min(pdf.numPages,60);n++){
  const page=await pdf.getPage(n);const viewport=page.getViewport({scale:1.35});
  const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  pages.push({src:canvas.toDataURL('image/jpeg',.82),ratio:viewport.height/viewport.width,removals:[]});
 }
 return pages;
}
function publishManhwa(){
 const title=document.getElementById('mhTitle').value.trim();
 if(!title||!uploadPages.length)return toast('Pon título y elige el PDF o las imágenes 🥹');
 const chapter={id:uid(),title:document.getElementById('mhChapter').value.trim()||'Capítulo 1',pages:JSON.parse(JSON.stringify(uploadPages))};
 let m=S.manhwas.find(x=>x.title.toLowerCase()===title.toLowerCase());
 if(m){m.chapters.push(chapter);if(uploadCover)m.coverImg=uploadCover;m.bl=!!document.getElementById('mhBl').value;m.adult=!!document.getElementById('mhAdult').value;m.status=document.getElementById('mhStatus').value;m.genres=pickedGenres()}
 else{m={id:uid(),title,author:CREATOR,icon:'🌙',cover:'linear-gradient(135deg,#312e81,#db2777)',c1:'#312e81',c2:'#db2777',
  synopsis:document.getElementById('mhSyn').value.trim(),genres:pickedGenres(),bl:!!document.getElementById('mhBl').value,
  adult:!!document.getElementById('mhAdult').value,status:document.getElementById('mhStatus').value,coverImg:uploadCover||(chapter.pages[0]?.src||''),likes:[],views:0,gifts:0,created:Date.now(),chapters:[chapter]};
  S.manhwas.unshift(m)}
 uploadPages=[];uploadCover='';save();toast('¡Manhwa publicado! 🌙');openWork('manhwa',m.id);
}
function openPanelEditor(manhwaId){
 let pages,chapterIdx=0;
 if(manhwaId===-1){pages=uploadPages}
 else{const m=S.manhwas.find(x=>x.id===manhwaId);if(!m||!m.chapters.length)return toast('Ese manhwa no tiene capítulos');pages=m.chapters[chapterIdx].pages||[]}
 if(!pages.length)return toast('Primero elige el PDF o las imágenes 🥹');
 editorState={manhwaId,chapterIdx,page:pages.length-1,pages:JSON.parse(JSON.stringify(pages)),sel:null,before:false};
 renderPanelEditor();
}
function renderPanelEditor(){
 const e=editorState,page=e.pages[e.page];
 const modal=document.getElementById('modal');
 modal.innerHTML=`<div class="sheet"><div class="row"><h3 class="grow">✂️ Quitar panel</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>
 <p class="small">Arrastra el dedo sobre el panel que sobra, por ejemplo el último panel. Al leer, lo de arriba se pega con lo de abajo.</p>
 <div class="row" style="margin:.6rem 0"><button onclick="editorPage(-1)">← Página</button><b class="grow" style="text-align:center">Página ${e.page+1} de ${e.pages.length}</b>
 <button onclick="editorPage(1)">Página →</button><button onclick="editorState.page=editorState.pages.length-1;renderPanelEditor()">Última página</button></div>
 <div class="panel-editor" id="panelEditor"><img src="${page.src}" alt="Página para editar">
 ${(page.removals||[]).map(r=>`<div class="panel-removed" style="top:${r.y0*100}%;height:${(r.y1-r.y0)*100}%"></div>`).join('')}
 ${e.sel?`<div class="panel-selection" style="top:${e.sel.y0*100}%;height:${Math.max(4,(e.sel.y1-e.sel.y0)*100)}%">Este panel se quitará</div>`:''}</div>
 <div class="row" style="margin-top:.8rem"><button class="primary" onclick="applyPanelRemoval()">Quitar este panel</button>
 <button onclick="undoPanelRemoval()">Deshacer</button><button onclick="restorePage()">Restablecer página</button>
 <button class="danger" onclick="deleteEditorPage()">Borrar página completa</button></div>
 <p class="small" style="margin:.6rem 0">Paneles quitados en esta página: ${(page.removals||[]).length}</p>
 <button class="gold" style="width:100%" onclick="savePanelEditor()">Guardar edición</button></div>`;
 const box=document.getElementById('panelEditor');let startY=null;
 const pos=ev=>{const r=box.getBoundingClientRect();const y=(ev.touches?ev.touches[0].clientY:ev.clientY);return Math.min(1,Math.max(0,(y-r.top)/r.height))};
 const begin=ev=>{startY=pos(ev);e.sel={y0:startY,y1:startY}};
 const move=ev=>{if(startY===null)return;const y=pos(ev);e.sel={y0:Math.min(startY,y),y1:Math.max(startY,y)};
  let sel=box.querySelector('.panel-selection');if(!sel){sel=document.createElement('div');sel.className='panel-selection';box.appendChild(sel)}
  sel.style.top=e.sel.y0*100+'%';sel.style.height=Math.max(4,(e.sel.y1-e.sel.y0)*100)+'%';sel.textContent='Este panel se quitará';ev.preventDefault()};
 const end=()=>{startY=null};
 box.addEventListener('pointerdown',begin);box.addEventListener('pointermove',move);box.addEventListener('pointerup',end);
 box.addEventListener('touchstart',begin,{passive:true});box.addEventListener('touchmove',move,{passive:false});box.addEventListener('touchend',end);
}
function editorPage(dir){editorState.page=Math.min(editorState.pages.length-1,Math.max(0,editorState.page+dir));editorState.sel=null;renderPanelEditor()}
function applyPanelRemoval(){const e=editorState;if(!e.sel||e.sel.y1-e.sel.y0<.015)return toast('Arrastra el dedo sobre el panel que sobra 🥹');
 const page=e.pages[e.page];page.removals=page.removals||[];page.removals.push({...e.sel});e.sel=null;renderPanelEditor();toast('Panel quitado ✂️')}
function undoPanelRemoval(){const page=editorState.pages[editorState.page];(page.removals||[]).pop();renderPanelEditor()}
function restorePage(){editorState.pages[editorState.page].removals=[];editorState.sel=null;renderPanelEditor()}
function deleteEditorPage(){if(editorState.pages.length<=1)return toast('Debe quedar al menos una página');editorState.pages.splice(editorState.page,1);editorState.page=Math.max(0,editorState.page-1);renderPanelEditor()}
function savePanelEditor(){
 const e=editorState;
 if(e.manhwaId===-1)uploadPages=e.pages;
 else{const m=S.manhwas.find(x=>x.id===e.manhwaId);m.chapters[e.chapterIdx].pages=e.pages;save()}
 closeModal();toast('Edición guardada ✂️ Así se leerá, sin el panel que sobraba');render();
}
/* ---------- Cuenta / Tienda / Stickers / Soporte / Ajustes ---------- */
function streakCount(){
 if(!me)return 0;const days=new Set(me.streakDays||[]);let n=0;const d=new Date();
 if(!days.has(todayKey()))d.setDate(d.getDate()-1);
 while(days.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1)}
 return n;
}
function vAccount(){
 if(!me)return `<section class="hero"><h2>Bienvenida a NekoChat 🐱</h2><p>Crea tu cuenta para escribir, comentar, seguir autoras y guardar tu biblioteca.</p>${lunaSvg('hero-luna')}</section>
 <div class="card"><h3>Crear cuenta nueva</h3>
 <label>Tu nombre</label><input id="acName" placeholder="Amalia">
 <label>@usuario</label><input id="acUser" placeholder="lenwan">
 <label>Contraseña</label><input id="acPass" type="password" placeholder="La que tú elijas">
 <button class="primary" style="width:100%" onclick="register()">Crear mi cuenta</button>
 <p class="small" style="margin:1rem 0 .4rem">¿Ya tienes cuenta?</p>
 <label>@usuario</label><input id="liUser"><label>Contraseña</label><input id="liPass" type="password">
 <button style="width:100%" onclick="login()">Ya tengo cuenta · Entrar</button>
 <button class="ghost" style="width:100%;margin-top:.55rem" onclick="go('discover')">Entrar como invitada (solo leer)</button></div>`;
 const badge=unreadSupport()+unreadNotifs();
 const bannerCls=me.banner?' banner-'+me.banner:'';
 return `<div class="banner${bannerCls}">${me.bannerImg?`<img src="${me.bannerImg}" alt="Mi banner">`:''}</div>
 <section class="card profile-head">${avatarHtml(me,'big')}
 <h2>${nameHtml(me)}</h2><div class="meta">@${esc(me.username)}${isCreator()?' · 👑 Creadora de NekoChat':''} · Nivel ${Math.max(1,Math.floor((me.points||0)/50)+1)}</div>
 <div class="wallet"><div class="stat"><b>🪙 ${me.coins||0}</b><span class="meta">Monedas</span></div>
 <div class="stat"><b>⭐ ${me.points||0}</b><span class="meta">Puntos</span></div>
 <div class="stat"><b>🎟️ ${me.coupons||0}</b><span class="meta">Cupones</span></div></div>
 <div class="row" style="justify-content:center"><button class="gold" onclick="go('shop')">🛍️ Tienda · ${me.coins||0} 🪙</button>
 <button onclick="checkin()">✅ Check-in diario +20 🪙</button>
 <button onclick="go('profile',{username:'${me.username}'})">Ver mi perfil</button></div></section>
 <section class="benefits"><h3>Beneficios para ti 🎁</h3><p class="small" style="color:#e0e7ff">Monedas gratis con check-in, misiones de autora y comentarios. Leer siempre es gratis, sin planes de paga.</p></section>
 <div class="menu-grid">
  <button class="menu-item" onclick="go('streak')"><span class="ic">🔥</span><b>Mi racha</b><span class="meta">${streakCount()} días seguidos</span></button>
  <button class="menu-item" onclick="go('messages')"><span class="ic">💬</span><b>Mensajes</b><span class="meta">Entre autoras</span></button>
  <button class="menu-item" onclick="go('notifications')"><span class="ic">🔔</span><b>Notificaciones</b>${badge?`<span class="badge">${badge}</span>`:'<span class="meta">Obras y soporte</span>'}</button>
  <button class="menu-item" onclick="go('support')"><span class="ic">💌</span><b>Ayuda y soporte</b>${unreadSupport()?`<span class="badge">${unreadSupport()}</span>`:'<span class="meta">Escríbele a la creadora</span>'}</button>
  <button class="menu-item" onclick="go('stickers')"><span class="ic">🦄</span><b>Mis stickers</b><span class="meta">Paquetes para comentar</span></button>
  <button class="menu-item" onclick="go('authors')"><span class="ic">✍️</span><b>Autoras</b><span class="meta">Con obras publicadas</span></button>
  <button class="menu-item" onclick="go('community')"><span class="ic">🏆</span><b>Concursos</b><span class="meta">Vota e inscribe tu obra</span></button>
  <button class="menu-item" onclick="openDiy()"><span class="ic">👗</span><b>DIY Avatar</b><span class="meta">Tu cuarto y tu ropita</span></button>
  <button class="menu-item" onclick="go('settings')"><span class="ic">⚙️</span><b>Ajustes</b><span class="meta">Lectura y mi perfil</span></button>
  ${isCreator()?`<button class="menu-item" onclick="go('panel')"><span class="ic">👑</span><b>Panel de creadora</b><span class="meta">Solo tú</span></button>
  <button class="menu-item" onclick="go('uploadManhwa')"><span class="ic">🌙</span><b>Subir manhwa</b><span class="meta">Solo tú</span></button>`:''}
 </div>
 <p class="small" style="margin-top:1rem">${sharedDb?'✅ Base de datos compartida conectada: las cuentas de todas se guardan juntas.':'⚠️ Modo local: falta conectar la base de datos gratis en Vercel (ver README).'}</p>
 <button class="pencil-fab" onclick="go('writing')" aria-label="Área de Escritura y Datos">✏️</button>`;
}
function vStreak(){
 if(!me)return loginPrompt('ver tu racha');
 const days=(me.streakDays||[]).length;
 return `<button class="back-arrow" onclick="go('account')">←</button><h2>🔥 Tu racha de lectura</h2>
 <div class="card" style="text-align:center"><div style="font-size:4.5rem">🔥</div><h2>${streakCount()} días seguidos</h2>
 <p class="small">Días leídos en total: ${days}. Lee un capítulo hoy para mantener tu llamita.</p>
 <div class="stat-row"><div class="stat"><b>${days>=1?'🏅':'🔒'}</b><span class="meta">Primer día</span></div>
 <div class="stat"><b>${days>=7?'🏆':'🔒'}</b><span class="meta">7 días</span></div>
 <div class="stat"><b>${days>=30?'👑':'🔒'}</b><span class="meta">30 días</span></div></div></div>`;
}
function vMessages(){
 if(!me)return loginPrompt('ver tus mensajes');
 const partners=[...new Set(S.dms.filter(d=>d.from===me.username||d.to===me.username).map(d=>d.from===me.username?d.to:d.from))];
 return `<button class="back-arrow" onclick="go('account')">←</button><h2>💬 Mensajes</h2>
 ${partners.map(u=>{const last=S.dms.filter(d=>(d.from===u&&d.to===me.username)||(d.from===me.username&&d.to===u)).slice(-1)[0];
 return `<div class="card row" onclick="openDm('${u}')">${avatarHtml(user(u))}<div class="grow"><b>${nameHtml(u)}</b><div class="meta">${esc(last?.text||'')}</div></div><span>›</span></div>`}).join('')||'<div class="empty"><span class="big-ic">💬</span>Sin mensajes todavía.<br>Entra al perfil de una autora y salúdala.</div>'}`;
}
function vDm(username){
 if(!me)return loginPrompt('mandar mensajes');
 const msgs=S.dms.filter(d=>(d.from===me.username&&d.to===username)||(d.from===username&&d.to===me.username));
 return `<button class="back-arrow" onclick="go('messages')">←</button>
 <div class="row">${avatarHtml(user(username))}<div><h2 style="margin:0">${nameHtml(username)}</h2><div class="meta">@${esc(username)}</div></div></div>
 <div class="chat">${msgs.map(d=>`<div class="msg-row ${d.from===me.username?'right':'left'}">${avatarHtml(user(d.from))}<div class="msg ${d.from===me.username?'right':'left'}">${renderRichText(d.text)}</div></div>`).join('')||'<div class="empty">Salúdala 🐱</div>'}</div>
 ${commentBar(`sendDm('${username}')`,`stickerPicker(t=>sendDm('${username}',t))`,'Di algo…','dmText')}`;
}
function vNotifications(){
 if(!me)return loginPrompt('ver notificaciones');
 const mine=S.notifs.filter(n=>n.to===me.username);
 const supportN=unreadSupport();
 const html=`<button class="back-arrow" onclick="go('account')">←</button><h2>🔔 Mis notificaciones</h2>
 <div class="tabs"><button class="on">Todas</button><button onclick="toast('Obras nuevas de autoras que sigues 📚')">📚 Obras</button>
 <button onclick="go('support')">💌 Soporte ${supportN?`<span class="badge">${supportN}</span>`:''}</button></div>
 ${supportN?`<div class="card row" onclick="go('support')"><span style="font-size:2rem">💌</span><div class="grow"><b>${isCreator()?'Tienes mensajes de soporte sin responder':'La creadora te respondió en soporte'}</b><div class="meta">Toca para abrir</div></div><span class="badge">${supportN}</span></div>`:''}
 ${mine.map(n=>`<div class="notif-row ${n.seen?'':'unread'}" onclick="openNotif('${n.id}')"><span style="font-size:1.6rem">${n.kind==='obras'?'📚':n.kind==='soporte'?'💌':'🔔'}</span>
 <div class="grow">${esc(n.text)}<div class="meta">${new Date(n.at).toLocaleString('es-MX')}</div></div></div>`).join('')||'<div class="empty"><span class="big-ic">🔔</span>Sin notificaciones todavía.<br>Sigue autoras y te avisamos cuando publiquen.</div>'}
 <div class="card"><h3>Avisos al teléfono 🔔</h3><p class="small">Activa el permiso y tu teléfono te avisa cuando una autora que sigues saque capítulo nuevo, mientras la app esté abierta o en segundo plano.</p>
 <button class="primary" onclick="enablePhoneNotifs()">Activar avisos</button></div>`;
 setTimeout(()=>{let changed=false;S.notifs.forEach(n=>{if(n.to===me.username&&!n.seen){n.seen=true;changed=true}});if(changed)save()},600);
 return html;
}
function openNotif(id){const n=S.notifs.find(x=>x.id===id);if(n?.link)openWork(n.link.kind,n.link.id)}
async function enablePhoneNotifs(){
 if(!('Notification' in window))return toast('Este navegador no permite avisos al teléfono 🥹');
 const p=await Notification.requestPermission();
 if(p==='granted'){new Notification('NekoChat 🐱',{body:'Avisos activados: te avisaremos de capítulos nuevos.'});toast('Avisos activados 🔔')}
 else toast('No se activaron los avisos 🥹');
}
function frameShopHtml(){
 const visible=FRAMES;
 return `<h3>Marcos de perfil</h3><p class="small">Cada marco se ve diferente. Los de monedas quedan tuyos para siempre.</p>
 ${isCreator()?`<div class="card row">${avatarHtml(me,'big')}<div class="grow"><b>👑 Tu marco único de creadora</b><div class="meta">Corona, alas y placa CREADORA. Solo aparece en tu cuenta; a las usuarias ni les sale en la tienda.</div></div><span class="tag gold">Solo tuyo</span></div>`:''}
 <div class="frame-shop">${visible.map(f=>{const owned=f.price===0||(me.owned||[]).includes('marco-'+f.id);const wearing=me.frame===f.id;
 return `<div class="frame-item">${avatarHtml({...me,username:'',frame:f.id})}<b>${f.icon} ${f.name}</b><div class="meta">${f.desc}</div>
 <div class="meta" style="margin:.35rem 0">${f.price?f.price+' 🪙 · te quedarían '+((me.coins||0)-f.price):'Gratis'}</div>
 ${wearing?'<span class="tag gold">Puesto ✓</span>':owned?`<button onclick="wearFrame('${f.id}')">Ponérmelo</button>`:`<button class="gold" onclick="buyFrame('${f.id}')">Comprar</button>`}</div>`}).join('')}</div>`;
}
function wearFrame(id){me.frame=id;save();toast('Marco puesto ✨');render()}
function buyFrame(id){const f=FRAMES.find(x=>x.id===id);if((me.coins||0)<f.price)return toast(`Te faltan monedas: cuesta ${f.price} 🪙 y tienes ${me.coins||0}`);
 me.coins-=f.price;me.owned.push('marco-'+id);me.frame=id;save();toast('¡Marco comprado y puesto! '+f.icon);render()}
function vShop(){
 if(!me)return loginPrompt('comprar con monedas');
 return `<button class="back-arrow" onclick="go('account')">←</button>
 <section class="hero"><h2>🛍️ Tienda de monedas</h2><p>Tienes <b>${me.coins||0} 🪙</b>. Las monedas se ganan gratis en la app y leer siempre es gratis.</p>${lunaSvg('hero-luna')}</section>
 ${frameShopHtml()}
 <h3 style="margin-top:1.2rem">Nombre, banner, burbujas y más</h3>
 ${SHOP.map(i=>`<div class="card row"><div class="avatar-wrap"><div class="avatar" style="font-size:1.8rem">${i.icon}</div></div>
 <div class="grow"><b>${i.name}</b><div class="meta">${i.price} 🪙 · te quedarían ${(me.coins||0)-i.price} 🪙</div></div>
 ${(me.owned||[]).includes(i.id)?'<span class="tag">Tuyo ✓</span>':`<button class="gold" onclick="buy('${i.id}')">Comprar</button>`}</div>`).join('')}
 <h3>🎁 Regalos grandes</h3><div class="grid two">
 <div class="card" style="text-align:center"><div style="font-size:3rem">🐉</div><b>Dragón mágico</b><div class="meta">Para regalar en una obra · 50 🪙</div></div>
 <div class="card" style="text-align:center"><div style="font-size:3rem">🏰</div><b>Castillo de cuento</b><div class="meta">Para regalar en una obra · 80 🪙</div></div></div>`;
}
function buy(id){
 const item=SHOP.find(i=>i.id===id);
 if((me.coins||0)<item.price)return toast(`Te faltan monedas: cuesta ${item.price} 🪙 y tienes ${me.coins||0}`);
 me.coins-=item.price;me.owned.push(id);
 if(item.kind==='name')me.nameStyle=id.replace('nombre-','');
 if(item.kind==='banner')me.banner=id.replace('banner-','');
 if(item.kind==='look'){me.look.outfitStyle=id==='look-bruja'?'bruja':id==='look-gamer'?'gamer':'vestido';me.look.accessory=id==='look-bruja'?'sombrero':id==='look-gamer'?'audifonos':'corona'}
 save();toast('¡Comprado! '+item.icon);render();
}
function giftMenu(kind,id){
 if(needLogin())return;
 const gifts=[['🌸','Flor',10],['🍰','Pastel',20],['🐉','Dragón mágico',50],['🏰','Castillo de cuento',80]];
 document.getElementById('modal').innerHTML=`<div class="sheet"><h3>🎁 Regalos para esta obra</h3><p class="small">Tienes ${me.coins||0} 🪙</p>
 <div class="grid two">${gifts.map(([ic,name,price])=>`<button class="card" style="margin:0" onclick="sendGift('${kind}','${id}','${ic}','${name}',${price})"><span style="font-size:2.6rem">${ic}</span><br><b>${name}</b><br><span class="meta">${price} 🪙</span></button>`).join('')}</div>
 <button class="ghost" style="width:100%;margin-top:.8rem" onclick="closeModal()">Cerrar</button></div>`;
}
function sendGift(kind,id,icon,name,price){
 if((me.coins||0)<price)return toast('No te alcanzan las monedas 🥹 Haz check-in diario');
 me.coins-=price;const w=getWork(kind,id);w.gifts=(w.gifts||0)+1;
 notify(w.author,'regalos',`🎁 ${me.name} te regaló ${icon} ${name} en “${w.title}”`,{kind,id});save();
 document.getElementById('modal').innerHTML=`<div class="sheet" style="text-align:center"><div class="gift-anim">${icon}</div><h3>¡Regalo enviado!</h3><p class="small">${name} para “${esc(w.title)}”</p>
 <button class="primary" onclick="closeModal();render()">Seguir leyendo</button></div>`;
}
/* Stickers dibujados: avatar, Luna, gatitos y más, con texto legible */
function stickerArt(kind,expr){
 const art={'luna-fiesta':'/art/sticker-luna-fiesta.webp','luna-gatitos':'/art/sticker-luna-gatitos.webp',gatitos:'/art/sticker-gatitos.webp',parejita:'/art/sticker-parejita.webp',chica:'/art/sticker-chica.webp',horoscopo:'/art/sticker-horoscopo.webp',apoya:'/art/sticker-apoya.webp',avatar:(me&&me.photo)?me.photo:avatarImg(me&&me.look)};
 const tilt=expr==='rie'?'transform:rotate(-4deg)':expr==='ama'||expr==='corazon'?'transform:scale(1.06)':expr==='sorprende'?'transform:rotate(4deg) scale(1.04)':'';
 return `<img src="${art[kind]||art.gatitos}" alt="Sticker" style="${tilt}" loading="lazy">`;
}
function stickerSentHtml(packId,expr){
 const pack=STICKER_PACKS.find(p=>p.id===packId)||STICKER_PACKS[1];
 const item=pack.items.find(i=>i[0]===expr)||pack.items[0];
 return `<span class="sticker-sent">${stickerArt(packId,item[0])}<b>${esc(item[1])}</b></span>`;
}
let stickerTab='avatar';
function stickerPicker(cb){
 window._stickerCb=cb;
 const myPacks=STICKER_PACKS.filter(p=>p.price===0||(me?.stickerPacks||[]).includes(p.id));
 if(!myPacks.some(p=>p.id===stickerTab))stickerTab=myPacks[0].id;
 const pack=myPacks.find(p=>p.id===stickerTab);
 document.getElementById('modal').innerHTML=`<div class="sheet">
 <div class="quick-reactions">${['❤️','😂','🥹','😲','🔥','👏','💗'].map(e=>`<button onclick="closeModal();window._stickerCb('${e}')">${e}</button>`).join('')}</div>
 <h3>🦄 Stickers · ${esc(pack.name)}</h3>
 <div class="sticker-grid">${pack.items.map(([expr,label])=>`<button class="sticker-btn" onclick="closeModal();window._stickerCb('[sticker:${pack.id}:${expr}]')">${stickerArt(pack.id,expr)}<b>${esc(label)}</b></button>`).join('')}</div>
 <div class="dots-pages">● <b>●</b> ●</div>
 <div class="tabs">${myPacks.map(p=>`<button class="${p.id===stickerTab?'on':''}" onclick="stickerTab='${p.id}';stickerPicker(window._stickerCb)">${esc(p.name)}</button>`).join('')}
 <button onclick="closeModal();go('stickers')">＋ Paquetes</button></div>
 <button class="ghost" style="width:100%" onclick="closeModal()">Cerrar</button></div>`;
}
function closeModal(){document.getElementById('modal').innerHTML=''}
function vStickers(){
 if(!me)return loginPrompt('ver tus stickers');
 return `<button class="back-arrow" onclick="go('account')">←</button><h2>🦄 Stickers</h2>
 <section class="hero"><h2>Mis stickers</h2><p>Puedes usar los stickers al dejar comentarios, mensajes y en la comunidad.</p>${lunaSvg('hero-luna')}</section>
 <div class="pack-grid">${STICKER_PACKS.map(p=>{const owned=p.price===0||(me.stickerPacks||[]).includes(p.id);
 return `<div class="pack-card"><span class="pack-count">${p.items.length}</span>${stickerArt(p.id,p.items[0][0])}
 <b style="display:block;margin:.4rem 0">${esc(p.name)}</b><div class="meta">${p.price?p.price+' 🪙':'Gratis'}</div>
 ${owned?'<span class="tag gold">Agregado ✓</span>':`<button class="gold" onclick="buyStickerPack('${p.id}')">Agregar</button>`}</div>`}).join('')}</div>`;
}
function buyStickerPack(id){const p=STICKER_PACKS.find(x=>x.id===id);if((me.coins||0)<p.price)return toast(`Te faltan monedas: cuesta ${p.price} 🪙 y tienes ${me.coins||0}`);
 me.coins-=p.price;me.stickerPacks=me.stickerPacks||[];me.stickerPacks.push(id);save();toast('Paquete agregado 🦄 Ya sale al comentar');render()}
function vSupport(){
 if(!me)return loginPrompt('escribir a soporte');
 if(isCreator())return `<button class="back-arrow" onclick="go('account')">←</button><h2>💌 Soporte · tu bandeja</h2>
 <p class="small">Solo tú ves todos los mensajes. Cada usuaria ve solo su conversación.</p>
 ${S.support.slice().reverse().map(m=>`<div class="card"><div class="row">${avatarHtml(user(m.from))}<div class="grow"><b>${nameHtml(m.from)}</b><div class="meta">@${esc(m.from)} · ${m.status}</div></div>
 ${m.status==='pendiente'?'<span class="badge">Nuevo</span>':''}</div><p style="margin:.6rem 0;line-height:1.5">${esc(m.text)}</p>
 ${m.reply?`<p class="small">Tu respuesta: ${esc(m.reply)}</p>`:`<div class="row"><input id="rep-${m.id}" placeholder="Responder…" style="flex:1;margin:0"><button class="primary" onclick="replySupport('${m.id}')">Responder</button></div>`}</div>`).join('')||'<div class="empty"><span class="big-ic">💌</span>Sin mensajes de soporte</div>'}`;
 const mine=S.support.filter(m=>m.from===me.username);
 const html=`<button class="back-arrow" onclick="go('account')">←</button><h2>💌 Ayuda y soporte</h2>
 <div class="card"><p class="small">Escríbele a la creadora si algo no te funciona. Ella te responde aquí.</p>
 <textarea id="supText" rows="3" placeholder="Hola, no me funciona…"></textarea>
 <button class="primary" onclick="sendSupport()">Enviar a la creadora</button></div>
 ${mine.slice().reverse().map(m=>`<div class="card"><p>${esc(m.text)}</p>
 ${m.reply?`<p class="small" style="margin-top:.5rem">👑 Respuesta de la creadora: ${esc(m.reply)}</p>`:'<p class="small" style="margin-top:.5rem">Pendiente de respuesta…</p>'}</div>`).join('')}`;
 setTimeout(()=>{let changed=false;S.support.forEach(m=>{if(m.from===me.username&&m.reply&&!m.seenReply){m.seenReply=true;changed=true}});if(changed)save()},500);
 return html;
}
function vPanel(){
 if(!isCreator())return '<div class="empty"><span class="big-ic">👑</span>Solo la creadora maneja la app.</div>';
 const reports=[...S.stories.filter(s=>s.reported).map(s=>({t:'Obra: '+s.title})),...S.manhwas.filter(m=>m.reported).map(m=>({t:'Manhwa: '+m.title})),
  ...S.posts.filter(p=>p.reported).map(p=>({t:'Publicación de @'+p.author})),...S.comments.filter(c=>c.reported).map(c=>({t:'Comentario de @'+c.author})),
  ...S.users.filter(u=>u.reported).map(u=>({t:'Usuaria @'+u.username}))];
 const top=[...S.stories].sort((a,b)=>(b.views||0)-(a.views||0)).slice(0,5);
 return `<button class="back-arrow" onclick="go('account')">←</button><h2>👑 Panel de creadora</h2>
 <div class="stat-row"><div class="stat"><b>${S.users.length}</b><span class="meta">Cuentas</span></div>
 <div class="stat"><b>${S.stories.length}</b><span class="meta">Obras</span></div>
 <div class="stat"><b>${S.manhwas.length}</b><span class="meta">Manhwas</span></div></div>
 <div class="card">
 <div class="kv"><span>Capítulos chat</span><b>${S.stories.reduce((a,s)=>a+s.chapters.length,0)}</b></div>
 <div class="kv"><span>Comentarios</span><b>${S.comments.length}</b></div>
 <div class="kv"><span>Me gusta</span><b>${S.stories.reduce((a,s)=>a+(s.likes||[]).length,0)}</b></div>
 <div class="kv"><span>Regalos</span><b>${S.stories.reduce((a,s)=>a+(s.gifts||0),0)+S.manhwas.reduce((a,m)=>a+(m.gifts||0),0)}</b></div>
 <div class="kv"><span>💌 Soporte pendiente</span><b>${unreadSupport()}</b></div>
 <div class="kv"><span>🚩 Reportes</span><b>${reports.length}</b></div></div>
 <div class="card"><h3>Obras más leídas</h3>${top.map((s,i)=>`<div class="rank-row"><span class="rank-num">${i+1}</span><div class="grow"><b>${esc(s.title)}</b><div class="meta">${nameHtml(s.author)}</div></div><span class="meta">👀 ${s.views||0}</span></div>`).join('')}</div>
 <div class="card"><h3>🚩 Reportes por revisar</h3>${reports.map(r=>`<div class="kv"><span>${esc(r.t)}</span><button onclick="toast('Revisado ✓')">Revisar</button></div>`).join('')||'<p class="small">Sin reportes. Todo tranquilo 🐱</p>'}</div>
 <div class="card"><h3>📣 Novedades para todas</h3><input id="newsText" placeholder="Nueva función o aviso…">
 <button class="gold" onclick="publishNews()">Publicar novedad</button>
 <h3 style="margin-top:1rem">✍️ Autoras con contrato (a futuro)</h3><p class="small">Cuando la app gane, las autoras con contrato recibirán según el rating y votos de sus obras.</p>
 ${S.users.filter(u=>S.stories.some(s=>s.author===u.username)).map(u=>`<div class="kv"><span>${nameHtml(u)} <span class="meta">@${esc(u.username)} · votos ${S.stories.filter(s=>s.author===u.username).reduce((a,s)=>a+(s.votes||0),0)}</span></span>
 <button onclick="toggleContract('${u.username}')">${u.contract?'Con contrato ✓':'Marcar contrato'}</button></div>`).join('')||'<p class="small">Aún no hay autoras con obras.</p>'}</div>
 <div class="row"><button class="gold" onclick="go('support')">💌 Ver soporte</button><button onclick="go('uploadManhwa')">⬆️ Subir manhwa</button>
 <button onclick="go('community')">🏆 Crear concurso</button></div>`;
}
function toggleContract(username){const u=user(username);u.contract=!u.contract;save();render()}
function publishNews(){const text=document.getElementById('newsText').value.trim();if(!text)return;
 S.users.filter(u=>u.username!==CREATOR).forEach(u=>notify(u.username,'novedades','📣 '+text));save();toast('Novedad enviada a todas 📣');render()}
function vSettings(){
 const rs=me?.reading||{brightness:1,font:16,bg:'normal',speed:1};
 return `<button class="back-arrow" onclick="go('account')" aria-label="Salir de Ajustes">←</button><h2>⚙️ Ajustes</h2>
 ${me?`<section class="card profile-photo-card"><div class="profile-photo-grid">
 <div class="profile-photo-side">${avatarHtml(me,'big')}
 <label class="camera-btn" aria-label="Elegir foto de perfil">📷<input type="file" accept="image/*" hidden onchange="profilePhoto(this,'photo')"></label>
 <label class="banner-btn">🖼️ Banner<input type="file" accept="image/*" hidden onchange="profilePhoto(this,'bannerImg')"></label></div>
 <div class="grow"><h3>Tu foto de perfil 📸</h3>
 <p class="small">Toca la camarita y elige una foto de tu galería para tu circulito. Arriba en tu banner se ve tu avatar vestible de cuerpo completo.</p>
 <div class="profile-photo-actions">${me.photo?'<button class="danger" onclick="me.photo=null;save();render()">🗑️ Quitar foto de perfil</button>':''}
 ${me.bannerImg?'<button class="danger" onclick="me.bannerImg=null;save();render()">🗑️ Quitar banner</button>':''}</div></div></div>
 <label style="margin-top:.8rem;display:block">Tu nombre</label><input id="setName" value="${esc(me.name)}">
 <label>Tu bio</label><textarea id="setBio" rows="2" placeholder="Cuéntanos de ti…">${esc(me.bio||'')}</textarea>
 <button class="primary" onclick="saveProfile()">Guardar perfil</button></section>
 <section class="card avatar-picker-card"><h3 style="text-align:center">Elige tu avatar</h3>
 <div class="avatar-grid">${AVATARS.map((a,i)=>`<button class="avatar-pick ${me.look&&me.look.avatarId===a.id?'on':''}" onclick="pickAvatar(${i})" aria-label="${a.label}"><img src="/art/avatars/${a.id}.webp" alt="${a.label}" loading="lazy"><span>${a.label}</span></button>`).join('')}</div>
 <button class="dice-btn" onclick="randomAvatar()" aria-label="Avatar sorpresa">🎲</button>
 <div class="avatar-preview"><img src="${avatarImg(me.look)}" alt="Tu avatar"><span>${(AVATARS.find(a=>a.id===(me.look&&me.look.avatarId))||{}).label||'Tu avatar'}</span></div>
 <button class="primary" style="width:100%;margin-top:.7rem" onclick="dressMe()">👗 Vestir mi avatar · cambiar ropita</button></section>`:''}
 <section class="card"><h3>Ajustes de lectura 🌙</h3>
 <label>Brillo · ${Math.round(rs.brightness*100)}%</label><input type="range" min="0.6" max="1.3" step="0.05" value="${rs.brightness}" onchange="setReading('brightness',Number(this.value))">
 <label>Tamaño de letra · ${rs.font}px</label><input type="range" min="14" max="22" step="1" value="${rs.font}" onchange="setReading('font',Number(this.value))">
 <label>Fondo de lectura</label><select onchange="setReading('bg',this.value)">
 ${[['normal','Normal morado'],['noche','Noche'],['sepia','Sepia'],['negro','Negro']].map(([v,l])=>`<option value="${v}" ${rs.bg===v?'selected':''}>${l}</option>`).join('')}</select>
 <label>Velocidad de voz alta</label><select onchange="setReading('speed',Number(this.value))">
 ${[[0.8,'Lenta'],[1,'Normal'],[1.25,'Rápida']].map(([v,l])=>`<option value="${v}" ${rs.speed===v?'selected':''}>${l}</option>`).join('')}</select></section>
 <section class="card"><h3>🔑 Recuperar contraseña</h3><p class="small">Crea un código de recuperación, apúntalo y guárdalo. Se muestra una sola vez.</p>
 <button onclick="recoveryCode()">Crear mi código</button><p id="recoveryOut" class="small" style="margin-top:.5rem"></p></section>
 <section class="card"><h3>🚫 Bloqueadas</h3>${(me?.blocked||[]).map(u=>`<div class="kv"><span>@${esc(u)}</span><button onclick="toggleBlock('${u}')">Desbloquear</button></div>`).join('')||'<p class="small">No has bloqueado a nadie.</p>'}</section>
 <section class="card"><h3>📜 Términos y privacidad</h3><p class="small">NekoChat es para leer y crear cuentitos en chat. Cada cuenta es privada y separada. La sección +18 es solo para mayores de edad. Puedes reportar y bloquear. Las monedas se ganan gratis dentro de la app; leer es gratis y no hay planes de paga. Sube solo obras tuyas o con permiso. A futuro, las autoras con contrato podrían recibir ganancias según el rating y votos de sus obras.</p>
 <button class="ghost" style="margin-top:.6rem" onclick="showTutorial(true)">🐱 Ver tutorial de Luna</button></section>
 ${me?`<div class="logout-zone"><button class="primary" style="width:100%;padding:1rem" onclick="confirmLogout()">Cerrar sesión de @${esc(me.username)}</button></div>`:''}`;
}
async function profilePhoto(input,field){const f=input.files[0];if(!f)return;me[field]=await fileToDataUrl(f,field==='photo'?900:1000,.85);save();toast(field==='photo'?'Foto puesta en tu circulito 📸':'Banner puesto 🖼️');render()}
function saveProfile(){me.name=document.getElementById('setName').value.trim()||me.name;me.bio=document.getElementById('setBio').value.trim();save();toast('Perfil guardado ✓');render()}
function pickAvatar(i){me.look=lookOfAvatar(AVATARS[i]);save();render();toast('Avatar puesto ✨')}
function randomAvatar(){me.look=lookOfAvatar(AVATARS[Math.floor(Math.random()*AVATARS.length)]);save();render();toast('Avatar sorpresa 🎲')}
function setReading(key,value){if(!me)return;me.reading=me.reading||{};me.reading[key]=value;save();render()}
async function recoveryCode(){const code=Math.random().toString(36).slice(2,8).toUpperCase();me.recovery=await hash(code);save();
 document.getElementById('recoveryOut').innerHTML=`Tu código es <b style="color:var(--gold);font-size:1.2rem">${code}</b>. Apúntalo, se muestra una sola vez.`}
function confirmLogout(){
 document.getElementById('modal').innerHTML=`<div class="sheet" style="text-align:center"><h3>¿Cerrar sesión de @${esc(me.username)}?</h3>
 <p class="small">Tu cuenta y tus obras se quedan guardadas.</p><div class="row" style="justify-content:center;margin-top:1rem">
 <button class="ghost" onclick="closeModal()">Cancelar</button><button class="primary" onclick="closeModal();logout()">Sí, cerrar sesión</button></div></div>`;
}
/* Vestidor chibi */
let dressTarget=null;
function dressMe(){dressTarget={type:'me'};renderDress()}
function dressCharacter(i){dressTarget={type:'char',i};renderDress()}
function dressLook(){return dressTarget.type==='me'?me.look:draft.characters[dressTarget.i].look}
function renderDress(){
 const look=dressLook();
 const tags=[...new Set(AVATARS.map(a=>a.tag))];
 document.getElementById('modal').innerHTML=`<div class="sheet"><div class="row"><h3 class="grow">👗 Vestidor chibi</h3><button class="icon-btn" onclick="closeModal();render()">✕</button></div>
 <div class="avatar-preview dress-preview"><img src="${avatarImg(look)}" alt="Tu avatar"><span>${(AVATARS.find(a=>a.id===look.avatarId)||{}).label||'Tu look'}</span></div>
 <p class="small" style="text-align:center">Elige la ropita y el look que quieras ponerte.</p>
 ${tags.map(t=>`<h3>${t}</h3><div class="avatar-grid dress-avatars">${AVATARS.filter(a=>a.tag===t).map(a=>`<button class="avatar-pick ${look.avatarId===a.id?'on':''}" onclick="setDressAvatar('${a.id}')"><img src="/art/avatars/${a.id}.webp" alt="${a.label}" loading="lazy"><span>${a.label}</span></button>`).join('')}</div>`).join('')}
 <button class="primary" style="width:100%;margin-top:1rem" onclick="closeModal();render();toast('Look guardado ✨')">Listo, así me gusta</button></div>`;
}
function setDressAvatar(id){const a=AVATARS.find(x=>x.id===id);if(!a)return;Object.assign(dressLook(),lookOfAvatar(a));if(dressTarget.type==='me')save();else draftDirty();renderDress()}
/* ---------- Acciones ---------- */
async function register(){
 const name=document.getElementById('acName').value.trim();
 const username=document.getElementById('acUser').value.trim().toLowerCase().replace(/[^a-z0-9_]/g,'');
 const pass=document.getElementById('acPass').value;
 if(!name||!username||pass.length<4)return toast('Pon tu nombre, @usuario y una contraseña de 4 o más 🥹');
 if(username==='nekochat')return toast('Ese usuario es la cuenta oficial 🐱');
 const existing=user(username);
 if(existing&&existing.pass)return toast('Ese @usuario ya existe, entra con tu contraseña');
 const hashed=await hash(pass);
 if(existing){existing.name=name;existing.pass=hashed;me=existing}
 else{me={id:uid(),name,username,pass:hashed,coins:50,points:0,coupons:0,following:[],owned:[],favorites:[],progress:{},blocked:[],stickerPacks:['avatar','gatitos','apoya'],look:defaultLook(),frame:'escritora',reading:{brightness:1,font:16,bg:'normal',speed:1},streakDays:[]};S.users.push(me)}
 normalize();localStorage.setItem('nekochat-me',me.username);save();
 toast('¡Bienvenida a NekoChat, '+name+'! 🥳');go('discover');showTutorial();
}
async function login(){
 const username=document.getElementById('liUser').value.trim().toLowerCase();
 const pass=document.getElementById('liPass').value;
 const u=user(username);
 if(!u||!u.pass||u.pass!==await hash(pass))return toast('Usuario o contraseña no coinciden 🥹');
 me=u;normalize();localStorage.setItem('nekochat-me',me.username);
 toast('Hola de nuevo, '+me.name+' 🐱');go('discover');
 if(unreadSupport())setTimeout(()=>toast(isCreator()?'💌 Tienes mensajes de soporte sin responder':'💌 La creadora te respondió en soporte'),700);
}
function logout(){me=null;draft=null;localStorage.removeItem('nekochat-me');go('account');toast('Sesión cerrada. Tu cuenta se queda guardada 🐱')}
function toggleFollow(username){
 if(needLogin())return;if(me.username===username)return;
 me.following=me.following||[];const i=me.following.indexOf(username);
 if(i>=0)me.following.splice(i,1);else{me.following.push(username);notify(username,'seguidoras',`💗 ${me.name} empezó a seguirte`);toast('Ahora sigues a @'+username+' 💗')}
 save();render();
}
function toggleLike(kind,id){if(needLogin())return;const w=getWork(kind,id);w.likes=w.likes||[];const i=w.likes.indexOf(me.username);
 if(i>=0)w.likes.splice(i,1);else{w.likes.push(me.username);notify(w.author,'likes',`❤️ A ${me.name} le gustó “${w.title}”`,{kind,id})}
 save();render()}
function toggleFav(id){if(needLogin())return;me.favorites=me.favorites||[];const i=me.favorites.indexOf(id);
 if(i>=0)me.favorites.splice(i,1);else me.favorites.push(id);save();render()}
function toggleBlock(username){if(needLogin())return;me.blocked=me.blocked||[];const i=me.blocked.indexOf(username);
 if(i>=0)me.blocked.splice(i,1);else{me.blocked.push(username);toast('Bloqueada 🚫 Ya no verás su contenido')}save();render()}
function reportItem(kind,id){
 let target=null;
 if(kind==='story'||kind==='manhwa')target=getWork(kind,id);
 else if(kind==='post')target=S.posts.find(p=>p.id===id);
 else if(kind==='comment')target=S.comments.find(c=>c.id===id);
 else if(kind==='user')target=user(id);
 if(target)target.reported=true;
 if(me)notify(CREATOR,'reportes','🚩 Nuevo reporte por revisar en tu panel');
 save();toast('Gracias, la creadora lo revisará 🚩');
}
function sendComment(workId,sticker,stay){
 const text=sticker||document.getElementById('commentText')?.value.trim();if(!text)return;
 S.comments.push({id:uid(),workId,author:me.username,text,likes:[],at:Date.now()});
 me.coins=(me.coins||0)+2;me.points=(me.points||0)+1;
 const w=S.stories.find(s=>s.id===workId)||S.manhwas.find(m=>m.id===workId);
 if(w)notify(w.author,'comentarios',`💬 ${me.name} comentó en “${w.title}”`,{kind:S.stories.includes(w)?'story':'manhwa',id:workId});
 save();render();
}
function publishPost(sticker){
 const text=sticker||document.getElementById('postText')?.value.trim();if(!text)return;
 S.posts.push({id:uid(),author:me.username,text,likes:[],replies:[],at:Date.now()});
 me.points=(me.points||0)+2;save();render();
}
function likePost(id){if(needLogin())return;const p=S.posts.find(x=>x.id===id);p.likes=p.likes||[];const i=p.likes.indexOf(me.username);
 if(i>=0)p.likes.splice(i,1);else p.likes.push(me.username);save();render()}
function replyPost(id,sticker){
 const text=sticker||document.getElementById('reply-'+id)?.value.trim();if(!text)return;
 const p=S.posts.find(x=>x.id===id);p.replies=p.replies||[];p.replies.push({author:me.username,text,at:Date.now()});
 notify(p.author,'comunidad',`💬 ${me.name} te respondió en Comunidad`);save();render();
}
function createContest(){
 const title=document.getElementById('contestTitle').value.trim();if(!title)return toast('Pon el título del concurso 🏆');
 S.contests.unshift({id:uid(),title,theme:document.getElementById('contestTheme').value.trim(),prize:Number(document.getElementById('contestPrize').value)||200,entries:[],closed:false});
 S.users.filter(u=>u.username!==CREATOR).forEach(u=>notify(u.username,'concursos','🏆 Nuevo concurso: '+title));
 save();toast('Concurso creado 🏆');render();
}
function enterContest(id){
 const storyId=document.getElementById('contestStory-'+id)?.value;if(!storyId)return toast('Primero publica una obra ✍️');
 const c=S.contests.find(x=>x.id===id);
 if(c.entries.some(e=>e.storyId===storyId))return toast('Esa obra ya está inscrita 🏆');
 c.entries.push({storyId,votes:[]});save();toast('Obra inscrita 🏆 ¡Suerte!');render();
}
function voteContest(id,storyId){
 const c=S.contests.find(x=>x.id===id);const e=c.entries.find(x=>x.storyId===storyId);
 if(e.votes.includes(me.username))return toast('Ya votaste por esa obra 🗳️');
 e.votes.push(me.username);save();render();
}
function closeContest(id){
 const c=S.contests.find(x=>x.id===id);c.closed=true;
 const winner=c.entries.slice().sort((a,b)=>b.votes.length-a.votes.length)[0];
 if(winner){const s=S.stories.find(x=>x.id===winner.storyId);const author=user(s.author);
  if(author)author.coins=(author.coins||0)+c.prize;c.winner=s.title;
  notify(s.author,'concursos',`🏆 ¡Ganaste el concurso “${c.title}”! +${c.prize} 🪙`)}
 save();toast('Concurso cerrado 🏆');render();
}
function openDm(username){if(needLogin())return;go('dm',{username})}
function sendDm(username,sticker){
 const text=sticker||document.getElementById('dmText')?.value.trim();if(!text)return;
 S.dms.push({id:uid(),from:me.username,to:username,text,at:Date.now()});
 notify(username,'mensajes',`💬 ${me.name} te mandó un mensaje`);save();render();
}
function checkin(){
 const today=todayKey();
 if(me.lastCheckin===today)return toast('Ya hiciste check-in hoy 🐱 Vuelve mañana');
 me.lastCheckin=today;me.coins=(me.coins||0)+20;me.points=(me.points||0)+5;save();
 toast('+20 🪙 ¡Check-in hecho!');render();
}
function sendSupport(){
 const text=document.getElementById('supText').value.trim();if(!text)return;
 S.support.push({id:uid(),from:me.username,text,status:'pendiente',at:Date.now()});
 notify(CREATOR,'soporte',`💌 ${me.name} te escribió en soporte`);
 save();toast('Mensaje enviado a la creadora 💌');render();
}
function replySupport(id){
 const m=S.support.find(x=>x.id===id);m.reply=document.getElementById('rep-'+id).value.trim();if(!m.reply)return;
 m.status='respondido';m.seenReply=false;
 notify(m.from,'soporte','💌 La creadora te respondió en soporte');
 save();toast('Respuesta enviada 💌');render();
}
function showTutorial(force){
 if(!force&&localStorage.getItem('nekochat-tutorial'))return;
 localStorage.setItem('nekochat-tutorial','1');
 const steps=[
  ['¡Hola! Soy Luna 🐱','Te enseño NekoChat rapidito: lee cuentitos en chat y crea los tuyos.'],
  ['Descubre y lee 📚','Busca por género, sigue autoras y lee en persona o por teléfono.'],
  ['Crea tu historia ✍️','Viste a tus personajes, elige el color de cada globo y programa capítulos.'],
  ['Manhwas y comunidad 🌙','Lee manhwas bajando, comenta con stickers y entra a concursos.']];
 let i=0;
 const draw=()=>{document.getElementById('modal').innerHTML=`<div class="sheet" style="text-align:center">${lunaSvg('tutorial-luna')}
 <h3>${steps[i][0]}</h3><p class="small" style="margin:.6rem 0 1rem">${steps[i][1]}</p>
 <div class="dots-pages">${steps.map((_,j)=>j===i?'<b>●</b>':'●').join(' ')}</div>
 <div class="row" style="justify-content:center"><button class="ghost" onclick="closeModal()">Saltar</button>
 <button class="primary" onclick="${i<steps.length-1?'window._tutNext()':'closeModal()'}">${i<steps.length-1?'Siguiente →':'¡A leer! 🐱'}</button></div></div>`};
 window._tutNext=()=>{i++;draw()};draw();
}

/* ===== Vestidor y Mi cuenta como la original (video de Vanesa) ===== */
function defaultLook(){return{skin:'#ffe3c2',hair:'#ff5fa2',hairStyle:'coletas',outfit:'#a855f7',outfitStyle:'idol',accessory:'flor',eyes:'#ff5fa2',expr:'timido',room:'jardin',dressV2:true}}
const LOOK_PRESETS=[
 {id:'castana',label:'Castaña',look:{skin:'#ffe3c2',hair:'#5b3427',hairStyle:'largo',outfit:'#3f2070',outfitStyle:'urbano',accessory:'nada',eyes:'#5b3427',expr:'feliz',room:'cuarto'}},
 {id:'mono-rosa',label:'Moño rosa',look:{skin:'#ffe3c2',hair:'#2b1a24',hairStyle:'largo',outfit:'#ff5fa2',outfitStyle:'uniforme',accessory:'mono',eyes:'#4a2436',expr:'feliz',room:'escuela'}},
 {id:'gamer',label:'Gamer',look:{skin:'#ffd9b3',hair:'#2b1a24',hairStyle:'corto',outfit:'#38bdf8',outfitStyle:'gamer',accessory:'audifonos',eyes:'#4a2436',expr:'serio',room:'cuarto'}},
 {id:'rosa-idol',label:'Rosa idol',look:{skin:'#ffe3c2',hair:'#ff5fa2',hairStyle:'coletas',outfit:'#a855f7',outfitStyle:'idol',accessory:'flor',eyes:'#ff5fa2',expr:'timido',room:'jardin'}},
 {id:'gorra-verde',label:'Gorra verde',look:{skin:'#c68642',hair:'#4a2c17',hairStyle:'coletas',outfit:'#22c55e',outfitStyle:'hoodie',accessory:'gorra',eyes:'#5b3427',expr:'feliz',room:'jardin'}},
 {id:'brujita',label:'Brujita',look:{skin:'#ffe3c2',hair:'#8b5cf6',hairStyle:'largo',outfit:'#4c1d95',outfitStyle:'bruja',accessory:'sombrero',eyes:'#7c3aed',expr:'serio',room:'noche'}}];
const ROPA=[['urbano','🖤 Urbano'],['uniforme','🎒 Uniforme'],['hoodie','🧥 Hoodie'],['vestido','👗 Vestido'],['princesa','👑 Princesa'],['idol','🎤 Idol'],['bruja','🧙‍♀️ Brujita'],['gamer','🎧 Gamer'],['pijama','🌙 Pijama'],['fiesta','✨ Fiesta']];
const PELO=[['largo','Largo liso'],['ondulado','Ondulado'],['coletas','Coletas'],['trenza','Trenza'],['monoalto','Moño alto'],['bob','Bob'],['corto','Corto']];
const CARA=[['feliz','😊 Feliz'],['serio','😐 Serio'],['timido','🥹 Tímido'],['enojado','😠 Enojado'],['sorprendido','😲 Sorprendido'],['triste','😢 Triste']];
const EXTRAS=[['nada','🚫 Nada'],['gargantilla','⛓️ Gargantilla'],['mono','🎀 Moño'],['diadema','🌼 Diadema'],['lentes','👓 Lentes'],['gorra','🧢 Gorra'],['flor','🌸 Flor'],['corona','👑 Corona'],['luna','🌙 Luna'],['audifonos','🎧 Audífonos'],['sombrero','🎩 Sombrero bruja']];
const CUARTOS=[['cuarto','🛏️ Mi cuarto'],['jardin','🌸 Jardín'],['noche','🌙 Noche'],['playa','🏖️ Playa'],['escuela','🎒 Escuela'],['galaxia','🪐 Galaxia']];
const HAIR_COLORS=['#ff5fa2','#ff8fbf','#5b3427','#2b1a24','#c2410c','#f59e0b','#8b5cf6','#2563eb','#059669','#e5e7eb'];
const EYE_COLORS=['#5b3427','#2b1a24','#b45309','#38bdf8','#22c55e','#8b5cf6','#ff5fa2','#ef4444','#f59e0b','#64748b'];
const SKINS=['#fff1dd','#ffe3c2','#ffd9b3','#eab892','#c68642','#8d5524'];
function migrateLook(u){
 if(!u||!u.look||u.look.dressV2)return;
 const map={'rosa-vestido':3,'coletas-rosa':3,'cafe-uniforme':0,'chico-uniforme':2,'morada-bruja':5,'negra-gotica':5,'chico-gamer':2,'azul-corto':2,'verde-mono':4,'pelirroja':0,'dorada-fiesta':3,'luna-pijama':5};
 const p=LOOK_PRESETS[u.username===CREATOR?3:(map[u.look.avatarId]??3)];
 u.look={...defaultLook(),...p.look};
}
function roomSvg(room){
 if(room==='cuarto')return `<rect width="300" height="380" fill="#fde7f3"/><rect y="300" width="300" height="80" fill="#f3c6a5"/><rect x="18" y="36" width="86" height="104" rx="12" fill="#fff" stroke="#f9a8d4" stroke-width="6"/><circle cx="46" cy="66" r="14" fill="#ffd166"/><path d="M18 118 Q60 84 104 118 L104 140 L18 140Z" fill="#86efac"/><rect x="206" y="52" width="72" height="12" rx="6" fill="#d97706"/><circle cx="242" cy="34" r="17" fill="#f9a8d4"/><circle cx="228" cy="18" r="8" fill="#f9a8d4"/><circle cx="256" cy="18" r="8" fill="#f9a8d4"/><circle cx="236" cy="32" r="3" fill="#7f1d3a"/><circle cx="248" cy="32" r="3" fill="#7f1d3a"/><ellipse cx="150" cy="348" rx="104" ry="24" fill="#f9a8d4" opacity=".65"/>`;
 if(room==='noche')return `<rect width="300" height="380" fill="#1e1b4b"/><circle cx="248" cy="58" r="26" fill="#fef3c7"/><circle cx="236" cy="50" r="23" fill="#1e1b4b"/><g fill="#fff"><circle cx="36" cy="48" r="3"/><circle cx="86" cy="90" r="2.5"/><circle cx="200" cy="110" r="3"/><circle cx="52" cy="150" r="2.5"/><circle cx="268" cy="150" r="2.5"/></g><path d="M0 318 Q80 282 160 312 Q240 340 300 310 L300 380 L0 380Z" fill="#312e81"/><g fill="#ff8fbf"><circle cx="44" cy="336" r="5"/><circle cx="252" cy="342" r="5"/></g>`;
 if(room==='playa')return `<rect width="300" height="380" fill="#bae6fd"/><circle cx="252" cy="52" r="27" fill="#ffd166"/><rect y="196" width="300" height="86" fill="#38bdf8"/><path d="M0 214 Q40 202 80 214 T160 214 T240 214 T320 214" stroke="#fff" stroke-width="6" fill="none"/><path d="M0 282 Q150 258 300 282 L300 380 L0 380Z" fill="#fde68a"/><path d="M28 300 Q22 210 52 160" stroke="#92400e" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M52 160 Q16 128 -8 146 M52 160 Q60 118 96 112 M52 160 Q92 140 112 162" stroke="#22c55e" stroke-width="13" fill="none" stroke-linecap="round"/>`;
 if(room==='escuela')return `<rect width="300" height="380" fill="#fef3c7"/><rect x="16" y="42" width="118" height="96" rx="8" fill="#166534" stroke="#92400e" stroke-width="7"/><path d="M34 76 Q58 64 82 76 M34 104 Q58 92 82 104" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="204" y="42" width="78" height="104" rx="8" fill="#bae6fd" stroke="#fff" stroke-width="6"/><circle cx="258" cy="72" r="15" fill="#ffd166"/><circle cx="150" cy="40" r="17" fill="#fff" stroke="#d97706" stroke-width="5"/><path d="M150 40 L150 29 M150 40 L159 45" stroke="#7f1d3a" stroke-width="4" stroke-linecap="round"/><rect y="306" width="300" height="74" fill="#d6a05a"/><rect x="18" y="272" width="86" height="14" rx="6" fill="#b45309"/><rect x="202" y="272" width="86" height="14" rx="6" fill="#b45309"/>`;
 if(room==='galaxia')return `<rect width="300" height="380" fill="#2e1065"/><g fill="#fff"><circle cx="36" cy="52" r="3"/><circle cx="96" cy="34" r="2.5"/><circle cx="210" cy="76" r="3"/><circle cx="264" cy="150" r="2.5"/><circle cx="48" cy="168" r="2.5"/></g><circle cx="248" cy="66" r="27" fill="#c084fc"/><ellipse cx="248" cy="72" rx="48" ry="13" fill="none" stroke="#ffd166" stroke-width="7" transform="rotate(-14 248 72)"/><path d="M0 330 Q150 296 300 330 L300 380 L0 380Z" fill="#4c1d95"/>`;
 return `<rect width="300" height="380" fill="#bfe6ff"/><circle cx="252" cy="54" r="28" fill="#ffd166"/><ellipse cx="66" cy="62" rx="42" ry="22" fill="#fff" opacity=".9"/><rect x="34" y="150" width="15" height="150" rx="7" fill="#92400e"/><circle cx="42" cy="126" r="48" fill="#f9a8d4"/><circle cx="82" cy="150" r="34" fill="#fbcfe8"/><path d="M0 302 Q150 278 300 302 L300 380 L0 380Z" fill="#7ed37e"/><g><circle cx="36" cy="338" r="6" fill="#ff5fa2"/><circle cx="262" cy="346" r="6" fill="#ffd166"/><circle cx="226" cy="326" r="5" fill="#fff"/></g>`;
}
function chibiInner(look={}){
 const l={...defaultLook(),...look},H=l.hair,S=l.skin;
 const hairBack=l.hairStyle==='corto'?`<path d="M92 118 Q86 34 150 30 Q214 34 208 118 L192 122 Q198 66 150 62 Q102 66 108 122Z" fill="${H}"/>`
  :l.hairStyle==='bob'?`<path d="M88 176 Q80 36 150 30 Q220 36 212 176 L186 176 Q196 92 178 66 Q150 52 122 66 Q104 92 114 176Z" fill="${H}"/>`
  :l.hairStyle==='coletas'?`<ellipse cx="82" cy="168" rx="27" ry="86" fill="${H}"/><ellipse cx="218" cy="168" rx="27" ry="86" fill="${H}"/><path d="M90 118 Q88 32 150 30 Q212 32 210 118 Q188 64 150 62 Q112 64 90 118Z" fill="${H}"/><circle cx="92" cy="76" r="11" fill="#a855f7"/><circle cx="208" cy="76" r="11" fill="#a855f7"/>`
  :l.hairStyle==='monoalto'?`<circle cx="150" cy="34" r="30" fill="${H}"/><path d="M90 118 Q88 42 150 40 Q212 42 210 118 Q188 68 150 66 Q112 68 90 118Z" fill="${H}"/>`
  :l.hairStyle==='trenza'?`<path d="M88 210 Q80 36 150 30 Q220 36 212 150 L196 150 Q200 82 178 64 Q150 52 122 64 Q100 84 104 210Z" fill="${H}"/><g fill="${H}"><ellipse cx="208" cy="178" rx="19" ry="26"/><ellipse cx="198" cy="222" rx="17" ry="24"/><ellipse cx="208" cy="264" rx="15" ry="22"/></g><circle cx="204" cy="292" r="9" fill="#ff5fa2"/>`
  :l.hairStyle==='ondulado'?`<path d="M84 252 Q66 200 84 158 Q66 110 88 70 Q104 30 150 30 Q196 30 212 70 Q234 110 216 158 Q234 200 216 252 L188 252 Q202 160 186 84 Q150 60 114 84 Q98 160 112 252Z" fill="${H}"/>`
  :`<path d="M86 258 Q78 36 150 30 Q222 36 214 258 L186 258 Q198 120 180 70 Q150 54 120 70 Q102 120 114 258Z" fill="${H}"/>`;
 const skirt=['uniforme','vestido','princesa','idol','bruja','fiesta'].includes(l.outfitStyle);
 const legs=skirt?`<rect x="122" y="282" width="20" height="58" rx="9" fill="${S}"/><rect x="158" y="282" width="20" height="58" rx="9" fill="${S}"/><rect x="120" y="322" width="24" height="16" rx="6" fill="#fff"/><rect x="156" y="322" width="24" height="16" rx="6" fill="#fff"/><ellipse cx="130" cy="350" rx="21" ry="11" fill="#3b214f"/><ellipse cx="170" cy="350" rx="21" ry="11" fill="#3b214f"/>`
  :`<path d="M116 258 L142 258 L140 338 L114 338Z" fill="${l.outfitStyle==='pijama'?'#c4b5fd':'#334155'}"/><path d="M158 258 L184 258 L186 338 L160 338Z" fill="${l.outfitStyle==='pijama'?'#c4b5fd':'#334155'}"/><ellipse cx="126" cy="350" rx="23" ry="11" fill="#fff"/><ellipse cx="174" cy="350" rx="23" ry="11" fill="#fff"/>`;
 const torso={
  urbano:`<path d="M104 196 Q150 178 196 196 L204 272 L96 272Z" fill="#ff8fbf"/><path d="M128 190 L172 190 L176 272 L124 272Z" fill="#fff"/><path d="M104 196 L128 190 L124 272 L96 272Z M196 196 L172 190 L176 272 L204 272Z" fill="#db2777"/>`,
  uniforme:`<path d="M104 196 Q150 178 196 196 L200 252 L100 252Z" fill="#ff5fa2"/><path d="M132 188 L150 208 L168 188 L160 182 L140 182Z" fill="#fff"/><path d="M146 200 h8 l-2 34 h-4Z" fill="#a21caf"/><rect x="172" y="216" width="17" height="13" rx="3" fill="#ffd166"/><path d="M100 252 L200 252 L216 300 L84 300Z" fill="#1e2a4a"/>`,
  hoodie:`<path d="M102 198 Q150 176 198 198 L204 276 L96 276Z" fill="#a855f7"/><path d="M122 184 Q150 204 178 184 L172 168 Q150 182 128 168Z" fill="#7c3aed"/><rect x="124" y="238" width="52" height="30" rx="10" fill="#9333ea"/><path d="M138 202 v22 M162 202 v22" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  vestido:`<path d="M110 194 Q150 180 190 194 L222 302 Q150 322 78 302Z" fill="#ff8fbf"/><path d="M110 194 Q150 216 190 194 L184 178 Q150 192 116 178Z" fill="#fff"/><path d="M92 282 Q150 300 208 282 L216 302 Q150 322 84 302Z" fill="#ff5fa2"/><circle cx="150" cy="238" r="10" fill="#ffd166"/>`,
  princesa:`<path d="M112 194 Q150 180 188 194 L232 316 Q150 338 68 316Z" fill="#fbcfe8"/><path d="M112 194 Q150 220 188 194 L206 316 Q150 330 94 316Z" fill="#ff8fbf" opacity=".75"/><path d="M112 194 Q150 216 188 194 L182 176 Q150 192 118 176Z" fill="#fff"/><g fill="#ffd166"><path d="M118 262 l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z"/><path d="M176 286 l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z"/></g>`,
  idol:`<path d="M108 194 Q150 180 192 194 L218 300 Q150 318 82 300Z" fill="#a855f7"/><path d="M108 194 Q150 214 192 194 L186 176 Q150 190 114 176Z" fill="#c084fc"/><rect x="104" y="244" width="92" height="20" rx="9" fill="#fff"/><circle cx="150" cy="254" r="9" fill="#ffd166"/><path d="M150 206 l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="#ffd166"/><path d="M90 286 Q150 302 210 286 L214 300 Q150 316 86 300Z" fill="#fff"/>`,
  bruja:`<path d="M108 194 Q150 180 192 194 L220 304 Q150 322 80 304Z" fill="#4c1d95"/><path d="M150 210 l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="#ffd166"/><path d="M92 288 Q150 304 208 288 L214 304 Q150 320 86 304Z" fill="#312e81"/>`,
  gamer:`<path d="M102 198 Q150 176 198 198 L204 276 L96 276Z" fill="#38bdf8"/><rect x="118" y="222" width="64" height="38" rx="12" fill="#111827"/><circle cx="134" cy="241" r="6" fill="#5eead4"/><circle cx="166" cy="241" r="6" fill="#ff5fa2"/><path d="M126 198 v18 M174 198 v18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  pijama:`<path d="M104 196 Q150 178 196 196 L202 282 L98 282Z" fill="#c4b5fd"/><path d="M164 214 a20 20 0 1 0 10 26 a24 24 0 0 1 -10 -26" fill="#ffd166"/><g fill="#fff"><circle cx="124" cy="228" r="4"/><circle cx="138" cy="258" r="3.5"/><circle cx="178" cy="262" r="4"/></g>`,
  fiesta:`<path d="M110 194 Q150 180 190 194 L224 306 Q150 326 76 306Z" fill="#f59e0b"/><path d="M110 194 Q150 216 190 194 L184 176 Q150 192 116 176Z" fill="#fef3c7"/><g fill="#fff7cc"><circle cx="122" cy="246" r="5"/><circle cx="160" cy="272" r="6"/><circle cx="186" cy="238" r="4"/></g>`}[l.outfitStyle]||'';
 const brows=l.expr==='enojado'?'<path d="M104 104 L132 114 M196 104 L168 114" stroke="#3b214f" stroke-width="6" stroke-linecap="round"/>':l.expr==='triste'?'<path d="M106 108 L132 100 M194 108 L168 100" stroke="#3b214f" stroke-width="5" stroke-linecap="round"/>':'<path d="M106 102 Q119 95 132 102 M168 102 Q181 95 194 102" stroke="#3b214f" stroke-width="5" fill="none" stroke-linecap="round"/>';
 const mouth={feliz:'<path d="M136 146 Q150 160 164 146 Q150 154 136 146" fill="#9d2c4f"/>',serio:'<path d="M138 152 H162" stroke="#9d2c4f" stroke-width="5" stroke-linecap="round"/>',timido:'<ellipse cx="150" cy="152" rx="7" ry="9" fill="#9d2c4f"/>',enojado:'<path d="M138 156 Q150 146 162 156" fill="none" stroke="#9d2c4f" stroke-width="5" stroke-linecap="round"/>',sorprendido:'<ellipse cx="150" cy="154" rx="10" ry="14" fill="#9d2c4f"/>',triste:'<path d="M137 158 Q150 146 163 158" fill="none" stroke="#9d2c4f" stroke-width="5" stroke-linecap="round"/>'}[l.expr]||'';
 const blushOp=l.expr==='timido'?.85:.5;
 const extra={
  gargantilla:'<path d="M126 178 Q150 192 174 178 L174 190 Q150 204 126 190Z" fill="#fff"/><circle cx="150" cy="194" r="8" fill="#ffd166"/>',
  mono:'<path d="M196 58 L232 40 L228 78Z M196 58 L164 38 L166 78Z" fill="#ff5fa2"/><circle cx="196" cy="58" r="12" fill="#db2777"/>',
  diadema:'<path d="M98 92 Q150 34 202 92" fill="none" stroke="#ffd166" stroke-width="9"/><g fill="#ff8fbf"><circle cx="116" cy="62" r="10"/><circle cx="150" cy="50" r="11"/><circle cx="184" cy="62" r="10"/></g>',
  lentes:'<g fill="none" stroke="#7c3aed" stroke-width="6"><circle cx="119" cy="122" r="27"/><circle cx="181" cy="122" r="27"/><path d="M146 118 Q150 112 154 118"/></g>',
  gorra:'<path d="M94 82 Q100 34 150 34 Q200 34 206 82Z" fill="#22c55e"/><ellipse cx="150" cy="84" rx="76" ry="15" fill="#15803d"/><text x="150" y="72" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">7</text>',
  flor:'<g fill="#ff8fbf"><circle cx="208" cy="66" r="14"/><circle cx="190" cy="80" r="14"/><circle cx="226" cy="80" r="14"/><circle cx="208" cy="94" r="14"/></g><circle cx="208" cy="80" r="10" fill="#ffd166"/>',
  corona:'<path d="M112 48 L128 14 L150 40 L172 12 L188 48 L182 64 L118 64Z" fill="#ffd166" stroke="#d97706" stroke-width="4"/><circle cx="150" cy="48" r="7" fill="#ff5fa2"/>',
  luna:'<path d="M216 34 a26 26 0 1 0 14 36 a30 30 0 0 1 -14 -36" fill="#ffd166"/>',
  audifonos:'<path d="M88 124 Q92 44 150 42 Q208 44 212 124" fill="none" stroke="#111827" stroke-width="13"/><rect x="72" y="112" width="32" height="56" rx="16" fill="#38bdf8"/><rect x="196" y="112" width="32" height="56" rx="16" fill="#38bdf8"/>',
  sombrero:'<ellipse cx="150" cy="66" rx="88" ry="19" fill="#312e81"/><path d="M112 66 L134 2 L168 2 L190 66Z" fill="#4c1d95"/><rect x="112" y="50" width="78" height="16" fill="#ffd166"/>'}[l.accessory]||'';
 return `${hairBack}${legs}
 <path d="M108 204 Q84 238 78 272 M192 204 Q216 238 222 272" stroke="${S}" stroke-width="24" stroke-linecap="round" fill="none"/>
 <path d="M108 204 Q92 224 86 244 M192 204 Q208 224 214 244" stroke="${l.outfitStyle==='uniforme'?'#ff5fa2':l.outfitStyle==='gamer'?'#38bdf8':l.outfitStyle==='hoodie'||l.outfitStyle==='idol'?'#a855f7':'#ff8fbf'}" stroke-width="27" stroke-linecap="round" fill="none"/>
 ${torso}
 <rect x="134" y="158" width="32" height="34" rx="12" fill="${S}"/>
 <ellipse cx="150" cy="112" rx="62" ry="66" fill="${S}"/>
 <path d="M88 104 Q96 42 150 42 Q204 42 212 104 Q188 66 150 66 Q112 66 88 104Z" fill="${H}"/>
 <path d="M104 62 Q128 48 158 52" stroke="rgba(255,255,255,.4)" stroke-width="7" fill="none" stroke-linecap="round"/>
 ${brows}
 <ellipse cx="119" cy="122" rx="13" ry="18" fill="#fff"/><ellipse cx="181" cy="122" rx="13" ry="18" fill="#fff"/>
 <ellipse cx="119" cy="124" rx="10" ry="15" fill="${l.eyes}"/><ellipse cx="181" cy="124" rx="10" ry="15" fill="${l.eyes}"/>
 <circle cx="119" cy="126" r="5" fill="#2b1420"/><circle cx="181" cy="126" r="5" fill="#2b1420"/>
 <circle cx="123" cy="117" r="4" fill="#fff"/><circle cx="185" cy="117" r="4" fill="#fff"/>
 <path d="M104 112 Q119 100 134 112 M166 112 Q181 100 196 112" stroke="#2b1420" stroke-width="5" fill="none" stroke-linecap="round"/>
 <circle cx="101" cy="144" r="12" fill="#ff8fbf" opacity="${blushOp}"/><circle cx="199" cy="144" r="12" fill="#ff8fbf" opacity="${blushOp}"/>
 ${mouth}${extra}`;
}
function chibiFull(look={},scene=true){
 const l={...defaultLook(),...look};
 return `<svg class="chibi-full" viewBox="0 0 300 380" role="img" aria-label="Avatar chibi de cuerpo completo">${scene?roomSvg(l.room):''}${chibiInner(l)}</svg>`;
}
function chibiFace(look={},tight=false){
 const l={...defaultLook(),...look};
 /* En avatares chicos se acerca el encuadre a la cara para que los ojos se vean
    igual de grandes y claros que en Mi cuenta; en grande se deja como estaba. */
 const vb=tight?'76 34 148 148':'58 8 184 184';
 const bg=tight?'<rect x="76" y="34" width="148" height="148" fill="#3f2070"/>':'<rect x="58" y="8" width="184" height="184" fill="#3f2070"/>';
 return `<svg class="chibi-face" viewBox="${vb}" role="img" aria-label="Avatar chibi">${bg}${chibiInner(l)}</svg>`;
}
function avatarImg(look){return 'data:image/svg+xml;utf8,'+encodeURIComponent(chibiFull(look||{}))}
function avatarHtml(x,size=''){
 if(!x)return `<div class="avatar-wrap ${size}"><div class="avatar">${lunaSvg()}</div></div>`;
 migrateLook(x);
 const frame=x.username===CREATOR?'creadora':(x.frame||'escritora');
 const inner=x.photo?`<img src="${x.photo}" alt="Foto de ${esc(x.name)}">`:chibiFace(x.look,size!=='big'&&size!=='huge');
 const luxe=['dorado','creadora','galaxia','estrellas','amatista'].includes(frame);
 return `<div class="avatar-wrap ${size}"><div class="avatar">${inner}</div>${luxe?'<span class="frame-wings" aria-hidden="true"></span><span class="frame-sparkles" aria-hidden="true">✦&nbsp;&nbsp;✦</span>':''}<div class="frame-ring frame-${frame}"></div></div>`;
}

/* Cuarto completo tipo DIY Avatar: tocador, ventana, peluche y cortinas,
   dibujado propio para NekoChat (sin copiar marca ni arte ajeno). */
function roomSceneSvg(look={}){
 const l={...defaultLook(),...look};
 const wall={cuarto:'#fde7f3',jardin:'#dff3ff',noche:'#2a215e',playa:'#cdeffd',escuela:'#fff3cf',galaxia:'#34156e'}[l.room]||'#fde7f3';
 const floor={cuarto:'#f0c39c',jardin:'#8ed081',noche:'#3b2a7a',playa:'#f7df9a',escuela:'#d6a05a',galaxia:'#4c1d95'}[l.room]||'#f0c39c';
 return `<svg class="room-scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <rect width="640" height="360" fill="${wall}"/>
 <rect y="272" width="640" height="88" fill="${floor}"/>
 <path d="M0 272 L640 272 L640 284 L0 284Z" fill="rgba(255,255,255,.45)"/>
 <!-- ventana derecha con cortinas -->
 <rect x="452" y="18" width="168" height="196" rx="14" fill="#dff4ff" stroke="#fff" stroke-width="10"/>
 <path d="M452 150 Q500 108 548 140 Q590 112 620 138 L620 214 L452 214Z" fill="#9ed8a8"/>
 <circle cx="582" cy="58" r="22" fill="#ffd166"/>
 <path d="M452 18 h34 v210 q-20-16-34 0Z M586 18 h34 v210 q-18-16-34 0Z" fill="#f9a8d4" opacity=".92"/>
 <rect x="440" y="210" width="192" height="16" rx="8" fill="#fff"/>
 <!-- peluche gatito en la ventana -->
 <g><ellipse cx="552" cy="196" rx="34" ry="28" fill="#e8c39a"/><circle cx="552" cy="162" r="26" fill="#f0d0a8"/>
 <path d="M532 146 l-6-20 20 10 M572 146 l6-20-20 10" fill="#f0d0a8"/>
 <circle cx="543" cy="160" r="3.5" fill="#5b3427"/><circle cx="561" cy="160" r="3.5" fill="#5b3427"/>
 <path d="M548 170 q4 4 8 0" stroke="#5b3427" stroke-width="2.5" fill="none" stroke-linecap="round"/>
 <ellipse cx="596" cy="204" rx="30" ry="20" fill="#ff8fbf"/></g>
 <!-- tocador izquierdo -->
 <g><rect x="18" y="150" width="252" height="20" rx="9" fill="#fff"/>
 <rect x="34" y="170" width="220" height="66" rx="10" fill="#fff7fb" stroke="#f3c6da" stroke-width="4"/>
 <circle cx="144" cy="203" r="7" fill="#e9a8c3"/>
 <path d="M48 236 l-8 66 M240 236 l8 66" stroke="#e9d5e3" stroke-width="13" stroke-linecap="round"/>
 <rect x="52" y="112" width="34" height="38" rx="6" fill="#ffd9a8"/><rect x="58" y="100" width="22" height="14" rx="5" fill="#ff8fbf"/>
 <rect x="96" y="122" width="18" height="28" rx="5" fill="#c4b5fd"/><rect x="122" y="116" width="16" height="34" rx="5" fill="#fda4af"/>
 <path d="M176 150 v-34 M164 116 h24" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
 <ellipse cx="176" cy="104" rx="17" ry="22" fill="#e0f2fe" stroke="#f9a8d4" stroke-width="5"/>
 <path d="M214 150 q-4-40 14-62 M228 88 q16-16 30-6 M228 88 q-18-14-30-2" stroke="#4d9b6a" stroke-width="5" fill="none" stroke-linecap="round"/>
 <path d="M202 150 h44 l-6 22 h-32Z" fill="#bfe6ff" opacity=".85"/></g>
 <!-- banquito rosa -->
 <g><ellipse cx="132" cy="268" rx="86" ry="30" fill="#f9a8d4"/><ellipse cx="132" cy="258" rx="86" ry="30" fill="#fbc3dc"/>
 <g fill="#fff" opacity=".8"><circle cx="92" cy="252" r="5"/><circle cx="132" cy="246" r="5"/><circle cx="172" cy="252" r="5"/><circle cx="112" cy="264" r="4"/><circle cx="154" cy="264" r="4"/></g>
 <path d="M76 282 q-6 34-14 52 M188 282 q6 34 14 52" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/></g>
 <!-- flores -->
 <g stroke="#4d9b6a" stroke-width="5" fill="none"><path d="M306 272 q-4-70 10-118 M330 272 q8-58 26-92"/></g>
 <g fill="#ffb020"><circle cx="318" cy="146" r="15"/><circle cx="360" cy="172" r="13"/></g>
 <g fill="#ff8fbf"><circle cx="318" cy="146" r="6"/><circle cx="360" cy="172" r="5"/></g>
 <ellipse cx="400" cy="330" rx="150" ry="22" fill="#fff" opacity=".55"/>
 </svg>`;
}
function bannerSceneHtml(u){
 if(!u||u.bannerImg)return '';
 migrateLook(u);
 return roomSceneSvg(u.look);
}
/* La mona de arriba siempre es el avatar vestible de cuerpo completo.
   La foto de perfil va solo en el circulito, no se repite arriba. */
function bannerMonaHtml(u,cls=''){
 if(!u)return '';
 migrateLook(u);
 return `<div class="banner-mona ${cls}">${chibiFull(u.look,false)}</div>`;
}
/* Vestidor: Ropa / Pelo / Cara / Extras / Cuarto / Con IA */
let dressOpen=false,dressTab='ropa';
function dressName(){return dressTarget&&dressTarget.type==='char'?draft.characters[dressTarget.i].name:(me?me.name:'')}
function dressApply(){if(dressTarget&&dressTarget.type==='char')draftDirty();else save()}
function dressRerender(){
 const y=window.scrollY;
 if(dressTarget&&dressTarget.type==='char')renderDress();else render();
 window.scrollTo(0,y);
}
function dressSet(key,value){const look=dressLook();look[key]=value;look.dressV2=true;delete look.avatarId;dressApply();dressRerender()}
function dressTabGo(tab){dressTab=tab;dressRerender()}
function lookSorpresa(){
 const pick=a=>a[Math.floor(Math.random()*a.length)][0];
 const look=dressLook();
 Object.assign(look,{outfitStyle:pick(ROPA),hairStyle:pick(PELO),expr:pick(CARA),accessory:pick(EXTRAS),room:pick(CUARTOS),
  hair:HAIR_COLORS[Math.floor(Math.random()*HAIR_COLORS.length)],eyes:EYE_COLORS[Math.floor(Math.random()*EYE_COLORS.length)],dressV2:true});
 delete look.avatarId;dressApply();dressRerender();toast('¡Look sorpresa! 🎲✨');
}
function dressCard(on,onclick,inner,label,wide=false){
 return `<button class="dress-card ${wide?'wide':''} ${on?'on':''}" onclick="${onclick}"><span class="dress-thumb">${inner}</span><span class="dress-label">${label}</span></button>`;
}
function vestidorHtml(){
 const look={...defaultLook(),...dressLook()};
 const tabs=[['ropa','👕','Ropa'],['pelo','💇','Pelo'],['cara','😊','Cara'],['extras','✨','Extras'],['cuarto','🏠','Cuarto'],['ia','🪄','Con IA']];
 let body='';
 if(dressTab==='ropa')body=`<div class="dress-grid">${ROPA.map(([id,label])=>dressCard(look.outfitStyle===id,`dressSet('outfitStyle','${id}')`,chibiFull({...look,outfitStyle:id}),label)).join('')}</div>`;
 else if(dressTab==='pelo')body=`<div class="dress-grid">${PELO.map(([id,label])=>dressCard(look.hairStyle===id,`dressSet('hairStyle','${id}')`,chibiFull({...look,hairStyle:id}),label)).join('')}</div>
  <h3 class="dress-sub">Color de pelo 🎨</h3><div class="swatches">${HAIR_COLORS.map(c=>`<button class="swatch ${look.hair===c?'on':''}" style="background:${c}" onclick="dressSet('hair','${c}')" aria-label="Pelo ${c}"></button>`).join('')}</div>`;
 else if(dressTab==='cara')body=`<div class="dress-grid">${CARA.map(([id,label])=>dressCard(look.expr===id,`dressSet('expr','${id}')`,chibiFull({...look,expr:id}),label)).join('')}</div>
  <h3 class="dress-sub">Color de ojos 👀</h3><div class="swatches">${EYE_COLORS.map(c=>`<button class="swatch ${look.eyes===c?'on':''}" style="background:${c}" onclick="dressSet('eyes','${c}')" aria-label="Ojos ${c}"></button>`).join('')}</div>
  <h3 class="dress-sub">Tono de piel 🤲</h3><div class="swatches">${SKINS.map(c=>`<button class="swatch ${look.skin===c?'on':''}" style="background:${c}" onclick="dressSet('skin','${c}')" aria-label="Piel ${c}"></button>`).join('')}</div>`;
 else if(dressTab==='extras')body=`<div class="dress-grid">${EXTRAS.map(([id,label])=>dressCard(look.accessory===id,`dressSet('accessory','${id}')`,chibiFull({...look,accessory:id}),label)).join('')}</div>`;
 else if(dressTab==='cuarto')body=`<p class="dress-room-note">Elige dónde posa tu avatar de cuerpo completo 🏠</p>
  <div class="dress-grid two">${CUARTOS.map(([id,label])=>dressCard(look.room===id,`dressSet('room','${id}')`,chibiFull({...look,room:id}),label,true)).join('')}</div>`;
 else body=`<section class="ia-card"><h3>📷 Desde una foto</h3>
   <p>Sube una foto tuya o de quien quieras y la IA crea un avatar con su pelo, su ropa y su expresión. La foto solo se usa para crear el look.</p>
   <label class="ia-upload">🖼️ Subir foto de mi galería 📸<input type="file" accept="image/*" hidden onchange="avatarFromPhoto(this)"></label></section>
  <section class="ia-card"><h3>🪄 Desde una descripción</h3>
   <label>¿Cómo es tu personaje?</label>
   <textarea id="iaDesc" rows="3" placeholder="Ej. pelo rosa en coletas, vestido de princesa, tímida, en la playa…">${esc(me&&isCreator()&&dressTarget&&dressTarget.type==='me'?'#creadora':'')}</textarea>
   <button class="ia-create" onclick="avatarFromDesc()">✨ Crear avatar con IA</button></section>
  <p class="dress-save-note">Cuando te encante el look, guarda tu perfil abajo 💗</p>`;
 return `<div class="vestidor">
  <div class="dress-stage">${chibiFull(look)}<div class="dress-stage-name">${esc(dressName())}</div>
   <button class="look-sorpresa" onclick="lookSorpresa()">🎲 Look sorpresa</button></div>
  <div class="dress-tabs">${tabs.map(([id,ic,label])=>`<button class="${dressTab===id?'on':''}" onclick="dressTabGo('${id}')"><span>${ic}</span>${label}</button>`).join('')}</div>
  ${body}</div>`;
}
function avatarFromDesc(){
 const t=(document.getElementById('iaDesc')?.value||'').toLowerCase();
 const look=dressLook();
 const has=(...ws)=>ws.some(w=>t.includes(w));
 if(has('coletas','dos colas'))look.hairStyle='coletas';else if(has('trenza'))look.hairStyle='trenza';
 else if(has('moño alto','mono alto','chongo'))look.hairStyle='monoalto';else if(has('bob','corto'))look.hairStyle=t.includes('bob')?'bob':'corto';
 else if(has('ondulado','rizado'))look.hairStyle='ondulado';else if(has('largo'))look.hairStyle='largo';
 const colors=[['rosa','#ff5fa2'],['morado','#8b5cf6'],['azul','#2563eb'],['verde','#059669'],['negro','#2b1a24'],['café','#5b3427'],['cafe','#5b3427'],['rubio','#f59e0b'],['pelirrojo','#c2410c'],['rojo','#c2410c'],['blanco','#e5e7eb']];
 for(const[w,c]of colors)if(t.includes(w)){look.hair=c;look.eyes=c;break}
 if(has('bruja')){look.outfitStyle='bruja';look.accessory='sombrero'}else if(has('gamer','audífonos','audifonos')){look.outfitStyle='gamer';look.accessory='audifonos'}
 else if(has('princesa')){look.outfitStyle='princesa';look.accessory='corona'}else if(has('uniforme','escuela'))look.outfitStyle='uniforme';
 else if(has('hoodie','sudadera'))look.outfitStyle='hoodie';else if(has('urbano'))look.outfitStyle='urbano';
 else if(has('pijama'))look.outfitStyle='pijama';else if(has('fiesta','dorado'))look.outfitStyle='fiesta';
 else if(has('vestido'))look.outfitStyle='vestido';else if(has('idol','cantante'))look.outfitStyle='idol';
 if(has('feliz','alegre'))look.expr='feliz';else if(has('triste'))look.expr='triste';else if(has('enojad'))look.expr='enojado';
 else if(has('sorprendid'))look.expr='sorprendido';else if(has('serio','seria'))look.expr='serio';else if(has('tímid','timid'))look.expr='timido';
 if(has('playa','mar'))look.room='playa';else if(has('noche','luna'))look.room='noche';else if(has('escuela','salón','salon'))look.room='escuela';
 else if(has('galaxia','espacio'))look.room='galaxia';else if(has('cuarto','habitación','habitacion'))look.room='cuarto';else if(has('jardín','jardin'))look.room='jardin';
 if(has('lentes'))look.accessory='lentes';else if(has('gorra'))look.accessory='gorra';else if(has('moño','mono'))look.accessory='mono';
 else if(has('flor'))look.accessory='flor';else if(has('gargantilla'))look.accessory='gargantilla';
 look.dressV2=true;delete look.avatarId;dressApply();dressRerender();toast('¡Avatar creado con IA! ✨');
}
async function avatarFromPhoto(input){
 const f=input.files[0];if(!f)return;
 const url=URL.createObjectURL(f);const img=new Image();
 img.onload=()=>{
  try{
   const cv=document.createElement('canvas');cv.width=cv.height=48;const cx=cv.getContext('2d');
   cx.drawImage(img,0,0,48,48);const d=cx.getImageData(0,0,48,48).data;
   const avg=(x0,y0,x1,y1)=>{let r=0,g=0,b=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*48+x)*4;r+=d[i];g+=d[i+1];b+=d[i+2];n++}return'#'+[r/n,g/n,b/n].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')};
   const look=dressLook();
   look.hair=avg(6,2,42,14);look.eyes=look.hair;
   const outfit=avg(14,32,34,46);
   look.outfit=outfit;look.dressV2=true;delete look.avatarId;
   dressApply();dressRerender();toast('¡Avatar creado desde tu foto! 📸✨');
  }catch{toast('No pude leer esa foto 🥹 Prueba con otra')}
  URL.revokeObjectURL(url);
 };
 img.onerror=()=>toast('No pude leer esa foto 🥹 Prueba con otra');
 img.src=url;
}
function dressMe(){dressTarget={type:'me'};dressOpen=!dressOpen;render()}
function dressCharacter(i){dressTarget={type:'char',i};renderDress()}
function renderDress(){
 document.getElementById('modal').innerHTML=`<div class="sheet dress-sheet"><div class="row"><h3 class="grow">👗 Vestir personaje</h3><button class="icon-btn" onclick="closeModal();render()">✕</button></div>
 ${vestidorHtml()}
 <button class="primary" style="width:100%;margin-top:1rem" onclick="closeModal();render();toast('Look guardado ✨')">Listo, así me gusta</button></div>`;
}
function pickAvatar(i){
 me.look={...defaultLook(),...LOOK_PRESETS[i].look};save();render();toast('Avatar puesto ✨');
}
function randomAvatar(){
 const p=LOOK_PRESETS[Math.floor(Math.random()*LOOK_PRESETS.length)];
 me.look={...defaultLook(),...p.look};save();render();toast('Avatar sorpresa 🎲');
}
function presetOn(p){
 const l={...defaultLook(),...me.look};
 return ['hair','hairStyle','outfitStyle','accessory'].every(k=>l[k]===p.look[k]);
}

/* DIY Avatar: cuarto completo con la mona de cuerpo entero, como la referencia */
function openDiy(tab){dressTarget={type:'me'};dressOpen=true;if(tab)dressTab=tab;go('diy')}
function vDiy(){
 if(!me)return loginPrompt('vestir tu avatar');
 migrateLook(me);dressTarget={type:'me'};
 const look={...defaultLook(),...me.look};
 return `<section class="diy-room">
  ${roomSceneSvg(look)}
  <div class="diy-top">
   <button class="diy-back" onclick="go('account')" aria-label="Volver">←</button>
   <span class="diy-pill">⚡ ${me.points||0}</span>
   <span class="diy-pill">🪙 ${me.coins||0}</span>
   <span class="diy-pill">🎟️ ${me.coupons||0}</span>
  </div>
  <div class="diy-name">${avatarHtml(me)}<b>${esc(me.name)}</b></div>
  <div class="diy-side left">
   <button onclick="openDiy('ia')"><span>🎁</span>Evento</button>
   <button onclick="go('streak')"><span>📅</span>Bienestar</button>
  </div>
  <div class="diy-mona">${chibiFull(look,false)}</div>
  <div class="diy-side right">
   <button onclick="openDiy('ropa')"><span>📖</span>Colección de moda</button>
   <button onclick="go('authors')"><span>🏆</span>Ranking</button>
   <button onclick="openDiy('ropa')"><span>🪞</span>Cambia el conjunto</button>
   <button onclick="go('shop')"><span>🧰</span>Tienda</button>
   <button onclick="go('shop')"><span>👗</span>Tienda de ropa</button>
  </div>
  <div class="diy-bottom">
   <button onclick="go('shop')"><span>🐚</span>Ir de compras</button>
   <button class="diy-main" onclick="openDiy('ropa')"><span>👠</span>Empieza el viaje</button>
   <button onclick="lookSorpresa()"><span>🔮</span>Pedir deseos</button>
  </div>
 </section>
 ${vestidorHtml()}
 <button class="primary" style="width:100%;margin-top:1rem;padding:1rem" onclick="go('account');toast('Look guardado ✨')">Listo, así me gusta</button>`;
}
/* Mi cuenta como la original */
function vAccount(){
 if(!me)return `<section class="hero"><h2>Bienvenida a NekoChat 🐱</h2><p>Crea tu cuenta para escribir, comentar, seguir autoras y guardar tu biblioteca.</p>${lunaSvg('hero-luna')}</section>
 <div class="card"><h3>Crear cuenta nueva</h3>
 <label>Tu nombre</label><input id="acName" placeholder="Amalia">
 <label>@usuario</label><input id="acUser" placeholder="lenwan">
 <label>Contraseña</label><input id="acPass" type="password" placeholder="La que tú elijas">
 <button class="primary" style="width:100%" onclick="register()">Crear mi cuenta</button>
 <p class="small" style="margin:1rem 0 .4rem">¿Ya tienes cuenta?</p>
 <label>@usuario</label><input id="liUser"><label>Contraseña</label><input id="liPass" type="password">
 <button style="width:100%" onclick="login()">Ya tengo cuenta · Entrar</button>
 <button class="ghost" style="width:100%;margin-top:.55rem" onclick="go('discover')">Entrar como invitada (solo leer)</button></div>`;
 migrateLook(me);
 const badge=unreadSupport()+unreadNotifs();
 const mine=S.stories.filter(s=>s.author===me.username);
 const likes=mine.reduce((a,s)=>a+(s.likes||[]).length,0)+S.manhwas.filter(m=>m.author===me.username).reduce((a,m)=>a+(m.likes||[]).length,0);
 const level=Math.max(1,Math.floor((me.points||0)/50)+1);
 const fav=(me.favGenre||'Romance 💗').replace(/\s*\S+$/,'');
 const bio=me.bio||(isCreator()?'#creadora':'');
 return `<section class="account-banner">
   ${me.bannerImg?`<img class="account-banner-img" src="${me.bannerImg}" alt="Mi banner">`:bannerSceneHtml(me)}
   ${bannerMonaHtml(me,'account-mona')}
   <div class="account-like"><span class="thumb">👍</span><b>${likes}</b></div>
   <div class="account-banner-icons">
    <button onclick="go('notifications')" aria-label="Notificaciones">🔔${badge?`<span class="badge abs">${badge}</span>`:''}</button>
    <button onclick="go('messages')" aria-label="Mensajes">✉️</button>
    <button onclick="go('settings')" aria-label="Ajustes">⚙️</button></div>
   <label class="change-banner">🖼️ Cambiar banner 📸<input type="file" accept="image/*" hidden onchange="profilePhoto(this,'bannerImg')"></label>
   ${me.bannerImg?`<button class="remove-banner" onclick="me.bannerImg=null;save();render()">🗑️ Quitar banner</button>`:''}
  </section>
 <section class="account-head">
  <div class="account-id">
   <div class="account-avatar">${avatarHtml(me,'huge')}
    <label class="camera-btn small-cam" aria-label="Elegir foto de perfil">📷<input type="file" accept="image/*" hidden onchange="profilePhoto(this,'photo')"></label></div>
   <div class="grow">
    <h2 class="account-name">${nameHtml(me)}</h2>
    <div class="account-user">@${esc(me.username)}</div>
    <button class="checkin-btn" onclick="checkin()">📅 Check-in 🎁</button>
   </div>
  </div>
  <div class="account-badges"><span class="lv-badge">Lv${level}</span>
   <span class="author-badge">🌱 ${mine.length?'Autora':'Autora nueva'}</span>
   ${isCreator()?'<span class="creator-badge">👑 Creadora</span>':''}</div>
  <div class="fav-genre">💗 Le encanta el ${esc(fav)}</div>
  ${mine.length?`<p class="account-bio">${esc(bio||'Autora de NekoChat 🐱')}</p>`:`<p class="account-bio">Publica tu primera obra para ganar la insignia ✍️ Autora.</p>`}
  <div class="progress"><i style="width:${Math.min(100,((me.points||0)%50)*2)}%"></i></div>
  <p class="small">Tu nivel sube escribiendo, publicando y recibiendo likes ✨</p>
  ${bio?`<p class="account-tag">${esc(bio)}</p>`:''}
  <div class="follow-row">
   <button onclick="go('authors')"><b>${(me.following||[]).length}</b><span>Seguidos</span></button>
   <button onclick="go('profile',{username:'${me.username}'})"><b>${followersOf(me.username)}</b><span>Seguidores</span></button>
  </div>
  <div class="account-actions">
   <button class="community-btn" onclick="go('community')">👥 Comunidad</button>
   <button class="edit-profile-btn" onclick="go('settings')">Editar perfil</button>
  </div>
  <div class="wallet">
   <div class="stat"><b>${me.coins||0}</b><span class="meta">🪙 Monedas</span></div>
   <div class="stat"><b>${me.points||0}</b><span class="meta">⭐ Puntos</span></div>
   <div class="stat"><b>${me.coupons||0}</b><span class="meta">🎟️ Mis cupones</span></div>
  </div>
 </section>
 <section class="benefits"><h3>Beneficios para ti 🎁</h3><p class="small" style="color:#e0e7ff">Monedas gratis con check-in, misiones de autora y comentarios. Leer siempre es gratis, sin planes de paga.</p></section>
 <div class="menu-grid">
  <button class="menu-item" onclick="go('shop')"><span class="ic">🛍️</span><b>Tienda</b><span class="meta">${me.coins||0} 🪙 monedas</span></button>
  <button class="menu-item" onclick="go('streak')"><span class="ic">🔥</span><b>Mi racha</b><span class="meta">${streakCount()} días seguidos</span></button>
  <button class="menu-item" onclick="go('messages')"><span class="ic">💬</span><b>Mensajes</b><span class="meta">Entre autoras</span></button>
  <button class="menu-item" onclick="go('notifications')"><span class="ic">🔔</span><b>Notificaciones</b>${badge?`<span class="badge">${badge}</span>`:'<span class="meta">Obras y soporte</span>'}</button>
  <button class="menu-item" onclick="go('support')"><span class="ic">💌</span><b>Ayuda y soporte</b>${unreadSupport()?`<span class="badge">${unreadSupport()}</span>`:'<span class="meta">Escríbele a la creadora</span>'}</button>
  <button class="menu-item" onclick="go('stickers')"><span class="ic">🦄</span><b>Mis stickers</b><span class="meta">Paquetes para comentar</span></button>
  <button class="menu-item" onclick="go('authors')"><span class="ic">✍️</span><b>Autoras</b><span class="meta">Con obras publicadas</span></button>
  <button class="menu-item" onclick="go('community')"><span class="ic">🏆</span><b>Concursos</b><span class="meta">Vota e inscribe tu obra</span></button>
  <button class="menu-item" onclick="openDiy()"><span class="ic">👗</span><b>DIY Avatar</b><span class="meta">Tu cuarto y tu ropita</span></button>
  <button class="menu-item" onclick="go('settings')"><span class="ic">⚙️</span><b>Ajustes</b><span class="meta">Lectura y mi perfil</span></button>
  ${isCreator()?`<button class="menu-item" onclick="go('panel')"><span class="ic">👑</span><b>Panel de creadora</b><span class="meta">Solo tú</span></button>
  <button class="menu-item" onclick="go('uploadManhwa')"><span class="ic">🌙</span><b>Subir manhwa</b><span class="meta">Solo tú</span></button>`:''}
 </div>
 <p class="small" style="margin-top:1rem">${sharedDb?'✅ Base de datos compartida conectada: las cuentas de todas se guardan juntas.':'⚠️ Modo local: falta conectar la base de datos gratis en Vercel (ver README).'}</p>
 <button class="pencil-fab" onclick="go('writing')" aria-label="Área de Escritura y Datos">✏️</button>`;
}
/* Ajustes como la original */
function vSettings(){
 const rs=me?.reading||{brightness:1,font:16,bg:'normal',speed:1};
 if(me){migrateLook(me);if(!dressTarget||dressTarget.type!=='char')dressTarget={type:'me'}}
 return `<div class="settings-head"><button class="back-arrow" onclick="go('account')" aria-label="Salir de Ajustes">←</button><h2>👤 Ajustes</h2></div>
 ${me?`<section class="settings-banner">
   ${me.bannerImg?`<img class="settings-banner-bg" src="${me.bannerImg}" alt="Mi banner">`:bannerSceneHtml(me)}
   ${bannerMonaHtml(me,'settings-mona')}
   <label class="change-banner center">🖼️ Cambiar banner 📸<input type="file" accept="image/*" hidden onchange="profilePhoto(this,'bannerImg')"></label>
   ${me.bannerImg?`<button class="remove-banner center" onclick="me.bannerImg=null;save();render()">🗑️ Quitar banner</button>`:''}
  </section>
 <section class="card profile-photo-card"><div class="profile-photo-grid">
 <div class="profile-photo-side">${avatarHtml(me,'big')}
 <label class="camera-btn" aria-label="Elegir foto de perfil">📷<input type="file" accept="image/*" hidden onchange="profilePhoto(this,'photo')"></label></div>
 <div class="grow"><h3>Tu foto de perfil 📸</h3>
 <p class="small">Toca la camarita y elige una foto de tu galería para tu circulito. Arriba en tu banner se ve tu avatar vestible de cuerpo completo.</p>
 <div class="profile-photo-actions">${me.photo?'<button class="danger" onclick="me.photo=null;save();render()">🗑️ Quitar foto de perfil</button>':''}
 ${me.bannerImg?'<button class="danger" onclick="me.bannerImg=null;save();render()">🗑️ Quitar banner</button>':''}</div></div></div></section>
 <section class="card avatar-picker-card"><h3 style="text-align:center">Elige tu avatar</h3>
 <div class="avatar-grid presets">${LOOK_PRESETS.map((p,i)=>`<button class="avatar-pick ${presetOn(p)?'on':''}" onclick="pickAvatar(${i})" aria-label="${p.label}"><span class="preset-circle">${chibiFace({...defaultLook(),...p.look})}</span></button>`).join('')}</div>
 <button class="dice-btn" onclick="randomAvatar()" aria-label="Avatar sorpresa">🎲</button>
 <div class="dress-stage main-stage">${chibiFull(me.look)}</div>
 <button class="vestir-btn" onclick="openDiy()">👗 Vestir mi avatar · DIY Avatar</button>
 <label class="field-label">Tu nombre o apodo</label><input id="setName" value="${esc(me.name)}">
 <label class="field-label">Tu usuario</label><input id="setUser" value="@ ${esc(me.username)}" disabled>
 <label class="field-label">Tu presentación (se ve en tu perfil de la comunidad)</label>
 <textarea id="setBio" rows="2" placeholder="#creadora">${esc(me.bio||(isCreator()?'#creadora':''))}</textarea>
 <label class="field-label">💗 Tu género favorito</label>
 <div class="chips wrap">${GENRES.map(g=>`<button class="${(me.favGenre||'Romance 💗')===g?'on':''}" onclick="me.favGenre='${g}';save();render()">${g}</button>`).join('')}</div>
 <button class="primary save-profile-btn" onclick="saveProfile()">Guardar perfil</button></section>`:''}
 <section class="card"><h3>Ajustes de lectura 🌙</h3>
 <label>Brillo · ${Math.round(rs.brightness*100)}%</label><input type="range" min="0.6" max="1.3" step="0.05" value="${rs.brightness}" onchange="setReading('brightness',Number(this.value))">
 <label>Tamaño de letra · ${rs.font}px</label><input type="range" min="14" max="22" step="1" value="${rs.font}" onchange="setReading('font',Number(this.value))">
 <label>Fondo de lectura</label><select onchange="setReading('bg',this.value)">
 ${[['normal','Normal morado'],['noche','Noche'],['sepia','Sepia'],['negro','Negro']].map(([v,l])=>`<option value="${v}" ${rs.bg===v?'selected':''}>${l}</option>`).join('')}</select>
 <label>Velocidad de voz alta</label><select onchange="setReading('speed',Number(this.value))">
 ${[[0.8,'Lenta'],[1,'Normal'],[1.25,'Rápida']].map(([v,l])=>`<option value="${v}" ${rs.speed===v?'selected':''}>${l}</option>`).join('')}</select></section>
 <section class="card"><h3>🔑 Recuperar contraseña</h3><p class="small">Crea un código de recuperación, apúntalo y guárdalo. Se muestra una sola vez.</p>
 <button onclick="recoveryCode()">Crear mi código</button><p id="recoveryOut" class="small" style="margin-top:.5rem"></p></section>
 <section class="card"><h3>🚫 Bloqueadas</h3>${(me?.blocked||[]).map(u=>`<div class="kv"><span>@${esc(u)}</span><button onclick="toggleBlock('${u}')">Desbloquear</button></div>`).join('')||'<p class="small">No has bloqueado a nadie.</p>'}</section>
 <section class="card"><h3>📜 Términos y privacidad</h3><p class="small">NekoChat es para leer y crear cuentitos en chat. Cada cuenta es privada y separada. La sección +18 es solo para mayores de edad. Puedes reportar y bloquear. Las monedas se ganan gratis dentro de la app; leer es gratis y no hay planes de paga. Sube solo obras tuyas o con permiso. A futuro, las autoras con contrato podrían recibir ganancias según el rating y votos de sus obras.</p>
 <button class="ghost" style="margin-top:.6rem" onclick="showTutorial(true)">🐱 Ver tutorial de Luna</button></section>
 ${me?`<div class="logout-zone"><button class="primary" style="width:100%;padding:1rem" onclick="confirmLogout()">Cerrar sesión de @${esc(me.username)}</button></div>`:''}`;
}

/* ---------- Render ---------- */
function render(keepFocus){
 const app=document.getElementById('app');
 const active=keepFocus?document.activeElement:null;const sel=active&&active.selectionStart;
 const views={discover:vDiscover,library:vLibrary,manhwas:vManhwas,community:vCommunity,authors:vAuthors,
  create:vCreate,writing:vWritingArea,account:vAccount,diy:vDiy,shop:vShop,support:vSupport,panel:vPanel,settings:vSettings,
  uploadManhwa:vUploadManhwa,stickers:vStickers,streak:vStreak,messages:vMessages,notifications:vNotifications,
  profile:()=>vProfile(view.username),work:()=>vWork(view.kind,view.id),reader:()=>vReader(view.kind,view.id,view.idx),
  dm:()=>vDm(view.username),fangroup:()=>vFanGroup(view.username)};
 const reading=view.name==='reader';
 document.getElementById('topbar').style.display=reading?'none':'flex';
 document.getElementById('bottomnav').style.display=reading?'none':'flex';
 app.innerHTML=(views[view.name]||vDiscover)();
 if(keepFocus){const inp=app.querySelector('input');if(inp){inp.focus();try{inp.setSelectionRange(sel,sel)}catch{}}}
 const badge=unreadNotifs()+unreadSupport();
 document.getElementById('topbar').innerHTML=`
  <span class="logo">${lunaSvg('logo-luna')} NekoChat</span><span class="spacer"></span>
  ${me?`<button class="gold coin-btn" onclick="go('shop')" aria-label="Tienda de monedas">🛍️ ${me.coins||0} 🪙</button>
  <button class="icon-btn" onclick="go('notifications')" aria-label="Notificaciones">🔔${badge?`<span class="badge abs">${badge}</span>`:''}</button>
  <button class="icon-btn" onclick="go('account')" aria-label="Mi cuenta">🐱</button>`
  :`<button class="primary" onclick="go('account')">Crear cuenta</button>`}`;
 const nav=[['discover','🧭','Descubrir'],['manhwas','📖','Manhwas'],['community','👥','Comunidad'],['create','＋','Crear'],['library','🔖','Biblioteca'],['account','🐱','Mi cuenta']];
 document.getElementById('bottomnav').innerHTML=nav.map(([n,ic,label])=>
  `<button class="${view.name===n?'on':''} ${n==='create'?'nav-create':''} ${n==='discover'?'nav-discover':''}" onclick="go('${n}')"><span class="ic">${ic}</span>${label}</button>`).join('');
}
(async()=>{
 document.getElementById('splash').innerHTML=`<div class="sparkle-field">${Array.from({length:26},(_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*53)%100}%;animation-delay:${(i%7)*.22}s">✦</i>`).join('')}</div>
 ${lunaSvg('splash-luna')}<h1>NekoChat</h1><p>Cuentitos en chat</p><div class="splash-dots">· · ·</div>`;
 await loadState();
 const saved=localStorage.getItem('nekochat-me');
 if(saved)me=user(saved)||null;
 render();
 setTimeout(()=>document.getElementById('splash').classList.add('hide'),1150);
 if(me&&unreadSupport())setTimeout(()=>toast(isCreator()?'💌 Tienes mensajes de soporte sin responder':'💌 La creadora te respondió en soporte'),1700);
})();
