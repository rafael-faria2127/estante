/* Login Google + Firestore: usuarios/{uid}/partes/estante (textos) e estante-capa-{id} (fotos) */
const FB={apiKey:'AIzaSyDIO55YRJNBz5513cVov6cXyLOM5uiB8cE',authDomain:'meu-treino-6b5ee.firebaseapp.com',projectId:'meu-treino-6b5ee',storageBucket:'meu-treino-6b5ee.firebasestorage.app',messagingSenderId:'658784412242',appId:'1:658784412242:web:2c5631e66b817dbf3d358b'};
const CAMPOS=['title','author','pages','info','links','status','page','note','meu','plano','rating','log','feito','fim','tema','simples'];
const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v;
const txt=v=>JSON.stringify(canon(v));
const fotoOk=s=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s);
const lerJSON=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch(e){return v}};
const foto=b=>({f:CAMPOS.map(c=>txt(b[c]??null)),c:b.cover||'',p:b.page||0});
/* hora de cada campo, para juntar o que mudou em aparelhos diferentes */
const hora=(x,c)=>x.ts?.[c]??x.t0??x.t??0;
function unir(n,r){if(!n.ts&&!r.ts)return n.t>r.t||(n.t===r.t&&(n.page||0)>(r.page||0))?n:{...r};const o={id:n.id,t:Math.max(n.t||0,r.t||0),t0:0,ts:{},coverT:0};CAMPOS.forEach(c=>{const a=hora(n,c),b=hora(r,c),w=a>=b?n:r,p=w===n?r:n,v=w[c]!==undefined||w.ts?.[c]?w[c]:p[c];if(v!==undefined)o[c]=v;o.ts[c]=Math.max(a,b)});return o}
books.forEach(b=>{if(b.cover&&!b.coverT)b.coverT=Date.now()});
let del=lerJSON(KEY+'-del',{}),visto=new Map(books.map(b=>[b.id,foto(b)]));
function marcar(){const agora=Date.now(),ids=new Set();books.forEach(b=>{ids.add(b.id);const v=visto.get(b.id);if(!v){b.t=agora;if(b.cover)b.coverT=agora}else{const d=(b.page||0)-v.p;if(d>0&&(v.p>0||d<=50)){const h=dia();b.log={...b.log,[h]:(b.log?.[h]||0)+d}}else if(d<0&&b.log?.[dia()])b.log={...b.log,[dia()]:Math.max(0,b.log[dia()]+d)}
if(b.pages&&b.page>=b.pages&&d>0&&b.status!=='lido'){b.status='lido';b.fim=dia()}const f=foto(b).f,mud=CAMPOS.filter((c,i)=>f[i]!==v.f[i]);if(mud.length){if(b.t0===undefined)b.t0=b.t||0;b.ts={...b.ts};mud.forEach(c=>b.ts[c]=agora);b.t=agora}if(v.c!==(b.cover||''))b.coverT=agora}});visto.forEach((v,id)=>{if(!ids.has(id))del[id]=agora});fotografar();if(typeof user!=='undefined')agendar(2000)}
function fotografar(){visto=new Map(books.map(b=>[b.id,foto(b)]));try{localStorage.setItem(KEY+'-del',JSON.stringify(del))}catch(e){}}
const limpo=b=>{const n={id:b.id,t:b.t||0,coverT:b.coverT||0};CAMPOS.forEach(c=>{if(b[c]!==undefined)n[c]=b[c]});if(b.ts){n.ts=b.ts;n.t0=b.t0||0}return n};
function juntar(local,nuvem){const d={...nuvem.del};for(const[k,v]of Object.entries(local.del))d[k]=Math.max(v,d[k]||0);const m=new Map(nuvem.books.map(b=>[b.id,{...b}]));for(const b of local.books){const r=m.get(b.id),n=limpo(b);if(!r)m.set(b.id,n);else{const v=unir(n,r);v.coverT=Math.max(n.coverT,r.coverT||0);m.set(b.id,v)}}return{meta:(local.meta?.t||0)>=(nuvem.meta?.t||0)?local.meta:nuvem.meta,del:d,books:[...m.values()].filter(b=>!(d[b.id]>=(b.t||0)&&d[b.id])).sort((a,b)=>a.id-b.id)}}
let fapp=null,user=null,msg='',timer=null,unsub=null,fila=Promise.resolve(),carregando=false,recusou=false;
const ref=id=>fapp.firestore().collection('usuarios').doc(user.uid).collection('partes').doc(id);
const ocupado=()=>$('#dlg').open||!$('#reader').hidden||/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
const agendar=ms=>{clearTimeout(timer);if(user)timer=setTimeout(()=>fila=fila.then(sync),ms)};
const redesenhar=()=>{if(!ocupado())render()};
function valido(x){return x&&Number.isFinite(x.id)&&typeof x.title==='string'&&Object.hasOwn(ST,x.status)}
async function sync(){if(!user||!navigator.onLine)return;const u=user;
try{
const dono=localStorage.getItem(KEY+'-dono');
if(dono&&dono!==u.uid){if($('#dlg').open)return agendar(3000);const sim=await new Promise(ok=>{ask('<p>Esta é outra conta Google. Juntar os livros deste aparelho com os dela?</p>',()=>ok(true));$('#dlg').addEventListener('close',()=>setTimeout(()=>ok(false)),{once:true})});if(!sim)return fapp.auth().signOut();del={};localStorage.removeItem(KEY+'-del')}
localStorage.setItem(KEY+'-dono',u.uid);
let junto,antes;
await fapp.firestore().runTransaction(async tx=>{const s=await tx.get(ref('estante')),n=s.exists?s.data():{books:[],del:{}};antes={books:(n.books||[]).filter(valido),del:n.del||{},meta:n.meta||{v:6,t:0}};junto=juntar({books,del,meta},antes);const novo=JSON.stringify(junto);if(!s.exists||txt(junto)!==txt(antes))tx.set(ref('estante'),{...JSON.parse(novo),t:Date.now()})});
if(user!==u)return;
/* aplica no aparelho, sem perder o que foi digitado durante o envio */
const final=juntar({books,del,meta},junto);del=final.del;meta=final.meta;localStorage.setItem(KEY+'-meta',JSON.stringify(meta));
const atuais=new Map(books.map(b=>[b.id,b]));
const novos=final.books.map(r=>{const b=atuais.get(r.id)||{id:r.id,cover:''};CAMPOS.forEach(c=>{if(r[c]!==undefined)b[c]=r[c];else if(r.ts?.[c])delete b[c]});b.t=r.t;if(r.ts){b.ts=r.ts;b.t0=r.t0}b.links=Array.isArray(b.links)?b.links.filter(l=>l&&typeof l.u==='string'):[];return b});
for(const b of books)if(!novos.some(x=>x.id===b.id))db('readwrite',s=>s.delete(b.id)).catch(()=>{});
books=novos;
fotografar();localStorage.setItem(KEY,JSON.stringify(books));
/* fotos das capas */
const enviadas=new Map(antes.books.map(b=>[b.id,b.coverT||0]));
for(const b of books){const meu=b.coverT||0,alvo=final.books.find(x=>x.id===b.id).coverT||0;
 if(alvo>meu){const s=await ref('estante-capa-'+b.id).get({source:'server'}),f=s.exists?s.data():null;if(f&&f.t>=alvo){b.cover=fotoOk(f.d)?f.d:'';b.coverT=alvo;const v=visto.get(b.id);if(v)v.c=b.cover}else agendar(15000)}
 else if(meu&&(meu>(enviadas.get(b.id)||0)||!lerJSON(KEY+'-env',{})[b.id+':'+meu])){await ref('estante-capa-'+b.id).set({d:b.cover||'',t:meu});const env=lerJSON(KEY+'-env',{});env[b.id+':'+meu]=1;localStorage.setItem(KEY+'-env',JSON.stringify(env))}}
fotografar();localStorage.setItem(KEY,JSON.stringify(books));
msg='Sincronizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});recusou=false;redesenhar();buscarCapas();
}catch(e){console.warn(e);recusou=e.code==='permission-denied';if(!recusou)agendar(30000);msg=recusou?'A nuvem recusou o acesso (ver regras do Firebase).':'Não consegui enviar agora. Tudo está salvo no aparelho.';redesenhar()}}
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.appendChild(s)});
async function carregar(){if(fapp||carregando||!location.protocol.startsWith('http'))return;carregando=true;
try{for(const m of ['app','auth','firestore'])if(!window.firebase?.[m])await script(`https://www.gstatic.com/firebasejs/13.5.1/firebase-${m}-compat.js`);
fapp=firebase.apps.find(a=>a.name==='estante')||firebase.initializeApp(FB,'estante');
fapp.auth().onAuthStateChanged(x=>{user=x;msg='';unsub?.();unsub=null;if(x){unsub=ref('estante').onSnapshot(d=>{if(!d.metadata.hasPendingWrites&&d.exists&&(j=>txt(j.books)!==txt(books.map(limpo))||j.meta.t!==meta.t)(juntar({books,del,meta},{books:[],del:{},...d.data()})))agendar(800)},()=>{});agendar(0)}redesenhar()})}catch(e){}
carregando=false}
function entrar(){if(!fapp){carregar();return toast('Sem conexão com o login. Tente de novo em instantes.')}
const g=new firebase.auth.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});
fapp.auth().signInWithPopup(g).catch(e=>{if(!/popup-closed|cancelled-popup/.test(e.code||''))toast('Não foi possível entrar ('+(e.code||e.message)+').')})}
function sair(){ask('<p>Sair da conta? Os livros continuam neste aparelho.</p>',()=>fapp.auth().signOut())}
const nuvemCaixa=()=>user?`<div class="card grid"><b>${esc(user.email)}</b><span class="mut">${esc(msg||'Sincronizando…')}</span><button data-act="sync">Sincronizar agora</button><button data-act="sair">Sair da conta</button></div>`
:`<div class="card grid"><span class="mut">Entre para guardar seus livros e textos na nuvem e ver no celular e no computador.</span><button class="pri" data-act="entrar">Entrar com Google</button>${/Android/.test(navigator.userAgent)?'<details><summary>Sua conta Google não aparece?</summary><p class="mut">Abra este endereço no Chrome, entre na sua conta e instale o app por lá.</p></details>':''}</div>`;

