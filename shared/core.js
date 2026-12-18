// ============================================================
// core.js — ของที่ทุกหน้าใช้ร่วมกัน
//   1. รายชื่อวิชาและเกม  (เพิ่มเกมใหม่ = เพิ่มบรรทัดใน GAMES)
//   2. ผู้เล่นที่ล็อกอินอยู่
//   3. การตั้งค่าของครู
//   4. การบันทึก/อ่านคะแนน
//
// ตอนนี้ข้อมูลทั้งหมดเก็บใน localStorage (อยู่ในเบราว์เซอร์เครื่องนี้เครื่องเดียว)
// ของจริง: ทีมระบบเปลี่ยนแค่ฟังก์ชันในหมวด 2–4 ให้ไปคุยกับเซิร์ฟเวอร์
// หน้าเกมไม่ต้องแก้อะไรเลย
// ============================================================

// ---------- 1. วิชาและเกม ----------
const SUBJECTS = {
  chem:    {name:'เคมี', color:'var(--yellow)'},
  physics: {name:'ฟิสิกส์', color:'var(--blue)'},
  bio:     {name:'ชีววิทยา', color:'var(--green)'},
  social:  {name:'สังคม / ประวัติศาสตร์', color:'var(--red)'},
  lang:    {name:'ภาษา', color:'#8E4FC9'},
};

// ready:false = ยังไม่ทำ จะขึ้นเป็นการ์ดจางๆ ว่า "เร็วๆ นี้"
// badge = ภาพปกชั่วคราวบนการ์ดเกม · art = ไฟล์ภาพปกจริง (ถ้ามี จะใช้แทน badge) เช่น art:'art/checkpoint.png'
const GAMES = [
  {id:'chem-periodic', badge:'He', subject:'chem', name:'ตารางธาตุ',  desc:'หาตำแหน่งธาตุในตาราง', level:'ม.4', file:'games/chem-periodic.html', ready:true},
  {id:'chem-compound', badge:'NaCl', subject:'chem', name:'ประกอบสาร', desc:'ต่อไอออนให้เป็นสูตรสาร', level:'ม.4', file:'games/chem-compound.html', ready:true},
  {id:'chem-potion', badge:'MgSO<sub>4</sub>',   subject:'chem', name:'ร้านยาแม่มด', desc:'ปรุงยาให้ลูกค้า · เดี่ยว / แข่งทีม', level:'ม.4', file:'games/chem-potion.html', ready:true},
  {id:'chem-territory', badge:'Cl', subject:'chem', name:'ยึดดินแดนตารางธาตุ', desc:'ยึดช่องให้ได้บิงโก · กับบอท / หลายทีม', level:'ม.4', file:'games/chem-territory.html', ready:true},
  {id:'chem-connect', badge:'Ne', subject:'chem', name:'เรียงธาตุ', desc:'ลากแผ่นธาตุลงตาราง · เรียง 4 แบบ Connect 4', level:'ม.4', file:'games/chem-connect.html', ready:true},
  {id:'chem-checkpoint', badge:'CaCl<sub>2</sub>', subject:'chem', name:'Zero Charge', desc:'ด่านประจุศูนย์ · ขนสารผ่านด่าน บลัฟได้ · 3–7 คน', level:'ม.4', file:'games/chem-checkpoint.html', ready:true},
  {id:'thai-newsroom', badge:'ข่าว', subject:'lang', name:'ห้องข่าวเดือด', desc:'ภาษาไทย · เขียนพาดหัว ทายข่าวบรรณาธิการ จับผิด! · 4–8 คน', level:'ม.4–6', file:'games/thai-newsroom.html', ready:true},
  {id:'thai-newsroom-v2', badge:'ข่าว', subject:'lang', name:'ห้องข่าวเดือด (แบบแก้)', desc:'ภาษาไทย · โจทย์เดียวกัน เขียนพาดหัว โหวตอันที่ชอบ · ง่าย/กลาง/ยาก · มีโหมดครูคุม · 3–8 คน', level:'ม.4–6', file:'games/thai-newsroom-v2.html', ready:true},
  {id:'eng-newsroom', badge:'NEWS', subject:'lang', name:'Breaking Desk', desc:'English · ห้องข่าวเดือดฉบับภาษาอังกฤษ OBJECTION! · 4–8 คน', level:'ม.4–6', file:'games/eng-newsroom.html', ready:true},
  {id:'lit-court', badge:'ศาล', subject:'lang', name:'ศาลวรรณคดี', desc:'ภาษาไทย · โต้วาทีในศาล สวมบทตัวละครวรรณคดี ขอทัดทาน! · 5–6 คน ออนไลน์', level:'ม.4–6', file:'games/lit-court.html', ready:true},
  {id:'lit-court-v2', badge:'ศาล', subject:'lang', name:'ศาลวรรณคดี (แบบแก้)', desc:'ภาษาไทย · โต้วาทีในศาล เป้าหมายเดียว ชนะความ · ง่าย/กลาง/ยาก · 5–6 คน', level:'ม.4–6', file:'games/lit-court-v2.html', ready:true},
  {id:'phys-bridge',   subject:'physics', name:'สร้างสะพาน', desc:'แรงและสมดุล', level:'ม.4', ready:false},
  {id:'bio-phylum',    subject:'bio', name:'แยกไฟลัม', desc:'จัดสัตว์เข้าไฟลัมจากลักษณะ', level:'ม.4', ready:false},
];
const gameById = id => GAMES.find(g => g.id === id);

