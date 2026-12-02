// ---------- state ----------
const DEFAULT_STATE = {cat:"swap", idea:"นำใบหน้าคนในรูปนี้เปลี่ยนเป็นใส่ชุดไทย", sel:{style:0,light:0,ratio:1}, extra:"ชุดไทยจักรีสีทอง ฉากหลังวัดอรุณ", keepFace:true, lang:"th", variant:0, file:null};
const S = Object.assign({}, DEFAULT_STATE, {sel:{...DEFAULT_STATE.sel}});

const $ = id=>document.getElementById(id);

function renderCats(){
  const q = (($("catSearch")||{}).value||"").trim().toLowerCase();
  const html = GROUPS.map(g=>{
    const items = g.cats.filter(c=>!q || (c.name+" "+(CAT_DESC[c.id]||"")+" "+g.name).toLowerCase().includes(q));
    if(!items.length) return "";
    return `<div class="cat-group"><span class="label">${g.name}</span><ul>${
      items.map(c=>`<li><button type="button" class="cat-item" data-cat="${c.id}" aria-current="${c.id===S.cat}"><span>${c.name}</span><small>${KIND_LABEL[c.kind].replace("พรอมต์","")}</small></button></li>`).join("")}</ul></div>`;
  }).join("");
  $("cats").innerHTML = html || `<p class="sb-empty">ไม่พบประเภทงานที่ค้นหา</p>`;
}
function renderStep2(){
  const c = CATS[S.cat];
  const g = GROUPS.find(g=>g.cats.includes(c));
  $("catGroup").textContent = g ? g.name : "";
  $("catTitle").textContent = c.name;
  $("catDesc").textContent = CAT_DESC[c.id] || "";
  $("catName").textContent = c.name;
  $("idea").placeholder = "เช่น " + c.ex[0];
  $("examples").innerHTML = `<span class="label" style="margin-right:4px">ลองตัวอย่าง:</span>` + c.ex.map(e=>`<button type="button" class="ex" data-ex="${e.replace(/"/g,'&quot;')}">${e}</button>`).join("");
}
function renderOpts(){
  const c = CATS[S.cat];
  let h = c.opts.map(k=>{
    const o = OPT[k];
    return `<div class="opt"><span class="label">${o.label}</span><div class="chips">${
      o.items.map((it,i)=>`<button type="button" class="chip sm" data-opt="${k}" data-i="${i}" aria-pressed="${S.sel[k]===i}">${it[0]}</button>`).join("")}</div></div>`;
  }).join("");
  if(c.keepFace) h += `<label class="check"><input type="checkbox" id="keepFace" ${S.keepFace?"checked":""}> รักษาใบหน้าเดิมให้เหมือนต้นฉบับ 100%</label>`;
  $("opts").innerHTML = h;
}

function chosen(k, lang){ const i=S.sel[k]; if(i==null) return null; const it=OPT[k].items[i]; return lang==="en"?it[1]:it[0]; }

