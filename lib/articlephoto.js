// FREE — article ki ASLI photo (og:image) nikaalta hai. Koi API key nahi.
// News website har article ke saath ek professional photo embed karti hai
// (Open Graph meta tag). Hum wahi photo URL nikaal kar card par lagate hain.
export async function getArticlePhoto(link) {
  if (!link) return "";
  try {
    const res = await fetch(link, {
      redirect: "follow",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PNANewsBot/1.0)" },
    });
    if (!res.ok) return "";
    const html = await res.text();
    const patterns = [
      /<meta[^>]+property=["']og:image(?::url)?["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::url)?["']/i,
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    ];
    for (const re of patterns) {
      const m = html.match(re);
      if (m && m[1] && /^https?:\/\//i.test(m[1])) {
        return m[1].replace(/&amp;/g, "&");
      }
    }
  } catch (e) {}
  return ""; // na mile to "" -> generate-images default-photo.jpg laga dega
}
