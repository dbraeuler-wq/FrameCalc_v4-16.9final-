// FrameCalc v16.9 — integrates SVG Gallery (DIN mapping corrected), photos, mirror & calc
let PROFILE_DEPTH = 70; // 70/80
let ADD_W = 100;        // +100 / +120
const round05 = x => Math.round(x*2)/2;
const toNum = v => (v===''||isNaN(+v)?0:+v);

function chooseRv10(fuge){
  fuge = round05(fuge);
  if (fuge>=15 && fuge<=20) return 0;
  if (fuge>20){
    let rv = Math.ceil((fuge-20)/10)*10;
    if (fuge - rv < 15) rv = Math.max(0, rv-10);
    const after = fuge - rv;
    if (after>=15 && after<=20) return rv;
  }
  return 0;
}

// ---------- SVG Icon set (open triangles, correct DIN mapping) ----------
function iconSVG(key, w=150, h=100){
  const grad = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#bae6fd"/></linearGradient></defs>`;
  const frame = (w,h,s=8)=>`<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="6" ry="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="${s}" y="${s}" width="${w-2*s}" height="${h-2*s}" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>`;
  const sash  = (x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="white" stroke="#475569" stroke-width="2"/>`;
  const glass = (x,y,w,h)=>`<rect x="${x+6}" y="${y+6}" width="${w-12}" height="${h-12}" fill="url(#g)" stroke="#93c5fd" stroke-width="1"/>`;
  const pfosten = (x,y,h)=>`<rect x="${x}" y="${y}" width="8" height="${h}" fill="#64748b"/>`;
  const stulp = (x,y,h)=>`<rect x="${x-3}" y="${y}" width="6" height="${h}" fill="#94a3b8"/>`;
  const triOpen=(x,y,w,h,dir)=>{
    const ix=x+10, iy=y+10, iw=w-20, ih=h-20;
    if(dir==='left'){
      return `<path d="M ${ix},${iy+ih/2} L ${ix+iw},${iy} M ${ix},${iy+ih/2} L ${ix+iw},${iy+ih}" stroke="#ef4444" stroke-width="2" fill="none"/>`;
    } else if(dir==='right'){
      return `<path d="M ${ix+iw},${iy+ih/2} L ${ix},${iy} M ${ix+iw},${iy+ih/2} L ${ix},${iy+ih}" stroke="#ef4444" stroke-width="2" fill="none"/>`;
    } else { // up
      return `<path d="M ${ix+iw/2},${iy} L ${ix},${iy+ih} M ${ix+iw/2},${iy} L ${ix+iw},${iy+ih}" stroke="#ef4444" stroke-width="2" fill="none"/>`;
    }
  };
  const I = {
    'dreh_rechts': (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}${sash(12,12,w-24,h-24)}${glass(12,12,w-24,h-24)}${triOpen(12,12,w-24,h-24,'left')}</svg>`,
    'dreh_links':  (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}${sash(12,12,w-24,h-24)}${glass(12,12,w-24,h-24)}${triOpen(12,12,w-24,h-24,'right')}</svg>`,
    'kipp':        (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}${sash(12,12,w-24,h-24)}${glass(12,12,w-24,h-24)}${triOpen(12,12,w-24,h-24,'up')}</svg>`,
    'dk_links':    (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}${sash(12,12,w-24,h-24)}${glass(12,12,w-24,h-24)}${triOpen(12,12,w-24,h-24,'up')}${triOpen(12,12,w-24,h-24,'right')}</svg>`,
    'dk_rechts':   (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}${sash(12,12,w-24,h-24)}${glass(12,12,w-24,h-24)}${triOpen(12,12,w-24,h-24,'up')}${triOpen(12,12,w-24,h-24,'left')}</svg>`,
    '2_pfosten_dk_dk': (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}
      <rect x="${w/2-4}" y="12" width="8" height="${h-24}" fill="#64748b"/>
      ${sash(12,12,w/2-16,h-24)}${glass(12,12,w/2-16,h-24)}${triOpen(12,12,w/2-16,h-24,'up')}${triOpen(12,12,w/2-16,h-24,'right')}
      ${sash(w/2+4,12,w/2-16,h-24)}${glass(w/2+4,12,w/2-16,h-24)}${triOpen(w/2+4,12,w/2-16,h-24,'up')}${triOpen(w/2+4,12,w/2-16,h-24,'left')}
      </svg>`,
    '2_stulp_dkL_drehR': (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}
      ${sash(12,12,w/2-14,h-24)}${glass(12,12,w/2-14,h-24)}${triOpen(12,12,w/2-14,h-24,'up')}${triOpen(12,12,w/2-14,h-24,'right')}
      ${sash(w/2+2,12,w/2-14,h-24)}${glass(w/2+2,12,w/2-14,h-24)}${triOpen(w/2+2,12,w/2-14,h-24,'left')}
      <rect x="${w/2-3}" y="12" width="6" height="${h-24}" fill="#94a3b8"/>
      </svg>`,
    '2_stulp_drehL_dkR': (w,h)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}
      ${sash(12,12,w/2-14,h-24)}${glass(12,12,w/2-14,h-24)}${triOpen(12,12,w/2-14,h-24,'right')}
      ${sash(w/2+2,12,w/2-14,h-24)}${glass(w/2+2,12,w/2-14,h-24)}${triOpen(w/2+2,12,w/2-14,h-24,'up')}${triOpen(w/2+2,12,w/2-14,h-24,'left')}
      <rect x="${w/2-3}" y="12" width="6" height="${h-24}" fill="#94a3b8"/>
      </svg>`,
    'ol_dk_links': (w,h=120)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}
      ${sash(12,12,w-24,26)}${glass(12,12,w-24,26)}
      ${sash(12,40,w-24,h-52)}${glass(12,40,w-24,h-52)}${triOpen(12,40,w-24,h-52,'up')}${triOpen(12,40,w-24,h-52,'right')}
      </svg>`,
    'ol_dk_rechts': (w,h=120)=>`<svg viewBox="0 0 ${w} ${h}" class="iconSvg">${grad}${frame(w,h)}
      ${sash(12,12,w-24,26)}${glass(12,12,w-24,26)}
      ${sash(12,40,w-24,h-52)}${glass(12,40,w-24,h-52)}${triOpen(12,40,w-24,h-52,'up')}${triOpen(12,40,w-24,h-52,'left')}
      </svg>`,
  };
  const fn = I[key] || I['dreh_rechts'];
  return fn(w,h);
}

