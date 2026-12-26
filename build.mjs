// Builds the YIFO website into dist/.
//   body/      page content          partials/  shared head, header, footer
//   content/   activities, stories, reports and their photos (see CONTENT_GUIDE.md)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync, cpSync, statSync } from 'node:fs';
import { join, dirname, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const CONTENT = process.env.CONTENT_DIR || join(ROOT, 'content');
const DIST = process.env.DIST_DIR || join(ROOT, 'dist');
const SITE = 'https://yifoss.org';
const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8');

/* ---------- Projects an activity can belong to ---------- */
const PROJECTS = {
  'youth-opportunities': 'Youth Opportunities',
  'climate-environment-awareness': 'Climate & Environment Awareness',
};
const GENERAL = 'YIFO';

/* ---------- Pages ---------- */
const PAGES = [
  { file: 'index', url: '/', nav: 'home', priority: '1.0', title: 'YIFO | Young Innovative Farmers Organization',
    desc: 'YIFO is a youth-led organization in South Sudan working on climate-smart agriculture, livelihoods, innovation and opportunities for young people.' },
  { file: 'about', nav: 'about', h1: 'About YIFO', scene: 'field-rows',
    intro: 'Youth-led agricultural transformation for resilient livelihoods and thriving communities.',
    title: 'About YIFO: mission, vision and values', desc: "YIFO is a youth-led development organization in South Sudan. Our mission, vision, values and approach." },
  { file: 'team', nav: 'about', h1: 'Leadership and team', scene: 'community',
    intro: '',
    title: 'Leadership and team | YIFO', desc: "YIFO's Board of Directors, Executive Director and governance structure." },
  { file: 'partnerships', nav: 'about', h1: 'Partner with YIFO', scene: 'land-water',
    intro: 'Collective action for youth, agriculture and climate resilience.',
    title: 'Partnerships | YIFO', desc: "Partner with YIFO to advance youth empowerment, agriculture and climate resilience in South Sudan." },
  { file: 'our-work', nav: 'our-work', h1: 'Our work', scene: 'seedling',
    intro: 'Youth-led agriculture, stronger livelihoods and climate resilience.',
    title: 'Our work | YIFO', desc: "YIFO's program areas and approach to youth-led agricultural and community development in South Sudan." },
  { file: 'programs', nav: 'our-work', h1: 'Program areas', scene: 'field-rows',
    intro: '',
    title: 'Program areas | YIFO', desc: "YIFO's program areas: youth empowerment, climate-smart agriculture, innovation, livelihoods, natural resources and community development." },
  { file: 'projects', nav: 'our-work', h1: 'Projects', scene: 'learning',
    intro: '',
    title: 'Projects | YIFO', desc: 'YIFO projects in South Sudan: Youth Opportunities, and the proposed Climate and Environment Awareness Project.' },
  { file: 'projects/youth-opportunities', nav: 'our-work', h1: 'Youth Opportunities', scene: 'opportunities', crumb: ['/projects', 'Projects'],
    intro: 'Scholarships, fellowships, internships, jobs, grants and trainings for young people.',
    title: 'Youth Opportunities | YIFO', desc: "Scholarships, fellowships, internships, jobs, grants and trainings for young people, by YIFO." },
  { file: 'projects/climate-environment-awareness', nav: 'our-work', h1: 'Climate and Environment Awareness Project', scene: 'climate', crumb: ['/projects', 'Projects'],
    intro: 'Climate awareness and environmental stewardship in Gogrial East County, Warrap State.',
    title: 'Climate and Environment Awareness Project | YIFO', desc: "A proposed YIFO project on climate awareness, environmental stewardship and resilient livelihoods in Gogrial East County, Warrap State." },
  { file: 'impact', nav: 'our-work', h1: 'Impact', scene: 'seedling',
    intro: 'Evidence, accountability and learning.',
    title: 'Impact | YIFO', desc: "Evidence, accountability and learning across YIFO's work with young people, farmers and communities." },
  { file: 'activities', nav: 'activities', h1: 'Activities', scene: 'community',
    intro: '',
    title: 'Activities and field updates | YIFO', desc: "Trainings, community engagement and field activities by YIFO in South Sudan." },
  { file: 'stories', nav: 'stories', h1: 'Stories and news', scene: 'market',
    intro: '',
    title: 'Stories and news | YIFO', desc: 'Stories and organization news from YIFO in South Sudan.' },
  { file: 'get-involved', nav: 'get-involved', h1: 'Get involved', scene: 'community',
    intro: 'Your time, expertise and support strengthen youth-led development.',
    title: 'Get involved | YIFO', desc: 'Volunteer with YIFO, share your expertise, support our work or join a program.' },
  { file: 'resources', nav: 'resources', h1: 'Resources', scene: 'innovation',
    intro: '',
    title: 'Resources | YIFO', desc: "YIFO organizational documents, reports, training materials and research." },
  { file: 'reports', nav: 'resources', h1: 'Reports', scene: 'field-rows', crumb: ['/resources', 'Resources'],
    intro: "YIFO’s work, governance and finances, year by year.",
    title: 'Reports | YIFO', desc: 'Annual reports of Young Innovative Farmers Organization (YIFO), South Sudan.' },
  { file: 'contact', nav: 'contact', h1: 'Contact us', scene: 'field-rows',
    intro: '',
    title: 'Contact | YIFO', desc: 'Contact Young Innovative Farmers Organization (YIFO) in Juba, South Sudan, by email or phone.' },
  { file: 'privacy', nav: '', priority: '0.3', title: 'Privacy Policy | YIFO', desc: 'How Young Innovative Farmers Organization collects, uses and protects information shared through this website.' },
  { file: 'terms', nav: '', priority: '0.3', title: 'Terms of Website Use | YIFO', desc: 'Terms that apply to your use of the Young Innovative Farmers Organization website.' },
  { file: '404', nav: '', noindex: true, title: 'Page not found | YIFO', desc: 'The page you are looking for could not be found.' },
];

/* ---------- Helpers ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Straight quotes become proper quotation marks.
const quotes = s => s.replace(/(^|[\s(\[])"/g, '$1\u201C').replace(/"/g, '\u201D').replace(/(^|[\s(\[])'/g, '$1\u2018').replace(/'/g, '\u2019');
const fail = (file, msg) => { throw new Error(`\n\n  Problem in ${file}:\n  ${msg}\n  See CONTENT_GUIDE.md for help.\n`); };
const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(d);
const longDate = d => fmt(d, { day: 'numeric', month: 'long', year: 'numeric' });

/* ---------- Photos: resized, compressed, location data removed ---------- */
const photos = new Map();
async function photo(name, where) {
  name = name.trim().replace(/^.*\//, '');
  if (photos.has(name)) return photos.get(name);
  const src = join(CONTENT, 'photos', name);
  if (!existsSync(src)) fail(where, `The photo "${name}" is not in content/photos/. Check the spelling, including capital letters.`);
  const { default: sharp } = await import('sharp');
  const out = parse(name).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + parse(name).ext.slice(1).toLowerCase();
  mkdirSync(join(DIST, 'photos'), { recursive: true });
  try {
    // sharp drops EXIF (including GPS position) unless told to keep it; rotate() applies the camera orientation first.
    const img = sharp(src).rotate();
    const large = await img.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toFile(join(DIST, 'photos', `${out}.webp`));
    await img.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 72 }).toFile(join(DIST, 'photos', `${out}-small.webp`));
    await img.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(join(DIST, 'photos', `${out}-share.jpg`));
    const p = { src: `/photos/${out}.webp`, small: `/photos/${out}-small.webp`, share: `/photos/${out}-share.jpg`, w: large.width, h: large.height };
    photos.set(name, p);
    return p;
  } catch (e) {
    fail(where, `The photo "${name}" could not be read. Save it as JPG or PNG and upload it again. (${e.message})`);
  }
}

