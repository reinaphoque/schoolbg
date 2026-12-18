// ============================================================
// tours.js — โหมด "ทีละขั้น": เล่นเกมจริงตามบท พร้อมคำอธิบายทีละขั้น
//   • เริ่มจากปุ่ม "▶ ทีละขั้น" มุมขวาบน หรือปุ่มท้ายคู่มือวิธีเล่น
//   • ระหว่างทัวร์ เวลาในเกมหยุดนิ่ง (ตัวจับเวลา ลูกค้า บอท) จนกว่าขั้นนั้นจะสั่งให้เวลาเดิน
//   • ปุ่มเกมกดเองไม่ได้ ทัวร์เป็นคนกดให้ · ย้อนกลับ = โหลดหน้าใหม่แล้วเล่นซ้ำถึงขั้นก่อนหน้า
// ต้องโหลดหลัง howto.js และก่อนสคริปต์ของเกม (เพื่อหยุดเวลาได้ตั้งแต่เกมเริ่ม)
// เพิ่มทัวร์เกมใหม่: เพิ่ม key ใน TOURS · แต่ละขั้น = {cap, hl, run}
//   cap: ข้อความ (หรือฟังก์ชันคืนข้อความ) · hl: selector ที่จะไฮไลต์ (string / array / ฟังก์ชัน)
//   run: async (T) => {...} สั่งเกมก่อนแสดงขั้นนี้ — T.click / T.fill / T.flow(ms) / T.until(fn)
// ============================================================
(function(){
const KEY = location.pathname.split('/').pop().replace(/\.html$/, '');
const SS = 'edu_tour';
let cur = null; try { cur = JSON.parse(sessionStorage.getItem(SS) || 'null'); } catch(e){}
// ลิงก์จากหน้าแรก ?tour = เริ่มทีละขั้นทันที
if (/[?&]tour(&|=|$)/.test(location.search)){ cur = {key:KEY, i:0}; try { sessionStorage.setItem(SS, JSON.stringify(cur)); } catch(e){} history.replaceState(null, '', location.pathname + '?nohowto'); }
const ACTIVE = !!(cur && cur.key === KEY);

// ---------- หยุดเวลา ----------
const RT = {st:window.setTimeout.bind(window), si:window.setInterval.bind(window), ct:window.clearTimeout.bind(window), ci:window.clearInterval.bind(window),
  raf:window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : null, pnow:performance.now.bind(performance), dnow:Date.now};
let paused = true, off = 0, pAt = RT.pnow();
const vnow = () => (paused ? pAt : RT.pnow()) - off;
function pause(){ if (!paused){ paused = true; pAt = RT.pnow(); } }
function resume(){ if (paused){ off += RT.pnow() - pAt; paused = false; } }
if (ACTIVE){
  const t0 = RT.pnow(), d0 = RT.dnow();
  performance.now = () => vnow();
  Date.now = () => d0 + (vnow() - t0);
  let seq = 0; const map = {};
  window.setTimeout = (fn, ms = 0, ...a) => {
    const id = ++seq;
    const arm = d => { map[id] = RT.st(() => { if (paused){ arm(120); return; } delete map[id]; if (typeof fn === 'function') fn(...a); }, d); };
    arm(ms); return id;
  };
  window.clearTimeout = id => { if (map[id]){ RT.ct(map[id]); delete map[id]; } };
  window.setInterval = (fn, ms = 0, ...a) => RT.si(() => { if (!paused) fn(...a); }, ms);
  window.clearInterval = id => RT.ci(id);
  if (RT.raf) window.requestAnimationFrame = fn => RT.raf(t => paused ? window.requestAnimationFrame(fn) : fn(t));
}

// ---------- ตัวสั่งเกม ----------
const sleep = ms => new Promise(r => RT.st(r, ms));
const vis = el => el && (el.offsetParent !== null || getComputedStyle(el).position === 'fixed');
const T = {
  fast:false,
  $: s => document.querySelector(s),
  $$: s => [...document.querySelectorAll(s)],
  wait: ms => sleep(T.fast ? Math.min(ms, 40) : ms),
  async click(sel){
    const el = typeof sel === 'string' ? [...document.querySelectorAll(sel)].find(vis) || document.querySelector(sel) : sel;
    if (!el) throw new Error('ไม่เจอ ' + sel);
    el.click(); await T.wait(180);
  },
  async fill(sel, v){
    const el = document.querySelector(sel); if (!el) throw new Error('ไม่เจอ ' + sel);
    el.value = v; el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true}));
    await T.wait(80);
  },
  async flow(ms){ resume(); await sleep(ms); pause(); },               // ให้เวลาในเกมเดิน ms มิลลิวินาที
  async until(fn, max = 8000){ resume(); const t = RT.pnow(); while (!fn() && RT.pnow() - t < max) await sleep(80); pause(); },
};

// ============================================================
// บททัวร์ของแต่ละเกม
// ============================================================
const txt = s => (document.querySelector(s) || {}).textContent || '';
const TOURS = {};

