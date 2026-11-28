import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Camera, Check, ChevronDown, ChevronUp, ClipboardList, Mic, Plus, ShoppingCart, Sparkles, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/components/tayebat/app-shell";

export const Route = createFileRoute("/features")({ component: FeaturesPage });

type DiaryEntry = { id: string; date: string; text: string };
type ShoppingItem = { id: string; text: string; done: boolean };
const read = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
};

function FeaturesPage() {
  const [family, setFamily] = useState(1);
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [shopping, setShopping] = useState<ShoppingItem[]>([]);
  const [entry, setEntry] = useState("");
  const [item, setItem] = useState("");
  const [scanText, setScanText] = useState("");
  const [active, setActive] = useState("journey");
  useEffect(() => { setFamily(read("tayebat-family-count", 1)); setDiary(read("tayebat-diary", [])); setShopping(read("tayebat-shopping", [])); }, []);
  const saveDiary = (next: DiaryEntry[]) => { setDiary(next); localStorage.setItem("tayebat-diary", JSON.stringify(next)); };
  const saveShopping = (next: ShoppingItem[]) => { setShopping(next); localStorage.setItem("tayebat-shopping", JSON.stringify(next)); };
  const today = useMemo(() => new Date().toLocaleDateString("ar-EG"), []);
  const sections = [
    ["journey", "رحلتي", ClipboardList], ["family", "الأسرة", Users], ["shopping", "التسوق", ShoppingCart], ["scan", "فحص منتج", Camera], ["assistant", "المساعد", Sparkles], ["knowledge", "المعرفة", BookOpen],
  ] as const;
  return <>
    <PageHeader eyebrow="مساحة المستخدم" title="مميزات دليل الطيبات" subtitle="أدواتك اليومية لتنظيم الرحلة والتسوق والأسرة." />
    <div className="px-4">
      <div className="grid grid-cols-3 gap-2">{sections.map(([id,label,Icon]) => <button key={id} onClick={() => setActive(id)} className={`rounded-xl border p-3 text-sm ${active===id?"border-primary bg-primary/10 text-primary":"bg-card"}`}><Icon className="mx-auto mb-1 size-5"/>{label}</button>)}</div>
      {active === "journey" && <section className="mt-4 rounded-2xl border bg-card p-4"><h2 className="font-bold">يومياتي مع الطيبات</h2><p className="mb-3 mt-1 text-xs text-muted-foreground">سجل ملاحظاتك وتجربتك الشخصية. هذه الملاحظات ليست تشخيصًا أو دليلًا طبيًا.</p><textarea value={entry} onChange={e=>setEntry(e.target.value)} className="min-h-24 w-full rounded-xl border bg-background p-3" placeholder="اكتب ملاحظتك اليوم..."/><button disabled={!entry.trim()} onClick={()=>{saveDiary([{id:crypto.randomUUID(),date:today,text:entry.trim()},...diary]);setEntry("")}} className="mt-2 flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-primary-foreground disabled:opacity-40"><Plus size={16}/> حفظ اليوميات</button><div className="mt-4 space-y-2">{diary.map(d=><article key={d.id} className="rounded-xl bg-muted/50 p-3"><div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>{d.date}</span><button aria-label="حذف" onClick={()=>saveDiary(diary.filter(x=>x.id!==d.id))}><Trash2 size={14}/></button></div>{d.text}</article>)}</div></section>}
      {active === "family" && <section className="mt-4 rounded-2xl border bg-card p-4"><h2 className="font-bold">حساب الأسرة</h2><p className="my-2 text-sm text-muted-foreground">حدد عدد أفراد الأسرة لتنظيم الكميات والتخطيط.</p><div className="flex items-center justify-center gap-6"><button aria-label="تقليل عدد أفراد الأسرة" onClick={()=>setFamily(n=>{const v=Math.max(1,n-1);localStorage.setItem("tayebat-family-count",String(v));return v})} className="rounded-full border p-3"><ChevronDown/></button><strong className="min-w-12 text-center text-3xl">{family}</strong><button aria-label="زيادة عدد أفراد الأسرة" onClick={()=>setFamily(n=>{const v=Math.min(30,n+1);localStorage.setItem("tayebat-family-count",String(v));return v})} className="rounded-full border p-3"><ChevronUp/></button></div><p className="mt-2 text-center text-xs text-muted-foreground">محفوظ على هذا الجهاز حاليًا</p></section>}
      {active === "shopping" && <section className="mt-4 rounded-2xl border bg-card p-4"><h2 className="font-bold">قائمة التسوق الذكية</h2><div className="mt-3 flex gap-2"><input value={item} onChange={e=>setItem(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&item.trim()){saveShopping([...shopping,{id:crypto.randomUUID(),text:item.trim(),done:false}]);setItem("")}}} className="min-w-0 flex-1 rounded-xl border bg-background px-3" placeholder="أضف منتجًا للقائمة"/><button onClick={()=>{if(item.trim()){saveShopping([...shopping,{id:crypto.randomUUID(),text:item.trim(),done:false}]);setItem("")}}} className="rounded-xl bg-primary px-3 text-primary-foreground"><Plus/></button></div><ul className="mt-3 space-y-2">{shopping.map(x=><li key={x.id} className="flex items-center gap-2 rounded-lg bg-muted/50 p-2"><button aria-label="تحديد تم الشراء" onClick={()=>saveShopping(shopping.map(y=>y.id===x.id?{...y,done:!y.done}:y))}>{x.done?<Check className="text-primary"/>:<span className="size-5 rounded border"/>}</button><span className={`flex-1 ${x.done?"line-through text-muted-foreground":""}`}>{x.text}</span><button aria-label="حذف المنتج" onClick={()=>saveShopping(shopping.filter(y=>y.id!==x.id))}><Trash2 size={16}/></button></li>)}</ul></section>}
      {active === "scan" && <section className="mt-4 rounded-2xl border bg-card p-4"><h2 className="font-bold">فحص بيانات المنتج</h2><p className="my-2 text-sm text-muted-foreground">أدخل اسم المنتج أو مكوناته لتجهيزها للمراجعة. لا يصدر التطبيق حكمًا تلقائيًا إذا لم يجد تطابقًا موثقًا في دليل الطيبات.</p><textarea value={scanText} onChange={e=>setScanText(e.target.value)} className="min-h-24 w-full rounded-xl border bg-background p-3" placeholder="اكتب المكونات كما تظهر على العبوة..."/><p className="mt-2 rounded-lg bg-gold-soft p-3 text-sm">{scanText.trim()?"المعلومات جاهزة للمقارنة يدويًا مع الدليل. لا توجد قراءة OCR أو تحليل صورة مفعّل في هذه النسخة.":"يمكن إضافة صورة المنتج في إصدار لاحق بعد تفعيل OCR والتحقق من دقته."}</p></section>}
      {active === "assistant" && <section className="mt-4 rounded-2xl border bg-card p-4"><h2 className="font-bold">المساعد الموثّق</h2><p className="mt-2 text-sm leading-7">المساعد لا يخترع أحكامًا غذائية ولا ينسب للدكتور ضياء العوضي معلومة غير موجودة في المصادر المعتمدة داخل التطبيق. ابحث عن الصنف في <a className="text-primary underline" href="/">دليل الأطعمة</a>. إذا لم تجد مصدرًا موثقًا، اعتبر الحالة غير مؤكدة لحين مراجعتها.</p><div className="mt-3 flex items-center gap-2 rounded-lg bg-muted p-3 text-sm"><Mic size={18}/> المساعد الصوتي العربي غير مفعّل بعد.</div></section>}
      {active === "knowledge" && <section className="mt-4 rounded-2xl border bg-card p-4"><h2 className="font-bold">مركز المعرفة</h2><p className="mt-2 text-sm leading-7">يعرض هذا الإصدار القواعد والبيانات المتاحة بالفعل داخل الدليل. مساهمات المستخدمين أو المعلومات غير الموثقة لا تتحول إلى قواعد رسمية.</p><a href="/rules" className="mt-3 inline-block text-primary underline">فتح قواعد النظام الحالية</a></section>}
      <div className="mt-4 rounded-xl border border-dashed p-3 text-xs leading-6 text-muted-foreground">تنبيه: هذه الأدوات تحفظ اليوميات وقائمة التسوق محليًا على الجهاز. تسجيل الدخول والمزامنة السحابية والمجتمع والتنبيهات وOCR الفعلي ودليل الأماكن والتقارير المتقدمة تتطلب خدمات وربطًا إضافيًا، وليست مفعّلة بمجرد ظهور هذه الواجهات.</div>
    </div>
  </>;
}
