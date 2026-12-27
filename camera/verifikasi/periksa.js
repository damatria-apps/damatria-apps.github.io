// Mesin pemeriksa keaslian foto Datria GPS Camera di browser (tanpa server, tanpa unggah). Padanan Keaslian.java + Atestasi.java.
(function(G){'use strict';
const subtle=(G.crypto&&G.crypto.subtle)||require('node:crypto').webcrypto.subtle;
const PAKET='com.damatria.datriagpscamera';
const b64=s=>{const bin=atob(s),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a};
const b64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return b64(s)};
const hex=u=>Array.from(u,x=>x.toString(16).padStart(2,'0')).join('');
const sama=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const gabung=l=>{const n=l.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);let p=0;for(const x of l){o.set(x,p);p+=x.length}return o};
const sha=async(d,alg='SHA-256')=>new Uint8Array(await subtle.digest(alg,d));
const CHALLENGE=null; // dihitung di bawah
// ---- DER mini ----
function tl(b,p){if(p>=b.length)throw new Error('der');const s=p,id=b[p++];const t={s,ctx:(id>>6)===2,cons:!!(id&0x20)};let n=id&0x1f;
  if(n===0x1f){n=0;let x;do{x=b[p++];n=(n<<7)|(x&0x7f)}while(x&0x80)}t.num=n;let l=b[p++];
  if(l>=0x80){let k=l&0x7f;l=0;while(k-->0)l=l*256+b[p++]}t.vs=p;t.ve=p+l;if(t.ve>b.length)throw new Error('der');return t}
const bil=(b,t)=>{let v=0;for(let i=t.vs;i<t.ve;i++)v=v*256+b[i];return v};
// ---- JPEG ----
function segmen(j){if(j.length<4||j[0]!==0xff||j[1]!==0xd8)throw new Error('not jpeg');const out=[];let p=2;
  while(p+4<=j.length){if(j[p]!==0xff)throw new Error('bad jpeg');const m=j[p+1];if(m===0xff){p++;continue}
    if(m===0xda){out.push({m,s:p,e:j.length});return out}
    if(m===0x01||(m>=0xd0&&m<=0xd8)){out.push({m,s:p,e:p+2});p+=2;continue}
    const len=(j[p+2]<<8)|j[p+3];if(len<2||p+2+len>j.length)throw new Error('bad jpeg');out.push({m,s:p,e:p+2+len});p+=2+len}
  throw new Error('no scan')}
async function sidikGambar(j){return hex(await sha(gabung(segmen(j).filter(x=>x.m!==0xe1).map(x=>j.subarray(x.s,x.e)))))}
// v3: seluruh segmen selain APP1 EXIF PERTAMA (APP1 lain, mis. XMP, ikut di-hash)
async function sidikGambar3(j){let lewat=false;const bagian=[];for(const x of segmen(j)){
  if(x.m===0xe1&&!lewat&&x.e-x.s>=10&&String.fromCharCode(...j.subarray(x.s+4,x.s+8))==='Exif'&&j[x.s+8]===0){lewat=true;continue}
  bagian.push(j.subarray(x.s,x.e))}
  return hex(await sha(gabung(bagian)))}