// ---------- ตารางธาตุ ----------
TOURS['chem-periodic'] = {title:'ตารางธาตุ', steps:[
  {cap:'นี่คือหน้าเริ่มเกม · เลือก<b>ระดับความยาก</b>ก่อนเล่น ง่าย = 20 ธาตุแรกและบอกสัญลักษณ์ · กลาง = บอกคาบ · ยาก = บอกแค่ชื่อ', hl:'.gameset'},
  {run:async T => { await T.click('#btnStart'); }, cap:() => `เกมขึ้นชื่อธาตุ <b>${txt('#target')}</b> · ใต้ชื่อมีคำใบ้ตามระดับที่เลือก`, hl:['#target', '#hint']},
  {cap:'แต่ละข้อมีเวลา <b>15 วินาที</b> ตอบเร็วได้โบนัสมากขึ้น · ระหว่างดูทีละขั้น เวลาหยุดไว้ให้ก่อน', hl:'.timer'},
  {run:async T => { const q = ELEMENTS.find(e => e.th === txt('#target')); await T.click(`#pt .el[data-s="${q.s}"]`); },
    cap:() => `แตะช่องในตารางที่คิดว่าใช่ · ช่องที่เลือกจะเปลี่ยนสี เปลี่ยนใจแตะช่องอื่นได้`, hl:['#pt .el.sel', '#selTxt']},
  {run:async T => { await T.click('#btnSubmit'); }, cap:'กด<b>ยืนยัน</b> · ถูกได้ 100 + โบนัสเวลา · เกมบอกเลขอะตอม หมู่ และคาบของธาตุนั้น', hl:'#feedback'},
  {run:async T => { await T.click('#btnNext'); const q = ELEMENTS.find(e => e.th === txt('#target')); const w = T.$$('#pt .el.click').find(el => el.dataset.s !== q.s); await T.click(w); await T.click('#btnSubmit'); },
    cap:'ลองตอบผิดดูบ้าง · <b>ไม่ลบคะแนน</b> ช่องที่ถูกจะเป็นสีเขียว ช่องที่เราแตะเป็นสีแดง จะได้จำตำแหน่งจริง', hl:['#pt .el.right', '#feedback']},
  {cap:'เล่นครบ 10 ข้อ แล้วดูคะแนนกับอันดับ · ข้อที่ตอบผิดจะขึ้นเป็น "ข้อที่ควรทบทวน"', hl:['#qCount', '#scoreTag']},
]};

// ---------- ประกอบสาร ----------
const cmpNow = () => COMPOUNDS.find(c => c[0] === txt('#target'));
TOURS['chem-compound'] = {title:'ประกอบสาร', steps:[
  {cap:'ตั้งค่าก่อนเล่น: <b>ระดับ</b> (โชว์ประจุไหม) · <b>ชุดสาร</b> (มีไอออนกลุ่มไหม) · เปิด<b>ตารางธาตุ</b>ระหว่างเล่นได้ไหม', hl:'.gameset'},
  {run:async T => { await T.click('#btnStart'); }, cap:() => `เกมขึ้นชื่อสาร <b>${txt('#target')}</b> · ต้องต่อไอออนให้เป็นสูตรของสารนี้`, hl:'#target'},
  {cap:'ด้านล่างคือ<b>การ์ดไอออน 5 ใบ</b> มีตัวจริง 2 ชนิด ที่เหลือเป็นตัวหลอก · ชมพู = ไอออนบวก · ฟ้า = ไอออนลบ', hl:'#hand'},
  {run:async T => { const [, cat] = cmpNow(); await T.click(`#hand .ion[data-k="${cat}"]`); },
    cap:'แตะการ์ด (หรือลาก) ลงช่องตรงกลาง · มาตรวัดบอก<b>ประจุรวม</b> ตอนนี้ยังไม่เป็น 0', hl:['#tray', '#meter']},
  {run:async T => { const [, cat, an] = cmpNow(); const [nc, na] = counts(cat, an); for (let i = 1; i < nc; i++) await T.click(`#hand .ion[data-k="${cat}"]`); for (let i = 0; i < na; i++) await T.click(`#hand .ion[data-k="${an}"]`); },
    cap:'ใส่การ์ดซ้ำได้จนประจุรวมเป็น <b>0</b> · ใส่ผิดให้แตะการ์ดในช่องเพื่อเอาออก หรือกด "ล้าง"', hl:['#tray', '#meter']},
  {run:async T => { await T.click('#btnSubmit'); }, cap:'กด<b>ส่งคำตอบ</b> · เกมเฉลยสูตรพร้อมเหตุผลว่าทำไมต้องใช้ไอออนแต่ละตัวกี่ตัว', hl:'#feedback'},
  {cap:'ระหว่างเล่นกดเปิด<b>ตารางธาตุ</b>ดูได้ (ถ้าตั้งไว้) · ครบ 10 ข้อแล้วดูคะแนนและข้อที่ควรทบทวน', hl:['#btnTable', '#qCount', '#scoreTag']},
]};

