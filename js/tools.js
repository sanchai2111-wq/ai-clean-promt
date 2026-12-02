// ---------- เครื่องมือ AI ----------
// ขั้นตอนใหม่ (v1.4.0): ผู้ใช้เลือก AI ก่อน แล้วแอพจัดพรอมต์ให้ตรงกับช่องกรอกของ AI นั้น
// price: free = มีแบบฟรี, part = ฟรีบางส่วน/มีเครดิตฟรีจำกัด, paid = ต้องเสียเงิน
// q: ลิงก์ที่ใส่พรอมต์ให้อัตโนมัติได้ (ถ้าไม่มี แอพจะคัดลอกพรอมต์ให้แล้วเปิดเว็บ)
// type: chat | image | music | video | design   (ใช้จัดกลุ่มในรายการ "AI ทั้งหมด")
// fmt: รูปแบบช่องกรอกของ AI นั้น  chat = ช่องแชตช่องเดียว, img = ช่อง Prompt ช่องเดียว + เมนูสัดส่วน,
//      imgpro = Prompt + Negative prompt + Style + Aspect ratio, mj = Midjourney (พารามิเตอร์ --ar --no),
//      brush = ระบายลบ ไม่มีช่องพิมพ์, suno = Lyrics + Styles + Title, udio = Prompt + Lyrics,
//      video = Prompt (+ Negative) + Aspect ratio + Duration, box = ช่องพิมพ์ช่องเดียวของเครื่องมือออกแบบ
const AI_TOOLS = {
  chatgpt:   {name:"ChatGPT",            by:"OpenAI",     type:"chat",  fmt:"chat", url:"https://chatgpt.com/", q:"https://chatgpt.com/?q=", price:"free", use:"เขียน แปล สรุป สร้างภาพ (GPT Image)"},
  gemini:    {name:"Gemini",             by:"Google",     type:"chat",  fmt:"chat", url:"https://gemini.google.com/app",   price:"free", use:"เขียน สร้าง/แก้ภาพ ถอดเสียง อ่านไฟล์"},
  claude:    {name:"Claude",             by:"Anthropic",  type:"chat",  fmt:"chat", url:"https://claude.ai/new", q:"https://claude.ai/new?q=", price:"free", use:"เขียนเอกสาร สรุป วิเคราะห์ไฟล์"},
  muse:      {name:"Muse",               by:"Meta",       type:"chat",  fmt:"chat", url:"https://www.meta.ai/",            price:"free", use:"ผู้ช่วย AI ส่วนตัวของ Meta เขียน วางแผน ทำงานแทน", note:"Muse เปิดให้ใช้เฉพาะบางประเทศ ถ้ายังใช้ในไทยไม่ได้ ให้ใช้ Meta AI หรือ AI แชตตัวอื่นแทน"},
  copilot:   {name:"Microsoft Copilot",  by:"Microsoft",  type:"chat",  fmt:"chat", url:"https://copilot.microsoft.com/",  price:"free", use:"เขียน ค้นหา สร้างภาพ"},
  grok:      {name:"Grok",               by:"xAI",        type:"chat",  fmt:"chat", url:"https://grok.com/",               price:"free", use:"เขียน สร้างภาพ"},
  deepseek:  {name:"DeepSeek",           by:"DeepSeek",   type:"chat",  fmt:"chat", url:"https://chat.deepseek.com/",      price:"free", use:"เขียน วิเคราะห์ คำนวณ"},
  perplexity:{name:"Perplexity",         by:"Perplexity", type:"chat",  fmt:"chat", url:"https://www.perplexity.ai/", q:"https://www.perplexity.ai/search?q=", price:"free", use:"ค้นหาข้อมูลพร้อมแหล่งอ้างอิง"},
  lechat:    {name:"Le Chat",            by:"Mistral",    type:"chat",  fmt:"chat", url:"https://chat.mistral.ai/chat",    price:"free", use:"เขียน สรุป สร้างภาพ"},
  qwen:      {name:"Qwen Chat",          by:"Alibaba",    type:"chat",  fmt:"chat", url:"https://chat.qwen.ai/",           price:"free", use:"เขียน สร้างภาพ วิดีโอสั้น"},
  notebooklm:{name:"NotebookLM",         by:"Google",     type:"chat",  fmt:"chat", url:"https://notebooklm.google.com/",  price:"free", use:"สรุปเอกสาร/เสียง ทำสื่อการเรียน", where:"เพิ่มแหล่งข้อมูล (ไฟล์) ก่อน แล้ววางในช่องแชตด้านล่าง"},
  aistudio:  {name:"Google AI Studio",   by:"Google",     type:"chat",  fmt:"chat", url:"https://aistudio.google.com/",    price:"free", use:"ถอดเสียง วิเคราะห์ไฟล์ยาว"},

  imagefx:   {name:"Google ImageFX",     by:"Google Labs",type:"image", fmt:"img",    url:"https://labs.google/fx/tools/image-fx", price:"free", use:"สร้างภาพคุณภาพสูง"},
  whisk:     {name:"Google Whisk",       by:"Google Labs",type:"image", fmt:"img",    url:"https://labs.google/fx/tools/whisk",    price:"free", use:"รวมภาพต้นแบบ เปลี่ยนสไตล์", where:"ใส่รูปในช่อง Subject / Scene / Style แล้ววางพรอมต์ในช่องพิมพ์ด้านล่าง"},
  bingimg:   {name:"Bing Image Creator", by:"Microsoft",  type:"image", fmt:"img",    url:"https://www.bing.com/images/create",    price:"free", use:"สร้างภาพฟรี"},
  designer:  {name:"Microsoft Designer", by:"Microsoft",  type:"image", fmt:"img",    url:"https://designer.microsoft.com/",       price:"free", use:"ออกแบบโพสต์ แก้ภาพ"},
  ideogram:  {name:"Ideogram",           by:"Ideogram",   type:"image", fmt:"imgpro", url:"https://ideogram.ai/",                  price:"part", use:"ภาพที่มีตัวอักษร ป้าย โลโก้"},
  leonardo:  {name:"Leonardo AI",        by:"Leonardo",   type:"image", fmt:"imgpro", url:"https://app.leonardo.ai/",              price:"part", use:"ภาพศิลปะ ภาพสินค้า"},
  firefly:   {name:"Adobe Firefly",      by:"Adobe",      type:"image", fmt:"imgpro", url:"https://firefly.adobe.com/",            price:"part", use:"แก้ภาพ เติม/ลบวัตถุ"},
  krea:      {name:"Krea AI",            by:"Krea",       type:"image", fmt:"imgpro", url:"https://www.krea.ai/",                  price:"part", use:"สร้างภาพเรียลไทม์ ขยายภาพ"},
  dreamina:  {name:"Dreamina",           by:"CapCut",     type:"image", fmt:"imgpro", url:"https://dreamina.capcut.com/",          price:"part", use:"สร้างภาพและวิดีโอ แก้ภาพ"},
  midjourney:{name:"Midjourney",         by:"Midjourney", type:"image", fmt:"mj",     url:"https://www.midjourney.com/imagine",    price:"paid", use:"ภาพศิลปะระดับสูง"},
  cleanup:   {name:"Cleanup.pictures",   by:"Cleanup",    type:"image", fmt:"brush",  url:"https://cleanup.pictures/",             price:"part", use:"ลบสิ่งของในรูป"},

  suno:      {name:"Suno",               by:"Suno",       type:"music", fmt:"suno",   url:"https://suno.com/create",               price:"part", use:"สร้างเพลงพร้อมเสียงร้อง"},
  udio:      {name:"Udio",               by:"Udio",       type:"music", fmt:"udio",   url:"https://www.udio.com/create",           price:"part", use:"สร้างเพลง"},

  flow:      {name:"Google Flow",        by:"Google Labs",type:"video", fmt:"video",  url:"https://labs.google/fx/tools/flow",     price:"part", use:"สร้างวิดีโอจากข้อความ/รูป (Veo)"},
  sora:      {name:"Sora",               by:"OpenAI",     type:"video", fmt:"video",  url:"https://sora.chatgpt.com/",             price:"part", use:"สร้างวิดีโอพร้อมเสียง"},
  kling:     {name:"Kling AI",           by:"Kuaishou",   type:"video", fmt:"video",  url:"https://klingai.com/",                  price:"part", use:"รูปเป็นวิดีโอ ข้อความเป็นวิดีโอ", neg:true},
  hailuo:    {name:"Hailuo AI",          by:"MiniMax",    type:"video", fmt:"video",  url:"https://hailuoai.video/",               price:"part", use:"สร้างวิดีโอสั้น"},
  pika:      {name:"Pika",               by:"Pika",       type:"video", fmt:"video",  url:"https://pika.art/",                     price:"part", use:"วิดีโอสั้น เอฟเฟกต์", neg:true},
  runway:    {name:"Runway",             by:"Runway",     type:"video", fmt:"video",  url:"https://app.runwayml.com/",             price:"part", use:"ตัดต่อและสร้างวิดีโอ"},
  capcut:    {name:"CapCut",             by:"CapCut",     type:"video", fmt:"box",    url:"https://www.capcut.com/",               price:"part", use:"ตัดต่อคลิป ซับไตเติล เสียงพากย์", where:"เมนู Script to video หรือ AI writer แล้ววางในช่องพิมพ์"},

  canva:     {name:"Canva AI",           by:"Canva",      type:"design",fmt:"box",    url:"https://www.canva.com/ai",              price:"part", use:"ออกแบบป้าย โพสต์ ใบงาน สไลด์", where:"วางในช่อง \"อธิบายสิ่งที่ต้องการ\" ของ Canva AI"},
  gamma:     {name:"Gamma",              by:"Gamma",      type:"design",fmt:"box",    url:"https://gamma.app/create/generate",     price:"part", use:"สร้างสไลด์และเอกสารอัตโนมัติ", where:"เลือก Generate แล้ววางในช่องพิมพ์หัวข้อ"},
};
const PRICE_LABEL = {free:"มีแบบฟรี", part:"ฟรีบางส่วน", paid:"ต้องเสียเงิน"};
const TYPE_LABEL = {chat:"AI แชต / เขียนข้อความ", image:"AI สร้างและแก้ภาพ", music:"AI ทำเพลง", video:"AI ทำวิดีโอ", design:"AI ออกแบบและสไลด์"};
const FMT_LABEL = {
  chat:"ช่องแชต 1 ช่อง", box:"ช่องพิมพ์ 1 ช่อง", img:"Prompt + สัดส่วนภาพ", imgpro:"Prompt + Negative + Style + สัดส่วน",
  mj:"Prompt พร้อมพารามิเตอร์ --ar --no", brush:"ระบายลบ (ไม่ต้องพิมพ์)", suno:"Lyrics + Styles + Title", udio:"Prompt + Lyrics", video:"Prompt + สัดส่วน + ความยาว",
};