async function sidikScan(j){const sg=segmen(j),sos=sg[sg.length-1];const len=(j[sos.s+2]<<8)|j[sos.s+3];return hex(await sha(j.subarray(sos.s+2+len)))}
// ---- EXIF ----
function exif(j){const o={};try{const a=segmen(j).find(x=>x.m===0xe1&&String.fromCharCode(...j.subarray(x.s+4,x.s+8))==='Exif');if(!a)return o;
  const t=j.subarray(a.s+10,a.e),le=t[0]===0x49,dv=new DataView(t.buffer,t.byteOffset,t.byteLength);
  const u16=p=>dv.getUint16(p,le),u32=p=>dv.getUint32(p,le),SZ={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
  const ifd=off=>{const m={};const n=u16(off);for(let i=0;i<n;i++){const e=off+2+i*12,tag=u16(e),ty=u16(e+2),c=u32(e+4),sz=(SZ[ty]||1)*c,vo=sz>4?u32(e+8):e+8;m[tag]={ty,c,vo}}return m};
  const txt=e=>e?String.fromCharCode(...t.subarray(e.vo,e.vo+e.c)).replace(/\0+$/,''):null;
  const rat=(e,i)=>u32(e.vo+i*8)/u32(e.vo+i*8+4);
  const i0=ifd(u32(4)),ex=i0[0x8769]?ifd(u32(i0[0x8769].vo)):{},gp=i0[0x8825]?ifd(u32(i0[0x8825].vo)):{};
  if(ex[0x9286]){let b0=ex[0x9286].vo;/* awalan jenis 8 byte (ASCII\0\0\0) bisa ada atau tidak: foto Camera 0.1.121 tidak memilikinya (JSON langsung); tanpa pengecekan ini foto asli terbaca "tanpa segel" */if(t[b0]!==0x7b)b0+=8;const b=t.subarray(b0,ex[0x9286].vo+ex[0x9286].c);o.uc=new TextDecoder().decode(b).replace(/\0+$/,'').trim()}
  if(gp[2]&&gp[4]){let la=rat(gp[2],0)+rat(gp[2],1)/60+rat(gp[2],2)/3600,lo=rat(gp[4],0)+rat(gp[4],1)/60+rat(gp[4],2)/3600;
    if(txt(gp[1])==='S')la=-la;if(txt(gp[3])==='W')lo=-lo;o.lat=la;o.lon=lo}
  const jam=txt(ex[0x9003]),zona=txt(ex[0x9011]);
  if(jam){const m=/^(\d+):(\d+):(\d+) (\d+):(\d+):(\d+)$/.exec(jam);if(m){const z=zona&&/^[+-]\d\d:\d\d$/.test(zona)?zona:(zona==='Z'?'+00:00':null);
    if(z){const sg0=z[0]==='-'?-1:1;o.zona=sg0*((+z.slice(1,3))*60+(+z.slice(4,6)));const sg=z[0]==='-'?-1:1;o.waktu=Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6])-sg*((+z.slice(1,3))*60+(+z.slice(4,6)))*60000}
    else o.waktu=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6]).getTime()}}
}catch(e){}return o}
function exifCocok(p,x){const adaGps=x.lat!=null&&x.lon!=null&&!(x.lat===0&&x.lon===0);
  if(p.la!==undefined){if(adaGps&&(Math.abs(x.lat-p.la)>5e-5||Math.abs(x.lon-p.lo)>5e-5))return false}else if(adaGps)return false;
  if(p.w!==undefined){if(x.waktu==null)return false;if(Math.abs(x.waktu-p.w)>2500)return false}return true}
// ---- ECDSA DER -> mentah ----
function derKeRaw(d,n){const s=tl(d,0);const r=tl(d,s.vs),q=tl(d,r.ve);const f=t=>{let a=d.subarray(t.vs,t.ve);while(a.length>n&&a[0]===0)a=a.subarray(1);const o=new Uint8Array(n);o.set(a,n-a.length);return o};return gabung([f(r),f(q)])}
// ---- sertifikat X.509 ----
const OID={ecPub:'2a8648ce3d0201',p256:'2a8648ce3d030107',p384:'2b81040022',rsa:'2a864886f70d010101',ecS256:'2a8648ce3d040302',ecS384:'2a8648ce3d040303',rsaS256:'2a864886f70d01010b',att:'2b06010401d679020111',bc:'551d13'};
const oidHex=(b,t)=>hex(b.subarray(t.vs,t.ve));
function cert(d){const c=tl(d,0),tbs=tl(d,c.vs),sa=tl(d,tbs.ve),sg=tl(d,sa.ve);let p=tbs.vs;let x=tl(d,p);if(x.ctx&&x.num===0)p=x.ve;
  const ser=tl(d,p);const alg=tl(d,ser.ve);const iss=tl(d,alg.ve);const val=tl(d,iss.ve);const sub=tl(d,val.ve);const spki=tl(d,sub.ve);
  const nb=tl(d,val.vs),na=tl(d,nb.ve);const tm=t=>{const s=new TextDecoder().decode(d.subarray(t.vs,t.ve));const g=s.length===15;const y=g?+s.slice(0,4):(+s.slice(0,2)<50?2000:1900)+ +s.slice(0,2),o=g?4:2;return Date.UTC(y,+s.slice(o,o+2)-1,+s.slice(o+2,o+4),+s.slice(o+4,o+6),+s.slice(o+6,o+8),+s.slice(o+8,o+10))};
  const kalg=tl(d,spki.vs);const ka=tl(d,kalg.vs);const kp=tl(d,ka.ve);
  let ext=null,ca=false;let q=spki.ve;while(q<tbs.ve){const e=tl(d,q);q=e.ve;if(e.ctx&&e.num===3){const l=tl(d,e.vs);let r=l.vs;while(r<l.ve){const ex=tl(d,r);r=ex.ve;const o=tl(d,ex.vs);if(oidHex(d,o)===OID.att){let z=tl(d,o.ve);if(d[z.s]===1)z=tl(d,z.ve);ext=d.subarray(z.vs,z.ve)}
    else if(oidHex(d,o)===OID.bc){let z=tl(d,o.ve);if(d[z.s]===1)z=tl(d,z.ve);const sq=tl(d,z.vs);if(sq.vs<sq.ve){const v=tl(d,sq.vs);ca=d[v.s]===1&&d[v.vs]!==0}}}}}
  const jenis=oidHex(d,ka)===OID.rsa?'rsa':(oidHex(d,kp)===OID.p384?'p384':'p256');
  return{raw:d.subarray(c.s,c.ve),tbs:d.subarray(tbs.s,tbs.ve),sigAlg:oidHex(d,tl(d,sa.vs)),sig:d.subarray(sg.vs+1,sg.ve),spki:d.subarray(spki.s,spki.ve),nb:tm(nb),na:tm(na),ext,ca,jenis}}