// ---------- ร้านยาแม่มด ----------
const potWant = () => { const c = S.customers[0]; const p = potionByKey(c.key); return {p, n:counts(p.cat, p.an)}; };
TOURS['chem-potion'] = {title:'ร้านยาแม่มด', steps:[
  {cap:'เลือกโหมด · <b>เปิดร้านคนเดียว</b> ลูกค้าหนีครบ 3 คนร้านปิด · <b>แข่งทีม</b> แย่งลูกค้ากันหลายเครื่อง', hl:'.modes'},
  {run:async T => { await T.click('#btnStart'); await T.until(() => S && S.customers.length > 0, 4000); },
    cap:() => `ร้านเปิดแล้ว! ลูกค้าเดินเข้ามาสั่ง <b>${potWant().p.common}</b> · แถบสีคือ<b>ความอดทน</b> หมดก่อนได้ยา ลูกค้าเดินหนี`, hl:'#customers .cust'},
  {cap:'นี่คือ<b>ชั้นวัตถุดิบ</b> (ไอออน) · แตะเพื่อใส่หม้อ · ระหว่างดูทีละขั้น เวลาในร้านหยุดไว้ก่อน', hl:'#shelf'},
  {run:async T => { await T.click(`#shelf .chip[data-k="${potWant().p.cat}"]`); }, cap:'ลองใส่ไอออนบวกตัวเดียว · มาตรวัดบอกว่าประจุรวม<b>ยังไม่เป็น 0</b>', hl:['#cauldron', '#meter']},
  {run:async T => { await T.click('#btnBrew'); }, cap:'ถ้ากด<b>ปรุง</b>ตอนประจุไม่เป็น 0 → <b>หม้อระเบิด!</b> ต้องรอล้างหม้อ 3 วินาที เสียเวลาไปเปล่าๆ', hl:['#cauldron', '#msg']},
  {run:async T => { await T.flow(3300); const {p, n} = potWant(); for (let i = 0; i < n[0]; i++) await T.click(`#shelf .chip[data-k="${p.cat}"]`); for (let i = 0; i < n[1]; i++) await T.click(`#shelf .chip[data-k="${p.an}"]`); },
    cap:() => `ล้างหม้อเสร็จ ลองใหม่ให้ถูกสัดส่วน · ประจุรวม <b>0</b> พร้อมปรุง`, hl:['#cauldron', '#meter']},
  {run:async T => { await T.click('#btnBrew'); }, cap:'ปรุงถูก → <b>เสิร์ฟอัตโนมัติ</b> ให้ลูกค้าที่สั่ง · ได้เหรียญ ยิ่งเสิร์ฟเร็วยิ่งได้เยอะ', hl:['#msg', '#coinTag']},
  {cap:'ร้านเปิด 180 วินาที · ลูกค้าหนีได้ไม่เกิน 3 คน (หัวใจ) · โหมดแข่งทีม เสิร์ฟครบ 3 ขวดได้<b>การ์ดป่วน</b>ไว้แกล้งทีมอื่น', hl:['#timeTag', '#lifeTag']},
]};

// ---------- ยึดดินแดน ----------
function terrPick(){
  const t = G.teams[G.turn];
  let i = t.hand.findIndex(c => c.kind === 'name'); if (i < 0) i = t.hand.findIndex(c => c.kind !== 'steal');
  const c = t.hand[i];
  const z = c.kind === 'family' ? free().find(famByName(c.fam).test).z : c.z;
  return {i, z};
}
TOURS['chem-territory'] = {title:'ยึดดินแดนตารางธาตุ', steps:[
  {cap:'เลือกโหมด · <b>เล่นกับบอท</b> (เราเป็นทีมแดง) หรือ<b>หลายทีมจอเดียว</b> ผลัดกันกด เหมาะกับฉายหน้าห้อง', hl:'.modes'},
  {run:async T => { await T.click('#btnStart'); }, cap:'นี่คือตารางธาตุจริง · ช่องว่างคือช่องที่ยังไม่มีใครยึด', hl:'#board'},
  {cap:'ทีมเรามี<b>การ์ด 3 ใบ</b> · ชื่อธาตุ = หาตำแหน่งให้เจอ · พิกัด = หมู่/คาบ · ตระกูล = ช่องไหนก็ได้ที่เข้าข่าย · แย่งชิง = ชิงช่องทีมอื่น', hl:'#hand'},
  {run:async T => { const {i} = terrPick(); await T.click(`#hand .card2[data-i="${i}"]`); }, cap:'แตะเลือกการ์ด 1 ใบ', hl:'#hand .card2.on'},
  {run:async T => { const {z} = terrPick(); T.z = z; await T.click(`#board .cell[data-z="${z}"]`); },
    cap:'แตะช่องที่ตรงกับคำใบ้ · ถูก → ยึดช่องเป็นสีทีมเรา · ผิด → เสียตา และเกมกระพริบช่องที่ถูกให้ดู', hl:() => [`#board .cell[data-z="${T.z}"]`, '#msg']},
  {run:async T => { await T.until(() => G.turn === 0 && !G.waiting, 9000); }, cap:'จากนั้นบอท (ทีมฟ้า) เล่นตาของมัน · ระวัง บอทแย่งช่องเราได้ถ้ามีการ์ดแย่งชิง', hl:['#board', '#msg']},
  {cap:'<b>แต้ม</b>: ช่องละ 1 · ครองครบทั้งคาบหรือทั้งหมู่ = <b>บิงโก +3</b> · ระวังโดนแย่งช่องเดียวแล้วบิงโกหาย', hl:['#scoreBar', '#turnBar']},
]};