const ICONS = [
  {key:'dreh_rechts', label:'Dreh rechts (◄)'}, // tip left
  {key:'dreh_links',  label:'Dreh links (►)'},  // tip right
  {key:'kipp',        label:'Kipp (▲)'},
  {key:'dk_links',    label:'DK links (▲ + ►)'},
  {key:'dk_rechts',   label:'DK rechts (▲ + ◄)'},
  {key:'2_pfosten_dk_dk', label:'2‑flg. Pfosten (DK/DK)'},
  {key:'2_stulp_dkL_drehR', label:'2‑flg. Stulp (links DK, rechts Dreh)'},
  {key:'2_stulp_drehL_dkR', label:'2‑flg. Stulp (links Dreh, rechts DK)'},
  {key:'ol_dk_links', label:'Oberlicht + DK links'},
  {key:'ol_dk_rechts', label:'Oberlicht + DK rechts'}
];

// ---------- Calculations (Innenanschlag / No RL / RAE / Vorbau minimal) ----------




function calcInnenOhneRollladen(aB,iB,aH,iH,sAI,sIA,AUF, forceX=null){
  const maxH = iH ? (iH - 30) : Infinity;
  // --- Breite ---
  let bestellB_try = aB + ADD_W; // 70: +100 / 80: +120
  let gSide_try = (iB - bestellB_try)/2;
  let bestellB, X, rvL=0, rvR=0, fugeL=0, fugeR=0;
  if (gSide_try >= 15){
    bestellB = bestellB_try;
    X = (bestellB - aB)/2; // Einstand seitlich
    // zu große Fuge innen? -> seitliche RV in 10er-Schritten, bis 15–20 erreicht
    if (gSide_try > 20){
      const rv = chooseRv10(gSide_try); // z.B. 50 -> 30 -> 20 mm Fuge
      rvL = rvR = rv;
      fugeL = fugeR = Math.round((gSide_try - rv)*2)/2;
    } else {
      fugeL = fugeR = Math.round(gSide_try*2)/2;
    }
  } else {
    // Fallback: Innen − 30 -> genau 15 mm je Seite, keine seitliche RV
    bestellB = iB - 30;
    X = (bestellB - aB)/2;
    fugeL = fugeR = 15;
    rvL = rvR = 0;
  }
  bestellB = Math.round(bestellB*2)/2;
  X = Math.round(X*2)/2;

  // --- Höhe (ohne RAE): oben gleich Seiten-Einstand halten ---
  const h_eq = Math.round((aH + X)*2)/2;
  let bestellH = h_eq;

  // Innen-Top-Referenz
  let fugeO = 0, rvO = 0, warns = [];
  if (sAI){
    const sTopAdj = Math.round((sAI - AUF)*2)/2; // Aufkantung abziehen
    fugeO = Math.round((sTopAdj - bestellH)*2)/2;
    if (fugeO > 20){
      // große Fuge -> RV oben so wählen, dass 15–20 resultiert (bevorzugt 20)
      let rvCand = Math.ceil((fugeO - 20)/10)*10;
      let rest = Math.round((fugeO - rvCand)*2)/2;
      if (rest < 15){ rvCand = Math.max(0, rvCand - 10); rest = Math.round((fugeO - rvCand)*2)/2; }
      rvO = rvCand; fugeO = rest;
    } else if (fugeO < 15){
      // zu klein -> Höhe verringern, um 15 mm zu erreichen (Warnung: top reveal ≠ seitlich)
      const dec = Math.round((15 - fugeO)*2)/2;
      bestellH = Math.round((bestellH - dec)*2)/2;
      fugeO = 15;
      warns.push('Oben <15 mm, Höhe angepasst (oberes Spiegelmaß weicht von seitlich ab).');
    }
  }

  // Innenhöhenlimit beachten (falls bestellH über Limit)
  if (bestellH > maxH){
    const over = bestellH - maxH;
    bestellH = maxH;
    // Nachlimit: fugeO neu berechnen
    if (sAI){
      const sTopAdj = Math.round((sAI - AUF)*2)/2;
      fugeO = Math.round((sTopAdj - bestellH)*2)/2;
      if (fugeO > 20){
        let rvCand = Math.ceil((fugeO - 20)/10)*10;
        let rest = Math.round((fugeO - rvCand)*2)/2;
        if (rest < 15){ rvCand = Math.max(0, rvCand - 10); rest = Math.round((fugeO - rvCand)*2)/2; }
        rvO = rvCand; fugeO = rest;
      } else if (fugeO < 15){
        const dec = Math.round((15 - fugeO)*2)/2;
        bestellH = Math.round((bestellH - dec)*2)/2;
        fugeO = 15;
        warns.push('Oben <15 mm nach Innenlimit, Höhe erneut angepasst.');
      }
    }
  }

  return {bestellB, bestellH, fugeL, fugeR, fugeO, rvL, rvR, rvO, warns, X};
}






