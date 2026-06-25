const G = "https://graph.facebook.com/v21.0";

export async function postFacebook(imageUrl, caption) {
  const r = await fetch(`${G}/${process.env.FB_PAGE_ID}/photos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: imageUrl, caption, access_token: process.env.FB_PAGE_TOKEN }),
  });
  const j = await r.json();
  return j.post_id || j.id;
}

export async function postInstagram(imageUrl, caption) {
  const c = await fetch(`${G}/${process.env.IG_USER_ID}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image_url: imageUrl, caption, access_token: process.env.FB_PAGE_TOKEN }),
  }).then((r) => r.json());
  const p = await fetch(`${G}/${process.env.IG_USER_ID}/media_publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ creation_id: c.id, access_token: process.env.FB_PAGE_TOKEN }),
  }).then((r) => r.json());
  return p.id;
}