const nuvemAviso=()=>user||!location.protocol.startsWith('http')?'':`<div class="card grid" style="margin-bottom:12px"><span>Entre com o Google para guardar tudo na nuvem.</span><button class="pri" data-act="entrar">Entrar com Google</button></div>`;

/* capas automáticas: catálogos públicos; só título e autor são enviados */
const semAcento=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const chaveCapa=b=>semAcento(b.title+'|'+b.author);
async function json(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(u,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
async function procurarCapa(b){const autor=semAcento(String(b.author).split(/ e | & |;/)[0]).split(' ').pop()||'',titulo=semAcento(b.title),temAutor=l=>!autor||(l||[]).some(a=>semAcento(a).includes(autor));let respondeu=0;
try{const j=await json('https://www.googleapis.com/books/v1/volumes?maxResults=8&q='+encodeURIComponent(`intitle:${b.title} inauthor:${b.author}`));respondeu++;
for(const i of j.items||[]){const v=i.volumeInfo||{},t=semAcento(v.title),img=v.imageLinks?.thumbnail;if(img&&temAutor(v.authors)&&t&&(t.includes(titulo)||titulo.includes(t)))return img.replace(/^http:/,'https:').replace('&edge=curl','')}}catch(e){}
try{const j=await json('https://openlibrary.org/search.json?limit=5&fields=author_name,cover_i&q='+encodeURIComponent(b.title+' '+autor));respondeu++;
for(const d of j.docs||[])if(d.cover_i&&temAutor(d.author_name))return `https://covers.openlibrary.org/b/id/${+d.cover_i}-M.jpg`}catch(e){}
return respondeu===2?'':null}
let buscando=false;
async function buscarCapas(){if(buscando||!navigator.onLine||!location.protocol.startsWith('http'))return;buscando=true;let achou=false;
for(const b of [...books]){const k=chaveCapa(b);if(b.cover||b.autoK===k)continue;const u=await procurarCapa(b);if(u===null)continue;b.auto=u;b.autoK=k;achou=achou||!!u;try{localStorage.setItem(KEY,JSON.stringify(books))}catch(e){}}
buscando=false;if(achou)redesenhar()}
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.dataset.auto){const b=books.find(x=>x.id===+i.dataset.auto);if(b){if(navigator.onLine)b.auto='';const s=document.createElement('span');s.className='cover';s.style.background=color(b);s.textContent=b.title[0];i.replaceWith(s)}}},true);
addEventListener('online',()=>{carregar();agendar(500);buscarCapas()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)agendar(500)});