async function ditandatangani(c,pen){const a=c.sigAlg;
  if(pen.jenis==='rsa'){const k=await subtle.importKey('spki',pen.spki,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);return subtle.verify('RSASSA-PKCS1-v1_5',k,c.sig,c.tbs)}
  const n=pen.jenis==='p384'?48:32,k=await subtle.importKey('spki',pen.spki,{name:'ECDSA',namedCurve:pen.jenis==='p384'?'P-384':'P-256'},false,['verify']);
  return subtle.verify({name:'ECDSA',hash:a===OID.ecS384?'SHA-384':'SHA-256'},k,derKeRaw(c.sig,n),c.tbs)}
// ---- bukti atestasi ----
let CH;
async function bukti(rantai,pubB,akar,digestSah,ref){const h={rantai:'tidak ada',chip:'none',app:null,boot:null,penuh:false};if(!rantai||rantai.length<2)return h;h.rantai='gagal';
  try{CH=CH||await sha(new TextEncoder().encode('datria.gpscamera.keaslian.v2'));const c=rantai.map(cert);
    if(!sama(c[0].spki,pubB))return h;
    // Rantai yang disambung sendiri ditolak: semua penerbit wajib CA, dan ekstensi atestasi hanya boleh ada di daun (dokumentasi Android Key Attestation).
    for(let i=1;i<c.length;i++)if(!c[i].ca||c[i].ext)return h;
    for(let i=0;i+1<c.length;i++){if(!(await ditandatangani(c[i],c[i+1])))return h}
    const top=c[c.length-1];let jang=null;for(const a of akar){if(sama(a.raw,top.raw)||await ditandatangani(top,a)){jang=a;break}}if(!jang)return h;
    // audit putaran 11 T1 (dibuktikan dengan foto nyata): t = notBefore TERBESAR di rantai + 1 menit. Daun Keystore berlaku 1970..2048 (bawaan) dan perantara RKP hanya ~12 hari,
    // jadi bukan waktu daun maupun waktu foto yang dipakai; pada t semua sertifikat berlaku bersamaan. Foto tidak boleh lebih awal dari t.
    // Rantai ke akar RSA lama (serial f92009e853b6b045) dipercaya tanpa melihat masa berlaku (dokumentasi Android).
    const buat=Math.max(...c.map(x=>x.nb));if(ref<buat-864e5)return h;
    const lama=jang.spki.length>300;/* akar RSA 4096 (lama) vs ECDSA P-384 (baru) */
    if(!lama){const t=buat+6e4;for(const x of c){if(t<x.nb||t>x.na)return h}}
    h.rantai='sah';if(!c[0].ext)return h;
    const kd=c[0].ext,s=tl(kd,0);let p=s.vs,x=tl(kd,p);p=x.ve;x=tl(kd,p);const la=bil(kd,x);p=x.ve;x=tl(kd,p);p=x.ve;x=tl(kd,p);const lk=bil(kd,x);p=x.ve;x=tl(kd,p);const ch=kd.subarray(x.vs,x.ve);p=x.ve;x=tl(kd,p);p=x.ve;
    const sw=tl(kd,p);p=sw.ve;const tee=tl(kd,p);const lv=Math.min(la,lk);h.chip=lv>=2?'strongbox':lv===1?'hardware':'software';
    if(!sama(ch,CH)){h.chip='none';h.rantai='gagal';return h}
    for(const l of [sw,tee]){let q=l.vs;while(q<l.ve){const e=tl(kd,q);q=e.ve;if(!e.ctx)continue;
      if(e.num===704){const r=tl(kd,e.vs);let z=tl(kd,r.vs);z=tl(kd,z.ve);const lock=kd[z.vs]!==0;const st=tl(kd,z.ve);h.boot=lock&&bil(kd,st)===0?'ok':'bad'}
      else if(e.num===709){const o=tl(kd,e.vs),id=kd.subarray(o.vs,o.ve),sq=tl(id,0),pk=tl(id,sq.vs),dg=tl(id,pk.ve);let po=false,dok=false,u=pk.vs;
        while(u<pk.ve){const inf=tl(id,u);u=inf.ve;const nm=tl(id,inf.vs);if(new TextDecoder().decode(id.subarray(nm.vs,nm.ve))===PAKET)po=true}
        u=dg.vs;while(u<dg.ve){const d=tl(id,u);u=d.ve;if(digestSah.includes(hex(id.subarray(d.vs,d.ve))))dok=true}h.app=po&&dok?'resmi':'lain'}}}
  }catch(e){if(G.DEBUG_V)console.log('bukti',e);h.rantai='gagal';h.chip='none';h.app=null;h.boot=null}
  h.penuh=h.rantai==='sah'&&(h.chip==='hardware'||h.chip==='strongbox')&&h.app==='resmi'&&h.boot==='ok';return h}
