declare global {
  interface Window { Tesseract?: { recognize: (image: File, language: string, options?: Record<string, unknown>) => Promise<{ data: { text: string } }> } }
}

let loader: Promise<void> | undefined;
async function loadTesseract() {
  if (typeof window === "undefined") throw new Error("قراءة الصور متاحة داخل التطبيق فقط.");
  if (window.Tesseract) return;
  if (!loader) loader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("تعذر تحميل محرك قراءة النصوص. تحقق من اتصال الإنترنت."));
    document.head.appendChild(script);
  });
  await loader;
}

export async function readIngredientLabel(file: File, onProgress?: (value: number) => void) {
  await loadTesseract();
  const result = await window.Tesseract!.recognize(file, "ara+eng", {
    logger: (event: { status?: string; progress?: number }) => {
      if (event.status === "recognizing text" && typeof event.progress === "number") onProgress?.(event.progress);
    },
  });
  return result.data.text.trim();
}