function calcRAE(aB,iB,aH,iH,sAI,sIA,AUF){
  const base = calcInnenOhneRollladen(aB,iB,aH,iH,sAI,sIA,AUF,null);
  const basisH = aH - AUF;
  const HK = (aH <= 1400)?185:210;
  const sTopAdj = sAI ? (sAI - AUF) : null;

  let bestellH = round05(basisH - 20);
  let visTop   = round05(basisH - bestellH);

  const topRef = sTopAdj || (iH || null);
  if (topRef && (bestellH + HK) > topRef){
    const targetFuge = 15;
    let cand = round05(topRef - HK - targetFuge);
    cand = Math.min(cand, round05(basisH - 20));
    bestellH = round05(cand);
    visTop   = round05(basisH - bestellH);
  }

  let fugeO = 0;
  if (topRef) fugeO = round05(topRef - (bestellH + HK));
  if (visTop > 20 && topRef){
    if (fugeO < 15 || fugeO > 20){
      let cand = round05(topRef - HK - 15);
      cand = Math.min(cand, round05(basisH - 20));
      if (cand > bestellH){
        bestellH = round05(cand);
        fugeO = round05(topRef - (bestellH + HK));
        visTop = round05(basisH - bestellH);
      }
    }
  }
  if (!topRef) fugeO = 0;

  return {
    bestellB: base.bestellB,
    bestellH: round05(bestellH),
    fugeL: base.fugeL, fugeR: base.fugeR, fugeO,
    rvL: base.rvL, rvR: base.rvR, rvO: 0,
    HK, warns: base.warns, X: base.X, visTop
  };
}

