// ---------- ไฟล์แนบประกอบการเขียนพรอมต์ ----------
// ไฟล์ทั้งหมดอยู่ในเครื่องผู้ใช้เท่านั้น แอพจะ (1) ใส่ชื่อไฟล์และสิ่งที่ต้องการให้ AI ทำลงในพรอมต์
// และ (2) ถ้าเป็นไฟล์ข้อความ Word PowerPoint Excel แบบใหม่ ดึงข้อความออกมาใส่ในพรอมต์ได้ (เลือกเปิด/ปิดได้)
const FILE_KINDS = {
  image: {label:"รูปภาพ", en:"image", tasks:[["ใช้เป็นภาพต้นฉบับ","use it as the source image"],["อธิบายสิ่งที่อยู่ในภาพ","describe what is in the image"],["อ่านข้อความในภาพ","extract all text from the image"],["ใช้เป็นแบบอ้างอิงสไตล์","use it as a style reference"]]},
  audio: {label:"ไฟล์เสียง", en:"audio file", tasks:[["ถอดเสียงเป็นข้อความ","transcribe the audio into Thai text"],["สรุปเนื้อหา","summarize the content"],["แปลเป็นภาษาไทย","translate it into Thai"],["สร้างภาพจากเนื้อหา","create an image based on its content"]]},
  video: {label:"วิดีโอ", en:"video", tasks:[["สรุปเนื้อหา","summarize the content"],["ถอดเสียงเป็นข้อความ","transcribe the speech"],["เขียนคำบรรยายใต้ภาพ","write subtitles"]]},
  doc:   {label:"เอกสาร Word", en:"Word document", tasks:[["ตรวจคำผิดและไวยากรณ์","proofread spelling and grammar"],["สรุปเนื้อหา","summarize the content"],["แปลภาษา","translate it"],["ใช้เป็นข้อมูลอ้างอิง","use it as reference material"],["ทำเป็นสไลด์นำเสนอ","turn it into presentation slides"],["สร้างภาพจากเนื้อหา","create an image based on its content"]]},
  pdf:   {label:"PDF", en:"PDF", tasks:[["สรุปเนื้อหา","summarize the content"],["ตรวจคำผิดและไวยากรณ์","proofread spelling and grammar"],["แปลภาษา","translate it"],["ใช้เป็นข้อมูลอ้างอิง","use it as reference material"],["ทำเป็นสไลด์นำเสนอ","turn it into presentation slides"]]},
  slide: {label:"PowerPoint", en:"PowerPoint file", tasks:[["สรุปเนื้อหา","summarize the content"],["ตรวจคำผิด","proofread the text"],["ปรับปรุงสไลด์ให้น่าสนใจ","improve the slides"],["เขียนบทพูดประกอบ","write a speaker script"],["ใช้เป็นข้อมูลอ้างอิง","use it as reference material"]]},
  sheet: {label:"Excel / ตาราง", en:"spreadsheet", tasks:[["วิเคราะห์ข้อมูล","analyze the data"],["สรุปเป็นรายงาน","summarize it as a report"],["แนะนำกราฟ/แผนภูมิ","suggest charts"],["ตรวจความถูกต้องของข้อมูล","check the data for errors"],["ใช้เป็นข้อมูลอ้างอิง","use it as reference material"]]},
  text:  {label:"ไฟล์ข้อความ", en:"text file", tasks:[["ตรวจคำผิดและไวยากรณ์","proofread spelling and grammar"],["สรุปเนื้อหา","summarize the content"],["แปลภาษา","translate it"],["ใช้เป็นข้อมูลอ้างอิง","use it as reference material"]]},
  other: {label:"ไฟล์", en:"file", tasks:[["ใช้เป็นข้อมูลอ้างอิง","use it as reference material"],["สรุปเนื้อหา","summarize the content"]]},
};
const EMBED_MAX = 6000; // ตัวอักษรสูงสุดที่ดึงจากแต่ละไฟล์ลงพรอมต์
S.files = [];

function fileKind(f){
  const n = f.name.toLowerCase(), t = f.type || "";
  if(t.startsWith("image/")) return "image";
  if(t.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|aac|flac|amr|opus)$/.test(n)) return "audio";
  if(t.startsWith("video/")) return "video";
  if(/\.(docx?|odt|rtf)$/.test(n)) return "doc";
  if(/\.pdf$/.test(n)) return "pdf";
  if(/\.(pptx?|odp|key)$/.test(n)) return "slide";
  if(/\.(xlsx?|ods|csv|tsv)$/.test(n)) return "sheet";
  if(t.startsWith("text/") || /\.(txt|md|json)$/.test(n)) return "text";
  return "other";
}
function canExtract(f){ return /\.(txt|md|csv|tsv|json|docx|pptx|xlsx)$/i.test(f.name); }
function fmtSize(b){ return b<1024 ? b+" B" : b<1048576 ? (b/1024).toFixed(0)+" KB" : (b/1048576).toFixed(1)+" MB"; }

