import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getFirestore,collection,doc,onSnapshot,writeBatch,updateDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const ready=!String(firebaseConfig.apiKey).startsWith('ISI');
const db=ready?getFirestore(initializeApp(firebaseConfig)):null;
const PK={s:{n:'Sultan',p:10000},m:{n:'Manis',p:7000},n:{n:'Santai',p:5000}};
const IDS='A1 A2 A3 A4 B1 B2 B3 B4 C1 C2 C3 C4 D1 D2 D3 D4'.split(' '),F='.'.repeat(16);
const DAYS=[{l:'Selasa',d:'15 Des',t:[['11.05','....sss...ss.sss'],['13.00','............mn..'],['14.10',F]]},
{l:'Rabu',d:'16 Des',t:[['08.00','nnnnnnnn........'],['09.10','mmmmssmmmmmmmmmm'],['10.35','ssssssss....ss..'],['11.45','nnnnnn..........'],['13.35',F]]},
{l:'Kamis',d:'17 Des',t:[['08.00',F],['09.10',F],['10.35',F],['11.45',F],['13.35',F]]}];
let st={day:0,time:0,pkg:'n',sel:[]},live={},cur=null,busy=false;
try{cur=JSON.parse(localStorage.getItem('bap_pending')||'null')}catch(e){}
const $=i=>document.getElementById(i),rp=n=>'Rp'+n.toLocaleString('id-ID');
function map(d,t){const m={};[...DAYS[d].t[t][1]].forEach((c,i)=>{if(c!='.')m[IDS[i]]=c});return Object.assign(m,live[d+'-'+t]||{})}
function toast(t){const e=$('ts');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),3200)}
function mk(id,m){const b=document.createElement('button'),t=m[id],s=st.sel.includes(id);b.type='button';b.className='seat'+(id[0]=='D'?' cush':'')+(t?' taken':'')+(s?' sel':'');b.textContent=id;if(t)b.dataset.p=PK[t].n;
b.setAttribute('aria-label',t?'Kursi '+id+' sudah di isi paket '+PK[t].n:'Kursi '+id+(s?' dipilih':' kosong'));
b.onclick=()=>{if(t)return toast('Kursi '+id+' sudah di isi (Paket '+PK[t].n+')');st.sel=s?st.sel.filter(x=>x!=id):[...st.sel,id];draw()};return b}
function draw(){const m=map(st.day,st.time);
['A','B','D'].forEach(g=>{$('r'+g).replaceChildren(...IDS.filter(s=>s[0]==g).map(s=>mk(s,m)))});
const c=IDS.filter(s=>s[0]=='C').map(s=>mk(s,m)),l=document.createElement('div'),r=document.createElement('div');l.className=r.className='grp';l.append(c[0],c[1]);r.append(c[2],c[3]);$('rC').replaceChildren(l,r);
$('stamp').classList.toggle('on',IDS.every(s=>m[s]));
$('days').replaceChildren(...DAYS.map((d,i)=>{const b=document.createElement('button');b.className='dy';b.type='button';b.innerHTML=d.l+'<b>'+d.d+'</b>';b.setAttribute('aria-pressed',i==st.day);b.onclick=()=>{st.day=i;st.time=0;st.sel=[];draw()};return b}));
$('times').replaceChildren(...DAYS[st.day].t.map((t,i)=>{const f=16-Object.keys(map(st.day,i)).length,b=document.createElement('button');b.type='button';b.className='tm'+(f?'':' full');b.innerHTML=t[0].replace('.',':')+'<small>'+(f?f+' kosong':'PENUH')+'</small>';b.setAttribute('aria-pressed',i==st.time);b.onclick=()=>{st.time=i;st.sel=[];draw()};return b}));
$('pps').replaceChildren(...['n','m','s'].map(k=>{const b=document.createElement('button');b.type='button';b.className='pp';b.innerHTML='<b>'+PK[k].n+'</b> '+rp(PK[k].p);b.setAttribute('aria-pressed',st.pkg==k);b.onclick=()=>{st.pkg=k;draw()};return b}));
document.querySelectorAll('.pc').forEach(e=>e.setAttribute('aria-pressed',e.dataset.k==st.pkg));
const jd=DAYS[st.day].l+' '+DAYS[st.day].d+', '+DAYS[st.day].t[st.time][0].replace('.',':'),tot=st.sel.length*PK[st.pkg].p;
$('sJ').textContent=jd;$('sK').textContent=st.sel.join(', ')||'Belum dipilih';$('sP').textContent=PK[st.pkg].n;$('sT').textContent=rp(tot);
$('bar').classList.toggle('on',st.sel.length>0);$('bt').textContent=st.sel.length+' kursi · '+rp(tot);
$('pend').innerHTML='';if(cur){const d=document.createElement('div');d.style.cssText='background:#2a1b10;border:2px solid var(--lamp);border-radius:12px;padding:10px 14px;margin-bottom:12px;font-size:15px';d.textContent='Pesanan kursi '+cur.seats.join(', ')+' ('+cur.jd+') belum dikirim bukti bayarnya. ';const b=document.createElement('button');b.className='btn';b.style.padding='6px 16px';b.textContent='Kirim bukti';b.onclick=openPay;d.append(b);$('pend').append(d)}}
function openPay(){$('mi').textContent=cur.seats.join(', ')+' · Paket '+PK[cur.pkg].n+' · '+rp(cur.total);$('pe').textContent='';$('md').classList.add('on')}
if(ready)onSnapshot(collection(db,'seats'),s=>{live={};s.forEach(x=>{const v=x.data();(live[v.d+'-'+v.t]=live[v.d+'-'+v.t]||{})[v.seat]=v.pkg});st.sel=st.sel.filter(i=>!map(st.day,st.time)[i]);draw()},()=>toast('Gagal memuat status kursi. Coba muat ulang.'));
$('pay').onclick=async()=>{const e=$('er');e.textContent='';if(!ready)return e.textContent='Firebase belum dikonfigurasi (lihat README).';if(busy)return;
const n=$('nm').value.trim(),w=$('wa').value.replace(/\D/g,''),m=map(st.day,st.time);
if(!st.sel.length)return e.textContent='Pilih minimal satu kursi di denah.';if(n.length<2)return e.textContent='Isi nama lengkap.';if(w.length<9)return e.textContent='Isi nomor WhatsApp yang valid.';
if(st.sel.some(s=>m[s])){st.sel=st.sel.filter(s=>!m[s]);draw();return e.textContent='Ada kursi yang baru terisi. Pilih kursi lain.'}
busy=true;$('pay').disabled=true;const d=st.day,t=st.time,seats=[...st.sel],pkg=st.pkg,total=seats.length*PK[pkg].p,oid=doc(collection(db,'orders')).id;
try{const b=writeBatch(db);b.set(doc(db,'orders',oid),{name:n,wa:w,d,t,seats,pkg,total,status:'menunggu',at:serverTimestamp()});
seats.forEach(s=>b.set(doc(db,'seats',d+'-'+t+'-'+s),{d,t,seat:s,pkg,st:'held',oid}));await b.commit();
cur={oid,seats,pkg,total,jd:$('sJ').textContent};try{localStorage.setItem('bap_pending',JSON.stringify(cur))}catch(x){}
st.sel=[];draw();openPay()}catch(x){e.textContent='Kursi gagal dipesan. Mungkin baru saja diambil orang lain, coba lagi.'}
busy=false;$('pay').disabled=false};
$('cx').onclick=()=>$('md').classList.remove('on');$('oc').onclick=()=>$('ok').classList.remove('on');
$('pf').onchange=()=>{const f=$('pf').files[0];$('pe').textContent='';if(f){$('pv').src=URL.createObjectURL(f);$('pv').hidden=false}};
function shrink(f){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};im.onerror=no;im.src=URL.createObjectURL(f)})}
$('done').onclick=async()=>{const f=$('pf').files[0],pe=$('pe');if(!f)return pe.textContent='Pilih foto bukti pembayaran dulu.';if(!cur)return;
$('done').disabled=true;pe.textContent='Mengirim...';
try{const proof=await shrink(f);if(proof.length>850000)throw 0;await updateDoc(doc(db,'orders',cur.oid),{proof,status:'bukti',paidAt:serverTimestamp()});
$('oi').textContent='Bukti pembayaran untuk kursi '+cur.seats.join(', ')+' ('+cur.jd+' WIB, Paket '+PK[cur.pkg].n+') sudah masuk ke admin. Kursimu sudah terkunci atas namamu. Tunjukkan layar ini ke panitia saat masuk. Kalau bukti tidak valid, admin akan menghubungi lewat WhatsApp.';
cur=null;try{localStorage.removeItem('bap_pending')}catch(x){}$('pf').value='';$('pv').hidden=true;$('md').classList.remove('on');$('ok').classList.add('on');draw();pe.textContent=''}
catch(x){pe.textContent='Gagal mengirim bukti. Coba foto yang lebih kecil atau ulangi.'}$('done').disabled=false};
document.querySelectorAll('.pc').forEach(e=>{const go=()=>{st.pkg=e.dataset.k;draw();toast('Paket '+PK[st.pkg].n+' dipilih. Sekarang pilih kursimu.');$('kursi').scrollIntoView({behavior:'smooth'})};e.onclick=go;e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();go()}}});
const h=$('hero');['pointermove','pointerdown'].forEach(ev=>h.addEventListener(ev,e=>{const r=h.getBoundingClientRect();h.style.setProperty('--x',e.clientX-r.left+'px');h.style.setProperty('--y',e.clientY-r.top+'px')}));
draw();
