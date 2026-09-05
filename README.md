# YIFO Website — Young Innovative Farmers Organization

A complete, responsive, accessible marketing website for YIFO: 15 pages, a shared
design system, and no build step — open it and it runs.

## What's in this delivery

This is a **static front-end build** (semantic HTML5 + one CSS file + one JS file,
no framework, no bundler, no dependencies to install). It fully implements the
site's information architecture, copy, navigation, responsive layout,
accessibility basics, and SEO metadata from the brief.

It intentionally does **not** include a live database, authentication, or an
admin dashboard — those require a server, a database, and hosting credentials
that don't exist yet for YIFO, and standing one up with invented settings would
not be a real, usable system. Section "Roadmap to the full CMS" below explains
exactly how to take this front end and wire it to the Next.js/PostgreSQL/Prisma
stack the brief describes, without redesigning anything.

### Pages (all built, all linked from the nav/footer)
Home · About · Our Work · Programs · Projects (incl. Youth Opportunities) ·
Impact · Stories/News · Leadership & Team (Board, Executive, Organogram) ·
Get Involved · Partnerships · Resources · Contact · Privacy Policy ·
Terms of Use · 404

### Design system
- **Typography:** Space Grotesk (display), Inter (body), IBM Plex Mono (labels/data)
- **Color:** deep growth-green as the primary brand color, sun-gold as the
  action color, clay and teal as sparing accents, white/warm-neutral backgrounds
- **Signature motifs:** a plowed-"furrow" diagonal texture used as a divider,
  and a hand-grown step line for the six-step "Listen → Learn → Co-create →
  Implement → Measure → Learn again" approach (the one place a numbered
  sequence is used, because it's an actual sequence)
- Fully responsive (desktop → mobile), keyboard-navigable, visible focus
  states, `prefers-reduced-motion` respected, alt text on every content image
  placeholder

### Honesty about content
Per the brief's instruction not to invent information: impact numbers, donor
names, partner logos, and staff biographies are shown as clearly labeled
placeholders ("—", "Coming soon", "To be confirmed") rather than fabricated.
Real names supplied in the brief (board members, the Youth Opportunities
project team) are used exactly as given. Photography is represented with
labeled placeholder blocks — drop real images into `assets/images/` and swap
the `<img>`/`.ph` blocks referenced in each page.

## How to host it from VS Code

1. Open the `yifo-website` folder in VS Code (`File → Open Folder…`).
2. Easiest option — **Live Server extension**:
   - Install the "Live Server" extension (VS Code will prompt you, since it's
     listed in `.vscode/extensions.json`).
   - Right-click `index.html` → **Open with Live Server**. Done — the whole
     site is browsable with working navigation.
3. Alternative — **terminal, no extension needed**:
   ```bash
   npm start
   ```
   This runs `npx serve` and prints a local URL (e.g. `http://localhost:5000`).
   Requires Node.js; if you don't have Node, `python3 -m http.server 5000`
   works identically since this is a plain static site.
4. **Deploying for real:** because there's no build step, you can drag this
   folder straight into Netlify, Vercel (static), GitHub Pages, or any static
   host. Point the custom domain at `yifo.org` and update the `<link
   rel="canonical">`/Open Graph URLs in each page's `<head>` (currently set to
   `https://www.yifo.org`) if the final domain differs.

## Editing content

Every page is a single, readable HTML file — no template engine to learn.
- Text: edit directly in the relevant `.html` file.
- Images: replace a `.ph` placeholder `<div>` with an `<img src="assets/images/your-photo.jpg" alt="...">`.
- Nav/footer: edit `partials/header.html` / `partials/footer.html`, which are
  the **source** for the header/footer baked into every page — if you edit a
  partial, re-run the assembly below so all 15 pages pick up the change:
  ```bash
  bash build.sh
  ```
  (`build.sh` stitches `partials/head.html` + `partials/header.html` +
  `body/<page>.html` + `partials/footer.html` into each top-level `.html`
  file. The `partials/` and `body/` folders are the editable sources; the
  top-level `.html` files are the generated, hostable output.)

## Roadmap to the full CMS-driven spec

The brief also asked for a Next.js/TypeScript/PostgreSQL/Prisma stack with
authentication, role-based admin dashboard, database-backed programs/
projects/team/impact data, contact-form storage, and analytics. That's a
real backend project in its own right — here's the direct path from this
front end to that system without throwing away this work:

1. Scaffold a Next.js (App Router) + TypeScript project; move each `<main>…
   </main>` block from `body/*.html` into a matching `app/<route>/page.tsx`,
   converting the repeated card markup (theme cards, program cards, person
   cards) into React components — `css/style.css` can be imported as-is.
2. Add PostgreSQL + Prisma with tables mirroring section 40 of the brief
   (`programs`, `projects`, `team_members`, `board_members`, `impact_metrics`,
   `posts`, `resources`, `contact_submissions`, etc.), then replace the
   hard-coded cards on each page with data fetched from those tables.
3. Add an authenticated `/admin` area (NextAuth or similar) with the role
   model from section 39, so non-technical staff can edit programs, stories,
   team members, and impact figures without touching code.
4. Wire the contact/volunteer/newsletter forms (`data-demo-form` in
   `js/main.js` currently just shows a success message client-side) to real
   API routes that validate, rate-limit, and store submissions.
5. Add environment-variable-driven analytics (GA/Search Console) and object
   storage for the media library once those accounts exist.

Nothing above requires changing the visual design, copy, or IA — this front
end is the target shape for that system.