function build(){
  const c = CATS[S.cat], L = S.lang;
  const idea = S.idea.trim() || (L==="en"?"[describe your idea]":"[พิมพ์ไอเดียของคุณ]");
  const extra = S.extra.trim();
  const picks = c.opts.map(k=>[k, chosen(k,L)]).filter(p=>p[1]);
  let out = "";

  if(c.kind==="image"){
    if(L==="en"){
      const ideaEn = EN_IDEA[S.idea.trim()] || `"${idea}"`;
      const lead = c.upload ? `Edit the attached photo: ${ideaEn}.` : `Create ${c.id==="sign"?"a sign design":"an image"}: ${ideaEn}.`;
      const parts = [lead];
      if(c.keepFace && S.keepFace) parts.push("Keep the person's face, facial features, skin tone and expression exactly the same as the original photo; do not alter identity.");
      if(c.id==="remove") parts.push("Fill the removed areas seamlessly with matching background, consistent lighting, shadows and texture. Leave every other part of the image unchanged.");
      if(extra) parts.push(`Details: ${extra}.`);
      const sty = picks.filter(p=>p[0]!=="ratio").map(p=>p[1]);
      if(sty.length) parts.push(`Style: ${sty.join(", ")}.`);
      parts.push(S.variant%2 ? "Ultra-detailed, crisp fabric and pattern texture, natural pose, balanced composition, 8K quality." : "High detail, sharp focus, natural proportions, clean composition, high resolution.");
      const r = chosen("ratio","en"); if(r) parts.push(`Aspect ratio: ${r}.`);
      parts.push("Avoid: distorted face, extra fingers, blurry details, watermark, unreadable text.");
      out = parts.join("\n\n");
    } else {
      const parts = [`${c.verb}: ${idea}`];
      if(extra) parts.push(`รายละเอียด: ${extra}`);
      const lines = c.req.slice();
      if(c.keepFace && !S.keepFace) lines.shift();
      parts.push("ข้อกำหนด:\n" + lines.map(x=>"- "+x).join("\n"));
      const sty = picks.map(p=>`- ${OPT[p[0]].label}: ${p[1]}`);
      if(sty.length) parts.push("ลักษณะภาพ:\n" + sty.join("\n"));
      parts.push(S.variant%2 ? "คุณภาพ: ละเอียดสูงมาก ลวดลายคมชัด องค์ประกอบสมดุล ระดับ 8K" : "คุณภาพ: ความละเอียดสูง โฟกัสคมชัด สัดส่วนเป็นธรรมชาติ");
      parts.push("หลีกเลี่ยง: ใบหน้าผิดรูป นิ้วเกิน ภาพเบลอ ลายน้ำ ตัวอักษรอ่านไม่ออก");
      out = parts.join("\n\n");
    }
  } else {
    if(L==="en"){
      const parts = [`Act as ${c.roleEn}.`, `Task: ${c.verb} — "${idea}"${extra?` (details: ${extra})`:""}.`];
      if(picks.length) parts.push("Settings:\n"+picks.map(p=>`- ${OPT[p[0]].en}: ${p[1]}`).join("\n"));
      parts.push("Requirements (write the final answer in Thai):\n"+c.req.map(x=>"- "+x).join("\n"));
      parts.push(S.variant%2 ? "Before you start, ask me up to 3 short questions if anything important is missing." : "If any detail is missing, make a reasonable assumption and mark it with [ ] so I can edit it.");
      out = parts.join("\n\n");
    } else {
      const parts = [`บทบาท: คุณคือ${c.role}`, `งาน: ${c.verb}เรื่อง "${idea}"`];
      if(extra) parts.push(`ข้อมูลเพิ่มเติม: ${extra}`);
      if(picks.length) parts.push("การตั้งค่า:\n"+picks.map(p=>`- ${OPT[p[0]].label}: ${p[1]}`).join("\n"));
      parts.push("ข้อกำหนด:\n"+c.req.map(x=>"- "+x).join("\n"));
      parts.push(S.variant%2 ? "ก่อนเริ่ม ถ้าข้อมูลสำคัญยังไม่พอ ให้ถามคำถามสั้น ๆ ไม่เกิน 3 ข้อ" : "ถ้าข้อมูลส่วนใดไม่ครบ ให้สมมติอย่างสมเหตุสมผล และทำเครื่องหมาย [ ] ไว้ให้แก้ไข");
      out = parts.join("\n\n");
    }
  }
  // แทรกรายการไฟล์แนบต่อจากส่วนงาน และใส่เนื้อหาไฟล์ไว้ท้ายพรอมต์
  const fb = filesBlock(L);
  if(fb.head){
    const parts = out.split("\n\n");
    parts.splice(c.kind==="image" ? 1 : 2, 0, fb.head);
    out = parts.join("\n\n");
  }
  if(fb.body) out += "\n\n" + fb.body;
  return out;
}

function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function highlight(s){
  return esc(s).replace(/^([^\n:\-][^\n:]{1,39}):/gm,'<span class="hl">$1:</span>');
}

