import { Link, createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/tayebat/app-shell";
import { AdPrivacyButton } from "@/components/tayebat/ad-privacy-button";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "سياسة الخصوصية | دليل الطيبات" },
      {
        name: "description",
        content: "سياسة خصوصية تطبيق وموقع دليل الطيبات: لا حسابات ولا جمع لبيانات شخصية، والمفضلة محفوظة على جهازك فقط.",
      },
      { property: "og:title", content: "سياسة الخصوصية - دليل الطيبات" },
      { property: "og:description", content: "كيف يتعامل دليل الطيبات مع بياناتك والإعلانات في التطبيق." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "البيانات التي نجمعها",
    body: "لا يطلب دليل الطيبات إنشاء حساب، ولا يجمع اسمك أو بريدك أو رقم هاتفك أو موقعك. كل محتوى الأطعمة والوصفات موجود داخل التطبيق نفسه.",
  },
  {
    title: "المفضلة",
    body: "الوصفات التي تضيفها إلى المفضلة تُحفظ على جهازك فقط، ولا تُرسل إلى أي خادم. حذف التطبيق أو مسح بيانات المتصفح يحذفها.",
  },
  {
    title: "الإعلانات في تطبيق الهاتف",
    body: "يعرض تطبيق الهاتف إعلانات من Google AdMob مناسبة لجميع الأعمار. قد تستخدم Google معرّف الإعلانات في جهازك وبيانات تقنية عامة لعرض الإعلانات وقياسها، وفق اختيارك في نافذة الموافقة التي تظهر عند فتح التطبيق. يمكنك تغيير اختيارك في أي وقت من زر إعدادات الخصوصية أدناه، أو من إعدادات الجهاز.",
  },
  {
    title: "تتبع التطبيقات على iPhone",
    body: "على أجهزة iPhone يطلب التطبيق إذنك قبل استخدام معرّف الإعلانات. رفض الإذن لا يمنعك من استخدام أي ميزة في الدليل، وستظهر إعلانات غير مخصصة.",
  },
  {
    title: "الأطفال",
    body: "الدليل غير موجّه للأطفال دون 13 عاماً، ولا نجمع عن قصد أي بيانات منهم.",
  },
  {
    title: "خدمات Google",
    body: "تخضع الإعلانات لسياسة خصوصية Google المتاحة على policies.google.com/privacy.",
  },
];

function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="خصوصيتك" title="سياسة الخصوصية" subtitle="باختصار: لا حسابات، ولا بيانات شخصية، والمفضلة على جهازك فقط." />
      <div className="space-y-3 px-4">
        {SECTIONS.map((s) => (
          <section key={s.title} className="rounded-2xl border bg-card p-4 shadow-soft">
            <h2 className="font-display font-semibold">{s.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </section>
        ))}
        <AdPrivacyButton />
        <Link to="/disclaimer" className="block py-2 text-center text-sm font-medium text-primary">
          العودة إلى إخلاء المسؤولية
        </Link>
      </div>
    </>
  );
}
