import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Droplets, Hand, Wheat } from "lucide-react";
import { FOODS, FREQUENCY_LABEL } from "@/data/foods";
import { PageHeader } from "@/components/tayebat/app-shell";
import { StatusBadge } from "@/components/tayebat/status";

export const Route = createFileRoute("/rules")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "الأساسيات الخمسة والقواعد الذهبية | دليل الطيبات" },
      {
        name: "description",
        content: "الأساسيات الخمسة في نظام الطيبات والقواعد الذهبية: الأكل عند الجوع، الصيام، والماء الدافئ صباحاً.",
      },
      { property: "og:title", content: "الأساسيات الخمسة والقواعد الذهبية" },
      { property: "og:description", content: "تعرّف على أساسيات نظام الطيبات وقواعده الذهبية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RulesPage,
});

const BASICS = [
  { title: "الأرز الأبيض المصري أو البسمتي", note: "مسموح يومياً - يفضل بدون ثوم" },
  { title: "البطاطس والبطاطا", note: "مسلوقة، مشوية، أو مقلية بزيت ذرة/عباد شمس، والشيبسي السادة" },
  { title: "التمر", note: "مسموح يومياً - من 1 إلى 6 تمرات" },
  { title: "الزبدة والسمن البلدي والزيوت", note: "الزبدة الطبيعية، السمن البلدي، زيت الزيتون، الذرة، وعباد الشمس" },
  { title: "السكر الأبيض أو العسل أو المربى", note: "مسموح يومياً باعتدال للتحلية" },
];

const GOLDEN = [
  { icon: Hand, title: "قاعدة الأكل", text: "لا تأكل إلا عند الجوع الحقيقي، وتوقف قبل الشبع." },
  { icon: CalendarDays, title: "الصيام", text: "الصيام المتقطع أو صيام الاثنين والخميس لتعزيز راحة الجهاز الهضمي." },
  { icon: Droplets, title: "بداية اليوم", text: "شرب الماء الدافئ صباحاً قبل التمر." },
];

function groupedLimited() {
  const map = new Map<string, { frequency: string; names: string[] }>();
  for (const f of FOODS.filter((x) => x.status === "limited")) {
    const entry = map.get(f.category) ?? { frequency: FREQUENCY_LABEL[f.frequency], names: [] };
    entry.names.push(f.name);
    map.set(f.category, entry);
  }
  return [...map.entries()];
}

function RulesPage() {
  return (
    <>
      <PageHeader eyebrow="الأساس" title="الأساسيات والقواعد" subtitle="الأساسيات الخمسة مسموحة يومياً باعتدال وعند الجوع فقط." />

      <div className="space-y-8 px-4">
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Wheat className="size-5 text-gold-deep" />
            <h2 className="font-display text-lg font-semibold">الأساسيات الخمسة</h2>
          </div>
          <ol className="grid gap-2">
            {BASICS.map((b, i) => (
              <li key={b.title} className="flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft p-3">
                <span className="bg-gold-gradient grid size-9 shrink-0 place-items-center rounded-xl font-display font-bold text-gold-foreground">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">{b.title}</p>
                  <p className="text-sm text-muted-foreground">{b.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="mb-3 font-display text-lg font-semibold">القواعد الذهبية</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {GOLDEN.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border bg-card p-4 shadow-soft">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <p className="mt-3 font-display font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">جدول التكرار المسموح</h2>
            <StatusBadge status="limited" />
          </div>
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {groupedLimited().map(([category, { frequency, names }]) => (
              <li key={category} className="p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{category}</p>
                  <span className="shrink-0 rounded-full bg-allowed-soft px-2.5 py-0.5 text-xs font-medium text-allowed">
                    {frequency}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{names.join("، ")}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
