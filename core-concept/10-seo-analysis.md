# 10 — SEO Analysis & Checklist

## Site summary

**Voice2Text** is a free, open-source voice-to-text (speech-to-text) product. The public site
(`multi-ai-models-single-interface/public-site/`) is a static, zero-JS-dependency marketing +
waitlist site. Its job is to:

- Explain the concept: pick **any** AI model (Chinese, Japanese, Whisper, etc.) behind one clean
  interface, with automatic failover/orchestration when a model goes down or hits quota.
- Capture demand via the **waitlist** (`waitlist.html`) and a feature **vote** (`vote.html`).
- Cover supporting pages: hero, build, concept, problems, privacy.

Because it is a free, open-source, multi-language transcription tool, the strongest SEO angles are
**"free speech to text"**, **"open source voice to text"**, **"Chinese / Japanese transcription"**,
and **"Whisper transcription"**. The pages are hand-rolled HTML/CSS with inline SVG charts (no
framework, no analytics blob), which is excellent for Core Web Vitals.

Production domain (placeholder): `https://voice2text.app`

---

## Ready-to-paste `<head>` meta block

> **Deliverable for the other process.** Paste this inside `<head>` of `index.html` (after the
> existing `<meta charset>` / `viewport` / `<title>` — or replace the existing `<title>`/`description`
> with the ones below). Adjust per-page `og:url`, `og:title`, `canonical`, and `description` for
> non-home pages.

```html
<!-- Primary SEO -->
<title>Voice2Text — Free, open-source speech to text in 99+ languages</title>
<meta name="description" content="Voice2Text is a free, open-source speech-to-text app. Transcribe voice in 99+ languages — Chinese, Japanese, English and more — picking any AI model (including Whisper) behind one interface, with automatic failover. Join the waitlist." />
<meta name="keywords" content="voice to text, speech to text, transcription, Whisper, Chinese, Japanese, open source, free" />
<link rel="canonical" href="https://voice2text.app/index.html" />
<meta name="theme-color" content="#0b0a14" />

<!-- Open Graph -->
<meta property="og:type" content="website" />
<meta property="og:title" content="Voice2Text — Free, open-source speech to text in 99+ languages" />
<meta property="og:description" content="Transcribe voice in 99+ languages with any AI model — Chinese, Japanese, Whisper — behind one clean interface. Free, open-source, with automatic model failover." />
<meta property="og:url" content="https://voice2text.app/index.html" />
<meta property="og:image" content="https://voice2text.app/og-image.svg" />
<meta property="og:site_name" content="Voice2Text" />

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Voice2Text — Free, open-source speech to text in 99+ languages" />
<meta name="twitter:description" content="Transcribe voice in 99+ languages with any AI model — Chinese, Japanese, Whisper — behind one clean interface. Free and open-source." />
<meta name="twitter:image" content="https://voice2text.app/og-image.svg" />

<!-- JSON-LD: SoftwareApplication + WebSite -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "Voice2Text",
      "description": "A free, open-source speech-to-text app that transcribes voice in 99+ languages, letting you pick any AI model (including Whisper) behind one interface with automatic failover.",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "Web, iOS, Android",
      "url": "https://voice2text.app/",
      "image": "https://voice2text.app/og-image.svg",
      "isAccessibleForFree": true,
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      }
    },
    {
      "@type": "WebSite",
      "name": "Voice2Text",
      "url": "https://voice2text.app/",
      "description": "Free, open-source voice-to-text in 99+ languages, powered by multiple AI models behind one interface."
    }
  ]
}
</script>
```

> **Note on the OG image format:** the meta block references `og-image.svg`. Many social platforms
> (Facebook, LinkedIn, X/Twitter, Slack) **ignore SVG OG images** — see the checklist note below.
> Once a `og-image.png` (1200×630) is generated, change both `og:image` and `twitter:image` to
> `https://voice2text.app/og-image.png`.

---

## SEO checklist

| Item | Status | Notes |
| --- | --- | --- |
| Page titles (unique, descriptive) | To-do | Home title is good; give each page (waitlist, privacy, concept, etc.) its own `<title>`. |
| Meta description | To-do | Use the block above on home; write a unique 150–160 char description per page. |
| Single H1 per page | To-do | Verify each page has exactly one `<h1>`; sections use `<h2>`/`<h3>`. |
| Semantic HTML | Done | Site already uses `<nav>`, `<header>`, `<section>`, `<footer>`. |
| Alt text on images | To-do | Logo/hero have alt; audit all `<img>` (especially decorative mobile/web SVGs) for meaningful or empty alt. |
| Open Graph tags | To-do | Provided in block above — insert per page with correct `og:url`/`og:title`. |
| Twitter card (summary_large_image) | To-do | Provided in block above. |
| JSON-LD structured data | To-do | SoftwareApplication + WebSite provided above; insert into home page head. |
| `sitemap.xml` | Done | Created at `public-site/sitemap.xml` (8 public pages, lastmod 2026-06-28). |
| `robots.txt` | Done | Created at `public-site/robots.txt`; allows all, references sitemap. |
| Canonical links | To-do | Provided in block; set per-page canonical to that page's URL. |
| Performance (zero JS deps) | Done | Hand-rolled inline SVG charts, no framework/analytics; great CWV baseline. |
| Lazy-loaded images | Done | Lazy images already used; keep `loading="lazy"` on below-the-fold media. |
| Mobile / responsive | Done | `viewport` meta present; CSS is responsive. |
| Accessibility (aria, reduced-motion) | Done | aria labels on logo/nav; honor `prefers-reduced-motion` for the count-up/aurora animations. |
| HTTPS | To-do | Serve the production domain over HTTPS (assumed at `voice2text.app`); redirect HTTP→HTTPS. |
| OG image as PNG | **To-do** | **`og-image.svg` should be converted to PNG (1200×630). Many social platforms ignore SVG OG images**, so add `og-image.png` and point `og:image`/`twitter:image` at it. |

---

## Keyword suggestions

**Primary**

- free speech to text
- open source voice to text
- voice to text app
- speech to text transcription

**Secondary / long-tail**

- Chinese speech to text / 中文语音转文字
- Japanese speech to text / 日本語 文字起こし
- Whisper transcription app
- free transcription 99 languages
- voice to text no API key / no lock-in
- multi-model speech recognition

---

## Concrete recommendations

1. **Ship a PNG OG image (highest impact for social).** Render `assets/og-image.svg` to
   `assets/og-image.png` at 1200×630 and point `og:image`/`twitter:image` at the PNG. SVG previews
   silently fail on most platforms — this is the single biggest "looks broken when shared" risk.

2. **Give every page its own title + description + canonical.** Reuse the structure of the block
   above but tailor copy: e.g. waitlist → "Join the Voice2Text waitlist — free open-source speech to
   text"; privacy → "Voice2Text Privacy Policy". Generic/duplicate titles dilute rankings.

3. **Add a FAQ section + FAQPage JSON-LD on the home page.** Answer "Is it free?", "Which languages?",
   "Is it open source?", "Does it support Chinese/Japanese?". This targets the long-tail keywords and
   is eligible for rich results.

4. **Audit H1 + image alt across all 8 pages.** Ensure exactly one H1 per page and that every `<img>`
   has descriptive alt (or `alt=""` if purely decorative). Quick win for accessibility and SEO.

5. **Wire up the canonical domain + HTTPS and submit the sitemap.** Once live at `voice2text.app`,
   submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools, and verify HTTP→HTTPS and
   non-www→www (or vice-versa) redirects so link equity isn't split.
