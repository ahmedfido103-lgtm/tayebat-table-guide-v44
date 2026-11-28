import { useEffect, useState } from "react";
import { Settings2 } from "lucide-react";
import { isNativeApp } from "@/lib/native/platform";
import { openAdPrivacyOptions } from "@/lib/native/ads";

/** Phone apps only: reopens Google's ad privacy choices. Hidden on the website. */
export function AdPrivacyButton() {
  const [native, setNative] = useState(false);
  useEffect(() => setNative(isNativeApp()), []);
  if (!native) return null;
  return (
    <button
      type="button"
      onClick={() => void openAdPrivacyOptions().catch(() => undefined)}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border bg-card p-3 text-sm font-medium text-primary shadow-soft"
    >
      <Settings2 className="size-4" />
      إعدادات الخصوصية والإعلانات
    </button>
  );
}
