(function(){'use strict';
const $=id=>document.getElementById(id),B=window.BHS_VERIF;
// bahasa lain: kamus keputusan dari aplikasi + teks halaman; kunci yang kosong jatuh ke English
for(const l in (window.BHS_VF_EKSTRA||{}))B[l]=Object.assign({},B.en,window.BHS_VF_EKSTRA[l],(window.BHS_WEB_EKSTRA||{})[l]);
// teks video dan layar foto/video: sama dengan aplikasi (salinan www/bhs/video.js)
for(const l in (window.BHS_VIDEO||{}))B[l]=Object.assign({},B[l]||B.en,window.BHS_VIDEO[l]);
// petunjuk berkas dari WhatsApp (teks-wa.js)
for(const l in (window.BHS_WA||{}))B[l]=Object.assign({},B[l]||B.en,window.BHS_WA[l]);
const NLF=(navigator.language||'en').toLowerCase(),NL0=NLF.split(/[-_]/)[0],NL=(NL0==='zh'&&/hant|[-_](tw|hk|mo)\b/.test(NLF))?'zht':NL0,bhs=B[NL==='in'?'id':NL]?(NL==='in'?'id':NL):'en',t=k=>(B[bhs][k]!==undefined?B[bhs][k]:(B.en[k]!==undefined?B.en[k]:k));
document.documentElement.lang=bhs==='zht'?'zh-Hant':bhs;document.title=t('chkTitle')+' · Datria GPS Camera';document.documentElement.dir=bhs==='ar'?'rtl':'ltr';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t).replace('{p}',t('wPilih')));
const WARNA={asli:'#3f8f5f',diubah:'#c0392b',sah:'#c98a1b',tanpa:'#8a7f74',rusak:'#8a7f74'};
const IKON={asli:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',diubah:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',sah:'<path d="M12 6.5v7M12 17.4v.1"/>',tanpa:'<path d="M6.5 12h11"/>',rusak:'<path d="M9.5 9.2c0-1.5 1-2.4 2.5-2.4s2.5.9 2.5 2.2c0 2-2.5 2.1-2.5 4.2M12 17.3v.1"/>'};
function tampil(st,r){r=r||{};const L=$('hasil');if(!WARNA[st])st='rusak';L.style.setProperty('--sc',WARNA[st]);
  $('pkSegel').firstElementChild.innerHTML='<svg viewBox="0 0 24 24">'+IKON[st]+'</svg>';
  const tv=k=>r.jenis==='video'&&t('v_'+k)!=='v_'+k?t('v_'+k):t(k),T=k=>tv('vf_'+st+'_'+k);let isi=T('a');
  if(st==='sah'){const w=r.palsu?'palsu':r.jamBeda?'jam':r.tanpaJamGps?'nogps':!r.chip||r.chip==='none'?(r.rantai==='gagal'?'rantai':'none'):r.chip==='software'?'sw':r.boot==='bad'?'boot':r.app==='lain'?'app':'none';isi+=' '+tv('vfWhy_'+w)}
  $('pkJudul').textContent=T('t');$('pkIsi').textContent=isi;$('pkSaran').textContent=T('s');$('pkKapan').textContent=t('vfLblKapan')+' '+T('k');
  const meta=$('pkMeta');meta.textContent='';const cip=x=>{const e=document.createElement('span');e.textContent=x;meta.append(e)};
  if(st==='asli'||st==='sah'){if(typeof r.waktu==='number'){const LG=navigator.language||'en-GB';
    if(Number.isFinite(r.zona)&&r.exifSama!==false){/* jam di zona tempat foto diambil (audit putaran 11): "13 Des 2026, 17.04 WIB (GMT+7)" */
      const m=r.zona,h=Math.floor(Math.abs(m)/60),mn=Math.abs(m)%60,gmt='GMT'+(m<0?'-':'+')+h+(mn?':'+String(mn).padStart(2,'0'):''),nm=bhs==='id'&&{420:'WIB',480:'WITA',540:'WIT'}[m];
      cip(new Date(r.waktu+m*60000).toLocaleString(LG,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' '+(nm?nm+' ('+gmt+')':gmt));
      const mb=-new Date(r.waktu).getTimezoneOffset();
      if(mb!==m){const e=document.createElement('span');e.style.cssText='font-size:.8em;opacity:.75;display:block';e.textContent=t('vfJamAnda')+' '+new Date(r.waktu).toLocaleString(LG,{dateStyle:'medium',timeStyle:'short'})+' (GMT'+(mb<0?'-':'+')+Math.floor(Math.abs(mb)/60)+(Math.abs(mb)%60?':'+String(Math.abs(mb)%60).padStart(2,'0'):'')+')';meta.append(e)}}
    else cip(new Date(r.waktu).toLocaleString(LG,{dateStyle:'medium',timeStyle:'long'}))}if(typeof r.lat==='number'&&typeof r.lon==='number')cip('\u2066'+r.lat.toFixed(5)+', '+r.lon.toFixed(5)+'\u2069');if(r.kode)cip(String(r.kode));if(r.durasi)cip(t('vDurasi')+' '+Math.floor(r.durasi/60000)+':'+String(Math.round(r.durasi/1000)%60).padStart(2,'0'))}meta.hidden=!meta.childElementCount;
  const d=$('pkRinci');d.textContent='';const baris=(k,v,n)=>{const e=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=tv(k);b.textContent=tv(v);if(n)b.className=n;e.append(a,b);d.append(e)};
  if(r.gambarSama!==undefined||r.ttSah!==undefined){const ok=r.gambarSama!==false&&r.ttSah!==false;baris('vfRIsi',ok?'vfVUtuh':'vfVBeda',ok?'ok':'bad')}
  if(r.exifSama!==undefined)baris('vfRLokWkt',r.exifSama?'vfVCocok':'vfVTdkCocok',r.exifSama?'ok':'bad');
  if(r.palsu)baris('vfRPalsu','vfVPalsu','warn');
  if(r.jamGps)baris('vfRJam',r.jamBeda?'vfVJamBeda':'vfVJamOk',r.jamBeda?'warn':'ok');else if(r.tanpaJamGps)baris('vfRJam','vfVJamNoGps','warn');
  if(r.chip){const hw=r.chip==='strongbox'||r.chip==='hardware';baris('vfRChip',{strongbox:'vfVChipSb',hardware:'vfVChipHw',software:'vfVChipSw'}[r.chip]||'vfVChipNone',hw?'ok':'warn')}
  if(r.app)baris('vfRApp',r.app==='resmi'?'vfVAppOk':'vfVAppLain',r.app==='resmi'?'ok':'warn');
  if(r.boot)baris('vfRBoot',r.boot==='ok'?'vfVBootOk':'vfVBootNo',r.boot==='ok'?'ok':'warn');
  if(r.rantai&&r.rantai!=='tidak ada')baris('vfRRantai',r.rantai==='sah'?'vfVRantaiOk':'vfVRantaiNo',r.rantai==='sah'?'ok':'bad');
  const pd=$('pkDetail'),pb=$('pkBukti');pd.hidden=true;pb.setAttribute('aria-expanded','false');pb.firstElementChild.textContent=t('vfBukti');
  pb.onclick=()=>{const b=pd.hidden;pd.hidden=!b;pb.setAttribute('aria-expanded',String(b));pb.firstElementChild.textContent=t(b?'vfBuktiTutup':'vfBukti')};
  L.hidden=false;L.scrollIntoView({block:'start'})}
window.tampilHasil=tampil;
let giliran=0;// berkas baru dipilih saat yang lama masih diperiksa: hasil lama diabaikan
async function proses(f){if(!f)return;let r,vid=false;const no=++giliran;$('hasil').hidden=true;$('maju').hidden=true;
  try{const kepala=new Uint8Array(await f.slice(0,12).arrayBuffer());vid=String.fromCharCode(...kepala.subarray(4,8))==='ftyp';
    if(vid&&/^(he|avi|mif)|^msf1/.test(String.fromCharCode(...kepala.subarray(8,12)))){tampil('rusak',{});return}/* foto HEIC/AVIF juga berawalan ftyp, tetapi bukan video */}catch(e){tampil('rusak',{});return}
  if(!vid&&f.size>40*1048576){// batas 40 MB untuk foto agar tab tidak kehabisan memori; video dibaca per 4 MB
    try{tampil('rusak',{})}catch(e){}return}
  const o={akar:window.AKAR_GOOGLE,digestSah:window.DIGEST_RESMI};
  try{r=vid?await DatriaVerif.periksaVideo(f,o,x=>{if(no!==giliran)return;const m=$('maju');m.hidden=x>=1;m.firstElementChild.style.width=Math.round(x*100)+'%';m.lastElementChild.textContent=t('vPeriksa').replace('{p}',Math.round(x*100))}):await DatriaVerif.periksa(new Uint8Array(await f.arrayBuffer()),o)}catch(e){r={jenis:vid?'video':'foto',status:'rusak'}}
  if(no!==giliran)return;$('maju').hidden=true;try{tampil(r.status,r)}catch(e){tampil('rusak',{})}}
const dz=$('drop'),inp=$('berkas');inp.onchange=()=>{proses(inp.files[0]);inp.value=''};
['dragenter','dragover'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.add('seret')}));
['dragleave','drop'].forEach(n=>dz.addEventListener(n,e=>{e.preventDefault();dz.classList.remove('seret')}));
dz.addEventListener('drop',e=>proses(e.dataTransfer.files[0]));
$('lagi').onclick=()=>{$('hasil').hidden=true;window.scrollTo(0,0);inp.click()};
})();
