import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getFirestore,collection,query,orderBy,onSnapshot,writeBatch,doc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app),$=i=>document.getElementById(i);
const TM=[['11.05','13.00','14.10'],['08.00','09.10','10.35','11.45','13.35'],['08.00','09.10','10.35','11.45','13.35']],DY=['Selasa 15 Des','Rabu 16 Des','Kamis 17 Des'];
const PK={s:'Sultan',m:'Manis',n:'Santai'},LB={menunggu:'Menunggu bukti',bukti:'Bukti masuk',lunas:'Lunas',ditolak:'Ditolak'},rp=n=>'Rp'+n.toLocaleString('id-ID');
let all=[],tab='semua',unsub=null;
const jd=o=>DY[o.d]+', '+TM[o.d][o.t].replace('.',':'),wa=n=>{n=n.replace(/\D/g,'');return n.startsWith('0')?'62'+n.slice(1):n};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
$('li').onclick=()=>signInWithPopup(auth,new GoogleAuthProvider()).catch(e=>$('le').textContent='Gagal masuk: '+e.code);
$('lo').onclick=()=>signOut(auth);
onAuthStateChanged(auth,u=>{if(unsub){unsub();unsub=null}$('lo').hidden=!u;$('u').textContent=u?u.email:'';$('lg').hidden=!!u;$('ap').hidden=!u;if(!u)return;
unsub=onSnapshot(query(collection(db,'orders'),orderBy('at','desc')),s=>{all=s.docs.map(d=>({id:d.id,...d.data()}));$('le').textContent='';render()},
()=>{$('lg').hidden=false;$('ap').hidden=true;$('le').textContent='Akun '+u.email+' bukan admin. Keluar lalu masuk dengan akun admin.'})});
function render(){const f=$('q').value.toLowerCase(),c=s=>all.filter(o=>o.status==s),sum=a=>a.reduce((t,o)=>t+o.total,0);
$('sm').innerHTML=`<div>Pesanan<b>${all.length}</b></div><div>Bukti masuk (perlu dicek)<b>${c('bukti').length}</b></div><div>Lunas<b>${c('lunas').length}</b></div><div>Pemasukan lunas<b>${rp(sum(c('lunas')))}</b></div><div>Kursi terisi (lunas)<b>${c('lunas').reduce((t,o)=>t+o.seats.length,0)}</b></div>`;
$('tb').replaceChildren(...['semua','bukti','lunas','menunggu','ditolak'].map(k=>{const b=document.createElement('button');b.textContent=(k=='semua'?'Semua':LB[k])+' ('+(k=='semua'?all.length:c(k).length)+')';b.setAttribute('aria-pressed',tab==k);b.onclick=()=>{tab=k;render()};return b}));
const rows=all.filter(o=>(tab=='semua'||o.status==tab)&&(o.name+o.wa).toLowerCase().includes(f));$('em').hidden=rows.length>0;
$('tr').innerHTML=rows.map(o=>{const t=o.at?.toDate?o.at.toDate().toLocaleString('id-ID',{dateStyle:'short',timeStyle:'short'}):'-',msg=encodeURIComponent(`Halo ${o.name}, ini Atmakala Pictures. Tiket Bawa Aku Pergi kamu: kursi ${o.seats.join(', ')}, ${jd(o)} WIB, Paket ${PK[o.pkg]}, total ${rp(o.total)}. `);
return `<tr><td>${t}</td><td><b>${esc(o.name)}</b><br><a href="https://wa.me/${wa(o.wa)}?text=${msg}" target="_blank" rel="noopener" class="b ok" style="padding:3px 10px;margin-top:4px">WhatsApp ${esc(o.wa)}</a></td><td>${jd(o)}<br><b>${o.seats.join(', ')}</b></td><td>${PK[o.pkg]}<br>${rp(o.total)}</td><td><span class="tag ${o.status}">${LB[o.status]}</span></td><td>${o.proof?`<img src="${o.proof}" data-z="${o.id}" alt="Bukti ${esc(o.name)}">`:'-'}</td>
<td><div class="ac">${o.status=='bukti'||o.status=='menunggu'&&0?'':''}${o.status=='bukti'?`<button class="ok" data-a="ok" data-i="${o.id}">Terima</button>`:''}${o.status=='bukti'||o.status=='menunggu'||o.status=='lunas'?`<button data-a="no" data-i="${o.id}">${o.status=='lunas'?'Batalkan':'Tolak'}</button>`:''}${o.status=='ditolak'?`<button class="g" data-a="del" data-i="${o.id}">Hapus</button>`:''}</div></td></tr>`}).join('')}
$('q').oninput=render;
$('tr').onclick=async e=>{const z=e.target.dataset.z,a=e.target.dataset.a;if(z){$('mi').src=all.find(o=>o.id==z).proof;$('m').classList.add('on');return}if(!a)return;
const o=all.find(x=>x.id==e.target.dataset.i),b=writeBatch(db),sd=s=>doc(db,'seats',o.d+'-'+o.t+'-'+s),od=doc(db,'orders',o.id);
if(a=='ok'){b.update(od,{status:'lunas'});o.seats.forEach(s=>b.update(sd(s),{st:'ok'}))}
else if(a=='no'){if(!confirm('Kursi '+o.seats.join(', ')+' akan dikosongkan kembali. Lanjut?'))return;b.update(od,{status:'ditolak'});o.seats.forEach(s=>b.delete(sd(s)))}
else{if(!confirm('Hapus data pesanan ini?'))return;b.delete(od)}
try{await b.commit()}catch(x){alert('Gagal: '+x.code)}};
$('m').onclick=()=>$('m').classList.remove('on');
$('cv').onclick=()=>{const L=[['Waktu','Nama','WhatsApp','Jadwal','Kursi','Paket','Total','Status']];all.forEach(o=>L.push([o.at?.toDate?o.at.toDate().toISOString():'',o.name,o.wa,jd(o),o.seats.join(' '),PK[o.pkg],o.total,LB[o.status]]));
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+L.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}));a.download='pembeli-bawa-aku-pergi.csv';a.click()};
