# J. Douglas Fleenor — Attorney at Law
### Ground-up redesign of fleenorlawfirm.com

A light-editorial, animation-rich static site. No build step — deploy the folder as-is to any host (Netlify, Vercel, GoDaddy, cPanel, S3…).

## Stack
- **HTML/CSS/JS** — zero tooling, zero dependencies to install
- **GSAP 3.13** (CDN): ScrollTrigger + SplitText — page transitions, split-line reveals, scroll-scrubbed statement text, counters, parallax, magnetic buttons, custom cursor
- **Three.js** (CDN, ES module): the home hero's Blue Ridge contour-line landscape — drifts slowly, tilts with the mouse, pauses off-screen, falls back to plain paper if WebGL is unavailable
- **Fonts** (Google Fonts): Fraunces (display), Newsreader (body), Archivo (labels)
- All motion respects `prefers-reduced-motion`

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home — hero, statement, practice index, about preview, stats, process, CTA |
| `about.html` | Doug's story, values, timeline |
| `practice-areas.html` | Hub with hover-preview index + "also handled" matters |
| `reckless-driving.html` | SEO detail — I-81 / Bristol / Washington & Smyth counties |
| `speeding-tickets.html` | SEO detail — demerit points, prepayment warning |
| `criminal-defense.html` | SEO detail — felony, misdemeanor, DUI |
| `family-law.html` | SEO detail — custody, divorce, support, protective orders |
| `personal-injury.html` | SEO detail — accidents, workplace, wrongful death |
| `contact.html` | Info, floating-label form, directions |

## Imagery
The site currently hotlinks **Unsplash** photos (free license, no attribution required) as live placeholders — road/highway shots on the traffic pages, Lady Justice on criminal defense, family imagery on family law, mountains on home/about, a handshake on contact. To swap any of them for licensed **Adobe Stock** images (or local photography — strongly recommended for launch), download the file into an `img/` folder and change the `<img src>`; every frame is a `.ph` block that auto-covers (`object-fit: cover`):

```html
<div class="ph ph--has-img">
  <img src="img/doug-portrait.jpg" alt="J. Douglas Fleenor">
  <span class="ph__label">J. Douglas Fleenor</span>
</div>
```

Doug's portrait on the home and about pages is still a hatched placeholder awaiting a real photo (4:5 crop). The practice-index hover previews are set per-row via the `data-preview-img` attribute. For production, self-host the images rather than hotlinking Unsplash.

## Testimonials
The home page cards and the per-page sidebar quotes are real client reviews pulled from the firm's [Five Star Reviews page](https://www.fivestarreviewssite.com/j-douglas-fleenor/) (Erica Gurkin, Pamela Rouse, Tyler Kipp, Jason B, Ct Ferg), lightly trimmed with ellipses. Verify Doug is comfortable publishing them with names before launch.

## Contact form
The form is **Netlify-ready** (`data-netlify="true"` — works automatically on Netlify with email notifications). On other hosts, replace the `action` with a service like Formspree/Basin, or keep the current `mailto:` fallback (opens the visitor's email client). The phone number is the primary CTA throughout regardless.

## Local preview
```bash
python3 -m http.server 4180
# → http://localhost:4180
```
(Any static server works; the Three.js module import needs http://, not file://.)

## Content notes
- Phone (276) 466-3502 · Fax (276) 466-8571 · jdfleenor2025@outlook.com
- 1221 Fairmount Avenue, Bristol, VA 24201 · Mon–Fri 9–5
- Virginia-law specifics on the detail pages (reckless ≥ 20 over / 85+ mph, demerit points, 2-year injury limitation, contributory negligence) are stated generally — have Doug give them a once-over before launch, as statutes change.
- Footer carries an attorney-advertising disclaimer on every page.
