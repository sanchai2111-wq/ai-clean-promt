// ---------- preview ----------
const RATIO = {"1:1":"1/1","4:5":"4/5","16:9":"16/9","9:16":"9/16","A4 portrait":"1/1.414"};
const RATIO_WH = {"1:1":[600,600],"4:5":[600,750],"16:9":[800,450],"9:16":[450,800],"A4 portrait":[600,848]};
const FILTER = ["none","saturate(1.25) contrast(.9) brightness(1.05) blur(.4px)","saturate(1.7) contrast(1.25)","contrast(1.12) saturate(1.25)","grayscale(.65) contrast(1.15) brightness(1.05)","sepia(.45) saturate(1.35) contrast(1.05)"];
const TINT = ["transparent","radial-gradient(circle at 50% 35%,rgba(255,255,255,.28),rgba(0,0,0,.18))","linear-gradient(160deg,rgba(255,176,70,.38),rgba(190,80,20,.18))","linear-gradient(180deg,rgba(10,20,70,.55),rgba(20,10,50,.45))"];
const TINT_BLEND = ["normal","normal","overlay","multiply"];
const STYLE_SHORT = ["ภาพถ่าย","สีน้ำ","การ์ตูน","3D","มินิมอล","ไทยประยุกต์"];

function sceneSVG(c){
  const thai = /ไทย/.test(S.idea+S.extra);
  const gold = /ทอง/.test(S.extra)||thai ? "#C9952E" : "#3F6E8C";
  const bg = '<rect width="400" height="400" fill="#BFD3D6"/>';
  if(c.id==="swap") return `<svg class="ph" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="400" fill="${/วัด/.test(S.extra)?"#E9C98F":"#C7D6D2"}"/>
    ${/วัด/.test(S.extra)?'<path d="M300 400V170l20-60 20 60v230z M60 400V210l14-40 14 40v190z" fill="#D1A35A" opacity=".7"/>':''}
    <path d="M90 400c8-80 50-118 110-118s102 38 110 118z" fill="${gold}"/>
    ${thai?'<path d="M140 300c20 20 100 20 120 0l-8 30c-30 16-74 16-104 0z" fill="#F3D27A"/><path d="M110 330l180 0" stroke="#8E5A12" stroke-width="5"/>':''}
    <rect x="178" y="232" width="44" height="40" rx="10" fill="#D9A782"/>
    <ellipse cx="200" cy="190" rx="52" ry="62" fill="#E2B48F"/>
    <path d="M148 182c0-50 30-72 52-72s52 22 52 72c-8-26-24-40-52-40s-44 14-52 40z" fill="#2B211C"/>
    ${thai?'<path d="M176 126l24-34 24 34z" fill="#E7B93C"/>':''}
  </svg>`;
  if(c.id==="decor") return `<svg class="ph" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="400" fill="#E8E1D6"/><rect y="285" width="400" height="115" fill="#B99B78"/>
    <rect x="230" y="70" width="120" height="140" fill="#CFE3EA" stroke="#fff" stroke-width="8"/>
    <rect x="50" y="215" width="170" height="70" rx="12" fill="${gold}"/><rect x="62" y="190" width="146" height="40" rx="10" fill="${gold}" opacity=".8"/>
    <rect x="250" y="250" width="70" height="35" rx="4" fill="#6B4E33"/><circle cx="360" cy="250" r="22" fill="#5C8A5A"/><rect x="354" y="250" width="12" height="35" fill="#7A5A3A"/>
  </svg>`;
  // art / remove / default landscape
  return `<svg class="ph" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${bg}<circle cx="300" cy="110" r="40" fill="#F5D48A"/>
    <path d="M0 260 Q100 180 200 240 T400 220 V400 H0z" fill="#7FA88A"/>
    <path d="M0 300 Q120 250 240 300 T400 290 V400 H0z" fill="#5B8A6C"/>
    ${/บัว/.test(S.idea)?'<g fill="#E79BB0"><circle cx="70" cy="350" r="9"/><circle cx="150" cy="365" r="9"/><circle cx="320" cy="352" r="9"/></g>':''}
    ${/ช้าง/.test(S.idea)?'<g fill="#7E7A78"><ellipse cx="200" cy="300" rx="60" ry="36"/><circle cx="255" cy="280" r="26"/><rect x="160" y="320" width="16" height="36"/><rect x="220" y="320" width="16" height="36"/><path d="M272 290q14 30 2 56" stroke="#7E7A78" stroke-width="10" fill="none"/></g>':''}
    ${c.id==="remove"?'<g stroke="#333" stroke-width="2"><line x1="40" y1="60" x2="40" y2="280"/><line x1="40" y1="80" x2="400" y2="120"/></g><g fill="#3A3A3A"><circle cx="110" cy="235" r="9"/><rect x="102" y="245" width="16" height="34" rx="6"/></g>':''}
  </svg>`;
}

function signHTML(){
  const m = S.idea.match(/['"“‘]([^'"”’]+)['"”’]/);
  const main = esc(m ? m[1] : S.idea.replace(/^ป้าย(ไวนิล)?/,"").slice(0,28) || "ชื่อร้าน");
  const st = S.sel.style;
  const look = [["#F4EFE6","#2A2320"],["#E8F1F4","#24506B"],["#FFD84D","#1A1A1A"],["#1F2A44","#F2C14E"],["#FFFFFF","#111111"],["#7A1F1F","#F1C75B"]][st??4];
  const sub = esc(S.extra.slice(0,40)) || "ข้อความรอง · ช่องทางติดต่อ";
  return `<div class="signbox" style="background:${look[0]};color:${look[1]};border:3px solid ${look[1]}"><b>${main}</b><span>${sub}</span></div>`;
}