function calcVorbau(aB,iB,aH,iH,sAI,sIA,AUF){
  let fensterB = round05(Math.min(aB, iB - 30));
  let fensterH = round05(Math.min(aH - AUF, iH - 30));
  let fugeL = round05((iB - fensterB)/2);
  let fugeR = round05((iB - fensterB)/2);
  let rvL = chooseRv10(fugeL), rvR = chooseRv10(fugeR);
  fugeL = round05(fugeL - rvL); fugeR = round05(fugeR - rvR);
  let fugeO = round05(iH - fensterH);
  let rvO = chooseRv10(fugeO);
  fugeO = round05(fugeO - rvO);
  const rlB = round05(aB - 15);
  const rlH = round05(aH - 15);
  return {bestellB: fensterB, bestellH: fensterH, fugeL,fugeR,fugeO, rvL,rvR,rvO, rlOrder:`${rlB.toFixed(1)} × ${rlH.toFixed(1)} mm (inkl. Kasten)`, warns:[]};
}

// ---------- UI builders ----------
function iconPickerHTML(i){
  return `<div class="iconGrid">${ICONS.map((ic,idx)=>`
    <div class="iconCard ${idx===0?'active':''}" data-i="${i}" data-icon="${ic.key}" title="${ic.label}">
      ${iconSVG(ic.key, 120, 84)}
      <div class="text-[11px] text-slate-500 px-1 pb-1">${ic.label}</div>
    </div>`).join('')}</div>`;
}

