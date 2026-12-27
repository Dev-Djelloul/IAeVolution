// Génère le flux RSS de la veille à partir des entrées `.watch-item` de index.html.
const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
const ITEM_PATTERN = /<article class="watch-item" data-watch-category="([^"]+)"><time datetime="([^"]+)">([^<]+)<\/time><span class="watch-cat">([^<]+)<\/span><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><a class="inline-source" href="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/article>/g;

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const value = code[1].toLowerCase() === "x" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

const plain = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
const escapeXml = (text) => text.replace(/[<>&"']/g, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[character]);
const slugify = (text) => text.normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

// "2026", "2026-09" ou "2026-09-22" : les dates imprécises sont placées au premier jour, à midi UTC.
function parseDate(value) {
  const [year, month = "01", day = "01"] = value.split("-");
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 12));
}

export function parseWatchItems(html) {
  return [...html.matchAll(ITEM_PATTERN)].map(([, category, datetime, dateLabel, categoryLabel, headline, text, url, linkLabel]) => ({
    category,
    datetime,
    date: parseDate(datetime),
    dateLabel: plain(dateLabel),
    categoryLabel: plain(categoryLabel),
    title: plain(headline),
    text: plain(text),
    url: decode(url),
    linkLabel: plain(linkLabel).replace(/\s*↗$/, ""),
  }));
}

export function buildFeed(html, { siteUrl, title, description }) {
  const items = parseWatchItems(html);
  const newest = items.reduce((latest, item) => (item.date > latest ? item.date : latest), new Date(0));
  const entries = items.map((item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="false">${escapeXml(`${siteUrl}/#veille-${item.datetime}-${slugify(item.title)}`)}</guid>
      <pubDate>${item.date.toUTCString()}</pubDate>
      <category>${escapeXml(item.categoryLabel)}</category>
      <description>${escapeXml(`${item.dateLabel} — ${item.text} Source : ${item.linkLabel}.`)}</description>
    </item>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/veille.xsl"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:webfeeds="http://webfeeds.org/rss/1.0">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(`${siteUrl}/#veille`)}</link>
    <description>${escapeXml(description)}</description>
    <language>fr</language>
    <image>
      <url>${escapeXml(`${siteUrl}/favicon-96.png?v=2`)}</url>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(`${siteUrl}/#veille`)}</link>
      <width>96</width>
      <height>96</height>
    </image>
    <webfeeds:icon>${escapeXml(`${siteUrl}/icon-192.png?v=2`)}</webfeeds:icon>
    <lastBuildDate>${newest.toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${siteUrl}/veille.xml`)}" rel="self" type="application/rss+xml"/>
${entries.join("\n")}
  </channel>
</rss>
`;
}
