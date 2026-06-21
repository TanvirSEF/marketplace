<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
    xmlns:xhtml="http://www.w3.org/1999/xhtml"
    exclude-result-prefixes="sitemap xhtml">

    <xsl:output method="html" encoding="UTF-8" indent="yes" doctype-system="about:legacy-compat"/>

    <!-- Sitemap Index Template -->
    <xsl:template match="/sitemap:sitemapindex">
        <html lang="en">
            <head>
                <meta charset="UTF-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>Sitemap Index — Dev Market</title>
                <style>
                    <xsl:call-template name="shared-styles"/>
                    .sitemap-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
                        gap: 1rem;
                    }
                    .sitemap-card {
                        background: #fff;
                        border: 1px solid #e5e7eb;
                        border-radius: 0.5rem;
                        padding: 1.25rem;
                        transition: box-shadow 0.2s, border-color 0.2s;
                    }
                    .sitemap-card:hover {
                        border-color: #baf145;
                        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                    }
                    .sitemap-card-link {
                        color: #111827;
                        text-decoration: none;
                        font-weight: 600;
                        font-size: 0.95rem;
                        display: block;
                        word-break: break-all;
                    }
                    .sitemap-card-link:hover {
                        color: #84cc16;
                    }
                    .sitemap-card-meta {
                        margin-top: 0.5rem;
                        font-size: 0.8rem;
                        color: #6b7280;
                    }
                </style>
            </head>
            <body>
                <xsl:call-template name="header">
                    <xsl:with-param name="title" select="'Sitemap Index'"/>
                    <xsl:with-param name="subtitle" select="'This is the master sitemap index. It links to all individual sitemap files.'"/>
                    <xsl:with-param name="count" select="count(sitemap:sitemap)"/>
                    <xsl:with-param name="count-label" select="'Sitemap Files'"/>
                </xsl:call-template>

                <main class="container">
                    <div class="sitemap-grid">
                        <xsl:for-each select="sitemap:sitemap">
                            <div class="sitemap-card">
                                <a class="sitemap-card-link">
                                    <xsl:attribute name="href"><xsl:value-of select="sitemap:loc"/></xsl:attribute>
                                    <xsl:value-of select="sitemap:loc"/>
                                </a>
                                <div class="sitemap-card-meta">
                                    Last updated: <xsl:call-template name="format-date"><xsl:with-param name="date" select="sitemap:lastmod"/></xsl:call-template>
                                </div>
                            </div>
                        </xsl:for-each>
                    </div>
                </main>

                <xsl:call-template name="footer"/>
            </body>
        </html>
    </xsl:template>

    <!-- URL Set Template -->
    <xsl:template match="/sitemap:urlset">
        <html lang="en">
            <head>
                <meta charset="UTF-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
                <title>Sitemap — Dev Market</title>
                <style>
                    <xsl:call-template name="shared-styles"/>
                    .table-wrap {
                        overflow-x: auto;
                        border: 1px solid #e5e7eb;
                        border-radius: 0.5rem;
                        background: #fff;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 0.875rem;
                    }
                    thead {
                        background: #f9fafb;
                    }
                    th {
                        text-align: left;
                        padding: 0.75rem 1rem;
                        font-weight: 600;
                        color: #374151;
                        border-bottom: 2px solid #e5e7eb;
                        white-space: nowrap;
                    }
                    td {
                        padding: 0.65rem 1rem;
                        border-bottom: 1px solid #f3f4f6;
                        vertical-align: middle;
                    }
                    tr:last-child td {
                        border-bottom: none;
                    }
                    tr:hover {
                        background: #f9fafb;
                    }
                    .url-cell a {
                        color: #111827;
                        text-decoration: none;
                        font-weight: 500;
                        word-break: break-all;
                    }
                    .url-cell a:hover {
                        color: #84cc16;
                    }
                    .url-cell .url-path {
                        color: #6b7280;
                        font-size: 0.8rem;
                    }
                    .badge {
                        display: inline-block;
                        padding: 0.15rem 0.55rem;
                        border-radius: 9999px;
                        font-size: 0.75rem;
                        font-weight: 600;
                        line-height: 1.4;
                    }
                    .badge-high { background: #ecfccb; color: #3f6212; }
                    .badge-medium { background: #fef3c7; color: #92400e; }
                    .badge-low { background: #f3f4f6; color: #6b7280; }
                    .freq-label {
                        color: #6b7280;
                        font-size: 0.82rem;
                        text-transform: capitalize;
                    }
                    @media (max-width: 640px) {
                        th, td { padding: 0.5rem 0.65rem; }
                        .hide-mobile { display: none; }
                    }
                </style>
            </head>
            <body>
                <xsl:call-template name="header">
                    <xsl:with-param name="title" select="'URL Sitemap'"/>
                    <xsl:with-param name="subtitle" select="'A list of publicly accessible URLs on this site.'"/>
                    <xsl:with-param name="count" select="count(sitemap:url)"/>
                    <xsl:with-param name="count-label" select="'URLs'"/>
                </xsl:call-template>

                <main class="container">
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th style="width:5%">#</th>
                                    <th style="width:55%">URL</th>
                                    <th style="width:15%" class="hide-mobile">Last Modified</th>
                                    <th style="width:12%" class="hide-mobile">Frequency</th>
                                    <th style="width:13%">Priority</th>
                                </tr>
                            </thead>
                            <tbody>
                                <xsl:for-each select="sitemap:url">
                                    <tr>
                                        <td style="color:#9ca3af;font-size:0.8rem">
                                            <xsl:value-of select="position()"/>
                                        </td>
                                        <td class="url-cell">
                                            <a>
                                                <xsl:attribute name="href"><xsl:value-of select="sitemap:loc"/></xsl:attribute>
                                                <xsl:value-of select="sitemap:loc"/>
                                            </a>
                                        </td>
                                        <td class="hide-mobile" style="color:#6b7280;font-size:0.82rem;white-space:nowrap">
                                            <xsl:call-template name="format-date">
                                                <xsl:with-param name="date" select="sitemap:lastmod"/>
                                            </xsl:call-template>
                                        </td>
                                        <td class="hide-mobile">
                                            <span class="freq-label">
                                                <xsl:value-of select="sitemap:changefreq"/>
                                            </span>
                                        </td>
                                        <td>
                                            <xsl:call-template name="priority-badge">
                                                <xsl:with-param name="priority" select="sitemap:priority"/>
                                            </xsl:call-template>
                                        </td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                    </div>
                </main>

                <xsl:call-template name="footer"/>
            </body>
        </html>
    </xsl:template>

    <!-- ========== Shared Components ========== -->

    <xsl:template name="shared-styles">
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
            background: #f9fafb;
            color: #111827;
            line-height: 1.6;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        }
        .container {
            max-width: 1100px;
            width: 100%;
            margin: 0 auto;
            padding: 2rem 1.5rem;
        }

        /* Header */
        .page-header {
            background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
            border-bottom: 3px solid #baf145;
            padding: 2rem 1.5rem;
        }
        .header-inner {
            max-width: 1100px;
            margin: 0 auto;
        }
        .brand {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            margin-bottom: 1rem;
        }
        .brand-icon {
            width: 32px;
            height: 32px;
            background: #baf145;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .brand-icon svg {
            width: 18px;
            height: 18px;
        }
        .brand-name {
            font-size: 1.1rem;
            font-weight: 700;
            color: #fff;
            letter-spacing: -0.02em;
        }
        .brand-name span { color: #baf145; }
        .page-title {
            font-size: 1.75rem;
            font-weight: 700;
            color: #fff;
            margin-bottom: 0.25rem;
        }
        .page-subtitle {
            color: #9ca3af;
            font-size: 0.95rem;
        }
        .stats-bar {
            display: flex;
            gap: 1.5rem;
            margin-top: 1.25rem;
            padding-top: 1.25rem;
            border-top: 1px solid rgba(255,255,255,0.1);
        }
        .stat-item {
            display: flex;
            flex-direction: column;
        }
        .stat-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: #baf145;
        }
        .stat-label {
            font-size: 0.75rem;
            color: #9ca3af;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        /* Footer */
        .page-footer {
            margin-top: auto;
            background: #111827;
            border-top: 3px solid #baf145;
            padding: 1.5rem;
            text-align: center;
            color: #6b7280;
            font-size: 0.8rem;
        }
        .page-footer a {
            color: #baf145;
            text-decoration: none;
        }
        .page-footer a:hover {
            text-decoration: underline;
        }
        .footer-links {
            display: flex;
            justify-content: center;
            gap: 1.5rem;
            margin-bottom: 0.75rem;
        }
    </xsl:template>

    <xsl:template name="header">
        <xsl:param name="title"/>
        <xsl:param name="subtitle"/>
        <xsl:param name="count"/>
        <xsl:param name="count-label"/>
        <header class="page-header">
            <div class="header-inner">
                <div class="brand">
                    <div class="brand-icon">
                        <svg viewBox="0 0 40 42" fill="#111827">
                            <path fillRule="evenodd" clipRule="evenodd" d="M17.2 5.63325L8.6 0.855469L0 5.63325V32.1434L16.2 41.1434L32.4 32.1434V23.699L40 19.4767V9.85547L31.4 5.07769L22.8 9.85547V18.2999L17.2 21.411V5.63325ZM38 18.2999L32.4 21.411V15.2545L38 12.1434V18.2999ZM36.9409 10.4439L31.4 13.5221L25.8591 10.4439L31.4 7.36561L36.9409 10.4439ZM24.8 18.2999V12.1434L30.4 15.2545V21.411L24.8 18.2999ZM23.8 20.0323L29.3409 23.1105L16.2 30.411L10.6591 27.3328L23.8 20.0323ZM7.6 27.9212L15.2 32.1434V38.2999L2 30.9666V7.92116L7.6 11.0323V27.9212ZM8.6 9.29991L3.05913 6.22165L8.6 3.14339L14.1409 6.22165L8.6 9.29991ZM30.4 24.8101L17.2 32.1434V38.2999L30.4 30.9666V24.8101ZM9.6 11.0323L15.2 7.92117V22.5221L9.6 25.6333V11.0323Z"/>
                        </svg>
                    </div>
                    <div class="brand-name">Dev <span>Market</span></div>
                </div>
                <h1 class="page-title"><xsl:value-of select="$title"/></h1>
                <p class="page-subtitle"><xsl:value-of select="$subtitle"/></p>
                <div class="stats-bar">
                    <div class="stat-item">
                        <span class="stat-value"><xsl:value-of select="$count"/></span>
                        <span class="stat-label"><xsl:value-of select="$count-label"/></span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value" id="current-date">&#8212;</span>
                        <span class="stat-label">Generated</span>
                    </div>
                </div>
            </div>
        </header>
        <script>
            (function() {
                var d = document.getElementById('current-date');
                if (d) d.textContent = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
            })();
        </script>
    </xsl:template>

    <xsl:template name="footer">
        <footer class="page-footer">
            <div class="footer-links">
                <a href="/">Home</a>
                <a href="/sitemap.xml">Sitemap Index</a>
                <a href="https://www.sitemaps.org/protocol.html" target="_blank" rel="noopener">Sitemap Protocol</a>
            </div>
            <p>XML Sitemap generated by <a href="/">Dev Market</a>. This file is intended for search engine crawlers.</p>
        </footer>
    </xsl:template>

    <!-- ========== Utility Templates ========== -->

    <xsl:template name="format-date">
        <xsl:param name="date"/>
        <xsl:choose>
            <xsl:when test="string-length($date) >= 10">
                <xsl:value-of select="substring($date, 1, 10)"/>
            </xsl:when>
            <xsl:otherwise>
                <xsl:value-of select="$date"/>
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>

    <xsl:template name="priority-badge">
        <xsl:param name="priority"/>
        <xsl:choose>
            <xsl:when test="number($priority) >= 0.8">
                <span class="badge badge-high"><xsl:value-of select="$priority"/></span>
            </xsl:when>
            <xsl:when test="number($priority) >= 0.5">
                <span class="badge badge-medium"><xsl:value-of select="$priority"/></span>
            </xsl:when>
            <xsl:otherwise>
                <span class="badge badge-low"><xsl:value-of select="$priority"/></span>
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>


</xsl:stylesheet>