// ---------- ตัวช่วยเก็บข้อมูล ----------
const _mem = {};
function storeGet(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return k in _mem ? _mem[k] : d; } }
function storeSet(k, v){ _mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

// ---------- 2. ผู้เล่น ----------
function getPlayer(){ return storeGet('edu_player', null); }
function setPlayer(p){ storeSet('edu_player', p); }
function logout(){ storeSet('edu_player', null); }
// ใช้ในหน้าเกม: ถ้ายังไม่ล็อกอินให้เด้งกลับหน้าแรก
function requirePlayer(rootPath = '../'){
  const p = getPlayer();
  if (!p) location.href = rootPath + 'index.html';
  return p;
}

// ---------- 3. การตั้งค่าก่อนเข้าเกม ----------
// ผู้เล่นตั้งเองในหน้าเตรียมเกม · จำแยกรายเกม (ไม่มีหน้าครูแล้ว)
const DEFAULT_SETTINGS = {difficulty:'easy', pool:'basic', board:'top5', table:'yes'};
const DIFF_TH  = {easy:'ง่าย', mid:'กลาง', hard:'ยาก'};
const gameKey = () => 'edu_settings_' + (location.pathname.split('/').pop().replace(/\.html$/, '') || 'index');
function getSettings(){ return Object.assign({}, DEFAULT_SETTINGS, storeGet(gameKey(), {})); }
function saveSettings(s){ storeSet(gameKey(), Object.assign(getSettings(), s)); }

// แผงตั้งค่าในหน้าเตรียมเกม: วางไว้เหนือปุ่มเริ่มเกม (หรือบนสุดของแผง ถ้า top:true)
//   diffNotes = {easy:'...', mid:'...', hard:'...'} อธิบายว่าแต่ละระดับต่างกันยังไง
//   extras = [{key, label, options:[[ค่า, ชื่อ], ...]}] ตัวเลือกเฉพาะเกม
// เปลี่ยนค่าแล้วโหลดหน้าใหม่ เพราะเกมคำนวณกติกาจากค่าตั้งค่าตอนเปิดหน้า
function mountSettings({diffNotes = {}, extras = [], top = false} = {}){
  const anchor = document.getElementById('settingTag');
  if (!anchor) return;
  const host = anchor.closest('.spread') || anchor;
  const st = getSettings();
  if (!document.getElementById('setStyle')){
    const css = document.createElement('style'); css.id = 'setStyle';
    css.textContent = `.gameset{margin-top:14px;padding-top:12px;border-top:2px dashed var(--line)}
      .gameset .lbl{font-size:14px;color:var(--muted);margin:10px 0 6px}
      .gameset .seg{display:flex;gap:8px;flex-wrap:wrap}
      .gameset .seg button{padding:8px 16px}
      .gameset .note{font-size:13.5px;color:var(--muted);margin-top:8px}`;
    document.head.appendChild(css);
  }
  const seg = (key, options) => `<div class="seg">${options.map(([v, t]) => `<button type="button" class="${st[key] === v ? '' : 'ghost'}" data-setkey="${key}" data-setval="${v}" aria-pressed="${st[key] === v}">${t}</button>`).join('')}</div>`;
  const box = document.createElement('div'); box.className = 'gameset';
  if (top) box.style.cssText = 'margin:0 0 6px;padding:0 0 12px;border-top:none;border-bottom:2px dashed var(--line)';
  box.innerHTML = `${top ? '' : '<h3 style="margin:0">ตั้งค่าก่อนเล่น</h3>'}
    <div class="lbl">ระดับความยาก</div>${seg('difficulty', [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']])}
    ${diffNotes[st.difficulty] ? `<div class="note">${diffNotes[st.difficulty]}</div>` : ''}
    ${extras.map(x => `<div class="lbl">${x.label}</div>${seg(x.key, x.options)}`).join('')}`;
  // top: วางไว้บนสุดของแผงตั้งค่า (ใต้หัวข้อ) ให้เลือกก่อนกรอกอย่างอื่น เพราะเปลี่ยนค่าแล้วหน้าโหลดใหม่
  const panelHead = top && host.closest('.panel') && host.closest('.panel').querySelector('h2');
  if (panelHead) panelHead.after(box); else host.parentNode.insertBefore(box, host);
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-setkey]'); if (!b) return;
    saveSettings({[b.dataset.setkey]: b.dataset.setval});
    location.reload();
  });
}

// ---------- 4. คะแนน ----------
// รูปแบบเดียวกันทุกเกม: ใคร เล่นอะไร ได้เท่าไหร่ ผิดข้อไหน
function saveResult({gameId, score, correct, total, wrong}){
  const p = getPlayer() || {id:'?', name:'?'};
  const rec = {studentId:p.id, name:p.name, gameId, score, correct, total, wrong,
               difficulty:getSettings().difficulty, at:new Date().toISOString()};
  const all = storeGet('edu_results', []); all.push(rec); storeSet('edu_results', all);
  return rec;
}
function getResults(gameId){
  const all = storeGet('edu_results', []);
  return gameId ? all.filter(r => r.gameId === gameId) : all;
}
function clearResults(){ storeSet('edu_results', []); }

// ---------- ตัวช่วยทั่วไป ----------
const $ = id => document.getElementById(id);
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
const esc = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const fmtTime = iso => new Date(iso).toLocaleString('th-TH', {dateStyle:'short', timeStyle:'short'});