// ---------- เรียงธาตุ ----------
const conPick = () => G.teams[G.turn].hand[0];
TOURS['chem-connect'] = {title:'เรียงธาตุ', steps:[
  {cap:'ตั้งค่า: เล่นกับบอทหรือหลายทีมจอเดียว · <b>ชนะยังไง</b> (เรียง 4 · ครบหมู่/คาบ · ลงเยอะสุด) · ลงผิดแล้วเฉลยไหม', hl:'#s-intro .panel:nth-of-type(2)'},
  {run:async T => { await T.click('#btnStart'); }, cap:'กระดานคือตารางธาตุเต็มแผ่น · ช่องสีเทาคือช่องที่ระดับนี้ยังไม่ต้องลง', hl:'#board'},
  {cap:'ทีมเรามี<b>แผ่นธาตุ 4 แผ่น</b> · ถึงตาให้ลากแผ่นไปวางในช่องที่ถูก หรือแตะแผ่นแล้วแตะช่อง', hl:'#hand'},
  {run:async T => { T.s = conPick(); await T.click(`#hand .tile[data-s="${T.s}"]`); }, cap:() => `แตะแผ่น <b>${T.s}</b> · ช่องว่างบนกระดานพร้อมให้วาง`, hl:'#hand .tile.on'},
  {run:async T => { await T.click(`#board .slot[data-s="${T.s}"]`); }, cap:'วางถูก → ช่องเป็นสีทีมเรา แผ่นหายจากมือ แล้วจั่วแผ่นใหม่ให้ครบ 4', hl:() => [`#board .slot[data-s="${T.s}"]`, '#msg']},
  {run:async T => { await T.until(() => G.turn === 0 && !G.waiting, 9000); }, cap:'บอทเล่นตาของมัน · แผ่นของบอทเราไม่เห็น', hl:['#board', '#msg']},
  {run:async T => { T.s = conPick(); await T.click(`#hand .tile[data-s="${T.s}"]`); const w = CELLS.find(e => e.s !== T.s && G.owner[e.s] === undefined); await T.click(`#board .slot[data-s="${w.s}"]`); },
    cap:() => `ลองวาง ${T.s} ผิดช่อง → <b>เสียตาทันที</b> แผ่นกลับไปใต้กอง และช่องที่ถูกจะกระพริบให้ดู`, hl:() => [`#board .slot[data-s="${T.s}"]`, '#msg']},
  {cap:'ใครทำได้ตามเงื่อนไขชนะก่อน ชนะเลย · ดูเงื่อนไขกับจำนวนช่องของแต่ละทีมได้ตรงนี้', hl:['#turnBar', '#scoreBar']},
]};

