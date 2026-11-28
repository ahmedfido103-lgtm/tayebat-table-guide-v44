import { Link } from "@tanstack/react-router";
import { BookOpen, Search, ShieldAlert, UtensilsCrossed } from "lucide-react";
import type { ReactNode } from "react";

export const DISCLAIMER_TEXT =
  "هذا التطبيق دليل تنظيمي وتوعوي غير رسمي لمتابعي نظام الطيبات، ولا يغني عن استشارة الطبيب المختص خاصة لمرضى السكري والضغط والأمراض المزمنة";

const TABS = [
  { to: "/", label: "الرئيسية والبحث", icon: Search },
  { to: "/rules", label: "الأساسيات والقواعد", icon: BookOpen },
  { to: "/meals", label: "أفكار وجبات", icon: UtensilsCrossed },
  { to: "/disclaimer", label: "إخلاء مسؤولية", icon: ShieldAlert },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div dir="rtl" className="min-h-screen bg-background">
      {/* Covers the phone status bar / notch and the app's top ad banner; 0px tall on the website. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-30 h-[var(--app-top-inset)] bg-background" />
      <main className="mx-auto max-w-2xl pb-44 pt-[var(--app-top-inset)]">{children}</main>

      <div className="fixed inset-x-0 bottom-0 z-40">
        <div className="mx-auto max-w-2xl">
          <div
            role="note"
            className="mx-3 mb-2 flex items-start gap-2 rounded-xl border border-gold/50 bg-gold-soft px-3 py-2 text-[11px] leading-relaxed text-gold-foreground shadow-soft"
          >
            <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-gold-deep" />
            <p>{DISCLAIMER_TEXT}.</p>
          </div>
          <nav
            aria-label="التنقل الرئيسي"
            className="grid grid-cols-4 border-t bg-card/95 px-1 pb-[max(env(safe-area-inset-bottom),0.25rem)] pt-1 shadow-float backdrop-blur sm:mx-3 sm:mb-3 sm:rounded-2xl sm:border"
          >
            {TABS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: true }}
                className="group flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-center text-[11px] leading-tight text-muted-foreground transition-colors data-[status=active]:text-primary"
              >
                <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-data-[status=active]:bg-secondary">
                  <Icon className="size-5" />
                </span>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <header className="px-4 pb-4 pt-6">
      {eyebrow && <p className="text-xs font-medium text-gold-deep">{eyebrow}</p>}
      <h1 className="mt-1 font-display text-2xl font-bold">{title}</h1>
      {subtitle && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
    </header>
  );
}
