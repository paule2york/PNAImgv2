import Parser from "rss-parser";
import { createNews, exists } from "../lib/notion.js";
import { toSindhi } from "../lib/translate.js";
import { getArticlePhoto } from "../lib/articlephoto.js";

const parser = new Parser({
  customFields: { item: [["media:content", "media"]] },
});

// weight = kitni khabrein lein per feed (Sindh sabse zyada)
const FEEDS = [
  { cat: "Local",    weight: 6, url: "https://news.google.com/rss/search?q=Sindh+OR+Karachi+OR+Hyderabad+OR+%D8%B3%D9%86%D8%AF%D9%87+when:1d&hl=en-PK&gl=PK&ceid=PK:en" },
  { cat: "Politics", weight: 4, url: "https://news.google.com/rss/search?q=Pakistan+when:1d&hl=en-PK&gl=PK&ceid=PK:en" },
  { cat: "Sports",   weight: 2, url: "https://news.google.com/rss/search?q=Pakistan+cricket+OR+sports+when:1d&hl=en-PK&gl=PK&ceid=PK:en" },
  { cat: "Other",    weight: 2, url: "https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-US&gl=US&ceid=US:en" },
];

export default async function handler(req, res) {
  if (req.query.secret !== process.env.CRON_SECRET) return res.status(401).end();
  let added = 0;
  for (const f of FEEDS) {
    const feed = await parser.parseURL(f.url);
    for (const item of feed.items.slice(0, f.weight)) {
      const headline = await toSindhi(item.title);
      if (await exists(headline)) continue;

      // ASLI article ki photo (free, no key):
      // 1) RSS media:content, 2) article ka og:image. Na mile to "" -> default photo.
      let image = "";
      if (item.media && item.media.$ && item.media.$.url) image = item.media.$.url;
      if (!image) image = await getArticlePhoto(item.link);

      await createNews({
        headline,
        detail: item.contentSnippet || "",
        source: (item.title.split(" - ").pop()) || "Google News",
        category: f.cat,
        date: (item.isoDate || new Date().toISOString()).slice(0, 10),
        image,
      });
      added++;
    }
  }
  res.json({ ok: true, added });
}