function windowCard(i){
  return `<div class="card" data-window="${i}">
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-lg font-semibold">Fenster ${i}</h3>
      <div class="flex gap-2 noprint">
        <button class="btn btn-outline" data-act="clear" data-i="${i}">Leeren</button>
        <button class="btn btn-solid" data-act="calc" data-i="${i}">Berechnen</button>
      </div>
    </div>

    <div class="grid md:grid-cols-2 gap-4">
      <div><label class="lbl">Raum</label><input id="name_${i}" class="inp"></div>
      <div><label class="lbl">Rollladen</label>
        <select id="rl_${i}" class="inp"><option value="none">Kein</option><option value="rae">Aufsatzkasten (RAE)</option><option value="vorbau">Vorbau (Laibung)</option></select>
      </div>
      <div><label class="lbl">Außen Breite</label><input id="aB_${i}" type="number" step="0.5" class="inp"></div>
      <div><label class="lbl">Innen Breite</label><input id="iB_${i}" type="number" step="0.5" class="inp"></div>
      <div><label class="lbl">Außen Höhe</label><input id="aH_${i}" type="number" step="0.5" class="inp"></div>
      <div><label class="lbl">Innen Höhe</label><input id="iH_${i}" type="number" step="0.5" class="inp"></div>
      <div><label class="lbl">Stich a→i (oben)</label><input id="sAI_${i}" type="number" step="0.5" class="inp"></div>
      <div><label class="lbl">Stich i→a (unten)</label><input id="sIA_${i}" type="number" step="0.5" class="inp"></div>
      <div><label class="lbl">Aufkantung (mm)</label><input id="aufk_${i}" type="number" step="0.5" value="0" class="inp"></div>
    </div>

    <div class="mt-3">
      <div class="text-sm font-medium text-slate-700 mb-1">Fenstertyp</div>
      <div id="icons_${i}">${iconPickerHTML(i)}</div>
    </div>

    <div class="mt-3">
      <div class="flex items-center justify-between noprint">
        <div class="text-sm font-medium text-slate-700">Fotos</div>
        <button class="btn btn-outline" data-act="photo" data-i="${i}">📸 Foto hinzufügen</button>
      </div>
      <div id="photos_${i}" class="mt-2 grid grid-cols-3 gap-2"></div>
    </div>

    <div class="mt-3">
      <label class="chip"><input type="checkbox" id="sm_${i}"> Spiegelmaß-Gruppe</label>
    </div>

    <div id="res_${i}" class="mt-3 text-sm bg-slate-50 border border-slate-200 rounded-xl p-3 hidden"></div>
  </div>`;
}

function buildRows(){
  const n = parseInt(document.getElementById('count').value,10);
  const rows = document.getElementById('rows'); rows.innerHTML='';
  for(let i=1;i<=n;i++){ rows.insertAdjacentHTML('beforeend', windowCard(i)); }
  wireRows();
}

function readIcon(i){
  const act = document.querySelector(`#icons_${i} .iconCard.active`);
  return act ? act.getAttribute('data-icon') : 'dreh_rechts';
}

function readInputs(i){
  return {
    icon: readIcon(i),
    rl: document.getElementById(`rl_${i}`).value,
    name: (document.getElementById(`name_${i}`).value || '').trim(),
    aB: toNum(document.getElementById(`aB_${i}`).value),
    iB: toNum(document.getElementById(`iB_${i}`).value),
    aH: toNum(document.getElementById(`aH_${i}`).value),
    iH: toNum(document.getElementById(`iH_${i}`).value),
    sAI: toNum(document.getElementById(`sAI_${i}`).value),
    sIA: toNum(document.getElementById(`sIA_${i}`).value),
    AUF: toNum(document.getElementById(`aufk_${i}`).value),
  };
}

function calcOne(i){
  const d = readInputs(i);
  let r;
  if (d.rl==='rae') r = calcRAE(d.aB,d.iB,d.aH,d.iH,d.sAI,d.sIA,d.AUF);
  else if (d.rl==='vorbau') r = calcVorbau(d.aB,d.iB,d.aH,d.iH,d.sAI,d.sIA,d.AUF);
  else r = calcInnenOhneRollladen(d.aB,d.iB,d.aH,d.iH,d.sAI,d.sIA,d.AUF,null);
  return {...r, rl:d.rl, name:d.name, icon:d.icon};
}

function showResult(i, note=''){
  const r = calcOne(i);
  const el = document.getElementById(`res_${i}`);
  const rlText = r.rl==='none'?'—':(r.rl==='rae'?'RAE':'Vorbau');
  el.innerHTML = `
    <div class="font-semibold">Bestellmaß Fenster: <span class="mono">${r.bestellB.toFixed(1)} × ${r.bestellH.toFixed(1)} mm</span></div>
    <div class="mt-1 flex items-center gap-2"><span class="text-sm">Typ:</span> <span class="inline-block">${iconSVG(r.icon,120,84)}</span></div>
    <div class="mt-1">Rollladen: ${rlText} ${r.rl==='vorbau' ? (r.rlOrder?`— RL: <span class="mono">${r.rlOrder}</span>`:'') : (r.rl==='rae'?`— HK auto`:``)}</div>
    <div class="mt-1">Fugen L/R/O: <span class="mono">${r.fugeL.toFixed(1)} / ${r.fugeR.toFixed(1)} / ${r.fugeO.toFixed(1)} mm</span></div>
    <div class="mt-1">RV L/R/O: <span class="mono">${r.rvL} / ${r.rvR} / ${r.rvO} mm</span></div>
    ${note?`<div class="mt-1 text-xs text-slate-500">${note}</div>`:''}
  `;
  el.classList.remove('hidden');
  return r;
}