function update(){
  const c = CATS[S.cat];
  // จัดพรอมต์ตามช่องกรอกของ AI ที่เลือกในขั้นที่ 1
  const tool = currentTool();
  const out = fieldsFor(tool);
  const text = joinFields(out.fields);
  S.out = out;
  $("prompt").dataset.raw = text;
  $("prompt").innerHTML = out.fields.map((f,i)=>`<div class="fld${f.set?" set":""}${f.main?" main":""}">
      <div class="fld-h"><span class="fld-n">${i+1}</span><b class="fld-label">${esc(f.label)}</b><span class="fld-sub">${esc(f.sub||"")}</span>
      <button type="button" class="btn ${f.main?"":"ghost "}sm fld-copy" data-copy="${i}">คัดลอก${out.fields.length>1?"ช่องนี้":""}</button></div>
      <pre class="fld-text${f.set?" short":""}" tabindex="0">${out.fields.length===1 ? highlight(f.text) : esc(f.text)}</pre></div>`).join("");
  $("fmtNote").textContent = out.note || "";
  $("fmtNote").hidden = !out.note;
  $("rh").textContent = `พรอมต์สำหรับ ${tool.name}`;
  $("copy").textContent = out.fields.length>1 ? "คัดลอกทั้งหมด" : "คัดลอกพรอมต์";
  const mainText = out.fields[0].text;
  const auto = tool.q && mainText.length < 6000;
  $("openAi").href = auto ? tool.q + encodeURIComponent(mainText) : tool.url;
  $("openAi").textContent = `เปิด ${tool.name} ↗`;
  $("openAi").title = auto ? "เปิดพร้อมใส่พรอมต์ให้อัตโนมัติ" : "คัดลอกช่องแรกให้แล้วเปิดเว็บ นำไปวางได้เลย";
  renderPreview(text);
  saveDraft();
  syncFavBtn();
  $("typeBadge").textContent = KIND_LABEL[c.kind];
  renderTools();
  // completeness
  let have = 0, total = 2 + c.opts.length;
  if(S.idea.trim().length>=8) have++;
  if(S.extra.trim()) have++;
  c.opts.forEach(k=>{ if(S.sel[k]!=null) have++; });
  if(c.upload){ total++; if(S.file) have++; }
  const pct = Math.round(have/total*100);
  $("bar").style.width = pct+"%"; $("score").textContent = pct+"%";
  renderTips(c, pct);
}

function setLang(l){ S.lang=l; $("lang-th").setAttribute("aria-pressed",l==="th"); $("lang-en").setAttribute("aria-pressed",l==="en"); update(); }