// เครื่องมือของแต่ละประเภทงาน เรียงจากแนะนำมากที่สุด
const CAT_TOOLS = {
  doc:    ["chatgpt","gemini","claude","muse","copilot","deepseek","canva"],
  note:   ["chatgpt","gemini","notebooklm","claude","muse","copilot","aistudio"],
  edit:   ["chatgpt","claude","gemini","muse","copilot","deepseek"],
  report: ["chatgpt","claude","gemini","notebooklm","muse","copilot","gamma","perplexity"],
  swap:   ["gemini","chatgpt","whisk","dreamina","firefly","leonardo","muse","copilot","grok"],
  remove: ["gemini","cleanup","firefly","chatgpt","dreamina","designer","canva"],
  sign:   ["ideogram","canva","chatgpt","gemini","designer","bingimg","dreamina"],
  art:    ["gemini","imagefx","chatgpt","midjourney","leonardo","ideogram","krea","bingimg","muse"],
  decor:  ["gemini","chatgpt","imagefx","leonardo","krea","firefly","bingimg"],
  biz:    ["chatgpt","claude","gemini","muse","perplexity","copilot","gamma"],
  ads:    ["chatgpt","gemini","claude","muse","canva","ideogram","capcut","copilot"],
  content:["chatgpt","gemini","claude","muse","canva","capcut","perplexity"],
  music:  ["suno","udio","chatgpt","gemini","claude"],
  clip:   ["flow","sora","kling","hailuo","dreamina","capcut","pika","runway","chatgpt","gemini"],
  script: ["chatgpt","claude","gemini","muse","capcut","copilot"],
  teach:  ["chatgpt","gemini","notebooklm","claude","muse","canva","gamma"],
  sheet:  ["chatgpt","gemini","claude","canva","notebooklm","gamma"],
  train:  ["chatgpt","claude","gemini","gamma","notebooklm","canva"],
  daily:  ["chatgpt","gemini","claude","muse","copilot","deepseek"],
};