function calcAll(){
  const n = parseInt(document.getElementById('count').value,10);
  const out = document.getElementById('out'); out.innerHTML='';
  for(let i=1;i<=n;i++){
    const r = showResult(i);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="py-2 pr-4">${i}</td>
      <td class="py-2 pr-4">${r.name || '—'}</td>
      <td class="py-2 pr-4">${r.icon}</td>
      <td class="py-2 pr-4">${r.rl==='none'?'—':(r.rl==='rae'?'RAE':'Vorbau')}</td>
      <td class="py-2 pr-4 mono">${r.bestellB.toFixed(1)} × ${r.bestellH.toFixed(1)}</td>
      <td class="py-2 pr-4 mono">${r.fugeL.toFixed(1)} / ${r.fugeR.toFixed(1)} / ${r.fugeO.toFixed(1)}</td>
      <td class="py-2 pr-4 mono">${r.rvL} / ${r.rvR} / ${r.rvO}</td>`;
    out.appendChild(tr);
  }
}

// Photos
const photoStore = {};
function addPhoto(i){
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*'; input.capture = 'environment'; input.multiple = true;
  input.onchange = (e)=> handleFiles(i, e.target.files);
  input.click();
}
function handleFiles(i, files){
  if (!photoStore[i]) photoStore[i] = [];
  const gallery = document.getElementById('photos_'+i);
  [...files].forEach(file=>{
    const reader = new FileReader();
    reader.onload = (ev)=>{
      const url = ev.target.result;
      photoStore[i].push(url);
      const wrap = document.createElement('div');
      wrap.className = 'relative';
      wrap.innerHTML = `<img src="${url}" class="photo-thumb" alt="Foto Fenster ${i}">
        <button class="absolute top-1 right-1 bg-white/80 hover:bg-white text-slate-700 text-xs px-2 py-0.5 rounded" title="Entfernen" onclick="this.parentElement.remove()">×</button>`;
      gallery.appendChild(wrap);
    };
    reader.readAsDataURL(file);
  });
}

// Mirror
async function equalizeSpiegelmass(){
  const n = parseInt(document.getElementById('count').value,10);
  const ids = [];
  for(let i=1;i<=n;i++){ const cb=document.getElementById(`sm_${i}`); const rl=document.getElementById(`rl_${i}`)?.value||'none'; if(cb && cb.checked && rl==='none') ids.push(i); }
  if (ids.length < 2) return;
  const data = ids.map(i=>{
    const d = readInputs(i);
    const r = calcInnenOhneRollladen(d.aB,d.iB,d.aH,d.iH,d.sAI,d.sIA,d.AUF,null);
    return { i, d, X:r.X };
  });
  let targetX = Math.max(...data.map(o=>o.X));
  for (const o of data){
    const r = calcInnenOhneRollladen(o.d.aB,o.d.iB,o.d.aH,o.d.iH,o.d.sAI,o.d.sIA,o.d.AUF, targetX);
    showResult(o.i, 'Spiegelmaß gleichgezogen');
  }
  calcAll();
}

// PDF
async function exportPDF(){
  const { jsPDF } = window.jspdf;
  calcAll();
  document.querySelectorAll('[id^="res_"]').forEach(el=> el.classList.remove('hidden'));
  await new Promise(r=>setTimeout(r,60));
  const root = document.getElementById('exportRoot');
  const canvas = await html2canvas(root, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p','mm','a4');
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgW = pageW;
  const imgH = canvas.height * pageW / canvas.width;
  let position = 0;
  pdf.addImage(imgData, 'PNG', 0, position, imgW, imgH);
  if (imgH > pageH){
    let heightLeft = imgH - pageH;
    position = -pageH;
    while (heightLeft > 0){
      pdf.addPage();
      position += pageH;
      pdf.addImage(imgData, 'PNG', 0, position, imgW, imgH);
      heightLeft -= pageH;
    }
  }
  pdf.save('FrameCalc.pdf');
}

// Wiring
function wireRows(){
  // icon click
  document.querySelectorAll('.iconCard').forEach(div=>{
    div.addEventListener('click', ()=>{
      const i = div.getAttribute('data-i');
      document.querySelectorAll(`#icons_${i} .iconCard`).forEach(d=>d.classList.remove('active'));
      div.classList.add('active');
    });
  });
  document.querySelectorAll('[data-act="calc"]').forEach(btn=> btn.onclick = ()=> showResult(parseInt(btn.getAttribute('data-i'),10)));
  document.querySelectorAll('[data-act="clear"]').forEach(btn=>{
    btn.onclick = (e)=>{
      const i = parseInt(btn.getAttribute('data-i'),10);
      const card = e.target.closest('.card');
      card.querySelectorAll('input[type="number"], input[type="text"]').forEach(el=> el.value='');
      document.getElementById('photos_'+i).innerHTML='';
      const res = document.getElementById('res_'+i); res.innerHTML=''; res.classList.add('hidden');
      document.querySelectorAll(`#icons_${i} .iconCard`).forEach((d,idx)=>d.classList.toggle('active', idx===0));
    };
  });
  document.querySelectorAll('[data-act="photo"]').forEach(btn=> btn.onclick = ()=> addPhoto(parseInt(btn.getAttribute('data-i'),10)));
}