// ---------- events ----------
$("cats").addEventListener("click",e=>{
  const b=e.target.closest("[data-cat]"); if(!b) return;
  S.cat=b.dataset.cat; S.sel={}; S.openTip=null; S.tipDone[S.cat]=[]; S.idea=CATS[S.cat].ex[0]; S.extra=""; S.variant=0;
  $("idea").value=S.idea; $("extra").value="";
  renderCats(); renderStep2(); renderOpts(); update();
  closeCats();
  const top = document.querySelector(".work").getBoundingClientRect().top + window.scrollY - 12;
  if(window.scrollY > top) window.scrollTo({top, behavior:"smooth"});
});
$("examples").addEventListener("click",e=>{ const b=e.target.closest("[data-ex]"); if(!b) return; S.idea=b.dataset.ex; $("idea").value=S.idea; update(); });
$("opts").addEventListener("click",e=>{
  const b=e.target.closest("[data-opt]"); if(!b) return;
  const k=b.dataset.opt, i=+b.dataset.i; S.sel[k] = S.sel[k]===i ? null : i;
  b.parentElement.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed", S.sel[k]===+x.dataset.i));
  update();
});
$("opts").addEventListener("change",e=>{ if(e.target.id==="keepFace"){ S.keepFace=e.target.checked; update(); }});
$("idea").addEventListener("input",e=>{ S.idea=e.target.value; update(); });
$("extra").addEventListener("input",e=>{ S.extra=e.target.value; if(!S.extra.trim()) S.tipDone[S.cat]=[]; update(); });
$("lang-th").addEventListener("click",()=>setLang("th"));
$("lang-en").addEventListener("click",()=>setLang("en"));
$("regen").addEventListener("click",()=>{ S.variant++; update(); flash("สลับรูปแบบแล้ว"); });
function flash(msg){ const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(flash._t); flash._t=setTimeout(()=>t.classList.remove("show"),1800); }
// คัดลอกข้อความ ถ้าเบราว์เซอร์ไม่อนุญาต ให้เลือกข้อความไว้แทน
function copyText(text, node, msg){
  const fallback=()=>{ if(!node) return; const r=document.createRange(); r.selectNodeContents(node); const s=getSelection(); s.removeAllRanges(); s.addRange(r); flash("เลือกข้อความแล้ว กด Ctrl+C เพื่อคัดลอก"); };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(()=>flash(msg||"คัดลอกแล้ว นำไปวางใน AI ได้เลย"), fallback);
  } else fallback();
}
$("copy").addEventListener("click",()=>{
  copyText($("prompt").dataset.raw, $("prompt"), S.out && S.out.fields.length>1 ? "คัดลอกทุกช่องแล้ว" : null);
  addHistory();
});
$("prompt").addEventListener("click",e=>{
  const b=e.target.closest("[data-copy]"); if(!b) return;
  const f=S.out.fields[+b.dataset.copy];
  copyText(f.text, b.closest(".fld").querySelector(".fld-text"), `คัดลอกช่อง ${f.label} แล้ว วางในช่องเดียวกันของ ${currentTool().name}`);
  addHistory();
});
$("openAi").addEventListener("click",()=>{
  const t=currentTool();
  copyText(S.out.fields[0].text, null, `คัดลอกช่อง ${S.out.fields[0].label} แล้ว วางใน ${t.name} ได้เลย`);
  addHistory();
});



