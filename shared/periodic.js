// ============================================================
// periodic.js — ตารางธาตุ ใช้ได้ทุกเกมเคมี
//   ptHTML({click, noCharge, highlight})  สร้าง HTML ตารางธาตุ
//   elInfo('Na')                           -> {z, period, group}
// ============================================================

const SYMBOLS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');

// ประจุที่ธาตุในหมู่นั้นมักเกิด (แสดงเหนือตาราง)
const GROUP_CHARGE = {1:'1+', 2:'2+', 13:'3+', 15:'3−', 16:'2−', 17:'1−'};

// ตำแหน่ง [แถว, คอลัมน์] ของธาตุเลขอะตอม z ใน CSS grid
// แถว 1 = เลขหมู่, แถว 2 = ประจุ, คาบ p อยู่แถว p+2, แลนทาไนด์/แอกทิไนด์อยู่แถว 11/12
function ptPos(z){
  if (z === 1) return [3, 1];
  if (z === 2) return [3, 18];
  const starts = [[3,2],[11,3],[19,4],[37,5],[55,6],[87,7]];
  let start = 3, p = 2;
  for (const [s, per] of starts) if (z >= s){ start = s; p = per; }
  const i = z - start;
  if (p <= 3) return [p + 2, i < 2 ? i + 1 : i + 11];
  if (p <= 5) return [p + 2, i + 1];
  if (i < 2) return [p + 2, i + 1];
  if (i <= 16) return [p === 6 ? 11 : 12, i + 2];
  return [p + 2, i - 13];
}

function elInfo(sym){
  const z = SYMBOLS.indexOf(sym) + 1, [r, c] = ptPos(z);
  return {z, period: r >= 11 ? r - 5 : r - 2, group: r >= 11 ? null : c};
}

// opt.click: ทำให้ทุกช่องกดได้ · opt.noCharge: ซ่อนแถวประจุ · opt.highlight: Set ของสัญลักษณ์ที่จะไฮไลต์
function ptHTML(opt = {}){
  let h = '';
  for (let g = 1; g <= 18; g++){
    h += `<div class="gh" style="grid-row:1;grid-column:${g}">${g}</div>`;
    h += `<div class="ch" style="grid-row:2;grid-column:${g}">${opt.noCharge ? '' : (GROUP_CHARGE[g] || '')}</div>`;
  }
  SYMBOLS.forEach((s, i) => {
    const [r, c] = ptPos(i + 1);
    const cls = opt.click ? 'click' : (opt.highlight && opt.highlight.has(s) ? 'use' : '');
    h += `<div class="el ${cls}" data-s="${s}" style="grid-row:${r};grid-column:${c}" title="เลขอะตอม ${i+1}"><small>${i+1}</small>${s}</div>`;
  });
  h += `<div class="el ph" style="grid-row:8;grid-column:3">57–71</div><div class="el ph" style="grid-row:9;grid-column:3">89–103</div>`;
  h += `<div style="grid-row:10;grid-column:1/19;height:8px"></div>`;
  h += `<div class="el ph" style="grid-row:11;grid-column:3">57–71</div><div class="el ph" style="grid-row:12;grid-column:3">89–103</div>`;
  return h;
}