// ---- pemeriksaan utama ----
async function periksa(j,opsi){opsi=opsi||{};const akar=(opsi.akar||[]).map(b64).map(cert),digestSah=opsi.digestSah||[];const r={};
  if(j.length<4||j[0]!==0xff||j[1]!==0xd8)return{status:'rusak'};
  const x=exif(j);let cat=null;try{if(x.uc&&x.uc.startsWith('{'))cat=JSON.parse(x.uc).dgc||null}catch(e){}
  if(!cat||!(cat.startsWith('DGC1.')||cat.startsWith('DGC2.')))return{status:'tanpa'};
  if(cat.length>200000)return{status:'diubah'};const v2=cat.startsWith('DGC2.'),b=cat.split('.');if(b.length!==(v2?5:4))return{status:'diubah'};
  try{const payload=new TextDecoder().decode(b64u(b[1])),tt=b64u(b[2]),pubB=b64u(b[3]);
    const pub=await subtle.importKey('spki',pubB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const ttOk=await subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,derKeRaw(tt,32),new TextEncoder().encode(payload));
    const p=JSON.parse(payload),ver=p.v||1;const gambarOk=p.h===(ver>=3?await sidikGambar3(j):ver>=2?await sidikGambar(j):await sidikScan(j));
    r.waktu=p.w;if(Number.isFinite(x.zona))r.zona=x.zona;/* menit timur UTC dari EXIF OffsetTimeOriginal; jam dinding+zona harus cocok dengan waktu bertanda tangan (exifCocok) */if(p.la!==undefined){r.lat=p.la;r.lon=p.lo}if(p.k)r.kode=p.k;if(p.fk)r.palsu=true;
    const exifOk=exifCocok(p,x);
    if(p.g&&p.w>0){r.jamGps=p.g;if(Math.abs(p.w-p.g)>120000)r.jamBeda=true}
    let bk={rantai:'tidak ada',chip:'none',app:null,boot:null,penuh:false};
    if(v2&&b[4].length>0){const bag=b[4].split('~');if(bag.length>6)bk={rantai:'gagal',chip:'none',app:null,boot:null,penuh:false};else bk=await bukti(bag.map(b64u),pubB,akar,digestSah,p.g||p.w)}
    r.rantai=bk.rantai;if(bk.rantai!=='tidak ada'){r.chip=bk.chip;if(bk.app)r.app=bk.app;if(bk.boot)r.boot=bk.boot}
    r.exifSama=exifOk;r.gambarSama=gambarOk;r.ttSah=ttOk;
    if(!p.g||!(p.g>0))r.tanpaJamGps=true; // audit S1: tanpa jam satelit, jam HP tidak bisa diperiksa
    const ragu=!!p.fk||!!r.jamBeda||!!r.tanpaJamGps; // lokasi palsu / jam HP jauh dari jam satelit / jam tak bisa dicek: tidak boleh 'asli'
    r.status=!ttOk||!gambarOk||!exifOk?'diubah':(bk.penuh&&!ragu?'asli':'sah');
  }catch(e){r.status='diubah'}
  return r}
