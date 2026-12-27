'use strict';
const grid = document.querySelector('#project-grid');
const statusText = document.querySelector('#project-status');
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL = value => {
  try { const u = new URL(value, location.href); return ['http:', 'https:'].includes(u.protocol) ? u.href : '#'; } catch { return '#'; }
};
function artwork(type) {
  const bar = '<div class="window-bar"><i></i><i></i><i></i></div>';
  if (type === 'scanner') return `<div class="mini-window">${bar}<div class="terminal-text">$ python scanner.py</div><div class="terminal-text green">&gt; Auditing dependencies_</div><div class="scan-line"></div><div class="scan-line short"></div><div class="terminal-text">OSV · vulnerability intelligence</div></div>`;
  if (type === 'balance') return '<div class="phone"><small>BizBalance / Overview</small><strong>My business.</strong><div class="chart"><i></i><i></i><i></i><i></i><i></i></div><small>Income & expenses</small><div class="phone-line"></div><div class="phone-line"></div></div>';
  if (type === 'planner') return '<div class="phone"><small>STUDENT PLANNER</small><strong>My week.</strong><div class="phone-line"></div><div class="phone-line"></div><div class="phone-line"></div><small>Plan. Learn. Repeat.</small></div>';
  if (type === 'volt') return '<div class="volt-logo">ϟ<small>VOLTIFY</small></div>';
  if (type === 'card') return '<div class="credit-card">SECURITY / DEMO<b>•••• •••• ••••</b>TEST DATA ONLY</div>';
  return `<div class="java-symbol">${type === 'list' ? '[ ]' : '{ }'}</div>`;
}

function projectCard(project, featured) {
  const title = escapeHTML(project.name);
  const demo = project.demo ? safeURL(project.demo) : '#';
  const image = project.image ? safeURL(project.image) : '#';
  const preview = image !== '#'
    ? `<img class="project-preview" src="${escapeHTML(image)}" alt="${title} project preview" loading="lazy">`
    : `<div class="project-artwork" aria-hidden="true">${artwork(project.visual)}</div><span class="art-caption">Illustrated preview</span>`;
  return `<article class="project-card${featured ? ' is-featured' : ''}">
    <div class="project-art ${escapeHTML(project.visual)}">
      ${featured ? '<span class="featured-label">Featured</span>' : ''}
      ${preview}
    </div>
    <div class="project-content">
      <span class="project-category">${escapeHTML(project.category)}</span>
      <h3>${title}</h3>
      <p>${escapeHTML(project.description)}</p>
      <div class="tags">${project.tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div>
      <div class="project-links">
        <a class="button secondary" href="https://github.com/dinuka0987/${encodeURIComponent(project.repo)}" target="_blank" rel="noopener noreferrer" aria-label="View ${title} on GitHub">View project on GitHub</a>
        ${demo !== '#' ? `<a class="button secondary" href="${escapeHTML(demo)}" target="_blank" rel="noopener noreferrer" aria-label="Live demo for ${title}">Live demo</a>` : ''}
      </div>
    </div>
  </article>`;
}

const statTargets = new Map();
function updateStats(projects, certificates) {
  if (typeof window === 'undefined') return;
  const section = document.querySelector('#portfolio-stats');
  const counts = {projects, certificates, skills: document.querySelectorAll('.skill-row').length};
  Object.entries(counts).forEach(([key,count]) => {
    const element = section.querySelector('[data-stat="' + key + '"]');
    if (statTargets.get(element) === count) return;
    statTargets.set(element, count);
    element.textContent = count;
  });
  section.hidden = false;
}

function renderCertificates(certificates) {
  const list = document.querySelector('#certificate-list');
  list.addEventListener('error', event => {
    if (!event.target.matches('.certificate-art img')) return;
    event.target.hidden = true;
    event.target.nextElementSibling.hidden = false;
  }, true);

  list.innerHTML = certificates.map(certificate => {
    const file = certificate.file || '';
    const isImage = /\.(png|jpe?g|webp)$/i.test(file);
    // PDF thumbnails are first-page WebP renders stored beside their originals.
    const previewFile = isImage ? file : file.replace(/\.pdf$/i, '.preview.webp');
    const preview = (isImage || previewFile !== file) && safeURL(previewFile) !== '#' ? safeURL(previewFile) : '';
    const title = escapeHTML(certificate.title);
    const issuer = escapeHTML(certificate.issuer);
    return `<article class="project-card certificate-card">
      <div class="project-art certificate-art">
        ${preview ? `<img src="${escapeHTML(preview)}" alt="Preview of ${title}" loading="lazy" decoding="async">` : ''}
        <div class="certificate-artwork" aria-hidden="true"${preview ? ' hidden' : ''}>
          <small>CERTIFICATE</small><strong>${issuer}</strong>
        </div>
      </div>
      <div class="project-content">
        <span class="project-category">${issuer}</span>
        <h3>${title}</h3>
        ${certificate.date ? `<p>${escapeHTML(certificate.date)}</p>` : ''}
        <div class="certificate-links">
          ${file ? `<a class="button secondary" href="${escapeHTML(safeURL(file))}" target="_blank" rel="noopener noreferrer" aria-label="View ${title} certificate">View certificate</a>` : ''}
          ${certificate.url ? `<a class="button secondary" href="${escapeHTML(safeURL(certificate.url))}" target="_blank" rel="noopener noreferrer" aria-label="Verify ${title} credential">Verify credential</a>` : ''}
        </div>
      </div>
    </article>`;
  }).join('');
}