// ---------- ห้องข่าวเดือด / Breaking Desk ----------
function newsTour(L){
  const enterWords = async T => { for (let i = 0; i < 4; i++){ if (i) await T.click('[data-act=ready]'); await T.fill('#w1', L.words[i][0]); await T.fill('#w2', L.words[i][1]); await T.click('[data-act=saveWords]'); } };
  const write = async (T, k) => {
    const words = UI.words, formal = UI.angle && UI.angle.f;
    const text = L.heads[k] + ' ' + words.map(w => formal ? `"${w}"` : w).join(' ');
    await T.fill('#hl', text);
  };
  return {title:L.title, steps:[
    {run:async T => { const ins = T.$$('#names input'); L.names.forEach((n, i) => { if (ins[i]) ins[i].value = n; }); },
      cap:`ใส่ชื่อผู้เล่น <b>4–8 คน</b> · ทุกคนได้เป็นบรรณาธิการคนละ 1 รอบ · เล่นเครื่องเดียว ส่งต่อกัน`, hl:'#names'},
    {cap:'เลือกที่มาของ<b>คำเด็ด</b>: ทุกคนกรอกเอง ผสมคลังสำรอง หรือใช้คลังสำรองอย่างเดียว', hl:'#wordMode'},
    {run:async T => { await T.click('#btnStart'); await T.click('[data-act=ready]'); },
      cap:`ก่อนเริ่ม ทุกคนกรอก${L.slang}ที่กำลังฮิตคนละ <b>2 คำ</b> · คำไม่สุภาพจะถูกกรองออก`, hl:'#w1'},
    {run:async T => { await enterWords(T); },
      cap:'กรอกครบทุกคน เกมขึ้น<b>หน้าส่งเครื่อง</b> · ส่งให้คนที่ชื่อขึ้น คนอื่นห้ามดูจอ', hl:'#s-pass .panel'},
    {run:async T => { await T.click('[data-act=ready]'); }, cap:'ทุกคนเห็น<b>เหตุการณ์เดียวกัน</b> มีข้อเท็จจริงครบ ใคร ทำอะไร ที่ไหน เมื่อไร ทำไม ผลเป็นยังไง', hl:'.event'},
    {run:async T => { await T.click('[data-act=edAngle][data-k="0"]'); await T.click('[data-act=edWord][data-k="0"]'); },
      cap:'คนแรกคือ<b>บรรณาธิการ</b> เลือกมุมข่าวกับคำเด็ดเองจากที่เหลือ · นักข่าวคนอื่นจะได้แบบสุ่ม', hl:'.assign'},
    {run:async T => { await write(T, 0); }, cap:'เขียน<b>พาดหัว</b> · ใต้ช่องมีป้ายเช็กว่าใส่คำเด็ดครบไหม · มุมทางการถ้าใช้สแลงต้องอยู่ใน " "', hl:'.typer'},
    {run:async T => { await T.click('[data-act=submitHL]'); for (let k = 1; k <= 3; k++){ await T.click('[data-act=ready]'); await write(T, k); await T.click('[data-act=submitHL]'); } },
      cap:'นักข่าวทุกคนเขียนเสร็จ · พาดหัวทุกชิ้นเปิดบน<b>หน้าหนึ่ง</b>แบบไม่บอกชื่อ', hl:'.board'},
    {run:async T => {
        await T.click('[data-act=objStart]'); await T.click('[data-act=objWho][data-p="1"]');
        const segs = T.$$('.seg[data-act=pickWord]'); const a = segs.find(x => L.badStart(x.textContent)) || segs[0];
        await T.click(a); const b = segs.find(x => L.badEnd(x.textContent)); if (b && b !== a) await T.click(b);
        await T.click('[data-act=objType][data-t=spell]');
      }, cap:`เจอคำผิด กด <b>${L.obj}</b> → เลือกว่าใครค้าน → แตะคำที่ผิดในพาดหัว → เลือกว่าผิดแบบไหน`, hl:'.objpanel'},
    {run:async T => { for (const b of T.$$('[data-act=objVote][data-v="1"]')) await T.click(`[data-act=objVote][data-p="${b.dataset.p}"][data-v="1"]`); await T.click('[data-act=objDone]'); },
      cap:'คนที่เหลือโหวต · ค้านผ่าน = คนค้าน +1 คนเขียน −1 · ค้านไม่ผ่าน = คนค้าน −1 · คำที่โดนค้านจะขีดฆ่าไว้', hl:'.board'},
    {run:async T => { await T.click('[data-act=toGuess]'); await T.click('[data-act=ready]'); }, cap:'นักข่าวผลัดกัน<b>ทาย</b>ว่าพาดหัวไหนบรรณาธิการเขียน · ของตัวเองทายไม่ได้', hl:'.board'},
    {run:async T => { for (let g = 0; g < 3; g++){ if (g) await T.click('[data-act=ready]'); const c = T.$$('.clip.guessable'); await T.click(c[g % c.length]); await T.click('[data-act=guessDone]'); } },
      cap:'เฉลย! บางคนทายถูก = บรรณาธิการกับคนทายถูก +3 · ทุกคนหรือไม่มีใครทายถูก = นักข่าว +2 · หลอกให้คนโหวตผิดมาที่ข่าวเรา +1 ต่อเสียง', hl:'.board'},
  ]};
}
TOURS['thai-newsroom'] = newsTour({title:'ห้องข่าวเดือด', obj:'จับผิด!', slang:'คำเด็ด', names:['ไอค์','พีท','บุ๊ค','มิว'],
  words:[['ตัวแม่','ปังมาก'],['ฉ่ำ','จึ้ง'],['เกินต้าน','มงลง'],['ไวรัล','ใจฟู']],
  heads:['เหตุการณ์ป่วนเมือง ชาวบ้านตะลึง','ด่วน ทุกคนต้องรู้ ข่าวนี้','อนุญาติให้ทุกคนแชร์ข่าวนี้','เกิดเหตุไม่คาดฝัน กลางเมือง'],
  badStart:t => t === 'อนุ' || t.startsWith('อนุญาติ'), badEnd:t => t.startsWith('ญาติ')});
TOURS['eng-newsroom'] = newsTour({title:'Breaking Desk', obj:'OBJECTION!', slang:'slang ภาษาอังกฤษ', names:['Ike','Pete','Book','Mew'],
  words:[['slay','no cap'],['rizz','vibe check'],['iconic','glow up'],['plot twist','lowkey']],
  heads:['Town Stunned by Strange Event','Breaking: Everyone Must See This','Students Recieve Big Surprise Today','Shock Scenes as Crowd Gathers'],
  badStart:t => t === 'Recieve', badEnd:() => false});