/* ---------- Text formatting ---------- */
const inline = s => esc(quotes(s))
  .replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\/)[^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>');
const IMG = /^!\[([^\]]*)\]\(([^)]+)\)$/;

async function markdown(text, where) {
  let html = '', figs = [];
  const flush = () => { if (figs.length) html += `<div class="photo-set${figs.length > 1 ? ' photo-set-many' : ''}">${figs.join('')}</div>`; figs = []; };
  for (const block of text.replace(/^(!\[.*\]\(.*\))$/gm, '\n$1\n').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean)) {
    const lines = block.split('\n').map(l => l.trim());
    const m = block.match(IMG);
    if (m) {
      if (!m[1]) fail(where, `Add a short description between the square brackets for the photo ${m[2]}.`);
      const p = await photo(m[2], where);
      figs.push(`<figure><a href="${p.src}"><img src="${p.src}" srcset="${p.small} 640w, ${p.src} ${p.w}w" sizes="(max-width:760px) 100vw, 720px" width="${p.w}" height="${p.h}" alt="${esc(m[1])}" loading="lazy"></a><figcaption>${esc(m[1])}</figcaption></figure>`);
      continue;
    }
    flush();
    if (/^###? /.test(block)) { html += `<h2>${inline(lines[0].replace(/^#+ /, ''))}</h2>`; if (lines[1]) html += `<p>${inline(lines.slice(1).join(' '))}</p>`; }
    else if (lines.every(l => /^[-*] /.test(l))) html += `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    else if (lines.every(l => /^\d+\. /.test(l))) html += `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    else if (lines.every(l => l.startsWith('>'))) html += `<blockquote><p>${inline(lines.map(l => l.replace(/^>\s?/, '')).join(' '))}</p></blockquote>`;
    else html += `<p>${inline(lines.join(' '))}</p>`;
  }
  flush();
  return html;
}

