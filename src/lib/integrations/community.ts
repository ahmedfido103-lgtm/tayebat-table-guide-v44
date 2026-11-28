export type CommunityPost = { id: string; author: string; content: string; created_at: string };

function config() {
  return {
    url: import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, ""),
    key: import.meta.env.VITE_SUPABASE_ANON_KEY,
  };
}

export function isCommunityConfigured() {
  const { url, key } = config();
  return Boolean(url && key);
}

export async function getCommunityPosts(): Promise<CommunityPost[]> {
  const { url, key } = config();
  if (!url || !key) throw new Error("خدمة المجتمع غير مهيأة. أضف إعدادات Supabase.");
  const response = await fetch(`${url}/rest/v1/community_posts?select=id,author,content,created_at&order=created_at.desc&limit=100`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!response.ok) throw new Error("تعذر تحميل منشورات المجتمع.");
  return (await response.json()) as CommunityPost[];
}

export async function createCommunityPost(author: string, content: string): Promise<CommunityPost> {
  const { url, key } = config();
  if (!url || !key) throw new Error("خدمة المجتمع غير مهيأة. أضف إعدادات Supabase.");
  const response = await fetch(`${url}/rest/v1/community_posts`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ author: author.slice(0, 40), content: content.slice(0, 2000) }),
  });
  if (!response.ok) throw new Error("تعذر نشر المشاركة. تحقق من إعدادات قاعدة البيانات.");
  const rows = (await response.json()) as CommunityPost[];
  return rows[0];
}

export async function reportCommunityPost(id: string) {
  const { url, key } = config();
  if (!url || !key) throw new Error("خدمة المجتمع غير مهيأة.");
  const response = await fetch(`${url}/rest/v1/community_reports`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ post_id: id, reason: "بلاغ من مستخدم التطبيق" }),
  });
  if (!response.ok) throw new Error("تعذر إرسال البلاغ.");
}
