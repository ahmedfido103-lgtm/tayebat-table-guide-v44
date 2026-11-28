import { Link, createFileRoute } from "@tanstack/react-router";
import { HeartPulse, Lock, ShieldAlert, Stethoscope } from "lucide-react";
import { DISCLAIMER_TEXT, PageHeader } from "@/components/tayebat/app-shell";
import { AdPrivacyButton } from "@/components/tayebat/ad-privacy-button";

export const Route = createFileRoute("/disclaimer")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "إخلاء مسؤولية | دليل الطيبات التفاعلي" },
      {
        name: "description",
        content: "دليل الطيبات تطبيق تنظيمي وتوعوي غير رسمي ولا يغني عن استشارة الطبيب المختص.",
      },
      { property: "og:title", content: "إخلاء مسؤولية - دليل الطيبات" },
      { property: "og:description", content: "تطبيق توعوي غير رسمي ولا يغني عن استشارة الطبيب." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DisclaimerPage,
});

function DisclaimerPage() {
  return (
    <>
      <PageHeader eyebrow="مهم" title="إخلاء مسؤولية" />
      <div className="space-y-4 px-4">
        <div className="rounded-3xl border border-gold/50 bg-gold-soft p-5 text-gold-foreground">
          <ShieldAlert className="size-8 text-gold-deep" />
          <p className="mt-3 font-display text-lg font-semibold leading-relaxed">{DISCLAIMER_TEXT}.</p>
        </div>
        <ul className="grid gap-3">
          <li className="flex gap-3 rounded-2xl border bg-card p-4 shadow-soft">
            <Stethoscope className="size-5 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed">
              استشر طبيبك قبل أي تغيير في نظامك الغذائي، ولا توقف أي دواء أو تغيّر جرعته دون إشراف طبي.
            </p>
          </li>
          <li className="flex gap-3 rounded-2xl border bg-card p-4 shadow-soft">
            <HeartPulse className="size-5 shrink-0 text-forbidden" />
            <p className="text-sm leading-relaxed">
              مرضى السكري والضغط والأمراض المزمنة، والحوامل والمرضعات، يحتاجون متابعة طبية خاصة.
            </p>
          </li>
        </ul>
        <p className="text-xs leading-relaxed text-muted-foreground">
          المعلومات في هذا الدليل مجمّعة لتسهيل تنظيم الأطعمة وفق نظام الطيبات للدكتور ضياء العوضي، وليست صادرة عنه بشكل رسمي.
        </p>
        <Link
          to="/privacy"
          className="flex items-center justify-center gap-2 rounded-2xl border bg-card p-3 text-sm font-medium text-primary shadow-soft"
        >
          <Lock className="size-4" />
          سياسة الخصوصية
        </Link>
        <AdPrivacyButton />
      </div>
    </>
  );
}