// ---------- Zero Charge ----------
const zcPick = async (T, ks) => { const hand = G.players[V.pi].hand, used = new Set(); for (const k of ks){ const i = hand.findIndex((x, j) => x === k && !used.has(j)); used.add(i); await T.click(`#hand .ion[data-i="${i}"]`); } };
const zcMf = async (T, key, times = 1) => { const s = T.$('#mfSelect'); s.value = key; s.dispatchEvent(new Event('change', {bubbles:true})); await T.wait(100); await T.click('[data-act=mfAdd]'); for (let i = 1; i < times; i++) await T.click('[data-act=mfInc]'); };
TOURS['chem-checkpoint'] = {title:'Zero Charge', steps:[
  {run:async T => { const ins = T.$$('#names input'); ['ไอค์','พีท','บุ๊ค','มิว'].forEach((v, i) => { if (ins[i]) ins[i].value = v; }); },
    cap:'ตั้งเกม: ผู้เล่น <b>3–7 คน</b> แต่ละคนมีสีประจำตัว · ทุกคนได้เป็น<b>นายอำเภอ</b>กี่ครั้ง · <b>ไอออนผิดกฎหมาย</b>ต่อรอบ', hl:'#s-setup .panel:nth-of-type(2)'},
  {run:async T => {
      await T.click('#btnStart');
      G.totalTurns = 1; G.news = []; G.illegal = ['NO3'];
      G.market = [{tier:1, key:'Na_Cl'}, {tier:2, key:'Ca_Cl'}, {tier:3, key:'Al_Cl'}, {tier:4, key:'Al_O'}, {tier:5, key:'Ca_PO4'}];
      G.players[0].vault = [{comp:'Ca_CO3'}, {comp:'K_Cl'}, {ion:'O'}, {ion:'Mg'}];
      G.players[1].hand = ['Na','Cl','Na','PO4','SO4','K','O','Mg'];
      G.players[2].hand = ['Ca','Cl','Cl','Ca','Cl','Cl','K','OH'];
      G.players[3].hand = ['Na','Cl','Ca','Cl','Cl','Al','Al','O'];
      G.discard = ['OH','Cl'];
      passTo(1, 'ตาพ่อค้า · คนอื่นห้ามดูจอ', () => startMerchant(1));
    }, cap:'ทุกครั้งที่เปลี่ยนตา จะมีหน้า<b>ส่งเครื่อง</b> คนอื่นห้ามดูจอ · ป้ายแดงบอก<b>ไอออนผิดกฎหมาย</b>ของรอบนี้ (สุ่มใหม่ทุกรอบ)', hl:['#s-pass .passbox', '.illegal-note']},
  {run:async T => { await T.click('[data-act=ready]'); }, cap:'นี่คือโต๊ะ · รอบโต๊ะคือผู้เล่นคนอื่น · ตรงกลางคือ<b>กองทิ้ง</b>กับ<b>กองจั่ว</b>', hl:['#seats', '.piles']},
  {cap:'<b>ตลาดโลก</b> มีใบสั่งซื้อ 5 ใบ ★ ยิ่งเยอะยิ่งยาก · <b>ไพ่ในมือ</b>ถือได้ 8 ใบ · ด้านขวาคือคลังของเรา เห็นคนเดียว', hl:['#marketCard', '#hand']},
  {run:async T => { await zcPick(T, ['PO4','SO4']); }, cap:'ตาพ่อค้า ขั้นแรก <b>ทิ้งไพ่</b>ที่ไม่อยากได้ (กี่ใบก็ได้) · พีทเลือกทิ้ง PO₄ กับ SO₄', hl:['#hand', '#action']},
  {run:async T => { await T.click('[data-act=discardSel]'); await T.click('[data-act=pileTop]'); await T.click('[data-act=takeTop]'); G.deck.unshift('NO3'); await T.click('[data-act=deck]'); },
    cap:'แล้ว<b>จั่วคืนให้ครบ 8</b> · จากกองจั่ว (ไม่รู้ว่าได้อะไร) หรือหยิบใบบนสุดของกองทิ้ง', hl:['.piles', '#hand']},
  {run:async T => { await T.click('[data-act=next]'); await zcPick(T, ['Na','Cl']); await T.click('[data-act=mix]'); },
    cap:'<b>เครื่องผสม</b>: แตะไอออนในมือแล้วกดผสม · Na⁺ + Cl⁻ ประจุรวม 0 → ได้ NaCl ลงลัง · ลังมี <b>6 ช่อง</b>', hl:['.crate.open', '#action']},
  {run:async T => { await zcPick(T, ['Na','Cl']); await T.click('[data-act=mix]'); await T.click('[data-act=toManifest]'); await T.click('[data-act=mfFill]'); },
    cap:'<b>ใบแจ้งสินค้า</b>คือสิ่งเดียวที่นายอำเภอเห็น · พีท<b>พูดจริง</b> กด "กรอกตามของจริง" → NaCl × 2', hl:'#action'},
  {run:async T => { await T.click('[data-act=send]'); await T.click('[data-act=ready]'); await T.click('[data-act=discardSel]'); await T.click('[data-act=next]');
      await zcPick(T, ['Ca','Cl','Cl']); await T.click('[data-act=mix]'); await zcPick(T, ['Ca','Cl','Cl']); await T.click('[data-act=mix]'); await T.click('[data-act=toManifest]'); await zcMf(T, 'Na_Cl', 2); },
    cap:'ตาบุ๊ค: ผสม <b>CaCl₂ × 2</b> แต่<b>โกหก</b>ในใบแจ้งว่าเป็น NaCl × 2 · ลังปิด ใครก็ดูไม่ออก', hl:['.crate.open', '#action']},
  {run:async T => { await T.click('[data-act=send]'); await T.click('[data-act=ready]'); await T.click('[data-act=discardSel]'); await T.click('[data-act=next]');
      await zcPick(T, ['Na','Cl']); await T.click('[data-act=mix]'); await zcPick(T, ['Ca','Cl','Cl']); await T.click('[data-act=mix]'); await zcPick(T, ['Al','Al']); await T.click('[data-act=single]');
      await T.click('[data-act=toManifest]'); await zcMf(T, 'Na_Cl', 1); await T.click('[data-act=sInc]'); await T.click('[data-act=sInc]'); },
    cap:'ตามิว: ใส่ NaCl + CaCl₂ + Al เดี่ยว 2 ใบ แต่แจ้งแค่ "NaCl + เดี่ยว 2" · <b>ซ่อน CaCl₂</b> · ไอออนเดี่ยวแจ้งได้ไม่เกิน 3', hl:['.crate.open', '#action']},
  {run:async T => { await T.click('[data-act=send]'); await T.click('[data-act=ready]'); },
    cap:'ตา<b>นายอำเภอ</b> (ไอค์) · เห็นแค่ลังปิดกับใบแจ้ง · แตะลังเพื่อเลือก แล้วตัดสิน <b>ปล่อยผ่าน</b> หรือ <b>เปิดตรวจ</b>', hl:['#crates', '#action']},
  {run:async T => { await T.click('[data-act=focus][data-p="1"]'); await T.click('[data-act=check][data-p="1"]'); },
    cap:'ไอค์ตรวจพีท → พีท<b>พูดจริง!</b> · นายอำเภอโดนปรับ 2 เท่าของไพ่ในลัง · พีทจิ้มเอาไพ่คว่ำจากคลังของไอค์', hl:'#action'},
  {run:async T => { for (let k = 0; k < 8 && T.$('[data-act=payPick]'); k++) await T.click('[data-act=payPick][data-j="0"]'); if (T.$('[data-act=debt]')) await T.click('[data-act=debt]'); else if (T.$('[data-act=payDone]')) await T.click('[data-act=payDone]'); },
    cap:'คลังไม่พอจ่าย → ส่วนที่ขาดกลายเป็น<b>หนี้</b> · ตาหน้าของคนติดหนี้ เจ้าหนี้มาจิ้มเอาจากมือ', hl:['#action', '#vault']},
  {run:async T => { await T.click('[data-act=focus][data-p="2"]'); await T.click('[data-act=pass][data-p="2"]'); },
    cap:'ไอค์ปล่อยบุ๊คผ่าน → ตรา "โดนหลอก" · CaCl₂ × 2 เข้าคลังบุ๊คครบ <b>บลัฟสำเร็จ</b>', hl:['.crate-card.focus', '#action']},
  {run:async T => { await T.click('[data-act=focus][data-p="3"]'); await T.click('[data-act=check][data-p="3"]'); },
    cap:'ไอค์ตรวจมิว → <b>เจอ CaCl₂ ที่ไม่ได้แจ้ง!</b> ส่วนที่แจ้งตรงรอด · ส่วนที่โกหกแตกเป็นไอออน ยึดได้ ไพ่ ÷ 2 ปัดขึ้น = 2 ใบ', hl:'#action'},
  {run:async T => { await T.click('[data-act=swap][data-j="0"]'); await T.click('[data-act=swap][data-j="2"]'); await T.click('[data-act=flip]'); },
    cap:'มิวสลับที่ไพ่เอง (หรือกดสุ่ม) แล้ว<b>คว่ำ</b> · ส่งเครื่องคืน ไอค์จิ้มเลือก 2 ใบโดยไม่เห็นหน้าไพ่', hl:'#action .cards'},
  {run:async T => { await T.click('[data-act=blindPick][data-j="0"]'); await T.click('[data-act=blindPick][data-j="1"]'); await T.click('[data-act=seizeConfirm]'); await T.wait(600); },
    cap:'ไพ่พลิกหงาย · กรอบแดง = ของที่ไอค์ยึดได้ เก็บไว้<b>ขายตลาดโลก</b>ตาหน้า ได้สาร<b>กรอบทอง</b> นับ ×3', hl:'#action'},
  {cap:'ถ้าลังไหนมี<b>ไอออนผิดกฎหมาย</b> แล้วโดนตรวจเจอ ยึดแม้แจ้งตรง · <b>นับแต้มตอนจบ</b>: เดี่ยว ×1 · สาร ไพ่ ×2 · ทอง ×3 · หนี้ค้าง −1 ให้เจ้าหนี้', hl:['#crates', '#roundBar']},
]};

