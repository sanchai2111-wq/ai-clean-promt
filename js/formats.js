// ---------- จัดพรอมต์ให้ตรงกับช่องกรอกของ AI ที่เลือก ----------
// ผลลัพธ์: {fields:[{label, sub, text, set}], note}
//   label = ชื่อช่องตามที่เห็นในหน้าเว็บของ AI นั้น, sub = คำอธิบายภาษาไทย, set = เป็นค่าที่เลือกในเมนู (ไม่ใช่ช่องพิมพ์)

function ideaText(L){
  const raw = S.idea.trim();
  if(!raw) return L==="en" ? "[describe your idea]" : "[พิมพ์ไอเดียของคุณ]";
  return L==="en" ? (EN_IDEA[raw] || `"${raw}"`) : raw;
}
// สัดส่วนภาพในรูปแบบที่เมนูของ AI เข้าใจ (A4 ใช้ 3:4 ซึ่งใกล้เคียงที่สุด)
function ratioCode(){
  const r = chosen("ratio","en");
  if(!r) return null;
  return r==="A4 portrait" ? "3:4" : r;
}

function imgParts(L){
  const c = CATS[S.cat], en = L==="en", extra = S.extra.trim(), idea = ideaText(L);
  const main = [];
  if(en){
    main.push(c.upload ? `Edit the attached photo: ${idea}.` : `${c.id==="sign"?"A sign design":"An image"}: ${idea}.`);
    if(c.keepFace && S.keepFace) main.push("Keep the person's face, facial features, skin tone and expression exactly the same as the original photo.");
    if(c.id==="remove") main.push("Fill the removed areas seamlessly with matching background, lighting and texture; leave everything else unchanged.");
    if(extra) main.push(`Details: ${extra}.`);
  } else {
    main.push(`${c.verb}: ${idea}`);
    if(extra) main.push(`รายละเอียด: ${extra}`);
    const req = c.req.slice(); if(c.keepFace && !S.keepFace) req.shift();
    main.push(req.join(" "));
  }
  const style = c.opts.filter(k=>k!=="ratio").map(k=>chosen(k,L)).filter(Boolean);
  const quality = en
    ? (S.variant%2 ? "ultra-detailed, crisp texture, balanced composition, 8K" : "high detail, sharp focus, natural proportions, clean composition")
    : (S.variant%2 ? "ละเอียดสูงมาก ลวดลายคมชัด องค์ประกอบสมดุล ระดับ 8K" : "ความละเอียดสูง โฟกัสคมชัด สัดส่วนเป็นธรรมชาติ");
  const negative = en ? "distorted face, extra fingers, blurry details, watermark, unreadable text, low quality"
                      : "ใบหน้าผิดรูป, นิ้วเกิน, ภาพเบลอ, ลายน้ำ, ตัวอักษรอ่านไม่ออก, คุณภาพต่ำ";
  return {main:main.join(" "), style, quality, ratio:ratioCode(), negative, en};
}

// แพลตฟอร์ม -> สัดส่วนวิดีโอ
const PLATFORM_AR = ["9:16","16:9","9:16","9:16","1:1"]; // TikTok YouTube Facebook(Reels) Instagram LINE OA
function vidParts(L){
  const c = CATS[S.cat], en = L==="en", extra = S.extra.trim(), idea = ideaText(L);
  const plat = chosen("platform", L), tone = chosen("tone", L);
  let main;
  if(en){
    main = `${c.id==="script"?"A presenter speaking to the camera":"A short video"}${plat?` for ${plat}`:""}: ${idea}.`
      + (extra?` Details: ${extra}.`:"") + (tone?` Tone: ${tone}.`:"")
      + " Cinematic camera movement, smooth natural motion, realistic lighting, sharp detail, consistent characters.";
  } else {
    main = `${c.id==="script"?"ผู้นำเสนอพูดกับกล้อง":"วิดีโอสั้น"}${plat?`สำหรับ ${plat}`:""}: ${idea}`
      + (extra?` รายละเอียด: ${extra}`:"") + (tone?` น้ำเสียง: ${tone}`:"")
      + " กล้องเคลื่อนไหวแบบภาพยนตร์ การเคลื่อนไหวลื่นไหลเป็นธรรมชาติ แสงสมจริง ภาพคมชัด ตัวละครคงที่ทุกช็อต";
  }
  const negative = en ? "blurry, distorted faces, extra limbs, flicker, jitter, watermark, garbled text"
                      : "ภาพเบลอ, ใบหน้าผิดรูป, แขนขาเกิน, ภาพกระพริบ, สั่น, ลายน้ำ, ตัวอักษรเพี้ยน";
  const ar = S.sel.platform!=null ? PLATFORM_AR[S.sel.platform] : "9:16";
  return {main, negative, ar, dur:chosen("dur","th")};
}

