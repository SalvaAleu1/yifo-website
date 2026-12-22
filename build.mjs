// Builds the YIFO website into dist/.
//   body/      page content          partials/  shared head, header, footer
//   content/   activities, stories and their photos (see CONTENT_GUIDE.md)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync, cpSync } from 'node:fs';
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
    intro: 'We are young South Sudanese who believe farming can be a future, and that young people should help lead it.',
    title: 'About YIFO: mission, vision and values', desc: 'Who YIFO is, why we started, and the mission, vision and values behind our work with young people and farmers in South Sudan.' },
  { file: 'team', nav: 'about', h1: 'Leadership and team', scene: 'community',
    intro: 'The people who govern YIFO and run it from day to day.',
    title: 'Leadership and team | YIFO', desc: "Meet YIFO's Board of Directors and Executive Director, and see how the organization is structured." },
  { file: 'partnerships', nav: 'about', h1: 'Partner with YIFO', scene: 'land-water',
    intro: 'We know the young people and communities we work with. Partners bring funding, expertise and reach. The work needs both.',
    title: 'Partnerships | YIFO', desc: 'How governments, NGOs, UN agencies, foundations, universities and companies can work with YIFO in South Sudan.' },
  { file: 'our-work', nav: 'our-work', h1: 'Our work', scene: 'seedling',
    intro: 'Six program areas, the projects that grow out of them, and the activities that happen week by week.',
    title: 'Our work | YIFO', desc: "How YIFO's program areas, projects and field activities fit together, and the approach we follow with communities." },
  { file: 'programs', nav: 'our-work', h1: 'Program areas', scene: 'field-rows',
    intro: 'The six areas we focus on. Every YIFO project belongs to at least one of them.',
    title: 'Program areas | YIFO', desc: "YIFO's program areas: youth empowerment, climate-smart agriculture, innovation, livelihoods, natural resources and community development." },
  { file: 'projects', nav: 'our-work', h1: 'Projects', scene: 'learning',
    intro: 'What we are running now, and what we are preparing with communities and partners.',
    title: 'Projects | YIFO', desc: 'YIFO projects in South Sudan: Youth Opportunities, and the proposed Climate and Environment Awareness Project.' },
  { file: 'projects/youth-opportunities', nav: 'our-work', h1: 'Youth Opportunities', scene: 'opportunities', crumb: ['/projects', 'Projects'],
    intro: 'A free online platform where young people find scholarships, fellowships, internships, jobs, grants and trainings.',
    title: 'Youth Opportunities | YIFO', desc: 'Youth Opportunities by YIFO helps young people find scholarships, fellowships, internships, jobs, grants and trainings, with deadlines in one place.' },
  { file: 'projects/climate-environment-awareness', nav: 'our-work', h1: 'Climate and Environment Awareness Project', scene: 'climate', crumb: ['/projects', 'Projects'],
    intro: 'A proposed project to help communities in Gogrial East County understand and respond to a changing climate.',
    title: 'Climate and Environment Awareness Project | YIFO', desc: "YIFO's proposed climate and environment awareness project for Gogrial East County, Warrap State. Subject to funding and approval." },
  { file: 'impact', nav: 'our-work', h1: 'Impact', scene: 'seedling',
    intro: 'How we find out whether our work is making a difference, and how we share what we learn.',
    title: 'Impact | YIFO', desc: 'What YIFO measures, how we gather feedback from participants, and how we report results.' },
  { file: 'activities', nav: 'activities', h1: 'Activities', scene: 'community',
    intro: 'Dated updates from our projects: what we did, where, and who took part.',
    title: 'Activities and field updates | YIFO', desc: 'Dated field updates from YIFO projects in South Sudan: trainings, community meetings, outreach and more.' },
  { file: 'stories', nav: 'stories', h1: 'Stories and news', scene: 'market',
    intro: 'Longer reads about people, farming and ideas, along with news from the organization.',
    title: 'Stories and news | YIFO', desc: 'Stories and organization news from YIFO in South Sudan.' },
  { file: 'get-involved', nav: 'get-involved', h1: 'Get involved', scene: 'community',
    intro: 'Give your time, your knowledge or your support. Here is where to start.',
    title: 'Get involved | YIFO', desc: 'Volunteer with YIFO, share your expertise, support our work or join a program.' },
  { file: 'resources', nav: 'resources', h1: 'Resources', scene: 'innovation',
    intro: 'Documents, reports and learning materials, and how to ask us for them.',
    title: 'Resources | YIFO', desc: 'YIFO organizational documents, reports and training materials, and how to request them.' },
  { file: 'contact', nav: 'contact', h1: 'Contact us', scene: 'field-rows',
    intro: 'Ask a question, suggest a partnership or tell us about your community.',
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

/* ---------- Activity components ---------- */
const item = (p, h = 'h3') => `<li class="log-item" data-project="${p.project || 'general'}">
  <time class="log-date" datetime="${p.iso}"><span class="log-day">${fmt(p.date, { day: 'numeric' })}</span><span>${fmt(p.date, { month: 'short', year: 'numeric' })}</span></time>
  <div class="log-text"><${h}><a href="${p.url}">${esc(p.title)}</a></${h}><p class="log-meta">${[p.location, p.folder === 'activities' || p.project ? p.projectName : ''].filter(Boolean).map(esc).join('<span aria-hidden="true"> · </span>')}</p><p>${esc(p.summary)}</p></div>
  ${p.cover ? `<img class="log-photo" src="${p.cover.small}" alt="" width="640" height="${Math.round(640 * p.cover.h / p.cover.w)}" loading="lazy">` : ''}
</li>`;
const list = (posts, h) => `<ul class="log">${posts.map(p => item(p, h)).join('\n')}</ul>`;
const empty = (title, text, link, label) => `<div class="empty"><h3>${title}</h3><p>${text}</p><a class="link" href="${link}">${label}</a></div>`;

const components = {
  'latest-activities': arg => {
    const a = activities.slice(0, +arg || 3);
    return a.length ? list(a) + '<p class="after-list"><a class="link" href="/activities">See all activities</a></p>'
      : empty('Follow our work as it happens', 'Each training, community meeting and field visit gets its own update here, with the date, the place and photos from the day.', '/projects', 'See our projects');
  },
  'project-activities': slug => {
    const a = activities.filter(p => p.project === slug);
    return a.length ? list(a.slice(0, 5)) + (a.length > 5 ? `<p class="after-list"><a class="link" href="/activities?project=${slug}">See all ${a.length} updates from this project</a></p>` : '')
      : empty('No field updates from this project yet', 'Updates are posted here after each activity, with the date, the place and what happened.', '/activities', 'Go to all activities');
  },
  'all-activities': () => {
    if (!activities.length) return empty('The first update will appear here', 'We post after each activity takes place: a training, a community meeting, a field visit. Until then, you can read about the projects these updates will come from.', '/projects', 'See our projects');
    const used = [...new Set(activities.map(p => p.project || 'general'))];
    const chips = used.length > 1 ? `<div class="filters" role="group" aria-label="Show activities from" data-filters hidden><button type="button" data-filter="all" aria-pressed="true">All activities</button>${used.map(u => `<button type="button" data-filter="${u}" aria-pressed="false">${esc(PROJECTS[u] || 'Other YIFO activities')}</button>`).join('')}</div>` : '';
    return `${chips}<div data-log>${list(activities, 'h2')}</div><p class="after-list" data-count role="status"></p><button type="button" class="btn btn-line" data-more hidden>Show older activities</button>`;
  },
  'all-stories': () => stories.length ? list(stories, 'h2') : '',
};

/* ---------- Page assembly ---------- */
const head = read('partials/head.html'), header = read('partials/header.html'), footer = read('partials/footer.html');
const urls = [];

function pageHeader(p, url) {
  if (!p.h1) return '';
  const crumbs = [['/', 'Home'], ...(p.crumb ? [p.crumb] : [])].map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join('');
  return `<div class="page-header"><div class="container"><div class="page-header-text"><nav aria-label="Breadcrumb"><ol class="crumbs">${crumbs}<li aria-current="page">${esc(p.h1)}</li></ol></nav><h1>${esc(p.h1)}</h1><p>${esc(p.intro)}</p></div>${p.scene ? `<img class="page-header-art" src="/assets/images/scenes/${p.scene}.svg" alt="" width="1200" height="800">` : ''}</div></div>`;
}

function render(p, body, url) {
  const vars = { TITLE: esc(p.title), DESC: esc(p.desc), URL: SITE + (url === '/' ? '/' : url), OGTYPE: p.date ? 'article' : 'website',
    IMAGE: SITE + (p.cover ? p.cover.share : '/assets/images/share.jpg'), ROBOTS: p.noindex ? 'noindex' : 'index,follow,max-image-preview:large',
    IMAGEALT: esc(p.cover ? p.cover_description : 'Young Innovative Farmers Organization (YIFO)') };
  const main = body.replace(/\{\{([a-z-]+)(?::([^}]*))?\}\}/g, (all, name, arg) => { if (!components[name]) throw new Error(`Unknown component ${all}`); return components[name](arg); });
  const nav = header.replace(new RegExp(`data-nav="${p.nav || '-'}"`, 'g'), '$& data-current');
  const here = nav.replaceAll(`href="${url}"`, m => `${m} aria-current="page"`);
  const ld = p.date ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, datePublished: p.iso, description: p.summary, image: vars.IMAGE, author: { '@type': 'NGO', name: 'Young Innovative Farmers Organization' } }).replace(/</g, '\\u003c')}</script>\n` : '';
  const html = head.replace(/\{\{([A-Z]+)\}\}/g, (_, k) => vars[k]).replace('</head>', () => ld + '</head>') + here + '<main id="main" tabindex="-1">' + pageHeader(p, url) + main + '</main>' + footer.replace('{{YEAR}}', new Date().getUTCFullYear());
  const out = join(DIST, url === '/' ? 'index.html' : `${url.slice(1)}.html`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  if (!p.noindex) urls.push(`  <url><loc>${vars.URL}</loc>${p.iso ? `<lastmod>${p.iso}</lastmod>` : ''}<priority>${p.priority || '0.7'}</priority></url>`);
}

function article(p, i, all) {
  const newer = all[i - 1], older = all[i + 1], isAct = p.folder === 'activities';
  const share = encodeURIComponent(SITE + p.url);
  const facts = [['Date', `<time datetime="${p.iso}">${longDate(p.date)}</time>`], ['Location', p.location && esc(p.location)],
    ['Project', p.project ? `<a href="/projects/${p.project}">${esc(p.projectName)}</a>` : ''], ['Who took part', p.participants && esc(p.participants)], ['Written by', p.author && esc(p.author)]].filter(f => f[1]);
  return `<article class="post"><div class="container post-head"><nav aria-label="Breadcrumb"><ol class="crumbs"><li><a href="/">Home</a></li><li><a href="/${p.folder}">${isAct ? 'Activities' : 'Stories and news'}</a></li></ol></nav><h1>${esc(p.title)}</h1><p class="post-summary">${esc(p.summary)}</p></div>
