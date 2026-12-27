<?xml version="1.0" encoding="UTF-8"?>
<!-- Présentation lisible du flux RSS de la veille : les lecteurs RSS ignorent cette feuille de style. -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" encoding="UTF-8" indent="yes" doctype-system="about:legacy-compat"/>

  <xsl:template match="/">
    <html lang="fr">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="robots" content="noindex"/>
        <title><xsl:value-of select="rss/channel/title"/></title>
        <style>
          body { margin: 0; background: #0e151d; color: #e6eeea; font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
          main { max-width: 760px; margin: 0 auto; padding: 32px 20px 56px; }
          h1 { margin: 0 0 8px; font-size: 1.6rem; line-height: 1.25; }
          .intro { margin: 0 0 20px; color: #9fb0bd; }
          .note { margin: 0 0 24px; padding: 12px 14px; border: 1px solid #2a3943; border-radius: 3px; background: #151f29; color: #9fb0bd; font-size: .92rem; }
          article { padding: 18px 0; border-top: 1px solid #2a3943; }
          .meta { color: #a8d6c8; font-size: .85rem; }
          h2 { margin: 6px 0 4px; font-size: 1.1rem; font-weight: 600; line-height: 1.35; }
          h2 a { color: #e6eeea; text-decoration: none; }
          h2 a:hover { text-decoration: underline; }
          p { margin: 6px 0 0; color: #c9d4dc; }
          a:focus-visible { outline: 2px solid #a8d6c8; outline-offset: 3px; }
        </style>
      </head>
      <body>
        <main>
          <h1><xsl:value-of select="rss/channel/title"/></h1>
          <p class="intro"><xsl:value-of select="rss/channel/description"/></p>
          <p class="note">Ceci est un flux RSS. Pour suivre la veille automatiquement, copie son adresse dans un lecteur RSS, comme NetNewsWire, Feedly ou Inoreader.</p>
          <xsl:for-each select="rss/channel/item">
            <article>
              <div class="meta"><xsl:value-of select="category"/></div>
              <h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
              <p><xsl:value-of select="description"/></p>
            </article>
          </xsl:for-each>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