// คำอธิบายสั้นของแต่ละประเภทงาน (แสดงหัวพื้นที่ทำงานด้านขวา)
const CAT_DESC = {
  doc:"ร่างหนังสือราชการ บันทึกข้อความ หนังสือขออนุญาต และเอกสารธุรกิจ ให้รูปแบบถูกต้องพร้อมใช้",
  note:"สรุปการประชุม จดบันทึกงานประจำวัน แยกมติ งานที่ต้องทำ และผู้รับผิดชอบ",
  edit:"แก้คำผิด เกลาภาษาให้สุภาพหรือกระชับขึ้น โดยคงความหมายเดิม",
  report:"รายงานผลการดำเนินงาน รายงานโครงการ พร้อมบทสรุปผู้บริหารและตารางตัวเลข",
  swap:"เปลี่ยนชุด ฉากหลัง หรือสไตล์ของรูป โดยคงใบหน้าเดิมของบุคคลในรูป",
  remove:"ลบคน สิ่งของ สายไฟ หรือตัวหนังสือออกจากรูป ให้พื้นหลังกลมกลืน",
  sign:"ออกแบบป้ายร้าน ป้ายไวนิล ป้ายประกาศ ให้อ่านง่ายและพร้อมพิมพ์",
  art:"สร้างภาพศิลปะ ภาพวาด ภาพประกอบ ตามสไตล์และบรรยากาศที่ต้องการ",
  decor:"ออกแบบการตกแต่งห้อง ร้าน เวที หรือสถานที่จัดงาน",
  biz:"วางแผนธุรกิจ วิเคราะห์ SWOT ประมาณการต้นทุนและรายได้",
  ads:"เขียนคำโฆษณา พาดหัว และ Call to Action สำหรับโปรโมชันและสินค้า",
  content:"สร้างโพสต์โซเชียลมีเดีย คอนเทนต์ให้ความรู้ รีวิว และไอเดียภาพประกอบ",
  music:"แต่งเนื้อเพลง กำหนดแนวเพลง อารมณ์ จังหวะ แล้วนำไปสร้างเพลงจริงใน Suno หรือ Udio",
  clip:"วางแผนคลิปสั้นแบบแบ่งช็อต พร้อมภาพ เสียงพากย์ และข้อความบนจอ แล้วสร้างวิดีโอด้วย AI",
  script:"เขียนบทพิธีกร บทพูดนำเสนอ บทละคร ให้พูดตามได้ทันที",
  teach:"ออกแบบแผนการสอน กิจกรรม และการวัดผล สำหรับทุกระดับชั้น",
  sheet:"ทำใบงาน แบบฝึกหัด คู่มือใช้งาน พร้อมคำชี้แจงและเฉลย",
  train:"ออกแบบหลักสูตรและคู่มืออบรม แบ่งโมดูล มีกิจกรรมและแบบทดสอบ",
  daily:"จัดตารางชีวิต เมนูอาหาร แผนออกกำลังกาย ให้ทำได้จริงทุกวัน",
};