async function init() {
  try {
    const response = await fetch('content.json');
    if (!response.ok) throw new Error('Content unavailable');
    const content = await response.json();
    const hiddenCertificateFiles = new Set(content.hiddenCertificateFiles || []);
    const certificates = (content.certificates || []).filter(certificate => !hiddenCertificateFiles.has(certificate.file));
    if (content.profilePhoto && /^assets\/profile-photo\.(png|jpe?g|webp)$/i.test(content.profilePhoto)) {
      const photo = document.querySelector('#profile-photo');
      photo.addEventListener('load', () => {
        document.querySelector('.system-visual').hidden = true;
        document.querySelector('#profile-portrait').hidden = false;
      });
      photo.src = content.profilePhoto;
    }
    const featured = content.featured || [];
    let projects = [...content.projects].sort((a,b) => {
      const ai = featured.indexOf(a.repo), bi = featured.indexOf(b.repo);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    });
    let activeFilter = 'All';
    function render(filter = activeFilter) {
      activeFilter = filter;
      const visible = projects.filter(p => filter === 'All' || (filter === 'Featured' ? featured.includes(p.repo) : p.category === filter));
      grid.innerHTML = visible.map(project => projectCard(project, featured.includes(project.repo))).join('');
      updateStats(projects.length, certificates.length);
      if (!visible.length) {
        grid.innerHTML = '<div class="ui-empty"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><p>No projects in this selection yet.</p><button class="button primary" type="button" data-clear-filters>Clear Filters</button></div>';
      }
      grid.setAttribute('aria-busy', 'false');
      statusText.textContent = `${visible.length} projects shown${filter === 'All' ? '' : ': ' + filter}.`;
    }
    render();
    let refreshing = false;
    async function refreshProjects() {
      if (refreshing) return;
      refreshing = true;
      try {
        const result = await GitHubProjects.load(content);
        projects = result.projects;
        render();
        document.querySelector('#project-sync-status').textContent = result.source === 'github'
          ? 'Projects updated from GitHub.'
          : 'Showing saved projects. GitHub updates are temporarily unavailable.';
      } finally {
        document.querySelector('#project-sync-status').setAttribute('aria-busy', 'false');
        refreshing = false;
      }
    }
    refreshProjects();
    setInterval(() => { if (!document.hidden) refreshProjects(); }, 5 * 60 * 1000);
    document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
      render(button.dataset.filter);
    }));
    // Empty-state action uses the existing filter button and its behavior.
    grid.addEventListener('click', event => {
      if (event.target.closest('[data-clear-filters]')) document.querySelector('[data-filter="All"]').click();
    });
    if (content.resume) document.querySelectorAll('.resume-link').forEach(a => a.href = safeURL(content.resume));
    if (certificates.length) renderCertificates(certificates);
  } catch (error) {
    grid.setAttribute('aria-busy', 'false');
    document.querySelector('#project-sync-status').setAttribute('aria-busy', 'false');
    grid.innerHTML = '<p>Project details could not load. <a class="button secondary" href="https://github.com/dinuka0987?tab=repositories">Explore my work on GitHub</a></p>';
    statusText.textContent = 'Project details unavailable.';
  }
}
document.querySelector('#year').textContent = new Date().getFullYear();
init();


function installNavigation() {
  const header = document.querySelector('.header');
  const toggle = header.querySelector('.nav-toggle');
  const navigation = header.querySelector('#primary-navigation');
  const mobile = window.matchMedia('(max-width: 900px)');
  const sections = [...navigation.querySelectorAll('a')].map(link => document.querySelector(link.hash));
  let open = false;
  function setMenu(nextOpen, restoreFocus = false) {
    open = mobile.matches && nextOpen;
    navigation.hidden = mobile.matches && !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (restoreFocus) toggle.focus();
  }
  header.classList.add('nav-ready');
  setMenu(false);
  toggle.addEventListener('click', () => setMenu(!open));
  mobile.addEventListener('change', () => setMenu(false));
  navigation.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !open) return;
    const section = document.querySelector(link.hash);
    setMenu(false);
    section.tabIndex = -1;
    section.focus({preventScroll:true});
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && open) setMenu(false, true);
  });
  document.addEventListener('pointerdown', event => {
    if (open && !header.contains(event.target)) setMenu(false, navigation.contains(document.activeElement));
  });
  let frame = 0;
  function updateActiveLink() {
    frame = 0;
    const line = header.getBoundingClientRect().bottom + 70;
    const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atBottom ? 'contact' : [...sections].reverse().find(section => section.getBoundingClientRect().top <= line)?.id || 'home';
    navigation.querySelectorAll('a').forEach(link => {
      const active = link.hash === '#' + current;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(updateActiveLink);
  }, {passive:true});
  updateActiveLink();
}

function installContact() {
  const form = document.querySelector('#contact-form');
  const email = document.querySelector('.email-link');
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const subject = encodeURIComponent(values.get('subject').trim().replace(/[\r\n]+/g, ' '));
    const message = values.get('message').trim() + '\r\n\r\n' + values.get('name').trim() + '\r\n' + values.get('email').trim();
    location.href = email.getAttribute('href') + '?subject=' + subject + '&body=' + encodeURIComponent(message);
    document.querySelector('#contact-status').textContent = 'If your email app opened, review the draft and send it there.';
  });
}

function animateStats() {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stats = document.querySelector('#portfolio-stats');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const startedAt = performance.now();
    function tick(now) {
      const progress = Math.min((now - startedAt) / 550, 1);
      statTargets.forEach((count, element) => {
        element.textContent = Math.round(count * (1 - (1 - progress) ** 3));
      });
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, {threshold:.25});
  observer.observe(stats);
}

if (typeof window !== 'undefined') {
  installNavigation();
  installContact();
  animateStats();
}