// โหลด JSZip เฉพาะตอนต้องอ่านไฟล์ Word / PowerPoint / Excel
let zipLib = null;
function loadZip(){
  if(window.JSZip) return Promise.resolve(window.JSZip);
  if(zipLib) return zipLib;
  zipLib = new Promise((ok, no)=>{
    const s = document.createElement("script");
    s.src = "js/vendor/jszip.min.js"; // JSZip 3.10.1 (MIT) เก็บไว้ในโปรเจกต์ ใช้ได้แม้ออฟไลน์
    s.onload = ()=>ok(window.JSZip); s.onerror = ()=>{ zipLib=null; no(new Error("โหลดตัวอ่านไฟล์ไม่ได้")); };
    document.head.appendChild(s);
  });
  return zipLib;
}
const xml = s => new DOMParser().parseFromString(s, "application/xml");
const tags = (doc, name) => Array.from(doc.getElementsByTagName(name));

async function extractText(file){
  const n = file.name.toLowerCase();
  if(/\.(txt|md|csv|tsv|json)$/.test(n)) return await file.text();
  const JSZip = await loadZip();
  const zip = await JSZip.loadAsync(file);
  if(n.endsWith(".docx")){
    const d = xml(await zip.file("word/document.xml").async("string"));
    return tags(d,"w:p").map(p=>tags(p,"w:t").map(t=>t.textContent).join("")).filter(Boolean).join("\n");
  }
  if(n.endsWith(".pptx")){
    const slides = Object.keys(zip.files).filter(k=>/^ppt\/slides\/slide\d+\.xml$/.test(k))
      .sort((a,b)=>+a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
    const out = [];
    for(let i=0;i<slides.length;i++){
      const d = xml(await zip.file(slides[i]).async("string"));
      const txt = tags(d,"a:p").map(p=>tags(p,"a:t").map(t=>t.textContent).join("")).filter(Boolean).join("\n");
      out.push(`[สไลด์ ${i+1}]\n${txt}`);
    }
    return out.join("\n\n");
  }
  if(n.endsWith(".xlsx")){
    const ssf = zip.file("xl/sharedStrings.xml");
    const shared = ssf ? tags(xml(await ssf.async("string")),"si").map(si=>tags(si,"t").map(t=>t.textContent).join("")) : [];
    const sheets = Object.keys(zip.files).filter(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k))
      .sort((a,b)=>+a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
    const out = [];
    for(let i=0;i<sheets.length;i++){
      const d = xml(await zip.file(sheets[i]).async("string"));
      const rows = tags(d,"row").slice(0,300).map(r=>tags(r,"c").map(c=>{
        const v = c.getElementsByTagName("v")[0], is = c.getElementsByTagName("t")[0];
        if(c.getAttribute("t")==="s" && v) return shared[+v.textContent] ?? "";
        if(c.getAttribute("t")==="inlineStr" && is) return is.textContent;
        return v ? v.textContent : "";
      }).join("\t"));
      out.push(`[ชีต ${i+1}]\n${rows.join("\n")}`);
    }
    return out.join("\n\n");
  }
  return "";
}

function syncPhoto(){
  const img = S.files.find(f=>f.kind==="image");
  if(img){ if(!S.photoUrl || S.photoFor!==img.id){ if(S.photoUrl) URL.revokeObjectURL(S.photoUrl); S.photoUrl = URL.createObjectURL(img.file); S.photoFor = img.id; } S.file = img.name; }
  else { if(S.photoUrl) URL.revokeObjectURL(S.photoUrl); S.photoUrl = null; S.photoFor = null; S.file = null; }
}

function addFiles(list){
  const c = CATS[S.cat];
  Array.from(list).forEach(file=>{
    const kind = fileKind(file);
    let task = 0;
    if(kind==="image" && !c.upload) task = 1;           // งานที่ไม่ใช่แต่งรูป: ให้ AI อธิบายภาพ
    if(kind==="image" && c.upload) task = 0;            // งานแต่งรูป: ใช้เป็นภาพต้นฉบับ
    if((kind==="doc"||kind==="text") && c.id==="edit") task = 0;
    if((kind==="doc"||kind==="pdf"||kind==="text") && (c.id==="report"||c.id==="note")) task = FILE_KINDS[kind].tasks.findIndex(t=>t[0]==="สรุปเนื้อหา");
    const item = {id:Math.random().toString(36).slice(2,9), file, name:file.name, size:file.size, kind, task:Math.max(0,task), embed:false, text:"", status:""};
    S.files.push(item);
    if(canExtract(file)){
      item.status = "loading";
      extractText(file).then(t=>{
        item.text = (t||"").trim(); item.status = item.text ? "ok" : "empty";
        item.embed = !!item.text && item.text.length <= EMBED_MAX*2; // เปิดให้อัตโนมัติถ้าเนื้อหาไม่ยาวเกิน
        renderFiles(); update();
      }).catch(err=>{ item.status = "error"; item.err = err.message; renderFiles(); });
    }
  });
  syncPhoto(); renderFiles(); update();
  if(list.length) flash(`แนบ ${list.length} ไฟล์แล้ว`);
}
function clearFiles(){ S.files = []; syncPhoto(); renderFiles(); }

function renderFiles(){
  const box = $("fileList");
  if(!S.files.length){ box.innerHTML = ""; box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = S.files.map(f=>{
    const k = FILE_KINDS[f.kind];
    const thumb = f.kind==="image" && f.id===S.photoFor && S.photoUrl ? `<img class="fthumb" src="${S.photoUrl}" alt="">` : `<span class="ftype ft-${f.kind}">${({image:"รูป",audio:"เสียง",video:"วิดีโอ",doc:"Word",pdf:"PDF",slide:"PPT",sheet:"Excel",text:"TXT",other:"ไฟล์"})[f.kind]}</span>`;
    let ex = "";
    if(f.status==="loading") ex = `<span class="fnote">กำลังอ่านข้อความในไฟล์…</span>`;
    else if(f.status==="ok") ex = `<label class="check sm"><input type="checkbox" data-fembed="${f.id}" ${f.embed?"checked":""}> ใส่ข้อความจากไฟล์ลงในพรอมต์ (${f.text.length.toLocaleString("th-TH")} ตัวอักษร${f.text.length>EMBED_MAX?` ใช้ ${EMBED_MAX.toLocaleString("th-TH")} ตัวแรก`:""})</label>`;
    else if(f.status==="error") ex = `<span class="fnote warn">${esc(f.err||"อ่านไฟล์ไม่ได้")} ให้แนบไฟล์นี้ในเครื่องมือ AI แทน</span>`;
    else ex = `<span class="fnote">แนบไฟล์นี้ในเครื่องมือ AI ตอนวางพรอมต์ด้วย</span>`;
    return `<li class="fitem">${thumb}<div class="fbody"><div class="fname"><b>${esc(f.name)}</b><span>${fmtSize(f.size)}</span></div>
      <label class="ftask"><span>ให้ AI</span><select data-ftask="${f.id}" aria-label="สิ่งที่ให้ AI ทำกับ ${esc(f.name)}">${k.tasks.map((t,i)=>`<option value="${i}" ${i===f.task?"selected":""}>${esc(t[0])}</option>`).join("")}</select></label>
      ${ex}</div><button type="button" class="fdel" data-fdel="${f.id}" aria-label="นำไฟล์ ${esc(f.name)} ออก">×</button></li>`;
  }).join("");
}

// ส่วนที่เพิ่มลงในพรอมต์
function filesBlock(L){
  if(!S.files.length) return {head:"", body:""};
  const lines = S.files.map((f,i)=>{
    const k = FILE_KINDS[f.kind], t = k.tasks[f.task] || k.tasks[0];
    const inl = f.embed && f.text;
    return L==="en" ? `${i+1}. ${f.name} (${k.en}, ${inl?"content included below":"attached to this message"}): ${t[1]}`
                    : `${i+1}. ${f.name} (${k.label}, ${inl?"เนื้อหาอยู่ด้านล่าง":"แนบมาพร้อมข้อความนี้"}): ${t[0]}`;
  });
  const head = (L==="en" ? "Files:\n" : "ไฟล์ประกอบ:\n") + lines.join("\n");
  const emb = S.files.filter(f=>f.embed && f.text);
  const body = emb.map(f=>{
    const cut = f.text.length > EMBED_MAX;
    const txt = f.text.slice(0, EMBED_MAX);
    return (L==="en" ? `Content of ${f.name}${cut?" (first part)":""}:` : `เนื้อหาจากไฟล์ ${f.name}${cut?" (ส่วนแรก)":""}:`) + `\n"""\n${txt}\n"""`;
  }).join("\n\n");
  return {head, body};
}

$("file").addEventListener("change", e=>{ addFiles(e.target.files); e.target.value = ""; });
const dz = $("drop");
["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev, e=>{ e.preventDefault(); dz.classList.add("over"); }));
["dragleave","drop"].forEach(ev=>dz.addEventListener(ev, e=>{ e.preventDefault(); dz.classList.remove("over"); }));
dz.addEventListener("drop", e=>{ if(e.dataTransfer && e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
$("fileList").addEventListener("change", e=>{
  const t = e.target.closest("[data-ftask]"), m = e.target.closest("[data-fembed]");
  if(t){ const f = S.files.find(x=>x.id===t.dataset.ftask); if(f){ f.task = +t.value; update(); } }
  if(m){ const f = S.files.find(x=>x.id===m.dataset.fembed); if(f){ f.embed = m.checked; update(); } }
});
$("fileList").addEventListener("click", e=>{
  const d = e.target.closest("[data-fdel]"); if(!d) return;
  S.files = S.files.filter(x=>x.id!==d.dataset.fdel); syncPhoto(); renderFiles(); update();
});