/* ---------- Load activities and stories ---------- */
async function load(folder) {
  const dir = join(CONTENT, folder), posts = [], seen = new Set();
  if (!existsSync(dir)) return posts;
  for (const f of readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_'))) {
    const where = `content/${folder}/${f}`;
    const m = readFileSync(join(dir, f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) fail(where, 'The file must start with the details block between two lines of ---');
    const d = {};
    for (const line of m[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0 && !line.trim().startsWith('#')) d[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    }
    if (d.draft === 'yes' || d.draft === 'true') continue;
    for (const k of ['title', 'summary', 'location', 'participants', 'cover_description']) if (d[k]) d[k] = quotes(d[k]);
    if (!d.title) fail(where, 'Add a title.');
    if (!d.summary) fail(where, 'Add a one-sentence summary.');
    const date = new Date(`${d.date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '') || isNaN(date) || date.toISOString().slice(0, 10) !== d.date) fail(where, 'The date must be a real date written like this: 2026-12-22');
    if (folder === 'activities' && !d.location) fail(where, 'Add a location.');
    if (d.project && !PROJECTS[d.project]) fail(where, `"${d.project}" is not a known project. Use one of: ${Object.keys(PROJECTS).join(', ')}, or leave it empty.`);
    if (d.cover && !d.cover_description) fail(where, 'Add a cover_description that says what the cover photo shows.');
    const slug = parse(f).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (seen.has(slug)) fail(where, 'Another file has the same name. Rename one of them.');
    seen.add(slug);
    posts.push({ ...d, date, iso: d.date, slug, folder, url: `/${folder}/${slug}`, projectName: PROJECTS[d.project] || GENERAL,
      cover: d.cover ? await photo(d.cover, where) : null, html: await markdown(m[2], where) });
  }
  return posts.sort((a, b) => b.date - a.date || b.slug.localeCompare(a.slug));
}

/* ---------- Reports: a report appears once its PDF is in content/reports/ ---------- */
async function loadReports() {
  const dir = join(CONTENT, 'reports'), out = [];
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('_'))) {
    const where = `content/reports/${f}`, d = {};
    const m = readFileSync(join(dir, f), 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---/);
    if (!m) fail(where, 'The file must start with the details block between two lines of ---');
    for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i > 0) d[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim(); }
    if (d.draft === 'yes' || d.draft === 'true') continue;
    for (const k of ['title', 'summary', 'file']) if (!d[k]) fail(where, `Add a ${k}.`);
    const date = new Date(`${d.date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || '') || isNaN(date)) fail(where, 'The date must be written like this: 2026-12-31');
    const src = join(dir, d.file);
    if (!existsSync(src)) { console.log(`Not shown yet: "${d.title}" is waiting for content/reports/${d.file}`); continue; }
    const name = parse(d.file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.pdf';
    mkdirSync(join(DIST, 'reports'), { recursive: true });
    cpSync(src, join(DIST, 'reports', name));
    const cover = d.cover && existsSync(join(CONTENT, 'photos', d.cover)) ? await photo(d.cover, where) : null;
    out.push({ ...d, date, iso: d.date, url: `/reports/${name}`, cover, mb: Math.max(0.1, statSync(src).size / 1048576).toFixed(1) });
  }
  return out.sort((a, b) => b.date - a.date);
}

/* ---------- Activity components ---------- */
const item = (p, h = 'h3') => `<li class="log-item" data-project="${p.project || 'general'}">
  <time class="log-date" datetime="${p.iso}"><span class="log-day">${fmt(p.date, { day: 'numeric' })}</span><span>${fmt(p.date, { month: 'short', year: 'numeric' })}</span></time>
  <div class="log-text"><${h}><a href="${p.url}">${esc(p.title)}</a></${h}><p class="log-meta">${[p.location, p.folder === 'activities' || p.project ? p.projectName : ''].filter(Boolean).map(esc).join('<span aria-hidden="true"> · </span>')}</p><p>${esc(p.summary)}</p></div>
  ${p.cover ? `<img class="log-photo" src="${p.cover.small}" alt="" width="640" height="${Math.round(640 * p.cover.h / p.cover.w)}" loading="lazy">` : ''}
</li>`;
const list = (posts, h) => `<ul class="log">${posts.map(p => item(p, h)).join('\n')}</ul>`;
const section = (title, content) => `<section class="section alt"><div class="container"><div class="section-head"><h2>${title}</h2></div>${content}</div></section>`;

// Sections with nothing in them are left out of the page.
const components = {
  'latest-activities': n => activities.length ? section('Latest activities', list(activities.slice(0, +n || 3)) + '<p class="after-list"><a class="link" href="/activities">All activities</a></p>') : '',
  'project-activities': slug => {
    const a = activities.filter(p => p.project === slug);
    return a.length ? section('Project activities', list(a.slice(0, 5)) + (a.length > 5 ? `<p class="after-list"><a class="link" href="/activities?project=${slug}">All project activities</a></p>` : '')) : '';
  },
  'all-activities': () => {
    if (!activities.length) return read('body/activities-empty.html');
    const used = [...new Set(activities.map(p => p.project || 'general'))];
    const chips = used.length > 1 ? `<div class="filters" role="group" aria-label="Filter by project" data-filters hidden><button type="button" data-filter="all" aria-pressed="true">All</button>${used.map(u => `<button type="button" data-filter="${u}" aria-pressed="false">${esc(PROJECTS[u] || 'Other activities')}</button>`).join('')}</div>` : '';
    return `<section class="section"><div class="container">${chips}<div data-log>${list(activities, 'h2')}</div><p class="after-list" data-count role="status"></p><button type="button" class="btn btn-line" data-more hidden>Load more</button></div></section>`;
  },
  'all-reports': () => reports.length ? `<section class="section"><div class="container"><div class="section-head"><h2>Annual reports</h2></div>${reports.map(r => `<article class="report">${r.cover ? `<img src="${r.cover.small}" alt="Cover of the ${esc(r.title)}" width="${r.cover.w}" height="${r.cover.h}">` : ''}<div><h3>${esc(quotes(r.title))}</h3>${r.period ? `<p class="log-meta">${esc(r.period)}</p>` : ''}<p>${esc(quotes(r.summary))}</p><div class="actions"><a class="btn btn-gold" href="${r.url}" target="_blank" rel="noopener">Read the report</a><a class="btn btn-line" href="${r.url}" download>Download PDF (${r.mb} MB)</a></div></div></article>`).join('')}</div></section>` : '',
  'reports-link': () => reports.length ? '<li><a href="/reports">Reports</a></li>' : '',
  'reports-row': () => reports.length ? '<a href="/reports">Reports</a>' : 'Reports',
  'all-stories': () => stories.length ? `<section class="section"><div class="container">${list(stories, 'h2')}</div></section>` : '',
};

/* ---------- Page assembly ---------- */
const head = read('partials/head.html'), header = read('partials/header.html'), footer = read('partials/footer.html');
const urls = [];

function pageHeader(p, url) {
  if (!p.h1) return '';
  const crumbs = [['/', 'Home'], ...(p.crumb ? [p.crumb] : [])].map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('');
  return `<div class="page-header"><div class="container"><div class="page-header-text"><nav aria-label="Breadcrumb"><ol class="crumbs">${crumbs}<li aria-current="page">${esc(p.h1)}</li></ol></nav><h1>${esc(p.h1)}</h1>${p.intro ? `<p>${esc(p.intro)}</p>` : ''}</div>${p.scene ? `<img class="page-header-art" src="/assets/images/scenes/${p.scene}.svg" alt="" width="1200" height="800">` : ''}</div></div>`;
}

function render(p, body, url) {
  const vars = { TITLE: esc(p.title), DESC: esc(p.desc), URL: SITE + (url === '/' ? '/' : url), OGTYPE: p.date ? 'article' : 'website',
    IMAGE: SITE + (p.cover ? p.cover.share : '/assets/images/share.jpg'), ROBOTS: p.noindex ? 'noindex' : 'index,follow,max-image-preview:large',
    IMAGEALT: esc(p.cover ? p.cover_description : 'Young Innovative Farmers Organization (YIFO)') };
  const fill = s => s.replace(/\{\{([a-z-]+)(?::([^}]*))?\}\}/g, (all, name, arg) => { if (!components[name]) throw new Error(`Unknown component ${all}`); return components[name](arg); });
  const main = fill(body);
  const nav = header.replace(new RegExp(`data-nav="${p.nav || '-'}"`, 'g'), '$& data-current');
  const here = nav.replaceAll(`href="${url}"`, m => `${m} aria-current="page"`);
  const ld = p.date ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, datePublished: p.iso, description: p.summary, image: vars.IMAGE, author: { '@type': 'NGO', name: 'Young Innovative Farmers Organization' } }).replace(/</g, '\\u003c')}</script>\n` : '';
  const html = head.replace(/\{\{([A-Z]+)\}\}/g, (_, k) => vars[k]).replace('</head>', () => ld + '</head>') + here + '<main id="main" tabindex="-1">' + pageHeader(p, url) + main + '</main>' + fill(footer).replace('{{YEAR}}', new Date().getUTCFullYear());
  const out = join(DIST, url === '/' ? 'index.html' : `${url.slice(1)}.html`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  if (!p.noindex) urls.push(`  <url><loc>${vars.URL}</loc>${p.iso ? `<lastmod>${p.iso}</lastmod>` : ''}<priority>${p.priority || '0.7'}</priority></url>`);
}

function article(p, i, all) {
  const newer = all[i - 1], older = all[i + 1], isAct = p.folder === 'activities';
  const share = encodeURIComponent(SITE + p.url);
  const facts = [['Date', `<time datetime="${p.iso}">${longDate(p.date)}</time>`], ['Location', p.location && esc(p.location)],
    ['Project', p.project ? `<a href="/projects/${p.project}">${esc(p.projectName)}</a>` : ''], ['Participants', p.participants && esc(p.participants)], ['Author', p.author && esc(p.author)]].filter(f => f[1]);
  return `<article class="post"><div class="container post-head"><nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="/">Home</a></li><li><a href="/${p.folder}">${isAct ? 'Activities' : 'Stories and news'}</a></li></ol></nav><h1>${esc(p.title)}</h1><p class="post-summary">${esc(p.summary)}</p></div>