${p.cover ? `<div class="container"><img class="post-cover" src="${p.cover.src}" srcset="${p.cover.small} 640w, ${p.cover.src} ${p.cover.w}w" sizes="(max-width:1200px) 100vw, 1160px" width="${p.cover.w}" height="${p.cover.h}" alt="${esc(p.cover_description)}"></div>` : ''}
<div class="container post-grid"><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="prose">${p.html}
<div class="share"><span>Share this update</span><a href="https://wa.me/?text=${encodeURIComponent(p.title + ' ')}${share}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${share}" target="_blank" rel="noopener">Facebook</a></div></div></div></article>
${newer || older ? `<nav class="container post-nav" aria-label="More updates">${older ? `<a href="${older.url}"><span>Earlier</span>${esc(older.title)}</a>` : '<span></span>'}${newer ? `<a class="next" href="${newer.url}"><span>Later</span>${esc(newer.title)}</a>` : ''}</nav>` : ''}`;
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
const activities = await load('activities');
const stories = await load('stories');
for (const d of ['assets', 'css', 'js']) cpSync(join(ROOT, d), join(DIST, d), { recursive: true });
cpSync(join(ROOT, 'robots.txt'), join(DIST, 'robots.txt'));

for (const p of PAGES) {
  // Legal pages carry their own <main> wrapper; the build supplies it for every page.
  const body = read('body', `${p.file}.html`).replace(/<\/?main[^>]*>/g, '');
  render(p, body, p.url || `/${p.file}`);
}
for (const set of [activities, stories]) set.forEach((p, i) => render({ ...p, title: `${p.title} | YIFO`, desc: p.summary, nav: p.folder }, article(p, i, set), p.url));

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`Built ${PAGES.length} pages, ${activities.length} activities, ${stories.length} stories, ${photos.size} photos.`);