function toolsFor(c){
  const ids = (CAT_TOOLS[c.id] || ["chatgpt","gemini","claude"]).slice();
  // มีไฟล์เสียงหรือเอกสารแนบ: แนะนำเครื่องมือที่อ่านไฟล์ได้ดีเพิ่ม
  const kinds = new Set((S.files||[]).map(f=>f.kind));
  if((kinds.has("audio")||kinds.has("pdf")||kinds.has("doc")) && !ids.includes("notebooklm")) ids.push("notebooklm");
  if(kinds.has("audio") && !ids.includes("gemini")) ids.unshift("gemini");
  return ids.map(id=>({id, ...AI_TOOLS[id]})).filter(t=>t.name);
}
// AI ที่เลือกอยู่ของหมวดนี้ (ถ้ายังไม่เคยเลือก ใช้ตัวที่แนะนำอันดับแรก)
function currentTool(){
  const c = CATS[S.cat];
  const id = (S.aiPick && S.aiPick[S.cat]) || toolsFor(c)[0].id;
  return {id, ...AI_TOOLS[id]};
}
function pickTool(id){
  if(!AI_TOOLS[id]) return;
  S.aiPick = S.aiPick || {};
  S.aiPick[S.cat] = id;
}

function toolCard(t, sel, rec){
  return `<button type="button" class="ai-card${sel?" top":""}" data-tool="${t.id}" aria-pressed="${sel}">
      <span class="ai-name">${esc(t.name)}${rec?' <span class="ai-rec">แนะนำ</span>':""}${sel?' <span class="ai-sel">✓ เลือกแล้ว</span>':""}</span>
      <span class="ai-use">${esc(t.use)}</span>
      <span class="ai-meta"><span class="price p-${t.price}">${PRICE_LABEL[t.price]}</span><span class="ai-fmt">${FMT_LABEL[t.fmt]}</span></span>
    </button>`;
}
function renderTools(){
  const c = CATS[S.cat], list = toolsFor(c), cur = currentTool();
  $("aiCount").textContent = `แนะนำ ${list.length} ตัวสำหรับ${c.name}`;
  const shown = new Set(list.map(t=>t.id));
  // ถ้าเลือก AI จากรายการทั้งหมดที่ไม่อยู่ในรายการแนะนำ ให้แสดงไว้ท้ายรายการด้วย
  const extra = shown.has(cur.id) || S.aiAll ? [] : [cur];
  $("aiTools").innerHTML = list.concat(extra).map((t,i)=>toolCard(t, t.id===cur.id, i===0)).join("");
  const others = Object.keys(AI_TOOLS).filter(id=>!shown.has(id));
  $("aiMore").textContent = S.aiAll ? "ซ่อนรายการ AI ทั้งหมด" : `ดู AI ทั้งหมด (อีก ${others.length} ตัว)`;
  $("aiMore").setAttribute("aria-expanded", !!S.aiAll);
  $("aiAll").hidden = !S.aiAll;
  if(S.aiAll){
    $("aiAll").innerHTML = Object.keys(TYPE_LABEL).map(ty=>{
      const ids = others.filter(id=>AI_TOOLS[id].type===ty);
      if(!ids.length) return "";
      return `<div class="ai-group"><span class="label">${TYPE_LABEL[ty]}</span><div class="ai-grid">${ids.map(id=>toolCard({id,...AI_TOOLS[id]}, id===cur.id, false)).join("")}</div></div>`;
    }).join("");
  }
  $("aiNote").textContent = cur.note || "";
  $("aiNote").hidden = !cur.note;
}

function onPickTool(e){
  const b = e.target.closest("[data-tool]"); if(!b) return;
  pickTool(b.dataset.tool);
  update();
  flash(`เลือก ${AI_TOOLS[b.dataset.tool].name} แล้ว พรอมต์จัดตามช่องของ ${AI_TOOLS[b.dataset.tool].name}`);
}
$("aiTools").addEventListener("click", onPickTool);
$("aiAll").addEventListener("click", onPickTool);
$("aiMore").addEventListener("click", ()=>{ S.aiAll = !S.aiAll; renderTools(); });
