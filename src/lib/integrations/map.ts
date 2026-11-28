declare global {
  interface Window { L?: any }
}
let leafletLoader: Promise<void> | undefined;
export async function loadLeaflet() {
  if (typeof window === "undefined") throw new Error("الخريطة متاحة داخل التطبيق فقط.");
  if (window.L) return window.L;
  if (!leafletLoader) leafletLoader = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-leaflet="true"]')) {
      const link = document.createElement("link"); link.rel = "stylesheet"; link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; link.dataset.leaflet = "true"; document.head.appendChild(link);
    }
    const script = document.createElement("script"); script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; script.async = true; script.onload = () => resolve(); script.onerror = () => reject(new Error("تعذر تحميل الخريطة.")); document.head.appendChild(script);
  });
  await leafletLoader;
  return window.L;
}

export async function geocodePlace(query: string): Promise<{ lat: number; lon: number; name: string }[]> {
  const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5&lang=ar`);
  if (!response.ok) throw new Error("تعذر البحث عن المكان على الخريطة.");
  const data = (await response.json()) as { features?: Array<{ geometry: { coordinates: [number, number] }; properties: Record<string, string> }> };
  return (data.features ?? []).map((feature) => {
    const p = feature.properties;
    return { lon: feature.geometry.coordinates[0], lat: feature.geometry.coordinates[1], name: [p.name, p.street, p.city, p.country].filter(Boolean).join("، ") };
  });
}