// ---- VIDEO (segel DGV1: kotak uuid terakhir di MP4). Berkas dibaca per 4 MB, jadi video besar tidak memenuhi memori ----
const BLOK=4<<20,IDV='b3a7d1c05e2f4a6f9c1d44475631a001';
const baca=async(f,a,z)=>new Uint8Array(await f.slice(a,z).arrayBuffer());
async function periksaVideo(f,opsi,maju){opsi=opsi||{};const N=f.size,r={jenis:'video'};let p=0,sg=null,buntut=false;
  while(p+8<=N){const h=await baca(f,p,p+32),dv=new DataView(h.buffer),nm=String.fromCharCode(...h.subarray(4,8));let n=dv.getUint32(0);
    if(p===0&&nm!=='ftyp')return{jenis:'video',status:'rusak'};
    if(n===1)n=h.length>=16?Number(dv.getBigUint64(8)):0;else if(n===0)n=N-p;
    if(n<8||p+n>N){buntut=true;break}
    if(sg)buntut=true;
    if(nm==='uuid'&&n<=200000&&hex(h.subarray(8,24))===IDV){sg={a:p,z:p+n};buntut=false}
    p+=n}
  if(p<N)buntut=true;
  if(!sg)return{jenis:'video',status:p<N?'rusak':'tanpa'};
  try{const cat=new TextDecoder().decode(await baca(f,sg.a+24,sg.z)),b=cat.split('.');if(b.length!==5||b[0]!=='DGV1')return{jenis:'video',status:'diubah'};
    const isi=new TextDecoder().decode(b64u(b[1])),pubB=b64u(b[3]),pub=await subtle.importKey('spki',pubB,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const ttOk=await subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,derKeRaw(b64u(b[2]),32),new TextEncoder().encode(isi)),q=JSON.parse(isi);
    if(q.t!=='video')return{jenis:'video',status:'diubah'};
    let lokOk=true,ok=!buntut&&q.n===sg.a;const x=q.x;if(x&&!(x[0]>=0&&x[1]>=8&&x[1]<=1024&&x[0]+x[1]<=sg.a))ok=false;
    // kotak lokasi: hanya boleh berisi lokasi yang ditandatangani, atau dikosongkan Android ("free" + nol, atau nol semua di sebagian HP)
    if(ok&&x){const l=await baca(f,x[0],x[0]+x[1]),j=String.fromCharCode(...l.subarray(0,4));
      if(j==='free'||j==='\0\0\0\0'){lokOk=l.subarray(4).every(v=>v===0);r.lokasiDisembunyikan=lokOk}
      else{const m=/([+-]\d+\.\d+)([+-]\d+\.\d+)/.exec(String.fromCharCode(...l.subarray(8)));lokOk=j==='\xa9xyz'&&!!m&&Math.abs(+m[1]-q.la)<2e-4&&Math.abs(+m[2]-q.lo)<2e-4}}
    if(ok){const ds=[];for(let o=0;o<sg.a;o+=BLOK){const z=Math.min(o+BLOK,sg.a),u=await baca(f,o,z);
        if(x){const a=Math.max(x[0],o),e=Math.min(x[0]+x[1],z);if(a<e)u.fill(0,a-o,e-o)}
        ds.push(await sha(u));if(maju)maju(z/sg.a)}
      ok=hex(await sha(gabung(ds)))===q.h}
    const bag=b[4]?b[4].split('~'):[],bk=bag.length>6?{rantai:'gagal',chip:'none'}:await bukti(bag.map(b64u),pubB,(opsi.akar||[]).map(b64).map(cert),opsi.digestSah||[],q.g||q.w);
    r.waktu=q.w;r.durasi=q.d;if(Number.isFinite(q.z))r.zona=q.z;if(q.la!==undefined){r.lat=q.la;r.lon=q.lo}if(q.k)r.kode=q.k;if(q.fk)r.palsu=true;
    if(q.g>0){r.jamGps=q.g;if(Math.abs(q.w-q.g)>120000)r.jamBeda=true}else r.tanpaJamGps=true;
    r.rantai=bk.rantai;if(bk.rantai!=='tidak ada'){r.chip=bk.chip;if(bk.app)r.app=bk.app;if(bk.boot)r.boot=bk.boot}
    r.gambarSama=ok;r.ttSah=ttOk;r.exifSama=lokOk;
    r.status=!ttOk||!ok||!lokOk?'diubah':(bk.penuh&&!r.palsu&&!r.jamBeda&&!r.tanpaJamGps?'asli':'sah');
  }catch(e){r.status=e&&e.name==='NotReadableError'?'rusak':'diubah'}
  return r}
G.DatriaVerif={periksa,periksaVideo};if(typeof module!=='undefined')module.exports=G.DatriaVerif;
})(typeof window!=='undefined'?window:globalThis);
