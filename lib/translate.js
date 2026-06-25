// FREE translation — koi API key nahi chahiye.
// 1) Google Translate ka public (no-key) endpoint, 2) MyMemory fallback.
export async function toSindhi(text) {
  const clean = String(text || "").trim();
  if (!clean) return clean;

  // 1) Free Google Translate endpoint (no API key) — Sindhi = sd
  try {
    const url =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=sd&dt=t&q=" +
      encodeURIComponent(clean);
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (res.ok) {
      const j = await res.json();
      const out = (j[0] || []).map((seg) => (seg && seg[0]) || "").join("");
      if (out && out.trim()) return out.trim();
    }
  } catch (e) {}

  // 2) MyMemory fallback (no key, ~5000 chars/day)
  try {
    const url =
      "https://api.mymemory.translated.net/get?langpair=en|sd&q=" +
      encodeURIComponent(clean);
    const res = await fetch(url);
    if (res.ok) {
      const j = await res.json();
      const out = j && j.responseData && j.responseData.translatedText;
      if (out && out.trim()) return out.trim();
    }
  } catch (e) {}

  // 3) Aakhri sahara: original text (taake system na ruke)
  return clean;
}