function musicParts(L){
  const en = L==="en", extra = S.extra.trim(), idea = ideaText(L);
  const genre = chosen("genre","en"), mood = chosen("mood","en");
  const styles = [genre||"Thai pop", mood||"heartfelt", "Thai lyrics", "clear Thai vocals", "catchy chorus"].join(", ");
  const desc = en
    ? `A ${mood||"heartfelt"} ${genre||"Thai pop"} song sung in Thai about ${idea}${extra?`, ${extra}`:""}. Catchy chorus, clear Thai vocals.`
    : `เพลง${chosen("genre","th")||"ป๊อป"} อารมณ์${chosen("mood","th")||"ซึ้ง อบอุ่น"} ร้องภาษาไทย เกี่ยวกับ ${idea}${extra?` ${extra}`:""} ท่อนฮุกจำง่าย`;
  const lyrics = [
    "[Intro]", "",
    "[Verse 1]", `(เล่าเรื่อง: ${S.idea.trim()||"ไอเดียของคุณ"})`, "",
    "[Pre-Chorus]", "",
    "[Chorus]", `(ท่อนฮุกจำง่าย สื่อถึง: ${S.idea.trim()||"ไอเดียของคุณ"})`, "",
    "[Verse 2]", "",
    "[Bridge]", "",
    "[Chorus]", "",
    "[Outro]",
  ].join("\n");
  const title = (S.idea.trim() || "เพลงใหม่").slice(0,40);
  return {styles, desc, lyrics, title};
}

