// Renders the site from content/site.js, content/projects.js and content/posts.js.
// Routes: #/  #/projects  #/projects/<slug>  #/blog  #/blog/<slug>  #/reviews
(function () {
  const main = document.getElementById('main');

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* ---------- content check ----------
     A typo in a content file stops that file loading. Say which one, rather than show a blank page. */

  const missing = [
    ['content/site.js', typeof SITE !== 'undefined' && SITE && typeof SITE === 'object'],
    ['content/projects.js', typeof PROJECTS !== 'undefined' && Array.isArray(PROJECTS)],
    ['content/posts.js', typeof POSTS !== 'undefined' && Array.isArray(POSTS)],
  ].filter((x) => !x[1]).map((x) => x[0]);

  function fail(message) {
    main.innerHTML = `<div class="page-head"><h1>This page could not be shown</h1><p>${esc(message)}</p></div>`;
  }

  if (missing.length) {
    fail(`Could not load ${missing.join(', ')}. Check the file for a typo, such as a missing comma, quote or backtick.`);
    return;
  }

  /* ---------- helpers ---------- */

  // Returns the URL if it is a kind this site links to, otherwise ''.
  // Allowed: http(s), mailto, tel, and paths within this site. Everything else
  // (javascript:, data:, //other-site, app links) is refused.
  function safeUrl(u) {
    u = String(u == null ? '' : u).trim();
    if (!u || /[\u0000-\u001f\s]/.test(u)) return '';
    if (/^(https?:\/\/|mailto:|tel:)/i.test(u)) return u;
    if (/^[^/?#]*:/.test(u)) return '';        // any other scheme
    if (/^[/\\]{2}/.test(u)) return '';        // //other-site.example
    return u;
  }
  const isExternal = (u) => /^https?:\/\//i.test(u);
  const linkAttrs = (u) => `href="${u}"${isExternal(u) ? ' target="_blank" rel="noopener noreferrer"' : ''}`;

  function parseDate(iso) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(iso || '').trim());
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
  }
  const fmtDate = (iso) => {
    const d = parseDate(iso);
    return d ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : String(iso || '');
  };
  const dateHtml = (iso) => (iso ? `<time${parseDate(iso) ? ` datetime="${esc(iso)}"` : ''}>${esc(fmtDate(iso))}</time>` : '');

  const posts = POSTS.filter((p) => p && typeof p === 'object').sort((a, b) => (parseDate(b.date) || 0) - (parseDate(a.date) || 0));
  const path = (section, slug) => `#/${section}/${encodeURIComponent(slug)}`;

  // With "btn", links are drawn as buttons and the first one is the filled main button.
  const linkList = (links, btn) => (Array.isArray(links) ? links : []).map((l) => {
    const u = safeUrl(l && l.url);
    return u ? `<a ${btn ? 'class="btn" ' : ''}${linkAttrs(esc(u))}>${esc(l.label)}</a>` : '';
  }).join('');

  // A post with a "rating" (0 to 5) is a review. Shown as stars plus the number.
  const isReview = (p) => p.rating != null && p.rating !== '' && isFinite(Number(p.rating));
  function ratingHtml(p) {
    if (!isReview(p)) return '';
    const v = Math.max(0, Math.min(5, Math.round(Number(p.rating) * 2) / 2));
    const full = Math.floor(v);
    return `<span class="rating" role="img" aria-label="Rated ${v} out of 5"><span aria-hidden="true">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span> ${v}/5</span>`;
  }

  const tagList = (tags) => (Array.isArray(tags) && tags.length
    ? `<ul class="tags">${tags.map((t) => `<li class="tag">${esc(t)}</li>`).join('')}</ul>` : '');

  /* ---------- small Markdown renderer ----------
     Supports: # headings, paragraphs, - and 1. lists (indent two spaces for a sub-list),
     > quotes, ``` code blocks, | tables |, ---, **bold**, *italic*, `code`,
     [links](url), ![images](url) */

  const URL_PART = '((?:[^()\\s]|\\([^()\\s]*\\))+)'; // allows one level of ( ) inside a URL
  const IMG_RE = new RegExp(`!\\[([^\\[\\]]*)\\]\\(${URL_PART}\\)`, 'g');
  const LINK_RE = new RegExp(`\\[([^\\[\\]]+)\\]\\(${URL_PART}\\)`, 'g');
  const FIGURE_RE = new RegExp(`^!\\[([^\\[\\]]*)\\]\\(${URL_PART}\\)$`);
  const FIRST_IMG_RE = new RegExp(`!\\[[^\\[\\]]*\\]\\(${URL_PART}\\)`);
  const HELD = /\u0000(\d+)\u0000/g;

  function inline(text) {
    // Finished pieces of HTML are set aside so later steps cannot alter them.
    const held = [];
    const hold = (html) => { held.push(html); return `\u0000${held.length - 1}\u0000`; };
    const plain = (s) => s.replace(HELD, '');

    let s = esc(String(text).replace(/\u0000/g, ''));
    s = s.replace(/`([^`]+)`/g, (_, c) => hold(`<code>${c}</code>`));
    s = s.replace(IMG_RE, (_, alt, url) => {
      const u = safeUrl(plain(url));
      return u ? hold(`<img src="${u}" alt="${plain(alt)}" loading="lazy" decoding="async">`) : plain(alt);
    });
    s = s.replace(LINK_RE, (_, label, url) => {
      const u = safeUrl(plain(url));
      return u ? hold(`<a ${linkAttrs(u)}>${label}</a>`) : label;
    });
    s = s
      .replace(/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?![*\w])/g, '$1<em>$2</em>');
    for (let n = 0; n <= held.length && s.indexOf('\u0000') !== -1; n++) s = s.replace(HELD, (_, i) => held[i] || '');
    return s;
  }

  const ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
  const TABLE_DIVIDER = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

  function markdown(src) {
    const lines = String(src || '').replace(/\r\n/g, '\n').replace(/\t/g, '    ').trim().split('\n');
    const out = [];
    let i = 0;
    const isBlockStart = (l) => /^(#{1,4}\s|```|>\s?|[-*]\s|\d+\.\s|---+\s*$)/.test(l);

    // Reads one list starting at lines[i]. Deeper-indented items become a sub-list,
    // indented plain lines continue the item above, and blank lines between items are allowed.
    function list(indent) {
      const first = ITEM.exec(lines[i]);
      const ordered = /\d/.test(first[2]);
      const start = ordered ? parseInt(first[2], 10) : 1;
      const items = [];
      while (i < lines.length) {
        const m = ITEM.exec(lines[i]);
        const next = ITEM.exec(lines[i + 1] || '');
        if (m && m[1].length === indent && /\d/.test(m[2]) === ordered) {
          items.push({ text: m[3], sub: '' });
          i++;
        } else if (m && m[1].length >= indent + 2 && items.length) {
          items[items.length - 1].sub += list(m[1].length);
        } else if (!m && lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) {
          items[items.length - 1].text += ' ' + lines[i].trim();
          i++;
        } else if (!lines[i].trim() && next && next[1].length >= indent && (next[1].length > indent || /\d/.test(next[2]) === ordered)) {
          i++;
        } else break;
      }
      const body = items.map((it) => `<li>${inline(it.text)}${it.sub}</li>`).join('');
      return ordered ? `<ol${start !== 1 ? ` start="${start}"` : ''}>${body}</ol>` : `<ul>${body}</ul>`;
    }

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }

      if (line.startsWith('```')) {
        const lang = (line.slice(3).trim().match(/^[\w+#.-]+/) || [''])[0];
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
        i++;
        // tabindex lets keyboard users scroll a wide code block
        out.push(`<pre${lang ? ` data-lang="${esc(lang)}"` : ''} tabindex="0"><code>${esc(buf.join('\n'))}</code></pre>`);
        continue;
      }

      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        const level = Math.min(h[1].length + 1, 4); // "#" becomes <h2>; the page title is the <h1>
        out.push(`<h${level}>${inline(h[2])}</h${level}>`);
        i++;
        continue;
      }

      if (/^---+\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
        out.push(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`);
        continue;
      }

      const item = ITEM.exec(line);
      if (item && item[1].length < 4) { out.push(list(item[1].length)); continue; }

      // A picture on a line by itself is shown framed, with its description as a caption.
      const fig = FIGURE_RE.exec(line.trim());
      if (fig && safeUrl(fig[2])) {
        out.push(`<figure><img src="${esc(safeUrl(fig[2]))}" alt="${esc(fig[1])}" decoding="async">${fig[1] ? `<figcaption>${inline(fig[1])}</figcaption>` : ''}</figure>`);
        i++;
        continue;
      }

      // A table needs a header row and a divider row with the same number of columns.
      const head = line.includes('|') && TABLE_DIVIDER.test(lines[i + 1] || '') ? cells(line) : null;
      if (head && head.length === cells(lines[i + 1]).length && (head.length > 1 || line.trim().startsWith('|'))) {
        const rows = [];
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].includes('|')) rows.push(cells(lines[i++]));
        out.push(`<div class="table-wrap" tabindex="0"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${
          rows.map((r) => `<tr>${head.map((_, n) => `<td>${inline(r[n] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }

      const buf = [];
      const startsTable = (n) => lines[n].includes('|') && TABLE_DIVIDER.test(lines[n + 1] || '') && cells(lines[n]).length === cells(lines[n + 1]).length && cells(lines[n]).length > 1;
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i]) && !(buf.length && startsTable(i))) buf.push(lines[i++].trim());
      if (!buf.length) buf.push(lines[i++].trim()); // never stall on a line no rule above accepted
      out.push(`<p>${inline(buf.join(' '))}</p>`);
    }
    return out.join('\n');
  }

  /* ---------- pieces ---------- */

  // The picture on a project card: the project's "image" if it has one, otherwise the first picture in its body.
  const cardImage = (p) => safeUrl(p.image || (FIRST_IMG_RE.exec(String(p.body || '')) || [])[1]);

  // "h" is the heading tag: h3 under a section heading, h2 directly under the page title.
  const projectCard = (p, h) => {
    const img = cardImage(p);
    return `
    <a class="card" href="${path('projects', p.slug)}">
      ${img ? `<div class="thumb"><img src="${esc(img)}" alt="" loading="lazy" decoding="async"></div>` : ''}
      <div class="card-body">
        <div class="meta">${esc(p.year || '')}</div>
        <${h} class="item-title">${esc(p.title)}</${h}>
        <p>${esc(p.summary)}</p>
        ${tagList(p.tags)}
      </div>
    </a>`;
  };

  const postRow = (p, h) => `
    <li><a href="${path('blog', p.slug)}">
      ${dateHtml(p.date)}
      <div><${h} class="item-title">${esc(p.title)}</${h}>${ratingHtml(p)}<p>${esc(p.summary)}</p></div>
    </a></li>`;

  const tagsOf = (p) => (Array.isArray(p.tags) ? p.tags : []);
  const filtered = (tag) => (tag ? PROJECTS.filter((p) => tagsOf(p).includes(tag)) : PROJECTS);

  // Links to the neighbouring project or post, shown at the end of a page.
  function pager(list, item, section, labels) {
    const n = list.indexOf(item);
    const prev = list[n - 1], next = list[n + 1];
    if (!prev && !next) return '';
    const link = (p, rel, label) => (p
      ? `<a rel="${rel}" class="${rel}" href="${path(section, p.slug)}"><span>${label}</span>${esc(p.title)}</a>` : '<span></span>');
    return `<nav class="pager" aria-label="${labels[0]}">${link(prev, 'prev', labels[1])}${link(next, 'next', labels[2])}</nav>`;
  }

  /* ---------- pages ---------- */

  function home() {
    const featured = PROJECTS.filter((p) => p.featured);
    const shown = (featured.length ? featured : PROJECTS).slice(0, 4);
    const skills = Array.isArray(SITE.skills) ? SITE.skills : [];
    return {
      title: SITE.name,
      html: `
        <section class="hero">
          <p class="eyebrow">${esc(SITE.role)}</p>
          <h1>${esc(SITE.name)}</h1>
          ${SITE.headline ? `<p class="tagline">${esc(SITE.headline)}</p>` : ''}
          <p class="lede">${esc(SITE.bio)}</p>
          <div class="links actions">${linkList(SITE.links, true)}</div>
        </section>
        ${shown.length ? `
        <section class="section">
          <div class="section-head"><h2>${shown.length < PROJECTS.length ? 'Selected projects' : 'Projects'}</h2>${
            shown.length < PROJECTS.length ? '<a href="#/projects">All projects →</a>' : ''}</div>
          <div class="grid">${shown.map((p) => projectCard(p, 'h3')).join('')}</div>
        </section>` : ''}
        ${SITE.about || skills.length ? `
        <section class="section about">
          <div class="section-head"><h2>About</h2></div>
          ${SITE.about ? `<div class="prose">${markdown(SITE.about)}</div>` : ''}
          ${skills.length ? `<h3 class="skills-title">Skills</h3>${tagList(skills)}` : ''}
        </section>` : ''}
        ${posts.length ? `
        <section class="section">
          <div class="section-head"><h2>Recent writing</h2>${posts.length > 3 ? '<a href="#/blog">All posts →</a>' : ''}</div>
          <ul class="post-list">${posts.slice(0, 3).map((p) => postRow(p, 'h3')).join('')}</ul>
        </section>` : ''}`,
    };
  }

  function projects() {
    const tags = [...new Set(PROJECTS.flatMap(tagsOf))].sort();
    const showFilters = PROJECTS.length > 3 && tags.length > 1; // a filter is noise with only a few projects
    return {
      title: `Projects · ${SITE.name}`,
      html: `
        <div class="page-head"><h1>Projects</h1><p>${esc(SITE.projectsIntro)}</p></div>
        ${showFilters ? `
        <div class="filters" role="group" aria-label="Filter by tag">
          <button type="button" data-tag="" aria-pressed="true">All</button>
          ${tags.map((t) => `<button type="button" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}
        </div>` : ''}
        ${PROJECTS.length
          ? `<div class="grid" id="project-grid" aria-live="polite">${PROJECTS.map((p) => projectCard(p, 'h2')).join('')}</div>`
          : '<p class="empty">No projects yet.</p>'}`,
    };
  }

  function projectDetail(slug) {
    const p = PROJECTS.find((x) => x.slug === slug);
    if (!p) return notFound();
    const links = linkList(p.links, true);
    return {
      title: `${p.title} · ${SITE.name}`,
      html: `
        <a class="back" href="#/projects">← All projects</a>
        <article>
          <header class="article-head">
            <div class="meta">${esc([p.year, p.role].filter(Boolean).join(' · '))}</div>
            <h1>${esc(p.title)}</h1>
            <p class="summary">${esc(p.summary)}</p>
            ${links ? `<div class="links actions">${links}</div>` : ''}
            ${tagList(p.tags)}
          </header>
          <div class="prose">${markdown(p.body)}</div>
        </article>
        ${pager(PROJECTS, p, 'projects', ['More projects', 'Previous project', 'Next project'])}`,
    };
  }

  function blog() {
    return {
      title: `Blog · ${SITE.name}`,
      html: `
        <div class="page-head"><h1>Blog</h1><p>${esc(SITE.blogIntro)}</p></div>
        ${posts.length
          ? `<ul class="post-list">${posts.map((p) => postRow(p, 'h2')).join('')}</ul>`
          : '<p class="empty">No posts yet. In the meantime, <a href="#/projects">see my projects</a>.</p>'}`,
    };
  }

  function reviews() {
    const list = posts.filter(isReview);
    return {
      title: `Reviews · ${SITE.name}`,
      html: `
        <div class="page-head"><h1>Reviews</h1><p>${esc(SITE.reviewsIntro || '')}</p></div>
        ${list.length
          ? `<ul class="post-list">${list.map((p) => postRow(p, 'h2')).join('')}</ul>`
          : '<p class="empty">No reviews yet.</p>'}`,
    };
  }

  function postDetail(slug) {
    const p = posts.find((x) => x.slug === slug);
    if (!p) return notFound();
    const words = String(p.body || '').trim().split(/\s+/).filter(Boolean).length;
    const meta = [dateHtml(p.date), `${Math.max(1, Math.round(words / 220))} min read`, ratingHtml(p)].filter(Boolean).join(' · ');
    return {
      title: `${p.title} · ${SITE.name}`,
      html: `
        ${isReview(p) ? '<a class="back" href="#/reviews">← All reviews</a>' : '<a class="back" href="#/blog">← All posts</a>'}
        <article>
          <header class="article-head">
            <div class="meta">${meta}</div>
            <h1>${esc(p.title)}</h1>
            ${tagList(p.tags)}
          </header>
          <div class="prose serif">${markdown(p.body)}</div>
        </article>
        ${pager(posts, p, 'blog', ['More posts', 'Newer post', 'Older post'])}`,
    };
  }

  function notFound() {
    return { title: `Not found · ${SITE.name}`, html: '<div class="page-head"><h1>Page not found</h1><p><a href="#/">Back to home</a></p></div>' };
  }

  /* ---------- content problems (shown only on your own computer) ---------- */

  function contentProblems() {
    const found = [];
    const check = (list, file, needsDate) => {
      const seen = new Set();
      list.forEach((it, n) => {
        const name = `${file}, entry ${n + 1}${it && it.title ? ` ("${it.title}")` : ''}`;
        if (!it || typeof it !== 'object') { found.push(`${name}: is not a { ... } block.`); return; }
        if (!it.title) found.push(`${name}: has no title.`);
        if (!it.slug) found.push(`${name}: has no slug.`);
        else if (!/^[a-z0-9-]+$/.test(it.slug)) found.push(`${name}: slug "${it.slug}" should use only lowercase letters, numbers and dashes.`);
        else if (seen.has(it.slug)) found.push(`${name}: slug "${it.slug}" is used twice, so only the first one can be opened.`);
        seen.add(it.slug);
        if (needsDate && it.rating != null && !(Number(it.rating) >= 0 && Number(it.rating) <= 5)) found.push(`${name}: rating "${it.rating}" should be a number from 0 to 5.`);
        if (needsDate && !parseDate(it.date)) found.push(`${name}: date "${it.date || ''}" should look like 2026-12-31.`);
        if (it.tags && !Array.isArray(it.tags)) found.push(`${name}: tags should be a list in [ ], like ['Java', 'Web'].`);
        if (it.links && !Array.isArray(it.links)) found.push(`${name}: links should be a list in [ ].`);
      });
    };
    check(PROJECTS, 'content/projects.js', false);
    check(POSTS, 'content/posts.js', true);
    if (SITE.links && !Array.isArray(SITE.links)) found.push('content/site.js: links should be a list in [ ].');
    (Array.isArray(SITE.links) ? SITE.links : []).forEach((l) => { if (!safeUrl(l && l.url)) found.push(`content/site.js: the link "${(l && l.label) || ''}" has an address that will not be shown.`); });
    return found;
  }

  const isLocal = ['localhost', '127.0.0.1', '[::1]', ''].includes(location.hostname);
  if (isLocal) {
    let problems = [];
    try { problems = contentProblems(); } catch (e) { problems = ['The content files could not be checked.']; }
    if (problems.length) {
      const box = document.createElement('div');
      box.className = 'content-problems';
      box.setAttribute('role', 'status');
      box.innerHTML = `<div class="wrap"><strong>Content to fix (only you see this, on your own computer):</strong><ul>${
        problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`;
      document.body.insertBefore(box, main);
    }
  }

  /* ---------- router ---------- */

  const decode = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };
  const isRoute = (hash) => hash === '' || hash === '#' || hash.startsWith('#/');

  // Remember how far down each page was scrolled, so Back returns to the same place.
  let canStore = true;
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { canStore = false; }
  let saveTimer;
  let restoreY = 0; // set while a page is being put back at an earlier scroll position
  window.addEventListener('scroll', () => {
    clearTimeout(saveTimer);
    if (restoreY) return; // pictures are still loading and moving the page: not the reader's position
    const hash = location.hash;
    saveTimer = setTimeout(() => {
      if (!canStore || location.hash !== hash) return;
      try { history.replaceState(Object.assign({}, history.state, { y: window.scrollY, hash }), ''); } catch (e) { canStore = false; }
    }, 150);
  }, { passive: true });
  // The reader taking over ends any restore in progress.
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((type) => {
    window.addEventListener(type, () => { restoreY = 0; }, { passive: true });
  });

  function render(navigated) {
    clearTimeout(saveTimer); // a pending save belongs to the page being left
    // A hash that is not a route (for example #main) is an in-page anchor: show the home page for it.
    const hash = isRoute(location.hash) ? location.hash : '';
    const [section, slug, extra] = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decode);
    let page;
    try {
      if (extra !== undefined) page = notFound();
      else if (!section) page = home();
      else if (section === 'projects') page = slug ? projectDetail(slug) : projects();
      else if (section === 'blog') page = slug ? postDetail(slug) : blog();
      else if (section === 'reviews' && !slug) page = reviews();
      else page = notFound();
    } catch (e) {
      console.error(e);
      fail('Something in the content files is not in the expected shape. Open the browser console for the details.');
      return;
    }

    main.innerHTML = page.html;
    document.title = page.title;
    document.querySelectorAll('nav[aria-label="Main"] a').forEach((a) => {
      if (a.dataset.nav === (section || 'home')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    // A link click starts at the top; Back and Forward return to where the reader was.
    const st = history.state;
    const y = (st && st.hash === location.hash && st.y) || 0;
    window.scrollTo(0, y);
    restoreY = 0;
    if (y > 0) {
      // Pictures change the page height as they load, so apply the position again after each one.
      const pending = [...main.querySelectorAll('img')].filter((im) => !im.complete);
      if (pending.length) {
        restoreY = y;
        let left = pending.length;
        const again = () => {
          if (restoreY !== y) return;
          window.scrollTo(0, y);
          if (--left <= 0) restoreY = 0;
        };
        pending.forEach((im) => { im.addEventListener('load', again, { once: true }); im.addEventListener('error', again, { once: true }); });
      }
    }
    if (navigated) main.focus({ preventScroll: true }); // so keyboard and screen-reader users land on the new page
  }

  // Tag filter: swap the cards only, so the pressed button keeps keyboard focus.
  main.addEventListener('click', (e) => {
    const btn = e.target.closest('.filters button');
    const grid = document.getElementById('project-grid');
    if (!btn || !grid) return;
    main.querySelectorAll('.filters button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    grid.innerHTML = filtered(btn.dataset.tag).map((p) => projectCard(p, 'h2')).join('');
  });

  // "Skip to content" moves focus without changing the address.
  document.querySelector('.skip').addEventListener('click', (e) => {
    e.preventDefault();
    main.focus();
  });

  document.getElementById('brand').textContent = SITE.name;
  document.getElementById('footer-name').textContent = `© ${new Date().getFullYear()} ${SITE.name}`;
  document.getElementById('footer-links').innerHTML = linkList(SITE.links);

  // The Blog link appears in the menu once there is at least one post.
  const blogLink = document.querySelector('nav a[data-nav="blog"]');
  if (blogLink) blogLink.hidden = posts.length === 0;
  // The Reviews link appears once a post has a rating.
  const reviewsLink = document.querySelector('nav a[data-nav="reviews"]');
  if (reviewsLink) reviewsLink.hidden = !posts.some(isReview);

  window.addEventListener('hashchange', () => { if (isRoute(location.hash)) render(true); });
  render(false);
})();
