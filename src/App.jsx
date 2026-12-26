import React, { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Room from "./Room.jsx";

const GIFT_TYPES = ["دبدوب محشو", "بوكس هدايا", "بوكس بتصميم ماركة", "بوكيه ورد"];
const WALLS = [
  {name:"وردي سادة",value:"#e9a4aa",kind:"color"},
  {name:"أوف وايت",value:"#f4e6d8",kind:"color"},
  {name:"طوب وردي",value:"#bd796c",kind:"brick"},
  {name:"سيراميك رخامي",value:"#d9c5bb",kind:"tile"},
  {name:"ورق ورود",value:"#d6a0a8",kind:"floral"},
  {name:"مخطط",value:"#edc6b9",kind:"stripe"}
];
const CAKES = ["برج توت أحمر","كيكة طبقات كلاسيكية","كيكة قلب","كيكة فوتو","برج ماكارون","برج سينابون","كيكة فنتج","كيكة فراولة","كيكة شوكولاتة","كيكة ليمون","كيكة ورد"];
const BRANDS = ["Dior","Chanel","Prada","Tiffany & Co.","Gucci","Louis Vuitton","Yves Saint Laurent","Hermès","Burberry","Coach","Loewe","Miu Miu"];
const COLORS = ["أحمر","فوشيا","برتقالي","وردي","أبيض","كريمي","أسود","بنفسجي","أزرق","أخضر","ذهبي","فضي"];

export default function App(){
 const [page,setPage]=useState(new URLSearchParams(location.search).has("party")?"guest":"home");
 const [party,setParty]=useState(null),[gifts,setGifts]=useState([]),[privateGifts,setPrivateGifts]=useState([]);
 const [notice,setNotice]=useState(""),[busy,setBusy]=useState(false),[unlocked,setUnlocked]=useState(false);
 const [creator,setCreator]=useState({name:"",email:"",password:"",revealAt:""});
 const [login,setLogin]=useState({email:"",password:""});
 const [room,setRoom]=useState({wall:WALLS[0],cake:CAKES[0],decor:true,balloons:true,flowers:true,number:"18"});
 const [gift,setGift]=useState({type:GIFT_TYPES[0],sender:"",message:"",color:"أحمر",ribbon:"ساتان أحمر",animal:"دب",size:"كبير",holds:"وردة",boxShape:"مربع",brand:"Dior",flowers:"ورد جوري",wrapping:"ورق كريمي",extras:["فيونكة"]});
 const partyId=new URLSearchParams(location.search).get("party");
 const setG=(k,v)=>setGift(x=>({...x,[k]:v}));
 const setR=(k,v)=>setRoom(x=>({...x,[k]:v}));

 useEffect(()=>{ if(partyId && supabase) loadGuest(partyId); },[]);
 async function loadGuest(id){
   const {data:pub,error}=await supabase.rpc("get_public_gifts",{p_party_id:id});
   if(error){setNotice("تعذر تحميل الحفلة. تحققي من الرابط.");return;}
   setGifts(pub||[]);
   const {data:p}=await supabase.from("parties_public").select("id,display_name,room_design,reveal_at").eq("id",id).maybeSingle();
   if(p){setParty(p);setRoom(p.room_design||room);}
 }
 async function createParty(e){
   e.preventDefault(); if(!supabase)return setNotice("أضيفي إعدادات Supabase أولًا.");
   if(new Date(creator.revealAt)<=new Date())return setNotice("اختاري موعدًا مستقبليًا لفتح الرسائل.");
   setBusy(true);setNotice("");
   const {data:auth,error:ae}=await supabase.auth.signUp({email:creator.email,password:creator.password});
   if(ae){setBusy(false);return setNotice(ae.message);}
   if(!auth.user){setBusy(false);return setNotice("تعذر إنشاء حساب المنشئة.");}
   const {data,error}=await supabase.from("parties").insert({
    owner_id:auth.user.id,display_name:creator.name,reveal_at:new Date(creator.revealAt).toISOString(),room_design:room
   }).select("*").single();
   setBusy(false);if(error)return setNotice(error.message);
   setParty(data);setPage("createRoom");await loadPublicGifts(data.id);setNotice("تم إنشاء الحفلة. اختاري ديكور الغرفة ثم احفظيها.");
 }
 async function loadPublicGifts(id){const {data}=await supabase.rpc("get_public_gifts",{p_party_id:id});setGifts(data||[]);}
 async function loginOwner(e){
  e.preventDefault();setBusy(true);
  const {error}=await supabase.auth.signInWithPassword({email:login.email,password:login.password});
  setBusy(false);if(error)return setNotice("بيانات الدخول غير صحيحة.");
  const user=(await supabase.auth.getUser()).data.user;
  const {data,error:pe}=await supabase.from("parties").select("*").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(1).single();
  if(pe)return setNotice("ما لقينا حفلة لهذا الحساب.");
  setParty(data);setRoom(data.room_design||room);setPage("owner");await loadPublicGifts(data.id);await loadPrivate(data.id);
 }
 async function loadPrivate(id){
  const {data,error}=await supabase.rpc("get_owner_gifts",{p_party_id:id});
  if(error){setUnlocked(false);setPrivateGifts([]);setNotice(error.message);return;}
  setPrivateGifts(data||[]);setUnlocked(true);
 }
 async function sendGift(e){
  e.preventDefault();if(!supabase||!party)return;
  setBusy(true);setNotice("");
  const appearance={color:gift.color,ribbon:gift.ribbon,animal:gift.animal,size:gift.size,holds:gift.holds,boxShape:gift.boxShape,brand:gift.brand,flowers:gift.flowers,wrapping:gift.wrapping,extras:gift.extras};
  const {error}=await supabase.from("gifts").insert({party_id:party.id,sender_name:gift.sender,message:gift.message,gift_type:gift.type,appearance});
  setBusy(false);if(error)return setNotice(error.message);
  await loadPublicGifts(party.id);setNotice("وصلت هديتك! شكرًا لكِ ♡");
  setGift({...gift,sender:"",message:""});
 }
 async function saveRoom(){
  const {error}=await supabase.from("parties").update({room_design:room}).eq("id",party.id);
  if(error)setNotice(error.message);else setNotice("تم حفظ تصميم الغرفة.");
 }
 async function copyLink(){
  await navigator.clipboard.writeText(`${location.origin}${location.pathname}?party=${party.id}`);
  setNotice("تم نسخ رابط الدعوة!");
 }
 const link=party?`${location.origin}${location.pathname}?party=${party.id}`:"";
 const dateText=party?.reveal_at?new Date(party.reveal_at).toLocaleString("ar-SA"):"";
 if(!supabase)return <main className="shell"><div className="card intro"><div className="logo">✦ BIRTHDAY WORLD ✦</div><h1>اصنعي عالم عيد ميلادك</h1><p>قبل تشغيل الموقع، اربطيه بقاعدة بيانات Supabase باتباع ملف README.</p></div></main>;

 return <main className="shell">
  <header className="nav"><b>✦ Birthday World</b><button className="link" onClick={()=>setPage("home")}>الرئيسية</button></header>
  {notice&&<div className="notice">{notice}</div>}
  {page==="home"&&<section className="card intro"><div className="logo">YOUR DAY, YOUR WORLD</div><h1>Let’s celebrate <em>you.</em></h1><p>غرفتك، كيكك، وهدايا من تحبين.</p><button className="btn" onClick={()=>setPage("create")}>Create a Party</button><button className="link" onClick={()=>setPage("login")}>دخول المنشئة</button></section>}
  {page==="create"&&<section className="card formcard"><div className="step">01 / CREATE YOUR PARTY</div><h2>ابدئي حفلتك</h2><form className="form" onSubmit={createParty}>
   <label>الاسم اللي بيظهر لأصدقائك<input required maxLength="70" value={creator.name} onChange={e=>setCreator({...creator,name:e.target.value})} placeholder="Shahinda's 18th Birthday"/></label>
   <label>بريدك الإلكتروني<input required type="email" value={creator.email} onChange={e=>setCreator({...creator,email:e.target.value})}/></label>
   <label>كلمة مرور حسابك<input required minLength="8" type="password" value={creator.password} onChange={e=>setCreator({...creator,password:e.target.value})}/></label>
   <label>موعد فتح الرسائل (تاريخ ووقت)<input required type="datetime-local" value={creator.revealAt} onChange={e=>setCreator({...creator,revealAt:e.target.value})}/></label>
   <p className="hint">أنتِ وحدك تستطيعين قراءة الرسائل بعد هذا الموعد. لا يستطيع الأصدقاء رؤية الأسماء أو الرسائل.</p>
   <button className="btn" disabled={busy}>{busy?"جارٍ الإنشاء...":"التالي: تصميم الغرفة"}</button>
  </form></section>}
  {page==="login"&&<section className="card formcard"><h2>دخول المنشئة</h2><form className="form" onSubmit={loginOwner}>
   <label>البريد الإلكتروني<input type="email" required value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/></label>
   <label>كلمة المرور<input type="password" required value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/></label>
   <button className="btn" disabled={busy}>دخول</button></form></section>}
  {page==="createRoom"&&<><h2>صممي غرفتك</h2><Room gifts={[]} design={room}/><section className="card formcard"><h3>تصميم الجدران</h3><div className="choices">{WALLS.map(w=><button type="button" className={room.wall.name===w.name?"choice selected":"choice"} onClick={()=>setR("wall",w)} key={w.name}><i style={{background:w.value}}/>{w.name}</button>)}</div><h3>اختاري الكيكة</h3><div className="choices">{CAKES.map(c=><button type="button" className={room.cake===c?"choice selected":"choice"} onClick={()=>setR("cake",c)} key={c}>{c}</button>)}</div><h3>إضافات الغرفة</h3><div className="choices"><button className={room.balloons?"choice selected":"choice"} onClick={()=>setR("balloons",!room.balloons)}>بالونات</button><button className={room.flowers?"choice selected":"choice"} onClick={()=>setR("flowers",!room.flowers)}>ورود</button><button className={room.decor?"choice selected":"choice"} onClick={()=>setR("decor",!room.decor)}>كونفيتي</button></div><button className="btn" onClick={async()=>{await saveRoom();setPage("owner")}}>إنشاء الغرفة وحفظها</button></section></>}
  {(page==="owner"||page==="guest")&&party&&<><section className="partyhead"><div><div className="step">THE PARTY ROOM</div><h1>{party.display_name}</h1><p>غرفة عيد الميلاد</p></div>{page==="owner"&&<button className="btn" onClick={copyLink}>نسخ رابط الدعوة</button>}</section><Room gifts={gifts} design={room}/>
   {page==="owner"&&<section className="card formcard"><h2>إدارة حفلتك</h2><p>رابط الأصدقاء</p><div className="url">{link}</div><p className="hint">موعد فتح الرسائل: {dateText}</p><button className="btn" onClick={()=>setPage("createRoom")}>تعديل ديكور الغرفة</button><button className="btn secondary" onClick={()=>loadPrivate(party.id)}>تحديث وفتح الرسائل</button>
    <h3>رسائل الأصدقاء</h3>{!unlocked?<p className="locked">🔒 الرسائل مقفلة حتى الموعد الذي اخترتيه.</p>:privateGifts.length===0?<p>ما وصلتك رسائل حتى الآن.</p>:privateGifts.map(g=><article className="letter" key={g.id}><b>{g.sender_name}</b><p>{g.message}</p><small>{g.gift_type}</small></article>)}
   </section>}
   {page==="guest"&&<section className="card formcard"><div className="step">SEND SOMETHING LOVELY</div><h2>ضيفي هديتك</h2><form className="form" onSubmit={sendGift}>
    <label>نوع الهدية<select value={gift.type} onChange={e=>setG("type",e.target.value)}>{GIFT_TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
    {gift.type==="دبدوب محشو"&&<><label>نوع الحيوان<select value={gift.animal} onChange={e=>setG("animal",e.target.value)}>{["دب","أرنب","قطة","كلب","باندا","دب كوالا","فيل","وحيد القرن","ديناصور","خروف"].map(x=><option>{x}</option>)}</select></label><label>الحجم<select value={gift.size} onChange={e=>setG("size",e.target.value)}><option>صغير</option><option>متوسط</option><option>كبير</option><option>ضخم جدًا</option></select></label><label>يمسك<select value={gift.holds} onChange={e=>setG("holds",e.target.value)}>{["لا شيء","وردة","قلب","بالون","هدية","كيكة صغيرة","نجمة"].map(x=><option>{x}</option>)}</select></label></>}
    {gift.type==="بوكس بتصميم ماركة"&&<label>اختاري التصميم<select value={gift.brand} onChange={e=>setG("brand",e.target.value)}>{BRANDS.map(x=><option>{x}</option>)}</select></label>}
    {gift.type==="بوكيه ورد"&&<><label>نوع الورود<select value={gift.flowers} onChange={e=>setG("flowers",e.target.value)}>{["ورد جوري","توليب","بيبي روز","جيربيرا","بيوني","زنابق","مختلط"].map(x=><option>{x}</option>)}</select></label><label>التغليف<input value={gift.wrapping} onChange={e=>setG("wrapping",e.target.value)}/></label></>}
    {gift.type==="بوكس هدايا"&&<label>شكل العلبة<select value={gift.boxShape} onChange={e=>setG("boxShape",e.target.value)}><option>مربع</option><option>مستطيل</option><option>دائري</option><option>قلب</option><option>درج</option></select></label>}
    <label>لون الهدية<select value={gift.color} onChange={e=>setG("color",e.target.value)}>{COLORS.map(x=><option>{x}</option>)}</select></label>
    <label>الشريطة أو الزينة<input value={gift.ribbon} onChange={e=>setG("ribbon",e.target.value)} placeholder="مثلاً شريطة ساتان"/></label>
    <label>اسمك<input required maxLength="60" value={gift.sender} onChange={e=>setG("sender",e.target.value)}/></label>
    <label>رسالتك<textarea required maxLength="500" rows="5" value={gift.message} onChange={e=>setG("message",e.target.value)} placeholder="اكتبي رسالة لصاحبة الحفلة..."/></label><small className="hint">{gift.message.length}/500</small>
    <p className="hint">اسمك ورسالتك لا يظهران للأصدقاء. صاحبة الحفلة وحدها تستطيع قراءتهما بعد موعد الفتح.</p>
    <button className="btn" disabled={busy}>إرسال الهدية ♡</button>
   </form></section>}
  </>}
  <footer>Birthday World · made for your special day</footer>
 </main>
}
