// ============================================================
// game-runner.js — ลำดับการเล่นที่ทุกเกมใช้ร่วมกัน
//   หน้าวิธีเล่น -> เล่น 10 ข้อ (จับเวลา/คิดคะแนน/เฉลย) -> หน้าผล -> บันทึกคะแนน
//
// เกมแต่ละเกมเขียนแค่ 3 อย่าง:
//   pickQuestions()    สุ่มโจทย์ทั้งรอบ คืนค่าเป็น array
//   show(q)            วาดโจทย์ข้อนั้นลงใน #playArea และตั้งข้อความ #target / #hint
//   check(q, timeout)  ตรวจคำตอบ
//                        - ยังไม่ได้ตอบ (และไม่หมดเวลา) -> คืน null แล้วเกมแสดงคำเตือนเอง
//                        - ตอบแล้ว -> คืน {ok, answer, explain, label}
//                          label = ชื่อข้อที่จะบันทึกลง "ข้อที่ผิดบ่อย"
//
// หน้าเกมต้องมี section #s-intro, #s-play, #s-result (ดู games/chem-periodic.html)
// ============================================================

const ROUND_SIZE = 10, QUESTION_TIME = 15;

function setupGame(game){
  const player = requirePlayer('../');
  if (!player) return;                      // ยังไม่ล็อกอิน -> กำลังเด้งไปหน้าแรก
  const meta = gameById(game.gameId);
  let R = null, tick = null;

  // หัวหน้า
  $('playerTag').textContent = `${player.name} (${player.id})`;
  $('gameTitle').textContent = meta.name;
  $('settingTag').textContent = `ระดับ: ${DIFF_TH[getSettings().difficulty]}`;

  function screen(id){
    ['s-intro','s-play','s-result'].forEach(s => $(s).classList.toggle('hidden', s !== id));
    try { window.scrollTo(0, 0); } catch(e){}
  }

  function start(){
    R = {qs: game.pickQuestions().slice(0, ROUND_SIZE), i:0, score:0, correct:0, wrong:[], locked:false, tLeft:QUESTION_TIME};
    screen('s-play');
    next();
  }

  function next(){
    if (R.i >= R.qs.length) return finish();
    R.locked = false; R.tLeft = QUESTION_TIME;
    $('qCount').textContent = `ข้อ ${R.i + 1}/${R.qs.length}`;
    $('scoreTag').textContent = `คะแนน ${R.score}`;
    $('feedback').className = 'hidden';
    $('hint').textContent = '';
    $('btnSubmit').disabled = false;
    game.show(R.qs[R.i]);
    clearInterval(tick);
    tick = setInterval(() => {
      R.tLeft -= 0.1;
      $('timerBar').style.width = Math.max(0, R.tLeft / QUESTION_TIME * 100) + '%';
      if (R.tLeft <= 0) submit(true);
    }, 100);
  }

  function submit(timeout){
    if (!R || R.locked) return;
    const res = game.check(R.qs[R.i], timeout);
    if (!res) return;                       // ยังไม่ได้ตอบ -> ไม่นับ
    R.locked = true; clearInterval(tick);
    let gained = 0;
    if (res.ok){ gained = 100 + Math.ceil(Math.max(0, R.tLeft)) * 10; R.score += gained; R.correct++; }
    else R.wrong.push(res.label);
    $('scoreTag').textContent = `คะแนน ${R.score}`;
    $('btnSubmit').disabled = true;
    const title = res.ok ? `ถูกต้อง! +${gained}` : (timeout ? 'หมดเวลา' : 'ยังไม่ถูก');
    const fb = $('feedback');
    fb.className = 'fb ' + (res.ok ? 'ok' : 'bad');
    fb.innerHTML = `
      <div class="spread"><b>${title}</b><span class="answer">${res.answer}</span></div>
      <div class="muted" style="margin-top:6px">${res.explain}</div>
      <div style="text-align:right;margin-top:10px"><button id="btnNext">${R.i + 1 >= R.qs.length ? 'ดูผล' : 'ข้อต่อไป'}</button></div>`;
    $('btnNext').onclick = () => { R.i++; next(); };
  }

  function finish(){
    clearInterval(tick);
    const rec = saveResult({gameId:game.gameId, score:R.score, correct:R.correct, total:R.qs.length, wrong:R.wrong});
    const board = getSettings().board;
    const ranked = getResults(game.gameId).sort((a,b) => b.score - a.score);
    const rank = ranked.findIndex(r => r.at === rec.at && r.studentId === rec.studentId) + 1;
    let html;
    if (board === 'hidden'){
      html = `<h2>ส่งคะแนนให้ครูแล้ว</h2><div class="muted">ครูจะเป็นคนประกาศผลเอง</div>`;
    } else {
      html = `<div class="big">${rec.score}</div>
        <div class="center">ถูก ${rec.correct}/${rec.total} ข้อ · อันดับ ${rank} จาก ${ranked.length}</div>`;
      if (board === 'top5'){
        html += `<h2 style="margin-top:20px">Top 5</h2><table><tr><th>#</th><th>ชื่อ</th><th>คะแนน</th></tr>` +
          ranked.slice(0,5).map((r,i) => `<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${r.score}</td></tr>`).join('') + '</table>';
      }
      if (rec.wrong.length) html += `<div class="muted" style="margin-top:16px">ข้อที่ควรทบทวน: ${rec.wrong.map(esc).join(', ')}</div>`;
    }
    $('resultBox').innerHTML = html;
    screen('s-result');
  }

  $('btnStart').onclick = start;
  $('btnReplay').onclick = start;
  $('btnSubmit').onclick = () => submit(false);
  // ให้เกมเรียกได้ถ้าต้องการ (เช่น ปุ่มลัด)
  return {submit: () => submit(false)};
}