window.Tour = {
  has: key => !!TOURS[key],
  start(key){ try { sessionStorage.setItem(SS, JSON.stringify({key, i:0})); } catch(e){} location.href = location.pathname + '?nohowto'; },
};
if (!ACTIVE) return;

// ============================================================
// หน้าตาทัวร์
// ============================================================
const TR = TOURS[KEY];
const css = `
#tourShield{position:fixed;inset:0;z-index:9990;cursor:not-allowed}
#tourBar{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);width:min(940px,96vw);z-index:9999;background:#241B15;color:#F5E9C8;border:3px solid #F0B232;border-radius:16px;padding:12px 16px;box-shadow:0 10px 30px rgba(0,0,0,.45);font-family:var(--font-body,system-ui)}
#tourBar .m{font-size:13px;color:#CDBB91}
#tourBar .c{font-size:17px;line-height:1.6;margin:4px 0 10px;min-height:54px}
#tourBar .c b{color:#F0B232}
#tourBar .r{display:flex;justify-content:space-between;align-items:center;gap:8px}
#tourBar button{font:500 15px var(--font-head,system-ui);border:none;border-radius:10px;padding:9px 16px;cursor:pointer;background:#F0B232;color:#241B15;box-shadow:0 3px 0 #B98415}
#tourBar button.g{background:#3A2B20;color:#F5E9C8;box-shadow:0 3px 0 #000, inset 0 0 0 2px #93702A}
#tourBar button:disabled{opacity:.45;cursor:default}
.tourHl{position:fixed;z-index:9995;border:4px solid #FF7A3D;border-radius:12px;box-shadow:0 0 0 3px rgba(36,27,21,.65),0 0 24px rgba(255,122,61,.7);pointer-events:none;transition:all .2s;animation:tourPulse 1.1s ease-in-out infinite alternate}
@keyframes tourPulse{from{border-color:#FF7A3D}to{border-color:#FFC59E}}
body.touring{padding-bottom:190px!important}
#tourBusy{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;background:rgba(36,27,21,.35);font:500 20px var(--font-head,system-ui);color:#fff}
`;
let i = cur.i || 0, busy = false, hlSel = null;
function ui(){
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.classList.add('touring');
  const sh = document.createElement('div'); sh.id = 'tourShield'; sh.title = 'ระหว่างดูทีละขั้น กดปุ่มในเกมเองไม่ได้ ใช้ปุ่มถัดไปด้านล่าง';
  sh.addEventListener('click', () => { const b = document.getElementById('tourBar'); b && b.animate([{transform:'translateX(-50%)'}, {transform:'translateX(-50%) translateY(-6px)'}, {transform:'translateX(-50%)'}], 280); });
  document.body.appendChild(sh);
  const bar = document.createElement('div'); bar.id = 'tourBar'; document.body.appendChild(bar);
  bar.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (!b || busy) return; go(b.dataset.tour); });
  document.addEventListener('keydown', e => { if (busy) return; if (e.key === 'ArrowRight') go('next'); if (e.key === 'ArrowLeft') go('prev'); if (e.key === 'Escape') go('quit'); }, true);
  RT.si(drawHl, 300);
  window.addEventListener('scroll', drawHl, true);
}
function bar(){
  const S = TR.steps[i], last = i === TR.steps.length - 1;
  let cap = ''; try { cap = typeof S.cap === 'function' ? S.cap(T) : S.cap; } catch(e){ cap = '…'; }
  document.getElementById('tourBar').innerHTML = `<div class="m">ทีละขั้น · ${TR.title} · ขั้นที่ ${i + 1}/${TR.steps.length} · เวลาในเกมหยุดไว้</div>
    <div class="c">${cap}</div>
    <div class="r"><button class="g" data-tour="quit">ออกจากทีละขั้น</button>
    <span><button class="g" data-tour="prev" ${i ? '' : 'disabled'}>ก่อนหน้า</button> <button data-tour="${last ? 'quit' : 'next'}">${last ? 'จบ · เริ่มเล่นจริง' : 'ถัดไป'}</button></span></div>`;
}
function drawHl(){
  document.querySelectorAll('.tourHl').forEach(x => x.remove());
  if (!hlSel) return;
  let sels = hlSel; try { if (typeof sels === 'function') sels = sels(T); } catch(e){ return; }
  [].concat(sels).forEach(s => {
    const els = [...document.querySelectorAll(s)].filter(vis); if (!els.length) return;
    let L = 1e9, Tp = 1e9, R = -1e9, B = -1e9;
    els.forEach(e => { const r = e.getBoundingClientRect(); L = Math.min(L, r.left); Tp = Math.min(Tp, r.top); R = Math.max(R, r.right); B = Math.max(B, r.bottom); });
    const d = document.createElement('div'); d.className = 'tourHl';
    d.style.cssText = `left:${L - 6}px;top:${Tp - 6}px;width:${R - L + 12}px;height:${B - Tp + 12}px`;
    document.body.appendChild(d);
  });
}
function focusHl(){
  let sels = hlSel; try { if (typeof sels === 'function') sels = sels(T); } catch(e){ return; }
  const el = [].concat(sels || []).map(s => [...document.querySelectorAll(s)].find(vis)).find(Boolean);
  if (el){ const r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 200) el.scrollIntoView({block:'center'}); }
  drawHl();
}
async function runStep(k){
  const S = TR.steps[k];
  if (S.run){ try { await S.run(T); } catch(e){ console.warn('tour step', k + 1, e); } }
}
async function show(){
  hlSel = TR.steps[i].hl; bar(); await sleep(60); focusHl();
}
async function go(what){
  if (what === 'quit'){ try { sessionStorage.removeItem(SS); } catch(e){} location.href = location.pathname + '?nohowto'; return; }
  if (what === 'prev'){ if (!i) return; try { sessionStorage.setItem(SS, JSON.stringify({key:KEY, i:i - 1})); } catch(e){} location.reload(); return; }
  if (what === 'next' && i < TR.steps.length - 1){
    busy = true; hlSel = null; drawHl(); bar(); document.querySelectorAll('#tourBar button').forEach(b => b.disabled = true);
    i++; try { sessionStorage.setItem(SS, JSON.stringify({key:KEY, i})); } catch(e){}
    await runStep(i); busy = false; show();
  }
}
async function boot(){
  ui();
  const target = i;
  if (target > 0){
    const busyEl = document.createElement('div'); busyEl.id = 'tourBusy'; busyEl.textContent = `กำลังพาไปขั้นที่ ${target + 1}…`; document.body.appendChild(busyEl);
    T.fast = true;
    for (let k = 0; k <= target; k++) await runStep(k);
    T.fast = false; busyEl.remove();
  } else await runStep(0);
  i = target; busy = false; show();
}
if (!TR){ try { sessionStorage.removeItem(SS); } catch(e){} return; }
if (document.readyState === 'complete') RT.st(boot, 50); else window.addEventListener('load', () => RT.st(boot, 50));
window.Tour.T = T; window.Tour.go = go;
})();