// ---------- คำแนะนำแบบแตะเพื่อเติม ----------
// แต่ละคำแนะนำมีการกระทำ: idea = ไปที่ช่องไอเดีย, ask = เปิดช่องเติมข้อมูล, opt = เลือกตัวเลือกในที่เดียว, file = แนบรูป, lang = สลับภาษา
S.tipDone = {};   // คำแนะนำที่เติมแล้ว แยกตามหมวด
S.openTip = null; // คำแนะนำที่กำลังเปิดอยู่
function tipTopic(t){ return t.split(/\s+เช่น\s+/)[0].replace(/^(ระบุ|บอก|แนบ|วาง|พิมพ์)\s*/,"").trim(); }
function tipChoices(t){ const m=t.split(/\s+เช่น\s+/)[1]; return m ? m.split(/\s+/).filter(Boolean) : []; }
function buildTips(c){
  const tips = [];
  if(S.idea.trim().length<8) tips.push({id:"idea", act:"idea", text:"เล่าไอเดียให้ยาวขึ้นอีกนิด จะได้พรอมต์ที่ตรงใจกว่า", need:true});
  const done = S.tipDone[S.cat] || [];
  c.tips.forEach((t,i)=>{ if(!done.includes(i)) tips.push({id:"t"+i, act:"ask", i, text:t, need:!S.extra.trim()}); });
  c.opts.forEach(k=>{ if(S.sel[k]==null) tips.push({id:"o-"+k, act:"opt", k, text:"เลือก"+OPT[k].label, need:true}); });
  if(c.upload && !S.file) tips.push({id:"file", act:"file", text:"แนบรูปต้นฉบับ (แตะเพื่อเลือกรูป)", need:true});
  if(c.kind==="image" && S.lang==="th") tips.push({id:"lang", act:"lang", text:"AI สร้างภาพเข้าใจภาษาอังกฤษดีกว่า แตะเพื่อสลับเป็น English", need:false});
  return tips;
}
function renderTips(c, pct){
  const tips = buildTips(c);
  const missingOpts = c.opts.filter(k=>S.sel[k]==null);
  let h = "";
  if(!tips.length) h = `<li class="tip-ok">ข้อมูลครบ 100% แล้ว พร้อมคัดลอกไปใช้</li>`;
  else {
    if(pct>=100) h += `<li class="tip-head">ครบ 100% แล้ว เพิ่มได้อีก (ไม่บังคับ)</li>`;
    h += tips.map(t=>{
      const open = S.openTip===t.id;
      let body = "";
      if(open && t.act==="ask"){
        body = `<div class="tip-form"><div class="chips">${tipChoices(t.text).map(ch=>`<button type="button" class="chip sm" data-tip-pick="${esc(ch)}">${esc(ch)}</button>`).join("")}</div>
          <div class="tip-row"><input type="text" id="tipInput" aria-label="${esc(tipTopic(t.text))}" placeholder="พิมพ์${esc(tipTopic(t.text))}"><button type="button" class="btn sm" data-tip-add>เพิ่ม</button></div></div>`;
      }
      if(open && t.act==="opt"){
        body = `<div class="tip-form"><div class="chips">${OPT[t.k].items.map((it,i)=>`<button type="button" class="chip sm" data-tip-opt="${t.k}" data-i="${i}">${esc(it[0])}</button>`).join("")}</div></div>`;
      }
      return `<li class="tip${t.need?"":" soft"}${open?" open":""}"><button type="button" class="tip-btn" data-tip="${t.id}" aria-expanded="${open}">${esc(t.text)}</button>${body}</li>`;
    }).join("");
    if(missingOpts.length>1) h += `<li class="tip-all"><button type="button" class="btn ghost sm" data-tip-all>เลือกค่าแนะนำให้ทุกข้อที่ยังว่าง</button></li>`;
  }
  $("tips").innerHTML = h;
  const inp = $("tipInput");
  if(inp){ inp.addEventListener("keydown", e=>{ if(e.key==="Enter"){ e.preventDefault(); addTipValue(inp.value); } }); }
}
function addTipValue(v){
  v = (v||"").trim(); if(!v) { const i=$("tipInput"); if(i) i.focus(); return; }
  const c = CATS[S.cat], id = S.openTip, i = +id.slice(1);
  const line = `${tipTopic(c.tips[i])}: ${v}`;
  S.extra = S.extra.trim() ? S.extra.trim()+", "+line : line;
  $("extra").value = S.extra;
  (S.tipDone[S.cat] = S.tipDone[S.cat] || []).push(i);
  S.openTip = null;
  update(); flash("เพิ่มลงในพรอมต์แล้ว");
}
function selectOpt(k, i){
  S.sel[k] = i;
  document.querySelectorAll(`#opts [data-opt="${k}"]`).forEach(x=>x.setAttribute("aria-pressed", +x.dataset.i===i));
}
$("tips").addEventListener("click", e=>{
  const c = CATS[S.cat];
  const t = e.target.closest("[data-tip]");
  if(t){
    const tip = buildTips(c).find(x=>x.id===t.dataset.tip); if(!tip) return;
    if(tip.act==="idea"){ $("idea").focus(); $("idea").scrollIntoView({behavior:"smooth", block:"center"}); return; }
    if(tip.act==="file"){ $("file").click(); return; }
    if(tip.act==="lang"){ setLang("en"); return; }
    S.openTip = S.openTip===tip.id ? null : tip.id;
    update();
    const inp=$("tipInput"); if(inp) inp.focus({preventScroll:true});
    return;
  }
  const pick = e.target.closest("[data-tip-pick]");
  if(pick){ addTipValue(pick.dataset.tipPick); return; }
  if(e.target.closest("[data-tip-add]")){ addTipValue(($("tipInput")||{}).value); return; }
  const o = e.target.closest("[data-tip-opt]");
  if(o){ selectOpt(o.dataset.tipOpt, +o.dataset.i); S.openTip=null; update(); flash(`เลือก ${OPT[o.dataset.tipOpt].items[+o.dataset.i][0]} แล้ว`); return; }
  if(e.target.closest("[data-tip-all]")){
    c.opts.forEach(k=>{ if(S.sel[k]==null) selectOpt(k, 0); });
    S.openTip=null; update(); flash("เลือกค่าแนะนำแล้ว เปลี่ยนได้ที่ขั้นที่ 3");
  }
});