${p.cover ? `<div class="container"><img class="post-cover" src="${p.cover.src}" srcset="${p.cover.small} 640w, ${p.cover.src} ${p.cover.w}w" sizes="(max-width:1200px) 100vw, 1160px" width="${p.cover.w}" height="${p.cover.h}" alt="${esc(p.cover_description)}"></div>` : ''}
<div class="container post-grid"><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="prose">${p.html}
<div class="share"><span>Share</span><a href="https://wa.me/?text=${encodeURIComponent(p.title + ' ')}${share}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${share}" target="_blank" rel="noopener">Facebook</a></div></div></div></article>
${newer || older ? `<nav class="container post-nav" aria-label="More updates">${older ? `<a href="${older.url}"><span>Previous</span>${esc(older.title)}</a>` : '<span></span>'}${newer ? `<a class="next" href="${newer.url}"><span>Next</span>${esc(newer.title)}</a>` : ''}</nav>` : ''}`;
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const activities = await load('activities');
const stories = await load('stories');
const reports = await loadReports();
for (const d of ['assets', 'css', 'js']) cpSync(join(ROOT, d), join(DIST, d), { recursive: true });
cpSync(join(ROOT, 'robots.txt'), join(DIST, 'robots.txt'));

for (const p of PAGES) {
  // Legal pages carry their own <main> wrapper; the build supplies it for every page.
  const body = read('body', `${p.file}.html`).replace(/<\/?main[^>]*>/g, '');
  // Search engines skip the reports page until it holds a report.
  render(p.file === 'reports' && !reports.length ? { ...p, noindex: true } : p, body, p.url || `/${p.file}`);
}
for (const set of [activities, stories]) set.forEach((p, i) => render({ ...p, title: `${p.title} | YIFO`, desc: p.summary, nav: p.folder }, article(p, i, set), p.url));

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`Built ${PAGES.length} pages, ${activities.length} activities, ${stories.length} stories, ${reports.length} reports, ${photos.size} photos.`);
