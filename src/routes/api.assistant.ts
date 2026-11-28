import { createFileRoute } from "@tanstack/react-router";
import { FOODS } from "@/data/foods";

const SYSTEM_INSTRUCTIONS = `أنت رفيق الطيبات داخل تطبيق عربي. أجب بالعربية الواضحة وباختصار مفيد. قواعد إلزامية: لا تخترع أي تصنيف غذائي ولا تنسب أي معلومة إلى الدكتور ضياء العوضي إلا إذا كانت موجودة صراحة في بيانات الدليل التي يرسلها التطبيق. قاعدة البيانات المرفقة هي المصدر الوحيد لتصنيفات الطيبات. إذا لم تجد الصنف أو المصدر، قل بوضوح إن المعلومة غير متاحة أو غير مؤكدة ولا تستنتج حكمًا. افصل بين المعلومات العامة وبين التصنيف المنقول من قاعدة البيانات. لا تقدم تشخيصًا أو علاجًا طبيًا.`;

type AssistantRequest = { question?: string };
type AssistantResponse = { output_text?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }>; error?: { message?: string } };

function getEnv(name: string, context?: unknown): string | undefined {
  const routeContext = context as { env?: Record<string, string | undefined>; cloudflare?: { env?: Record<string, string | undefined> } } | undefined;
  const runtime = globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } };
  return routeContext?.cloudflare?.env?.[name] ?? routeContext?.env?.[name] ?? runtime.process?.env?.[name];
}

const requestWindows = new Map<string, { start: number; count: number }>();

export const Route = createFileRoute("/api/assistant")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        try {
          if (Number(request.headers.get("content-length") || 0) > 16_384) {
            return Response.json({ error: "حجم الطلب أكبر من المسموح." }, { status: 413 });
          }
          const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
          const clientKey = forwarded || request.headers.get("cf-connecting-ip") || "unknown-client";
          const now = Date.now();
          const window = requestWindows.get(clientKey);
          if (!window || now - window.start > 60_000) requestWindows.set(clientKey, { start: now, count: 1 });
          else if (window.count >= 12) return Response.json({ error: "وصلت للحد المؤقت للأسئلة. حاول بعد دقيقة." }, { status: 429 });
          else window.count += 1;
          const body = (await request.json()) as AssistantRequest;
          const question = body.question?.trim();
          if (!question || question.length > 2000) {
            return Response.json({ error: "اكتب سؤالًا لا يتجاوز 2000 حرف." }, { status: 400 });
          }
          const apiKey = getEnv("OPENAI_API_KEY", context);
          if (!apiKey) {
            return Response.json({ error: "المساعد السحابي غير مفعّل بعد. يلزم إضافة OPENAI_API_KEY إلى أسرار الخادم." }, { status: 503 });
          }
          const foods = FOODS.slice(0, 250).map((food) => ({ name: food.name, status: food.status, frequency: food.frequency, note: food.note }));
          const model = getEnv("OPENAI_MODEL", context) || "gpt-6.2-astra";
          const response = await fetch("https://api.openai.com/v1/responses", {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model,
              instructions: SYSTEM_INSTRUCTIONS,
              input: `سؤال المستخدم:\n${question}\n\nبيانات دليل الطيبات المتاحة (لا تتجاوزها في أي تصنيف):\n${JSON.stringify(foods)}`,
              max_output_tokens: 700,
            }),
          });
          const payload = (await response.json()) as AssistantResponse;
          if (!response.ok) {
            console.error("OpenAI API error", response.status, payload.error?.message);
            return Response.json({ error: "تعذر الاتصال بالمساعد الذكي حاليًا. راجع إعدادات مفتاح الخدمة." }, { status: 502 });
          }
          const answer = payload.output_text || payload.output?.flatMap((item) => item.content ?? []).filter((part) => part.type === "output_text").map((part) => part.text ?? "").join("\n");
          return Response.json({ answer: answer || "لم يصل رد نصي. حاول مرة أخرى." });
        } catch (error) {
          console.error("Assistant endpoint error", error);
          return Response.json({ error: "حدث خطأ أثناء معالجة السؤال." }, { status: 500 });
        }
      },
    },
  },
});