function wireGlobal(){
  // Anzahl
  const sel = document.getElementById('count');
  for(let i=1;i<=21;i++){ const o=document.createElement('option'); o.value=i; o.textContent=i; if(i===2) o.selected=true; sel.appendChild(o); }
  document.getElementById('btnBuild').onclick = ()=> buildRows();
  document.getElementById('btnDemo').onclick = ()=>{
    document.getElementById('count').value = 2; buildRows();
    // Demo 1
    document.getElementById('name_1').value='Büro';
    document.getElementById('aB_1').value='1000'; document.getElementById('iB_1').value='1200';
    document.getElementById('aH_1').value='1000'; document.getElementById('iH_1').value='1200';
    document.getElementById('sAI_1').value='1130'; document.getElementById('sIA_1').value='1070'; document.getElementById('aufk_1').value='30';
    // Demo 2 Vorbau
    document.getElementById('name_2').value='WZ';
    document.getElementById('rl_2').value='vorbau';
    document.getElementById('aB_2').value='2400'; document.getElementById('iB_2').value='2400';
    document.getElementById('aH_2').value='1200'; document.getElementById('iH_2').value='1200';
    document.getElementById('sAI_2').value='1200'; document.getElementById('sIA_2').value='1200'; document.getElementById('aufk_2').value='0';
    calcAll();
  };
  document.getElementById('btnMirror').onclick = equalizeSpiegelmass;
  document.getElementById('btnCalcAll').onclick = calcAll;
  document.getElementById('btnPDF').onclick = exportPDF;

  // Profil Buttons
  document.querySelectorAll('[data-prof]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.querySelectorAll('[data-prof]').forEach(b=>b.classList.remove('ring-2'));
      btn.classList.add('ring-2','ring-brand2');
      PROFILE_DEPTH = parseInt(btn.getAttribute('data-prof'),10);
      ADD_W = parseInt(btn.getAttribute('data-addw'),10);
      calcAll();
    });
  });

  buildRows();
}

document.addEventListener('DOMContentLoaded', wireGlobal);