function fieldsFor(t){
  const c = CATS[S.cat], L = S.lang;
  const full = build();
  const hasPhoto = c.upload;
  const fileNote = (S.files||[]).length ? "อย่าลืมแนบไฟล์ประกอบในเครื่องมือนั้นด้วย" : "";
  const chatField = (label, sub)=>({fields:[{label, sub, text:full, main:true}], note:[hasPhoto?"แนบรูปต้นฉบับในช่องแชตก่อนกดส่ง":"", fileNote].filter(Boolean).join(" ")});
  const mismatch = (want)=>({...chatField("Prompt", t.where || "วางในช่องพิมพ์ของเครื่องมือ"),
    note:`${t.name} ออกแบบมาสำหรับ${want} ผลลัพธ์อาจไม่ตรงกับประเภท "${c.name}" แนะนำเลือก AI ที่ติดป้าย "แนะนำ" ด้านบน`});

  switch(t.fmt){
    case "chat": return chatField("ช่องพิมพ์ข้อความ (แชต)", t.where || "วางในช่องพิมพ์ของแชต แล้วกดส่ง");
    case "box":  return chatField("ช่องพิมพ์คำอธิบาย", t.where || "วางในช่องพิมพ์ของเครื่องมือ");

    case "img": case "imgpro": case "mj": case "brush": {
      if(c.kind!=="image") return mismatch("งานภาพ");
      const p = imgParts(L);
      if(t.fmt==="brush"){
        return {fields:[{label:"สิ่งที่ต้องลบ (ไว้ดูประกอบ)", sub:"เครื่องมือนี้ไม่มีช่องพิมพ์ อัปโหลดรูป แล้วใช้แปรงระบายทับสิ่งที่ต้องการลบ", text:S.idea.trim()||"[สิ่งที่ต้องการลบ]", main:true}],
          note:"ขั้นตอน: 1) อัปโหลดรูป 2) ปรับขนาดแปรง 3) ระบายทับสิ่งที่ต้องการลบ 4) ดาวน์โหลดรูปที่ลบแล้ว"};
      }
      if(t.fmt==="mj"){
        const style = p.style.length ? `, ${p.style.join(", ")}` : "";
        const params = [p.ratio?`--ar ${p.ratio}`:"", `--no ${p.negative.replace(/, /g,", ")}`].filter(Boolean).join(" ");
        return {fields:[{label:"Imagine prompt", sub:"วางในช่อง \"What will you imagine?\" แล้วกด Enter", text:`${p.main}${style}, ${p.quality} ${params}`, main:true}],
          note:(hasPhoto?"งานแก้รูป: ลากรูปต้นฉบับใส่ช่อง Image prompt หรือใช้ Editor ของ Midjourney ":"") + (p.en?"":"Midjourney เข้าใจภาษาอังกฤษดีกว่า แนะนำกด English")};
      }
      if(t.fmt==="img"){
        const text = [p.main, p.style.length?(p.en?`Style: ${p.style.join(", ")}.`:`สไตล์: ${p.style.join(" ")}`):"", p.en?`${p.quality}.`:p.quality,
          p.ratio?(p.en?`Aspect ratio ${p.ratio}.`:`สัดส่วนภาพ ${p.ratio}`):"", p.en?`Avoid: ${p.negative}.`:`หลีกเลี่ยง: ${p.negative}`].filter(Boolean).join(" ");
        const f = [{label:"Prompt", sub:t.where || "วางในช่องพิมพ์คำอธิบายภาพ", text, main:true}];
        if(p.ratio) f.push({label:"Aspect ratio", sub:"เลือกในเมนูสัดส่วนภาพ (ถ้ามี)", text:p.ratio, set:true});
        return {fields:f, note:[hasPhoto?"แนบรูปต้นฉบับในเครื่องมือก่อนสร้าง":"", p.en?"":"AI สร้างภาพส่วนใหญ่เข้าใจภาษาอังกฤษดีกว่า แนะนำกด English"].filter(Boolean).join(" ")};
      }
      // imgpro
      const f = [
        {label:"Prompt", sub:"ช่องคำอธิบายภาพหลัก", text:`${p.main} ${p.quality}${p.en?".":""}`, main:true},
        {label:"Negative prompt", sub:"ช่องสิ่งที่ไม่ต้องการ (บางเครื่องมืออยู่ใต้ Advanced settings)", text:p.negative},
      ];
      if(p.style.length) f.push({label:"Style", sub:"เลือกสไตล์ในเมนูให้ใกล้เคียง หรือพิมพ์ต่อท้าย Prompt", text:p.style.join(", "), set:true});
      if(p.ratio) f.push({label:"Aspect ratio", sub:"เลือกในเมนูสัดส่วนภาพ", text:p.ratio, set:true});
      return {fields:f, note:[hasPhoto?"งานแก้รูป: อัปโหลดรูปต้นฉบับในช่อง Image reference / Image to image ก่อน":"", p.en?"":"แนะนำกด English เพื่อผลลัพธ์ที่แม่นกว่า"].filter(Boolean).join(" ")};
    }

    case "suno": case "udio": {
      if(c.kind!=="music") return mismatch("งานเพลง");
      const m = musicParts(L);
      const lyricsSub = "ถ้าอยากได้เนื้อเพลงเต็ม ให้เลือก ChatGPT หรือ Claude ในขั้นที่ 1 เพื่อแต่งเนื้อก่อน แล้วนำมาวางแทนโครงนี้";
      if(t.fmt==="suno") return {fields:[
        {label:"Song description", sub:"โหมดธรรมดา (Simple): วางช่องนี้ช่องเดียวก็สร้างเพลงได้", text:m.desc, main:true},
        {label:"Lyrics", sub:"โหมด Custom: ช่องเนื้อเพลง ("+lyricsSub+")", text:m.lyrics},
        {label:"Styles", sub:"โหมด Custom: ช่องแนวเพลง", text:m.styles},
        {label:"Title", sub:"โหมด Custom: ช่องชื่อเพลง", text:m.title},
      ], note:"ใช้โหมดใดโหมดหนึ่ง: Simple ใช้ช่อง Song description หรือ Custom ใช้ Lyrics + Styles + Title"};
      return {fields:[
        {label:"Prompt", sub:"ช่องอธิบายเพลงและแนวเพลง", text:`${m.desc} Style: ${m.styles}.`, main:true},
        {label:"Lyrics", sub:"เลือก Custom lyrics แล้ววาง ("+lyricsSub+")", text:m.lyrics},
      ], note:""};
    }

    case "video": {
      if(c.kind!=="video") return mismatch("งานวิดีโอ");
      const v = vidParts(L);
      const f = [{label:"Prompt", sub:"ช่องอธิบายวิดีโอ (Text to video / Image to video)", text:v.main, main:true}];
      if(t.neg) f.push({label:"Negative prompt", sub:"ช่องสิ่งที่ไม่ต้องการ", text:v.negative});
      f.push({label:"Aspect ratio", sub:"เลือกในเมนูสัดส่วน", text:v.ar, set:true});
      if(v.dur) f.push({label:"Duration", sub:"ความยาวรวมที่ต้องการ", text:v.dur, set:true});
      return {fields:f, note:"AI วิดีโอส่วนใหญ่สร้างได้ครั้งละ 5–10 วินาที คลิปยาวให้สร้างทีละช็อตแล้วนำมาต่อกันใน CapCut" + (v.main && L==="th" ? " · แนะนำกด English เพื่อผลลัพธ์ที่แม่นกว่า" : "")};
    }
  }
  return chatField("Prompt", "วางในช่องพิมพ์");
}

// รวมทุกช่องเป็นข้อความเดียว (ใช้กับประวัติ รายการโปรด และปุ่มคัดลอกทั้งหมด)
function joinFields(fs){
  return fs.length===1 ? fs[0].text : fs.map(f=>`${f.label}:\n${f.text}`).join("\n\n");
}
