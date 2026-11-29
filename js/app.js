// ---------- state ----------
const DEFAULT_STATE = {cat:"swap", idea:"นำใบหน้าคนในรูปนี้เปลี่ยนเป็นใส่ชุดไทย", sel:{style:0,light:0,ratio:1}, extra:"ชุดไทยจักรีสีทอง ฉากหลังวัดอรุณ", keepFace:true, lang:"th", variant:0, file:null};
const S = Object.assign({}, DEFAULT_STATE, {sel:{...DEFAULT_STATE.sel}});

const $ = id=>document.getElementById(id);

function renderCats(){
  $("cats").innerHTML = GROUPS.map(g=>`<div class="cat-group"><span class="label">${g.name}</span><div class="chips">${
    g.cats.map(c=>`<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id===S.cat}">${c.name}</button>`).join("")}</div></div>`).join("");
}
function renderStep2(){
  const c = CATS[S.cat];
  $("catName").textContent = c.name;
  $("examples").innerHTML = `<span class="label" style="margin-right:4px">ลองตัวอย่าง:</span>` + c.ex.map(e=>`<button type="button" class="ex" data-ex="${e.replace(/"/g,'&quot;')}">${e}</button>`).join("");
  $("drop").hidden = !c.upload;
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
  return out;
}

function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function highlight(s){
  return esc(s).replace(/^([^\n:\-][^\n:]{1,39}):/gm,'<span class="hl">$1:</span>');
}

function update(){
  const c = CATS[S.cat];
  const text = build();
  $("prompt").innerHTML = highlight(text);
  $("prompt").dataset.raw = text;
  renderPreview(text);
  saveDraft();
  syncFavBtn();
  $("typeBadge").textContent = KIND_LABEL[c.kind];
  $("tools").innerHTML = `<strong>นำไปใช้กับ:</strong> ${TOOLS[c.kind]}`;
  // completeness
  let have = 0, total = 2 + c.opts.length;
  if(S.idea.trim().length>=8) have++;
  if(S.extra.trim()) have++;
  c.opts.forEach(k=>{ if(S.sel[k]!=null) have++; });
  if(c.upload){ total++; if(S.file) have++; }
  const pct = Math.round(have/total*100);
  $("bar").style.width = pct+"%"; $("score").textContent = pct+"%";
  const tips = [];
  if(S.idea.trim().length<8) tips.push("เล่าไอเดียให้ยาวขึ้นอีกนิด จะได้พรอมต์ที่ตรงใจกว่า");
  if(!S.extra.trim()) c.tips.forEach(t=>tips.push(t));
  c.opts.forEach(k=>{ if(S.sel[k]==null) tips.push(`เลือก${OPT[k].label}`); });
  if(c.upload && !S.file) tips.push("แนบรูปต้นฉบับไปพร้อมพรอมต์ในเครื่องมือ AI ด้วย");
  if(c.kind==="image" && S.lang==="th") tips.push("AI สร้างภาพส่วนใหญ่เข้าใจภาษาอังกฤษดีกว่า ลองกดแท็บ English");
  $("tips").innerHTML = tips.slice(0,4).map(t=>`<li>${t}</li>`).join("") || "<li>ข้อมูลครบแล้ว พร้อมคัดลอกไปใช้</li>";
}

function setLang(l){ S.lang=l; $("lang-th").setAttribute("aria-pressed",l==="th"); $("lang-en").setAttribute("aria-pressed",l==="en"); update(); }

// ---------- events ----------
$("cats").addEventListener("click",e=>{
  const b=e.target.closest("[data-cat]"); if(!b) return;
  S.cat=b.dataset.cat; S.sel={}; S.idea=CATS[S.cat].ex[0]; S.extra=""; S.variant=0;
  $("idea").value=S.idea; $("extra").value="";
  renderCats(); renderStep2(); renderOpts(); update();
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
$("extra").addEventListener("input",e=>{ S.extra=e.target.value; update(); });
$("lang-th").addEventListener("click",()=>setLang("th"));
$("lang-en").addEventListener("click",()=>setLang("en"));
$("regen").addEventListener("click",()=>{ S.variant++; update(); flash("สลับรูปแบบแล้ว"); });
$("file").addEventListener("change",e=>{
  const f=e.target.files[0]; if(!f) return; S.file=f.name;
  if(S.photoUrl) URL.revokeObjectURL(S.photoUrl); S.photoUrl=URL.createObjectURL(f);
  $("dropText").textContent = f.name;
  const r=new FileReader(); r.onload=()=>{ $("thumb").src=r.result; $("thumb").hidden=false; }; r.readAsDataURL(f);
  update();
});
function flash(msg){ const t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(flash._t); flash._t=setTimeout(()=>t.classList.remove("show"),1800); }
$("copy").addEventListener("click",()=>{
  const raw=$("prompt").dataset.raw;
  const fallback=()=>{ const r=document.createRange(); r.selectNodeContents($("prompt")); const s=getSelection(); s.removeAllRanges(); s.addRange(r); flash("เลือกข้อความแล้ว กด Ctrl+C เพื่อคัดลอก"); };
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(raw).then(()=>flash("คัดลอกแล้ว นำไปวางใน AI ได้เลย"), fallback);
  } else fallback();
  addHistory();
});

