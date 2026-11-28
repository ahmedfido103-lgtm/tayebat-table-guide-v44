import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Bot, Camera, MapPin, ShoppingBasket, Users, Trophy, Plane, Heart, Plus, Send, ScanLine, ShieldCheck, Utensils, Sparkles, Bookmark, CheckCircle2, Loader2, Flag, Navigation, RefreshCw } from "lucide-react";
import { FOODS, searchFoods } from "@/data/foods";
import { createCommunityPost, getCommunityPosts, isCommunityConfigured, reportCommunityPost, type CommunityPost } from "@/lib/integrations/community";
import { readIngredientLabel } from "@/lib/integrations/ocr";
import { geocodePlace, loadLeaflet } from "@/lib/integrations/map";

export const Route = createFileRoute("/life")({ component: LifePage });
type Section = "assistant" | "passport" | "kitchen" | "community" | "journey" | "map" | "travel";
const labels: Record<Section, string> = { assistant: "رفيق الطيبات", passport: "جواز الطيبات", kitchen: "مطبخي الذكي", community: "المجتمع", journey: "رحلتي", map: "الخريطة", travel: "السفر" };
const read = <T,>(key: string, fallback: T): T => { try { if (typeof window !== "undefined") { const v = localStorage.getItem(key); if (v) return JSON.parse(v) as T; } } catch { /* ignore corrupt local cache */ } return fallback; };
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ } };

function LifePage() {
  const [section, setSection] = useState<Section>("assistant");
  const [saved, setSaved] = useState<string[]>(() => read("tayebat-passport", []));
  const [scannedProducts, setScannedProducts] = useState<{ id: number; name: string; ingredients: string; date: string }[]>(() => read("tayebat-products", []));
  const [posts, setPosts] = useState<CommunityPost[]>(() => read("tayebat-community", []));
  const [communityStatus, setCommunityStatus] = useState("");
  const [author, setAuthor] = useState(() => read("tayebat-community-author", "عضو الطيبات"));
  const [logs, setLogs] = useState<string[]>(() => read("tayebat-logs", []));
  const [shopping, setShopping] = useState<string[]>(() => read("tayebat-shopping", []));
  const [family, setFamily] = useState(() => read("tayebat-family", 4));
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [post, setPost] = useState("");
  const [ingredientText, setIngredientText] = useState("");
  const [scanName, setScanName] = useState("");
  const [scanImage, setScanImage] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const [place, setPlace] = useState("");
  const [places, setPlaces] = useState<string[]>(() => read("tayebat-places", []));
  const [mapQuery, setMapQuery] = useState("");
  const [mapStatus, setMapStatus] = useState("");
  const [travelReady, setTravelReady] = useState(false);
  const [pantryMatches, setPantryMatches] = useState<string[]>([]);
  const mapElement = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerLayer = useRef<any>(null);
  const savedFoods = useMemo(() => FOODS.filter((f) => saved.includes(f.id)), [saved]);

  useEffect(() => { write("tayebat-passport", saved); }, [saved]);
  useEffect(() => { write("tayebat-products", scannedProducts); }, [scannedProducts]);
  useEffect(() => { write("tayebat-community", posts); }, [posts]);
  useEffect(() => { write("tayebat-logs", logs); }, [logs]);
  useEffect(() => { write("tayebat-shopping", shopping); }, [shopping]);
  useEffect(() => { write("tayebat-family", family); }, [family]);
  useEffect(() => { write("tayebat-places", places); }, [places]);
  useEffect(() => { write("tayebat-community-author", author); }, [author]);

  useEffect(() => {
    if (section !== "community" || !isCommunityConfigured()) return;
    let active = true;
    setCommunityStatus("جارٍ تحميل منشورات المجتمع...");
    getCommunityPosts().then((rows) => { if (active) { setPosts(rows); setCommunityStatus("متصل بالمجتمع العام"); } })
      .catch((error: Error) => { if (active) setCommunityStatus(error.message); });
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (section !== "map" || !mapElement.current) return;
    let cancelled = false;
    loadLeaflet().then((L) => {
      if (cancelled || !mapElement.current) return;
      if (!mapInstance.current) {
        mapInstance.current = L.map(mapElement.current).setView([30.0444, 31.2357], 6);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(mapInstance.current);
        markerLayer.current = L.layerGroup().addTo(mapInstance.current);
      }
      window.setTimeout(() => mapInstance.current?.invalidateSize(), 100);
    }).catch((error: Error) => setMapStatus(error.message));
    return () => {
      cancelled = true;
      mapInstance.current?.remove();
      mapInstance.current = null;
      markerLayer.current = null;
    };
  }, [section]);

  async function ask() {
    const q = question.trim(); if (!q || assistantBusy) return;
    setAssistantBusy(true); setAnswer("جاري البحث في الدليل ثم سؤال المساعد...");
    try {
      const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }) });
      const payload = await response.json() as { answer?: string; error?: string };
      if (!response.ok) throw new Error(payload.error || "تعذر الاتصال بالمساعد.");
      setAnswer(payload.answer || "لم يصل رد من المساعد.");
    } catch (error) {
      const matches = searchFoods(q, "all");
      const localAnswer = matches.length ? `لم يتصل المساعد السحابي، لكن وجدت في قاعدة بيانات التطبيق: ${matches.slice(0, 4).map((f) => `${f.name} — ${f.status === "staple" ? "أساسي يومي" : f.status === "limited" ? "مسموح بتكرار محدد" : "ممنوع تماماً"}`).join("؛ ")}. هذه نتيجة الدليل المحلي وليست فتوى جديدة.` : "لم أجد إجابة مؤكدة في قاعدة بيانات التطبيق. لا أستطيع استنتاج تصنيف أو نسبته للدكتور دون مصدر موثق.";
      setAnswer(`${localAnswer}\n\n${error instanceof Error ? error.message : "تعذر الاتصال بالخدمة."}`);
    } finally { setAssistantBusy(false); }
  }

  async function publishPost() {
    if (!post.trim()) return;
    const content = post.trim();
    if (isCommunityConfigured()) {
      try { const created = await createCommunityPost(author.trim() || "عضو الطيبات", content); setPosts((current) => [created, ...current]); setCommunityStatus("تم النشر في المجتمع العام"); setPost(""); }
      catch (error) { setCommunityStatus(error instanceof Error ? error.message : "تعذر النشر"); }
    } else {
      setPosts((current) => [{ id: crypto.randomUUID(), author: author.trim() || "عضو الطيبات", content, created_at: new Date().toISOString() }, ...current]);
      setCommunityStatus("حُفظت محليًا فقط. أضف إعدادات Supabase ليشاهدها باقي المستخدمين."); setPost("");
    }
  }

  async function handleOcr(file?: File) {
    if (!file) return;
    setScanImage(URL.createObjectURL(file)); setOcrBusy(true); setOcrProgress(0); setOcrStatus("جارٍ قراءة الملصق باللغة العربية والإنجليزية...");
    try { const text = await readIngredientLabel(file, setOcrProgress); setIngredientText((current) => [current, text].filter(Boolean).join("\n")); setOcrStatus(text ? "تم استخراج النص. راجعه يدويًا لأن OCR قد يخطئ." : "لم يتم العثور على نص واضح؛ جرّب صورة أوضح."); }
    catch (error) { setOcrStatus(error instanceof Error ? error.message : "تعذرت قراءة الصورة."); }
    finally { setOcrBusy(false); }
  }

  function addScan() {
    if (!scanName.trim()) return;
    setScannedProducts((current) => [{ id: Date.now(), name: scanName.trim(), ingredients: ingredientText.trim(), date: new Date().toLocaleDateString("ar-EG") }, ...current]);
    setScanName(""); setIngredientText(""); setScanImage(""); setOcrStatus("");
  }

  async function searchMap() {
    if (!mapQuery.trim() || !mapInstance.current) return;
    setMapStatus("جارٍ البحث عن المكان...");
    try {
      const results = await geocodePlace(mapQuery.trim());
      if (!results.length) { setMapStatus("لم يتم العثور على المكان. جرّب اسمًا أوضح."); return; }
      const L = await loadLeaflet(); markerLayer.current?.clearLayers();
      results.forEach((item) => L.marker([item.lat, item.lon]).addTo(markerLayer.current).bindPopup(item.name));
      mapInstance.current.setView([results[0].lat, results[0].lon], 13);
      setMapStatus(`تم العثور على ${results.length} نتيجة. البيانات الجغرافية من خدمة بحث عامة، وليست اعتمادًا للمكان وفق نظام الطيبات.`);
    } catch (error) { setMapStatus(error instanceof Error ? error.message : "تعذر البحث."); }
  }

  function locateMe() {
    if (!mapInstance.current || !markerLayer.current) { setMapStatus("انتظر حتى يكتمل تحميل الخريطة."); return; }
    if (!navigator.geolocation) { setMapStatus("المتصفح لا يدعم تحديد الموقع."); return; }
    setMapStatus("جارٍ تحديد موقعك...");
    navigator.geolocation.getCurrentPosition(async (position) => {
      const L = await loadLeaflet(); const point = [position.coords.latitude, position.coords.longitude];
      mapInstance.current?.setView(point, 15); markerLayer.current?.clearLayers();
      L.marker(point).addTo(markerLayer.current).bindPopup("موقعك الحالي").openPopup(); setMapStatus("تم تحديد موقعك على الخريطة.");
    }, () => setMapStatus("لم نتمكن من تحديد موقعك. تحقق من إذن الموقع."), { enableHighAccuracy: true, timeout: 10000 });
  }

  const sections: { id: Section; icon: any }[] = [{ id: "assistant", icon: Bot }, { id: "passport", icon: Bookmark }, { id: "kitchen", icon: ShoppingBasket }, { id: "community", icon: Users }, { id: "journey", icon: Trophy }, { id: "map", icon: MapPin }, { id: "travel", icon: Plane }];

  return <div className="px-4 pb-8 pt-5">
    <header className="rounded-[28px] bg-hero p-5 text-primary-foreground shadow-soft"><div className="flex items-center gap-2 text-xs opacity-90"><Sparkles size={15} /> منظومة أسلوب حياة</div><h1 className="mt-2 text-2xl font-bold">دليل الطيبات</h1><p className="mt-1 text-sm opacity-90">كل تفاصيل رحلتك اليومية في مكان واحد</p><div className="mt-4 grid grid-cols-3 gap-2"><div className="rounded-2xl bg-white/15 p-3"><b className="block text-xl">{saved.length}</b><span className="text-[11px]">منتج محفوظ</span></div><div className="rounded-2xl bg-white/15 p-3"><b className="block text-xl">{logs.length}</b><span className="text-[11px]">تسجيل يومي</span></div><div className="rounded-2xl bg-white/15 p-3"><b className="block text-xl">{posts.length}</b><span className="text-[11px]">مشاركة مجتمعية</span></div></div></header>
    <nav className="my-4 flex gap-2 overflow-x-auto pb-2 no-scrollbar">{sections.map(({ id, icon: Icon }) => <button key={id} onClick={() => setSection(id)} className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${section === id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}><Icon size={15} />{labels[id]}</button>)}</nav>

    {section === "assistant" && <section className="space-y-3">
      <Panel icon={<Bot />} title="رفيق الطيبات الذكي" desc="مساعد متصل بنموذج ذكاء اصطناعي عبر خادم آمن عند إضافة مفتاح الخدمة. يلتزم بقاعدة بيانات التطبيق ولا يخترع تصنيفات.">
        <textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="اسأل عن صنف أو منتج أو طريقة استخدام التطبيق..." className="min-h-24 w-full rounded-xl border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary" />
        <button disabled={assistantBusy || !question.trim()} onClick={() => void ask()} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">{assistantBusy ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} اسأل رفيق الطيبات</button>
        {answer && <div className="mt-3 whitespace-pre-wrap rounded-xl bg-secondary p-3 text-sm leading-7">{answer}</div>}
        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">لا تُرسل مفتاح الذكاء الاصطناعي إلى التطبيق أو المستخدمين؛ يوضع في أسرار الخادم فقط. إذا لم تتم إضافة المفتاح ستظل إجابات الدليل المحلي متاحة.</p>
      </Panel>
      <Panel icon={<ScanLine />} title="اسأل قبل ما تشتري – قراءة الملصق" desc="صوّر المكونات أو اختر صورة، وسيحاول محرك OCR استخراج النص العربي والإنجليزي. راجع النص المستخرج يدويًا قبل الاعتماد عليه.">
        <input value={scanName} onChange={(e) => setScanName(e.target.value)} placeholder="اسم المنتج" className="mb-2 w-full rounded-xl border bg-background p-3 text-sm" />
        <textarea value={ingredientText} onChange={(e) => setIngredientText(e.target.value)} placeholder="المكونات المستخرجة أو المكتوبة على العبوة" className="mb-2 min-h-24 w-full rounded-xl border bg-background p-3 text-sm" />
        <label className="mb-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed p-3 text-sm text-muted-foreground"><Camera size={17} /> تصوير / اختيار صورة الملصق<input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => void handleOcr(e.target.files?.[0])} /></label>
        {scanImage && <img src={scanImage} alt="صورة ملصق المنتج" className="mb-3 max-h-44 rounded-xl object-contain" />}
        {ocrBusy && <div className="mb-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${Math.round(ocrProgress * 100)}%` }} /></div>}
        {ocrStatus && <p className="mb-2 rounded-lg bg-gold-soft p-2 text-xs leading-6">{ocrStatus}</p>}
        <button onClick={addScan} disabled={!scanName.trim()} className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50">حفظ المنتج للمراجعة</button>
      </Panel>
    </section>}

    {section === "passport" && <Panel icon={<Bookmark />} title="جواز الطيبات" desc="احفظ الأصناف والمنتجات التي تريد الرجوع إليها. الحفظ لا يعني اعتماد منتج تجاري أو تأكيد مكوناته.">
      <div className="mb-3 flex gap-2"><input id="passport-search" placeholder="ابحث عن صنف من الدليل" className="min-w-0 flex-1 rounded-xl border bg-background p-3 text-sm" /><button onClick={() => { const el = document.getElementById("passport-search") as HTMLInputElement; const f = searchFoods(el.value, "all")[0]; if (f && !saved.includes(f.id)) setSaved([...saved, f.id]); }} className="rounded-xl bg-primary px-4 text-sm text-primary-foreground">إضافة</button></div>
      {savedFoods.map((f) => <div key={f.id} className="mb-2 flex items-center justify-between rounded-xl border p-3 text-sm"><span>{f.name}<small className="block text-muted-foreground">{f.category}</small></span><button onClick={() => setSaved(saved.filter((x) => x !== f.id))} className="text-xs text-destructive">إزالة</button></div>)}
      {scannedProducts.map((p) => <div key={p.id} className="mb-2 rounded-xl border border-gold/50 bg-gold-soft p-3 text-sm"><div className="flex justify-between"><b>{p.name}</b><span className="text-[10px] text-gold-foreground">بانتظار المراجعة</span></div><p className="mt-1 text-xs leading-6">{p.ingredients || "لم تُسجل المكونات"}</p><div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>{p.date}</span><button onClick={() => setScannedProducts(scannedProducts.filter((x) => x.id !== p.id))} className="text-destructive">حذف</button></div></div>)}
      {!savedFoods.length && !scannedProducts.length && <Empty text="لم تحفظ أي أصناف أو منتجات بعد." />}
    </Panel>}

    {section === "kitchen" && <div className="space-y-3"><Panel icon={<Utensils />} title="مطبخي الذكي" desc="أضف ما لديك من مكونات للبحث عن أصناف مطابقة في دليل الطيبات. المطابقة ليست حكمًا على الوجبة أو اقتراحًا طبيًا."><textarea id="pantry" placeholder="اكتب المكونات المتاحة، كل مكون في سطر" className="min-h-24 w-full rounded-xl border bg-background p-3 text-sm" /><button onClick={() => { const el = document.getElementById("pantry") as HTMLTextAreaElement; const items = el.value.split(/[،,\n]/).map((x) => x.trim()).filter(Boolean); setPantryMatches(items.flatMap((x) => searchFoods(x, "all").slice(0, 2).map((f) => f.name))); setLogs((current) => [`${new Date().toLocaleDateString("ar-EG")} — مكونات متاحة: ${items.join("، ")}`, ...current]); }} className="mt-2 w-full rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground">ابحث في دليل الأطعمة</button>{pantryMatches.length > 0 && <div className="mt-3 rounded-xl bg-secondary p-3 text-sm"><b>أصناف وجدناها في الدليل:</b><p className="mt-1">{[...new Set(pantryMatches)].join("، ")}</p></div>}</Panel>
      <Panel icon={<Users />} title="المطبخ المشترك للأسرة" desc="تنظيم محلي لعدد أفراد الأسرة وقائمة التسوق. المزامنة بين أفراد الأسرة تتطلب حسابات سحابية في مرحلة لاحقة."><label className="mb-3 block text-sm">عدد أفراد الأسرة: <b>{family}</b><input type="range" min="1" max="20" value={family} onChange={(e) => setFamily(Number(e.target.value))} className="mt-2 w-full" /></label><div className="flex gap-2"><input id="shopping-item" placeholder="أضف عنصرًا لقائمة المشتريات" className="min-w-0 flex-1 rounded-xl border bg-background p-3 text-sm" /><button onClick={() => { const el = document.getElementById("shopping-item") as HTMLInputElement; if (el.value.trim()) { setShopping([...shopping, el.value.trim()]); el.value = ""; } }} className="rounded-xl bg-primary px-4 text-primary-foreground"><Plus /></button></div>{shopping.map((x, i) => <div key={`${x}-${i}`} className="mt-2 flex justify-between rounded-lg bg-secondary p-2 text-sm"><span>{x}</span><button onClick={() => setShopping(shopping.filter((_, n) => n !== i))} className="text-destructive">حذف</button></div>)}</Panel></div>}

    {section === "community" && <Panel icon={<Users />} title="مجتمع الطيبات" desc="مشاركات مشتركة بين المستخدمين عند ربط Supabase. لا تنشر معلومات شخصية أو بيانات صحية حساسة.">
      <input value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={40} placeholder="اسم العرض" className="mb-2 w-full rounded-xl border bg-background p-3 text-sm" />
      <textarea value={post} onChange={(e) => setPost(e.target.value)} maxLength={2000} placeholder="اكتب مشاركة مفيدة ومحترمة..." className="min-h-24 w-full rounded-xl border bg-background p-3 text-sm" />
      <button onClick={() => void publishPost()} disabled={!post.trim()} className="mt-2 w-full rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground disabled:opacity-50">نشر المشاركة</button>
      <div className="my-3 flex items-center justify-between rounded-xl bg-gold-soft p-3 text-xs leading-6 text-gold-foreground"><span>{communityStatus || (isCommunityConfigured() ? "خدمة المجتمع مهيأة" : "وضع محلي مؤقت: المنشورات لا تظهر للآخرين قبل ضبط Supabase")}</span><button aria-label="تحديث المجتمع" onClick={() => { if (isCommunityConfigured()) void getCommunityPosts().then(setPosts).catch((e: Error) => setCommunityStatus(e.message)); }}><RefreshCw size={15} /></button></div>
      {posts.map((p) => <article key={p.id} className="mb-2 rounded-xl border p-3"><div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground"><b>{p.author}</b><span>{new Date(p.created_at).toLocaleDateString("ar-EG")}</span></div><p className="whitespace-pre-wrap text-sm leading-7">{p.content}</p><button onClick={() => void reportCommunityPost(p.id).then(() => setCommunityStatus("تم إرسال البلاغ للمراجعة.")).catch((e: Error) => setCommunityStatus(e.message))} className="mt-2 flex items-center gap-1 text-[11px] text-destructive"><Flag size={13} /> إبلاغ عن المشاركة</button></article>)}
      {!posts.length && <Empty text="لا توجد مشاركات بعد. كن أول من يشارك." />}
    </Panel>}

    {section === "journey" && <div className="space-y-3"><Panel icon={<Trophy />} title="رحلتي مع الطيبات" desc="تابع تسجيلاتك وعاداتك بمرور الوقت. هذه المؤشرات للتنظيم الشخصي وليست تقييمًا صحيًا."><div className="grid grid-cols-2 gap-2"><Stat n={String(logs.length)} t="تسجيلات" /><Stat n={String(saved.length)} t="أصناف محفوظة" /></div><button onClick={() => setLogs([`${new Date().toLocaleDateString("ar-EG")} — سجلت متابعة يومية`, ...logs])} className="mt-3 w-full rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground">تسجيل يومي جديد</button>{logs.map((l, i) => <p key={i} className="mt-2 rounded-lg bg-secondary p-3 text-sm">{l}</p>)}</Panel><Panel icon={<CheckCircle2 />} title="تحدي الاستمرارية" desc="اختر هدفًا بسيطًا تسعى إليه يوميًا."><button onClick={() => setLogs([`${new Date().toLocaleDateString("ar-EG")} — أنجزت يومًا في تحدي الاستمرارية`, ...logs])} className="w-full rounded-xl border p-3 text-sm">أكملت يومًا من التحدي</button></Panel></div>}

    {section === "map" && <Panel icon={<MapPin />} title="خريطة الطيبات المباشرة" desc="خريطة تفاعلية باستخدام OpenStreetMap، مع البحث الجغرافي وتحديد موقعك. ظهور مكان على الخريطة لا يعني اعتماده غذائيًا.">
      <div className="mb-2 flex gap-2"><input value={mapQuery} onChange={(e) => setMapQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void searchMap(); }} placeholder="ابحث عن مطعم أو متجر أو عنوان" className="min-w-0 flex-1 rounded-xl border bg-background p-3 text-sm" /><button onClick={() => void searchMap()} className="rounded-xl bg-primary px-4 text-primary-foreground"><MapPin size={18} /></button></div>
      <button onClick={locateMe} className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl border p-2 text-sm"><Navigation size={16} /> تحديد موقعي الحالي</button>
      <div ref={mapElement} className="z-0 h-[320px] w-full overflow-hidden rounded-xl border bg-muted" />
      {mapStatus && <p className="mt-2 rounded-lg bg-secondary p-2 text-xs leading-6">{mapStatus}</p>}
      <div className="mt-3 flex gap-2"><input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="أضف اسم مكان إلى قائمتك" className="min-w-0 flex-1 rounded-xl border bg-background p-3 text-sm" /><button onClick={() => { if (place.trim()) { setPlaces([...places, place.trim()]); setPlace(""); } }} className="rounded-xl bg-primary px-4 text-primary-foreground"><Plus /></button></div>
      {places.map((p, i) => <div key={`${p}-${i}`} className="mt-2 flex items-center gap-2 rounded-xl border p-3 text-sm"><MapPin size={16} />{p}<span className="mr-auto text-[10px] text-muted-foreground">غير موثق</span></div>)}
      <p className="mt-3 text-[10px] leading-5 text-muted-foreground">الخريطة تستخدم OpenStreetMap وPhoton للبحث عن الأماكن؛ يلزم الإنترنت، وقد تختلف التغطية ودقة النتائج حسب المنطقة.</p>
    </Panel>}

    {section === "travel" && <Panel icon={<Plane />} title="وضع السفر والعمل دون إنترنت" desc="قاعدة الأطعمة المضمنة داخل التطبيق متاحة دون اتصال. جهز أصنافك المحفوظة قبل السفر."><div className="rounded-xl bg-secondary p-3 text-sm leading-7"><ShieldCheck className="mb-1 inline size-4" /> دليل الأطعمة والوصفات المحملة داخل التطبيق متاح دون إنترنت. أما المساعد السحابي ومزامنة المجتمع والخرائط الحية وOCR فتحتاج اتصالًا.</div><button onClick={() => { setTravelReady(true); setSaved([...new Set([...saved, ...FOODS.slice(0, 10).map((f) => f.id)])]); }} className="mt-3 w-full rounded-xl bg-primary p-3 text-sm font-bold text-primary-foreground">تجهيز قائمتي للسفر</button>{travelReady && <p className="mt-2 text-sm text-primary">تم حفظ مجموعة أصناف في جوازك لتسهيل الوصول إليها.</p>}</Panel>}
    <p className="mt-5 text-center text-[10px] leading-5 text-muted-foreground">المساعد السحابي يحتاج مفتاح خادم. المجتمع العام يحتاج إعداد Supabase وسياسات قاعدة البيانات. الخريطة وOCR يحتاجان اتصالًا بالإنترنت. راجع ملف إعداد الخدمات المرفق.</p>
  </div>;
}

function Panel({ icon, title, desc, children }: { icon: ReactNode; title: string; desc: string; children: ReactNode }) { return <section className="rounded-2xl border bg-card p-4 shadow-soft"><div className="mb-3 flex items-center gap-2 text-primary">{icon}<h2 className="font-bold text-foreground">{title}</h2></div><p className="mb-4 text-xs leading-6 text-muted-foreground">{desc}</p>{children}</section>; }
function Empty({ text }: { text: string }) { return <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">{text}</p>; }
function Stat({ n, t }: { n: string; t: string }) { return <div className="rounded-xl bg-secondary p-3 text-center"><b className="block text-2xl text-primary">{n}</b><span className="text-xs text-muted-foreground">{t}</span></div>; }
