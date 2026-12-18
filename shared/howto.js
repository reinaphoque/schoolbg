// ============================================================
// howto.js — คู่มือวิธีเล่นแบบกดถัดไปทีละขั้น ใช้ร่วมกันทุกเกม
//   • ปุ่ม "วิธีเล่น" ข้างชื่อผู้เล่นมุมขวาบน
//   • เปิดเองครั้งแรกที่เข้าเกมนั้น (จำในเครื่อง)
//   • เนื้อหาของทุกเกมอยู่ใน HOWTO ด้านล่าง (key = ชื่อไฟล์เกม)
// ใส่ในเกมใหม่: <script src="../shared/howto.js"></script> หลัง core.js แล้วเพิ่มเนื้อหาใน HOWTO
// ============================================================
(function(){
// ---------- ตัวช่วยวาดภาพประกอบ ----------
const ion = (sym, ch, kind) => `<span class="ht-ion ${kind || (ch.includes('−') || ch.includes('-') ? 'neg' : 'pos')}">${sym}<sup>${ch}</sup></span>`;
const op = t => `<span class="ht-op">${t}</span>`;
const chip = (t, cls = '') => `<span class="ht-chip ${cls}">${t}</span>`;
const big = (t, sub = '') => `<div class="ht-big">${t}${sub ? `<small>${sub}</small>` : ''}</div>`;
const row = (...a) => `<div class="ht-row">${a.join('')}</div>`;
const col = (...a) => `<div class="ht-col">${a.join('')}</div>`;
// ตารางธาตุย่อ (หมู่หลัก 8 คอลัมน์ × 4 คาบ) · hi = [[คาบ, คอลัมน์, คลาส, ตัวอักษร]]
function grid({hi = [], colHi = null, rowHi = null, labels = true} = {}){
  const G = ['1','2','13','14','15','16','17','18'];
  let h = '<div class="ht-grid">';
  if (labels) h += '<span class="lab"></span>' + G.map((g, c) => `<span class="lab${colHi === c ? ' on' : ''}">${g}</span>`).join('');
  for (let r = 1; r <= 4; r++){
    if (labels) h += `<span class="lab${rowHi === r ? ' on' : ''}">${r}</span>`;
    for (let c = 0; c < 8; c++){
      const f = hi.find(x => x[0] === r && x[1] === c);
      const cls = (f ? ' ' + f[2] : '') + (colHi === c ? ' colon' : '') + (rowHi === r ? ' rowon' : '');
      h += `<span class="cell${cls}">${f && f[3] ? f[3] : ''}</span>`;
    }
  }
  return h + '</div>';
}

const HOWTO = {
  'chem-periodic': {title:'ตารางธาตุ', steps:[
    {t:'เกมบอกชื่อธาตุ', d:'แต่ละข้อจะขึ้นชื่อธาตุ 1 ตัว หน้าที่ของเราคือหาว่ามันอยู่ตรงไหนในตาราง', v:big('โซเดียม', 'อยู่ช่องไหนในตาราง?')},
    {t:'หมู่ = แนวตั้ง · คาบ = แนวนอน', d:'ตัวเลขด้านบนคือ<b>หมู่</b> ตัวเลขด้านซ้ายคือ<b>คาบ</b> ใช้สองตัวนี้บอกตำแหน่งธาตุ', v:grid({colHi:0, rowHi:3, hi:[[3,0,'pick','Na']]})},
    {t:'แตะช่องที่คิดว่าใช่', d:'แตะช่องในตารางได้เลย ถ้าเปลี่ยนใจก็แตะช่องอื่นได้ก่อนยืนยัน', v:grid({hi:[[3,0,'pick','?']]})},
    {t:'กดยืนยัน แล้วดูเฉลย', d:'เกมจะบอกว่าถูกไหม และธาตุนั้นอยู่หมู่ไหน คาบไหน ผิดก็ได้เรียนตำแหน่งจริงไปด้วย', v:col(chip('✓ ถูก! โซเดียม (Na)', 'ok'), chip('หมู่ 1 · คาบ 3'))},
  ]},
  'chem-compound': {title:'ประกอบสาร', steps:[
    {t:'เกมบอกชื่อสาร', d:'แต่ละข้อขึ้นชื่อสารภาษาไทย 1 ตัว เราต้องต่อไอออนให้เป็นสูตรของสารนั้น', v:big('แคลเซียมคลอไรด์')},
    {t:'แตะหรือลากการ์ดไอออนลงช่อง', d:'ใส่ตัวเดิมซ้ำได้หลายใบ ใส่ผิดให้แตะการ์ดในช่องเพื่อเอาออก', v:row(ion('Ca','2+'), op('+'), ion('Cl','−'), op('+'), ion('Cl','−'))},
    {t:'ทำให้ประจุรวมเป็น 0', d:'บวกกับลบต้องหักล้างกันพอดี แล้วกด<b>ส่งคำตอบ</b>', v:col(row(chip('+2'), op('+'), chip('−1'), op('+'), chip('−1'), op('='), chip('0', 'ok')), big('CaCl<sub>2</sub>'))},
    {t:'อ่านชื่อสารให้เป็น', d:'คำแรกคือไอออนบวก คำหลังคือไอออนลบ · ลงท้าย <b>-ไอด์</b> มักเป็นไอออนอะตอมเดียว · ลงท้าย <b>-เอต / -ไอต์</b> เป็นไอออนกลุ่มที่มีออกซิเจน', v:col(row(chip('โซเดียม', 'pos'), op('+'), chip('คลอไรด์', 'neg')), row(chip('ซัลเฟต = SO<sub>4</sub><sup>2−</sup>'), chip('ไนเตรต = NO<sub>3</sub><sup>−</sup>')))},
    {t:'ไอออนกลุ่มกับเลขโรมัน', d:'ไอออนกลุ่มที่ใช้มากกว่า 1 ตัวต้องใส่วงเล็บ · เลขโรมันในวงเล็บคือประจุของโลหะ เช่น ไอร์ออน(III) = Fe<sup>3+</sup>', v:col(row(ion('Ca','2+'), op('+'), ion('OH','−'), op('+'), ion('OH','−'), op('→'), big('Ca(OH)<sub>2</sub>')))},
  ]},
  'chem-potion': {title:'ร้านยาแม่มด', steps:[
    {t:'ลูกค้าสั่งยา', d:'ลูกค้าเดินเข้าร้านมาบอกชื่อยาที่อยากได้ แต่ละคนมี<b>หลอดความอดทน</b> ถ้าหมดก่อนได้ยา ลูกค้าจะเดินหนี', v:col(chip('🧙 ขอ แมกนีเซียมซัลเฟต หน่อย'), '<div class="ht-bar"><i style="width:65%"></i></div>')},
    {t:'แตะวัตถุดิบใส่หม้อ', d:'วัตถุดิบคือไอออนบนชั้น แตะเพื่อใส่หม้อ ใส่ตัวเดิมซ้ำได้ แตะในหม้อเพื่อเอาออก', v:row(ion('Mg','2+'), op('+'), ion('SO<sub>4</sub>','2−'), op('→'), big('🫕'))},
    {t:'กดปรุง', d:'ประจุรวมไม่เป็น 0 → <b>หม้อระเบิด</b> ต้องรอล้างหม้อ 3 วินาที · ปรุงถูก → เสิร์ฟให้ลูกค้าอัตโนมัติ', v:row(col(big('💥'), chip('ประจุไม่เป็น 0', 'bad')), col(big('🧪'), chip('MgSO<sub>4</sub> เสิร์ฟแล้ว', 'ok')))},
    {t:'เลือกโหมด', d:'<b>เปิดร้านคนเดียว</b>: ลูกค้าหนีครบ 3 คน ร้านปิด · <b>แข่งทีม</b>: แย่งลูกค้ากัน เสิร์ฟครบ 3 ขวดได้การ์ดป่วนไว้แกล้งทีมอื่น', v:row(chip('เปิดร้านคนเดียว'), chip('แข่งทีม'))},
  ]},
  'chem-territory': {title:'ยึดดินแดนตารางธาตุ', steps:[
    {t:'มีการ์ดคำใบ้ 3 ใบ', d:'ทุกทีมมีการ์ดในมือ 3 ใบ ถึงตาเราให้เลือกเล่น 1 ใบ · <b>ชื่อธาตุ</b> หาตำแหน่งให้เจอ · <b>พิกัด</b> หมู่/คาบ · <b>ตระกูล</b> เลือกช่องไหนก็ได้ที่เข้าข่าย', v:row(chip('โซเดียม'), chip('หมู่ 18 · คาบ 2'), chip('ตระกูลฮาโลเจน'))},
    {t:'แตะช่องที่ตรงกับคำใบ้', d:'ถูก → ยึดช่องนั้นเป็นของทีมเรา · ผิด → เสียตา และเกมจะชี้ให้ดูว่าที่ถูกอยู่ตรงไหน', v:grid({hi:[[3,0,'team','Na'], [2,7,'team2','Ne']]})},
    {t:'การ์ดแย่งชิง', d:'แตะช่องที่ทีมอื่นยึดไว้ แล้วตอบชื่อธาตุในช่องนั้นให้ถูก ช่องนั้นจะกลายเป็นของเรา', v:row(grid({hi:[[2,7,'team2','?']], labels:false}), op('→'), chip('นีออน ✓', 'ok'))},
    {t:'บิงโก!', d:'ครองครบทั้งคาบ (แนวนอน) หรือทั้งหมู่ (แนวตั้ง) ได้ +3 · จบเกมนับช่องละ 1 แต้ม · ระวังโดนแย่งช่องเดียวแล้วบิงโกหาย', v:grid({hi:[[1,0,'team'],[2,0,'team'],[3,0,'team'],[4,0,'team']], colHi:0})},
    {t:'เลือกโหมด', d:'<b>เล่นกับบอท</b> เราเป็นทีมแดง · <b>หลายทีมจอเดียว</b> ผลัดกันกด เหมาะกับฉายหน้าห้อง', v:row(chip('เล่นกับบอท'), chip('หลายทีมจอเดียว'))},
  ]},
  'chem-connect': {title:'เรียงธาตุ', steps:[
    {t:'มีแผ่นธาตุ 4 แผ่น', d:'แต่ละทีมถือแผ่นธาตุ 4 แผ่น ถึงตาให้<b>ลาก</b>แผ่นไปวางในช่องที่ถูกต้องบนตาราง หรือแตะแผ่นแล้วแตะช่อง', v:row(chip('C'), chip('Mg'), chip('Cl'), chip('Ne'))},
    {t:'วางถูก ช่องเป็นของเรา', d:'วางถูก → ช่องเป็นสีทีมเรา · วางผิด → เสียตาทันที แผ่นกลับไปไว้ใต้กอง', v:grid({hi:[[2,3,'team','C'], [3,1,'team','Mg']]})},
    {t:'จั่วแผ่นใหม่', d:'ลงแผ่นไหนแล้ว แผ่นนั้นหายจากมือ จั่วแผ่นใหม่จากกองกลางให้ครบ 4', v:row(chip('Mg'), chip('Cl'), chip('Ne'), op('+'), chip('ใหม่ ?', 'pos'))},
    {t:'ชนะยังไง (ตั้งได้)', d:'<b>เรียง 4</b> ช่องติดกัน แนวนอน ตั้ง หรือทแยง · <b>ครบหมู่หรือคาบ</b> · <b>ลงเยอะสุด</b> เล่นจนกระดานเต็ม', v:grid({hi:[[1,4,'team'],[2,5,'team'],[3,6,'team'],[4,7,'team']]})},
    {t:'ระดับความยาก', d:'ง่ายและกลางลงเฉพาะหมู่ 1, 2, 13–18 · ยากรวมโลหะทรานซิชันตรงกลางตารางด้วย · ตั้งได้ว่าลงผิดแล้วจะเฉลยช่องที่ถูกหรือไม่', v:row(chip('ง่าย'), chip('กลาง'), chip('ยาก', 'bad'))},
  ]},
  'chem-checkpoint': {title:'Zero Charge', steps:[
    {t:'เรื่องย่อ', d:'โลกล่มสลาย ทุกคนเป็นหัวหน้าบังเกอร์ ต้องขนสารเคมีผ่านด่านเข้า<b>คลัง</b>ของตัวเอง ผลัดกันเป็น<b>นายอำเภอ</b>เฝ้าด่าน · 3–7 คน', v:row(chip('📦 พ่อค้า × หลายคน'), op('→'), chip('⭐ นายอำเภอ 1 คน', 'bad'))},
    {t:'พ่อค้า: ทิ้งแล้วจั่วให้ครบ 8', d:'ทิ้งไพ่ที่ไม่อยากได้ก่อน แล้วจั่วคืนให้ครบ 8 ใบ จาก<b>กองจั่ว</b> หรือ<b>ใบบนสุดของกองทิ้ง</b>', v:row(chip('ทิ้ง 2 ใบ'), op('→'), chip('จั่วคืน 2 ใบ'), op('='), chip('มือ 8 ใบ', 'ok'))},
    {t:'ผสมสารประจุรวม 0 ใส่ลัง', d:'ใช้เครื่องผสมทำสาร หรือใส่ไอออนเดี่ยวก็ได้ · ลังใส่ได้ไม่เกิน 6 ช่อง สาร 1 ตัว = 1 ช่อง', v:row(ion('Ca','2+'), op('+'), ion('Cl','−'), op('+'), ion('Cl','−'), op('→'), chip('📦 CaCl<sub>2</sub>', 'ok'))},
    {t:'กรอกใบแจ้งสินค้า', d:'นายอำเภอเห็นแค่ลังปิดกับใบแจ้ง · จะแจ้งตรงหรือ<b>โกหก</b>ก็ได้ · ไอออนเดี่ยวแจ้งได้ไม่เกิน 3', v:col(chip('ใบแจ้ง: NaCl × 2 · Na<sup>+</sup> × 1'), chip('ของจริง: ??? 🤫'))},
    {t:'นายอำเภอ: ปล่อย หรือ ตรวจ', d:'เจอโกหก → ส่วนที่โกหกแตกเป็นไอออนแล้วถูกยึด · ตรวจคนพูดจริง → นายอำเภอต้องจ่าย 2 เท่าของไพ่ในลัง ไม่พอก็ติดหนี้', v:row(col(chip('โกหก', 'bad'), chip('โดนยึด')), col(chip('พูดจริง', 'ok'), chip('นายอำเภอจ่าย ×2')))},
    {t:'ตลาดโลก และไอออนผิดกฎหมาย', d:'ตาถัดไปของนายอำเภอ เอาของยึดมาผสมขาย<b>ตลาดโลก</b> ได้สาร<b>กรอบทอง</b> นับ ×3 · ทุกรอบสุ่มไอออนผิดกฎหมาย ถ้าโดนตรวจเจอ ยึดแม้แจ้งตรง', v:row(chip('🌐 สารทอง ×3', 'gold'), chip('🚫 ผิดกฎหมายรอบนี้: NO<sub>3</sub><sup>−</sup>', 'bad'))},
    {t:'นับแต้มตอนจบ', d:'ไอออนเดี่ยวในคลังใบละ 1 · สารในคลัง ไพ่ × 2 · สารทอง ไพ่ × 3 · หนี้ที่ค้างหักใบละ 1 ให้เจ้าหนี้ · แต้มสูงสุดชนะ', v:row(chip('เดี่ยว ×1'), chip('สาร ×2'), chip('ทอง ×3', 'gold'), chip('หนี้ −1', 'bad'))},
  ]},
  'lit-court-v2': {title:'ศาลวรรณคดี (แบบแก้)', steps:[
    {t:'สุ่มบท', d:'5–6 คน เข้าห้องเดียวกัน คุยกันด้วยเสียง · บท: <b>ตระลาการ</b> · ฝั่งโจทก์ 2 คน · ฝั่งจำเลย 2 คน · คนที่ 6 เป็นพยานกลาง'},
    {t:'เป้าหมายเดียว: ชนะความ', d:'เถียงตามขั้น <b>เปิดความ → อภิปราย → แถลงปิด</b> แล้วตระลาการตัดสิน · ฝั่งที่ชนะความได้คนละ +1'},
    {t:'วาจาต้องห้าม', d:'ตระลาการมีคำลับ 3 คำ ถามล่อให้คนหลุดพูดแล้วแอบจด · คนหลุด −1 ตระลาการ +1'},
    {t:'ระดับกลางและยาก', d:'<b>กลาง</b>: ทนายคนหนึ่งอาจเป็น<b>หนอนบ่อนไส้</b> แอบอยากให้ฝั่งตัวเองแพ้ · <b>ยาก</b>: กติกาเต็มแบบเดิม · จบเกมมี<b>ข้อคิดชวนคุย</b>ทุกระดับ'},
  ]},
  'thai-newsroom-v2': {title:'ห้องข่าวเดือด (แบบแก้)', steps:[
    {t:'โจทย์เดียวกันทุกคน', d:'ทุกคนเห็น<b>เหตุการณ์</b>และ<b>มุมข่าว</b>เดียวกัน · มุมข่าวบอกว่าต้องใช้ภาษาทางการหรือเล่นได้'},
    {t:'เขียนพาดหัว', d:'ผลัดกันเขียนพาดหัว 1 ประโยค คนอื่นห้ามดู · ระดับกลางใส่คำเด็ด 1 คำ ระดับยาก 2 คำ'},
    {t:'โหวตอันที่ชอบ', d:'เปิดพาดหัวทุกอันแบบไม่บอกชื่อ แต่ละคนโหวต 1 อัน (ของตัวเองไม่ได้) · ได้ <b>1 แต้มต่อ 1 เสียง</b> · ครบ 3 รอบ แต้มมากสุดชนะ'},
    {t:'โหมดครูคุม (เลือกได้)', d:'ครูเลือกเหตุการณ์ มุมข่าว และคำเด็ดเอง แล้วให้ ✓ พาดหัวที่ภาษาถูกก่อนโหวต (+1 แต้ม) · ท้ายทุกรอบมี<b>ข้อคิด 5W1H</b>ให้คุยกัน'},
  ]},
  'thai-newsroom': {title:'ห้องข่าวเดือด', steps:[
    {t:'กรอกคำเด็ด', d:'ก่อนเริ่ม ทุกคนกรอกคำที่กำลังฮิตคนละ 2 คำ ไว้สุ่มใส่ข่าว · 4–8 คน ผลัดกันใช้เครื่องเดียว', v:row(chip('ปังมาก'), chip('ตัวแม่'), chip('มงลง'), chip('ฉ่ำ'))},
    {t:'บรรณาธิการกับนักข่าว', d:'ทุกรอบมี<b>บรรณาธิการ</b> 1 คน ทุกคนเห็นเหตุการณ์เดียวกัน · นักข่าวได้<b>มุมข่าว</b>กับ<b>คำเด็ด 2 คำ</b>แบบสุ่ม · บรรณาธิการเลือกเองจากที่เหลือ', v:col(chip('📰 ฝูงห่านบุกโรงอาหาร'), row(chip('มุม: ข่าวกีฬา'), chip('ตัวแม่'), chip('ฉ่ำ')))},
    {t:'เขียนพาดหัว', d:'ใส่คำเด็ดให้ครบ ตามระดับภาษาของมุมข่าว · มุมข่าวทางการ ถ้าจะใช้สแลง ต้องอยู่ใน " " เหมือนอ้างคำพูดคนอื่น', v:big('ห่าน 7 ตัว "ตัวแม่" บุกโรงอาหาร', 'ข่าวกีฬา')},
    {t:'จับผิด!', d:'พาดหัวทุกชิ้นเปิดพร้อมกันแบบไม่บอกชื่อ · เจอคำผิด ผิดข้อเท็จจริง หรือผิดระดับภาษา กด <b>จับผิด!</b> แล้วให้ที่เหลือโหวต', v:big('จับผิด!', 'ถูก +1 ผู้เขียน −1 · ผิด −1')},
    {t:'ทายพาดหัวบรรณาธิการ', d:'นักข่าวทายว่าชิ้นไหนบรรณาธิการเขียน · บางคนทายถูก = บรรณาธิการกับคนทายถูก +3 · ทุกคนหรือไม่มีใครทายถูก = นักข่าว +2 · หลอกให้คนโหวตผิดมาที่ข่าวเรา +1 ต่อเสียง', v:row(chip('ก'), chip('ข ✓', 'ok'), chip('ค'), chip('ง'))},
  ]},
  'eng-newsroom': {title:'Breaking Desk', steps:[
    {t:'กรอกคำเด็ดภาษาอังกฤษ', d:'ทุกคนกรอก slang ที่กำลังฮิตคนละ 2 คำ ไว้สุ่มใส่ข่าว · 4–8 คน ผลัดกันใช้เครื่องเดียว', v:row(chip('slay'), chip('no cap'), chip('rizz'), chip('vibe check'))},
    {t:'บรรณาธิการกับนักข่าว', d:'ทุกรอบมี<b>บรรณาธิการ</b> 1 คน · นักข่าวได้<b>มุมข่าว</b>กับ<b>คำเด็ด 2 คำ</b>แบบสุ่ม · บรรณาธิการเลือกเองจากที่เหลือ', v:col(chip('📰 Geese invade the canteen'), row(chip('Angle: Sports Desk'), chip('slay'), chip('vibe check')))},
    {t:'เขียนพาดหัวภาษาอังกฤษ', d:'ใส่คำเด็ดให้ครบ ตามระดับภาษาของมุมข่าว · มุมทางการ ถ้าใช้ slang ต้องอยู่ใน " "', v:big('Seven Geese "Slay" the Lunch Line', 'Sports Desk')},
    {t:'OBJECTION!', d:'พาดหัวทุกชิ้นเปิดพร้อมกันแบบไม่บอกชื่อ · เจอคำผิด (spelling/grammar) ผิดข้อเท็จจริง หรือผิดระดับภาษา กด <b>OBJECTION!</b> แล้วโหวต', v:big('OBJECTION!', 'ถูก +1 ผู้เขียน −1 · ผิด −1')},
    {t:'ทายพาดหัวบรรณาธิการ', d:'นักข่าวทายว่าชิ้นไหนบรรณาธิการเขียน · บางคนทายถูก = บรรณาธิการกับคนทายถูก +3 · ทุกคนหรือไม่มีใครทายถูก = นักข่าว +2 · หลอกให้คนโหวตผิดมาที่ข่าวเรา +1 ต่อเสียง', v:row(chip('A'), chip('B ✓', 'ok'), chip('C'), chip('D'))},
  ]},
  'lit-court': {title:'ศาลวรรณคดี', tour:'ดูทัวร์บนหน้าเกมจริง', steps:[
    {t:'ทุกคนเป็นตัวละครในวรรณคดี', d:'5–6 คน คุยกันด้วยเสียง แต่ละคนใช้เครื่องตัวเอง · เกมสุ่มบท: <b>ตระลาการ</b> · <b>โจทก์</b> + ทนาย · <b>จำเลย</b> + ทนาย · คนที่ 6 เป็น<b>พยานกลาง</b>', v:row(chip('ตระลาการ', 'gold'), chip('ขุนช้าง + ศรีประจัน', 'pos'), chip('ขุนแผน + ทองประศรี', 'neg'), chip('วันทอง'))},
    {t:'เถียงกัน 2 รอบ', d:'ยื่นฟ้อง → แก้ฟ้อง → อภิปราย 1 → พักศาล → อภิปราย 2 → แถลงปิดความ · ทุกช่วงจับเวลาด้วยธูป · ใครก็กด <b>ขอทัดทาน!</b> ได้ ฟังขึ้น +1', v:big('ขอทัดทาน!')},
    {t:'ทุกบทมีเกมซ้อน', d:'ตระลาการล่อ<b>วาจาต้องห้าม</b>แล้วแอบจด · ทนายมี<b>กลอุบาย</b> และอาจเป็น<b>หนอนบ่อนไส้</b> · คู่ความต้องเล่น<b>ท่วงทีตัวละคร</b> · พยานกลางแอบ<b>ฝักใฝ่</b>และยั่วโทสะ', v:row(chip('วาจาต้องห้าม'), chip('กลอุบาย'), chip('ท่วงที'), chip('ใจฝักใฝ่'))},
    {t:'แฉความ นับเบี้ย', d:'ตระลาการพิพากษา ฝั่งที่ชนะความ +3 · แล้วเปิดความลับทั้งหมด · คนที่เบี้ยมากที่สุดชนะเกม ไม่ใช่ฝั่งที่ชนะความ', v:big('ทำเนียบเบี้ย', 'ทุกบทได้เต็มราว 9–10 เบี้ยเท่ากัน')},
  ]},
};

// ---------- หน้าตา ----------
const css = `
.ht-btn{font:500 13px var(--font-head)!important;padding:4px 12px!important;border-radius:99px!important;box-shadow:none!important;background:var(--card,#fff)!important;color:var(--ink,#2B2620)!important;border:1px solid var(--line,#E3DAC7)!important;margin-right:6px}
.ht-mask{position:fixed;inset:0;z-index:100;background:rgba(30,24,18,.55);display:flex;align-items:center;justify-content:center;padding:16px}
.ht-card{background:var(--card,#FFFDF7);color:var(--ink,#2B2620);border-radius:18px;max-width:600px;width:100%;padding:18px 20px 16px;box-shadow:0 12px 0 rgba(0,0,0,.18),0 24px 50px rgba(0,0,0,.35);font-family:var(--font-body)}
.ht-top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.ht-top .ht-game{font:500 14px var(--font-head);color:var(--muted,#6F675C)}
.ht-x{background:none!important;box-shadow:none!important;color:var(--muted,#6F675C)!important;font-size:22px!important;padding:0 6px!important}
.ht-vis{min-height:170px;margin:10px 0 12px;background:var(--mat,#EEE9DD);border-radius:14px;display:flex;align-items:center;justify-content:center;padding:14px;overflow:hidden}
.ht-card h3{font:500 22px/1.3 var(--font-head);margin:0 0 6px}
.ht-card p{margin:0;font-size:15.5px;line-height:1.65;min-height:52px}
.ht-nav{display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px}
.ht-dots{display:flex;gap:6px}
.ht-dots i{width:8px;height:8px;border-radius:99px;background:var(--line,#E3DAC7)}
.ht-dots i.on{background:var(--accent,#D64534);width:20px}
.ht-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
.ht-col{display:flex;flex-direction:column;align-items:center;gap:10px}
.ht-op{font:500 22px var(--font-head);color:var(--muted,#6F675C)}
.ht-ion{display:inline-flex;align-items:center;justify-content:center;min-width:56px;height:64px;padding:0 8px;border-radius:12px;font:600 21px var(--font-head);border:2px solid;box-shadow:0 3px 0 rgba(0,0,0,.12)}
.ht-ion sup{font-size:13px;margin-left:1px}
.ht-ion.pos{background:var(--pos-bg,#FDE6EA);border-color:var(--pos-ink,#8A2D47);color:var(--pos-ink,#8A2D47)}
.ht-ion.neg{background:var(--neg-bg,#E2F2F9);border-color:var(--neg-ink,#1F5A73);color:var(--neg-ink,#1F5A73)}
.ht-chip{display:inline-block;background:#fff;border:2px solid var(--line,#E3DAC7);border-radius:10px;padding:5px 12px;font:500 15px var(--font-head)}
.ht-chip.ok{background:var(--ok-bg,#E1F3E7);border-color:#2E9A5B;color:#1F6E40}
.ht-chip.bad{background:var(--bad-bg,#FBE4E0);border-color:#D64534;color:#A3301F}
.ht-chip.pos{background:var(--pos-bg,#FDE6EA);border-color:var(--pos-ink,#8A2D47);color:var(--pos-ink,#8A2D47)}
.ht-chip.neg{background:var(--neg-bg,#E2F2F9);border-color:var(--neg-ink,#1F5A73);color:var(--neg-ink,#1F5A73)}
.ht-chip.gold{background:#FFF3C9;border-color:#C99A3B;color:#7A5A12}
.ht-big{font:500 30px/1.3 var(--font-head);text-align:center}
.ht-big small{display:block;font:400 14px var(--font-body);color:var(--muted,#6F675C);margin-top:4px}
.ht-bar{width:240px;height:12px;border-radius:99px;background:#fff;border:1px solid var(--line,#E3DAC7);overflow:hidden}
.ht-bar i{display:block;height:100%;background:#F0B232}
.ht-grid{display:grid;grid-template-columns:22px repeat(8,30px);gap:3px}
.ht-grid .lab{font:500 11px var(--font-head);color:var(--muted,#6F675C);display:flex;align-items:center;justify-content:center;border-radius:4px}
.ht-grid .lab.on{background:#F0B232;color:#2B2620}
.ht-grid .cell{height:26px;border-radius:5px;background:#fff;border:1px solid var(--line,#E3DAC7);font:600 11px var(--font-head);display:flex;align-items:center;justify-content:center}
.ht-grid .cell.colon,.ht-grid .cell.rowon{background:#FFF3C9}
.ht-grid .cell.pick{background:#FFE58F;border:2px solid #2B2620}
.ht-grid .cell.team{background:#D64534;color:#fff;border-color:#A3301F}
.ht-grid .cell.team2{background:#2F6FD6;color:#fff;border-color:#1F4F9E}
@media(max-width:520px){.ht-grid{grid-template-columns:18px repeat(8,24px)}.ht-big{font-size:24px}}
`;

function open(key, i = 0){
  const H = HOWTO[key]; if (!H) return;
  close();
  const st = document.createElement('style'); st.id = 'htStyle'; if (!document.getElementById('htStyle')){ st.textContent = css; document.head.appendChild(st); }
  const m = document.createElement('div'); m.className = 'ht-mask'; m.id = 'htMask';
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'วิธีเล่น ' + H.title);
  document.body.appendChild(m);
  const draw = () => {
    const s = H.steps[i], last = i === H.steps.length - 1;
    m.innerHTML = `<div class="ht-card"><div class="ht-top"><span class="ht-game">วิธีเล่น · ${H.title} · ${i + 1}/${H.steps.length}</span><button class="ht-x" data-ht="x" aria-label="ปิด">×</button></div>
      <div class="ht-vis">${s.v || ''}</div><h3>${s.t}</h3><p>${s.d}</p>
      <div class="ht-nav"><button class="ghost" data-ht="prev" ${i ? '' : 'style="visibility:hidden"'}>ก่อนหน้า</button>
        <div class="ht-dots">${H.steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <span>${last && canTour(key) ? `<button class="ghost" data-ht="tour">ดูทีละขั้นบนเกมจริง</button> ` : ''}<button data-ht="${last ? 'x' : 'next'}">${last ? 'เริ่มเล่นเลย' : 'ถัดไป'}</button></span></div></div>`;
    const b = m.querySelector(`[data-ht="${last ? 'x' : 'next'}"]:not(.ht-x)`) || m.querySelector('[data-ht="next"]'); if (b) b.focus();
  };
  m.addEventListener('click', e => {
    if (e.target === m) return close();
    const a = e.target.closest('[data-ht]'); if (!a) return;
    const k = a.dataset.ht;
    if (k === 'x') close();
    if (k === 'next'){ i = Math.min(i + 1, H.steps.length - 1); draw(); }
    if (k === 'prev'){ i = Math.max(i - 1, 0); draw(); }
    if (k === 'tour'){ close(); startTour(key); }
  });
  m._key = e => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight' && i < H.steps.length - 1){ i++; draw(); }
    if (e.key === 'ArrowLeft' && i > 0){ i--; draw(); }
  };
  document.addEventListener('keydown', m._key);
  draw();
  try { localStorage.setItem('howto_seen_' + key, '1'); } catch(e){}
}
// ทีละขั้นบนเกมจริง: ศาลวรรณคดีมีทัวร์ของตัวเอง · เกมอื่นใช้ tours.js
const canTour = key => key === 'lit-court' ? !!document.querySelector('[data-act="tour"]') : !!(window.Tour && window.Tour.has(key));
function startTour(key){
  if (key === 'lit-court'){ const b = document.querySelector('[data-act="tour"]'); if (b) b.click(); return; }
  if (window.Tour) window.Tour.start(key);
}
function close(){ const m = document.getElementById('htMask'); if (m){ document.removeEventListener('keydown', m._key); m.remove(); } }