function imageMock(c){
  const r = chosen("ratio","en") || (c.id==="sign"?"16:9":"1:1");
  let inner = "";
  if(c.id==="sign") inner = `<svg class="ph" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true"><rect width="400" height="400" fill="#9FB3B0"/></svg>` + signHTML();
  else if(S.photoUrl && c.upload) inner = `<img class="photo" alt="รูปที่แนบ" src="${S.photoUrl}">`;
  else inner = sceneSVG(c);
  const f = FILTER[S.sel.style ?? 0], li = S.sel.light;
  const tint = li!=null ? `<div class="tint" style="background:${TINT[li]};mix-blend-mode:${TINT_BLEND[li]}"></div>` : "";
  const zone = c.id==="remove" ? `<div class="zone" style="left:18%;top:52%;width:22%;height:28%">พื้นที่ที่จะลบ</div>` : "";
  const tags = [S.sel.style!=null?STYLE_SHORT[S.sel.style]:null, li!=null?OPT.light.items[li][0]:null, c.keepFace&&S.keepFace?"คงใบหน้าเดิม":null].filter(Boolean).join(" · ");
  const maxW = /9:16|A4/.test(r) ? "300px" : /4:5/.test(r) ? "360px" : "100%";
  return `<div class="frame" style="aspect-ratio:${RATIO[r]};max-width:${maxW}"><div style="position:absolute;inset:0;filter:${f}">${inner}</div>${tint}${zone}<span class="ratio">${r.replace(" portrait","")}</span>${tags?`<span class="tag">${esc(tags)}</span>`:""}</div>`;
}

function lines(n, widths){ let h=""; for(let i=0;i<n;i++) h+=`<div class="ln" style="width:${widths[i%widths.length]}%"></div>`; return h; }
function bodyByFormat(){
  const f = S.sel.format;
  if(f===1) return [0,1,2].map(()=>`<div class="row"><span class="dot"></span><div class="ln" style="flex:1"></div></div>`).join("");
  if(f===2) return `<table>${"<tr><td></td><td></td><td></td></tr>".repeat(3)}</table>`;
  if(f===3) return [1,2,3].map(n=>`<div class="row"><span style="font-family:var(--f-mono);font-size:11px;color:var(--gold)">${n}.</span><div class="ln" style="flex:1"></div></div>`).join("");
  return lines(3,[100,94,70]);
}
function textMock(c){
  const metas = c.opts.map(k=>S.sel[k]!=null?OPT[k].items[S.sel[k]][0]:null).filter(Boolean);
  const title = esc(S.idea.trim()||"ชื่อเรื่อง");
  let secs;
  if(c.kind==="music") secs=["Verse 1","Pre-Chorus","Chorus (ท่อนฮุก)","Verse 2","Bridge"];
  else if(c.id==="script") secs=["ช่วงเปิด","ช่วงหลัก","ช่วงปิด"];
  else secs=c.req.slice(0,3).map(r=>r.split(/[:,]| พร้อม| และ/)[0].replace(/^(มี|ใช้|ระบุ|เริ่มด้วย|แยกหัวข้อ|แบ่งเป็น|ทำเป็น)\s*/,"").slice(0,32));
  const body = c.kind==="music" ? ()=>lines(2,[82,64]) : c.id==="script" ? ()=>`<div class="row"><b style="font-size:12px">พิธีกร:</b><div class="ln" style="flex:1"></div></div>`+lines(1,[60]) : bodyByFormat;
  return `<div class="page"><h4>${title}</h4>${metas.length?`<div class="meta">${metas.map(m=>`<span>${esc(m)}</span>`).join("")}</div>`:""}${secs.map(s=>`<div class="sec">${esc(s)}</div>${body()}`).join("")}</div>`;
}
function videoMock(){
  const d = S.sel.dur; const n = [3,4,5,6][d??1]; const total=[15,30,60,240][d??1];
  const names = ["ฮุก 3 วินาทีแรก","เปิดปัญหา","เนื้อหาหลัก","สาธิต / รีวิว","ผลลัพธ์","ปิดท้าย + CTA"];
  const pick = n===3?[0,2,5]:n===4?[0,1,2,5]:n===5?[0,1,2,3,5]:[0,1,2,3,4,5];
  const step = total/n;
  return `<div class="board">${pick.map((k,i)=>{const a=Math.round(i*step),b=Math.round((i+1)*step);const fmt=s=>s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`:`0:${String(s).padStart(2,"0")}`;
    return `<div class="shot"><div class="pic">ช็อต ${i+1}</div><p class="t">${fmt(a)}–${fmt(b)}</p><p>${names[k]}</p></div>`;}).join("")}</div>`;
}

function renderPreview(){
  const c = CATS[S.cat];
  $("pvNote").textContent = c.kind==="image"
    ? (c.upload && !S.photoUrl ? "แนบรูปในขั้นที่ 2 เพื่อดูสไตล์และแสงบนรูปของคุณเอง ภาพนี้เป็นการจำลองโดยประมาณ" : "จำลองสัดส่วน สไตล์ และแสงโดยประมาณ ปรับตัวเลือกแล้วดูการเปลี่ยนแปลงได้ทันที")
    : "โครงร่างของผลลัพธ์ตามตัวเลือก ใช้ตรวจหัวข้อและรูปแบบก่อนคัดลอกพรอมต์ไปใช้";
  $("pvBody").innerHTML = c.kind==="image" ? imageMock(c) : c.id==="clip" ? videoMock() : textMock(c);
}