function mount(){
  const key = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!HOWTO[key]) return;
  if (!document.getElementById('htStyle')){ const st = document.createElement('style'); st.id = 'htStyle'; st.textContent = css; document.head.appendChild(st); }
  const anchor = document.getElementById('playerTag');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ht-btn'; btn.textContent = '? วิธีเล่น';
  btn.addEventListener('click', () => open(key));
  const tb = document.createElement('button'); tb.type = 'button'; tb.className = 'ht-btn'; tb.textContent = '▶ ทีละขั้น';
  tb.addEventListener('click', () => { if (canTour(key)) startTour(key); else open(key); });
  if (anchor){ const wrap = document.createElement('span'); wrap.style.cssText = 'display:inline-flex;align-items:center'; anchor.parentNode.insertBefore(wrap, anchor); wrap.appendChild(btn); if (key === 'lit-court' || (window.Tour && window.Tour.has(key))) wrap.appendChild(tb); wrap.appendChild(anchor); }
  else document.body.prepend(btn);
  let seen = false; try { seen = !!localStorage.getItem('howto_seen_' + key); } catch(e){}
  let touring = false; try { touring = (JSON.parse(sessionStorage.getItem('edu_tour') || 'null') || {}).key === key; } catch(e){}
  if (!seen && !touring && !/[?&]nohowto/.test(location.search)) open(key);
}
window.HowTo = {open, close, HOWTO};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
