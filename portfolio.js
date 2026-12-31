'use strict';
const $ = (selector) => document.querySelector(selector);
const root = 'https://github.com/mihawk-99/';
const api = 'https://api.github.com/';
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const projects = [
  {
    title: 'MihawkOS',
    type: 'Systems',
    tint: '#57bcff',
    short: 'A Windows-style desktop for running PC games on PlayStation 5.',
    detail:
      'MihawkOS brings 32-bit and 64-bit Windows games to a PS5 running homebrew. It combines Wine, Proton, and a native Vulkan driver with a desktop designed for a TV.',
    more: 'The updater reads GitHub Releases to find newer builds. The compatibility list uses the same API to keep version choices current when players submit reports.',
    link: 'https://mihawk-99.github.io/MihawkOS-Compatibility/',
    label: 'Game compatibility',
  },
  {
    title: 'RetroArch for PS5',
    type: 'Emulation',
    tint: '#af8af8',
    short: 'A collection of classic systems on PS5, with a web interface for your library.',
    detail:
      'Play across generations of hardware using native libretro cores. Browse the library on your TV with EmulationStation, or manage files from a browser on your local network.',
    more: 'The web interface checks GitHub Releases against the installed version, shows release notes, and looks for a matching archive and checksum.',
    link: root + 'PS5_RetroArch/discussions',
    label: 'Community discussions',
  },
  {
    title: 'Mariachii',
    type: 'Emulation',
    tint: '#fc7e88',
    short: 'An independent Switch 2 emulator for PS5, Windows, and Linux.',
    detail:
      'Mariachii recreates the system services that applications expect and draws graphics through Vulkan. The PS5 and desktop builds have their own repositories.',
    more: 'The featured repository tracks the PS5 build. The desktop project covers Windows and Linux.',
    link: root + 'Mariachii',
    label: 'Desktop edition',
  },
  {
    title: 'PS5 Vulkan',
    type: 'Graphics',
    tint: '#ff9263',
    short: 'Native Vulkan drivers and hardware tests for the PlayStation 5 GPU.',
    detail:
      'This project adapts Mesa’s RADV graphics driver to the PS5. It connects graphics calls to the console’s own memory and display systems.',
    more: 'Alongside RADV, the repository includes my first driver, ps5vk, and the tests I use to check individual GPU capabilities on real hardware.',
    link: root + 'PS5_Mesa',
    label: 'Mesa source',
  },
  {
    title: 'MihawkGen',
    type: 'Graphics',
    tint: '#70e9cb',
    short: 'Neural frame generation running directly on the PS5 GPU.',
    detail:
      'MihawkGen takes two rendered frames and predicts the image between them. It works from the images alone, without asking the game engine for motion vectors.',
    more: 'The model has 432,308 parameters and runs through compute shaders. The repository includes measurements and comparisons from the console.',
  },
  {
    title: 'MiFTP',
    type: 'Tools',
    tint: '#ffbe5e',
    short: 'A desktop file transfer client for Linux, Windows, and macOS.',
    detail:
      'MiFTP handles FTP, FTPS, and SFTP. Drag folders between computers, manage several servers, and pick up interrupted transfers where you left off.',
    more: 'The transfer queue supports parallel jobs and shows progress and speed for each file.',
    link: root + 'MiFTP/blob/main/docs/desktop.md',
    label: 'Desktop guide',
  },
].map((p, i) => ({
  ...p,
  ...snapshot[i],
  image: 'assets/' + ['mihawkos', 'retroarch', 'mariachii', 'vulkan', 'mihawkgen', 'miftp'][i] + '.webp',
}));
$('#year').textContent = new Date().getFullYear();

function metadata(p) {
  return (
    '<span class="meta"><i style="--tint:' +
    p.tint +
    '"></i>' +
    p.type +
    '<span class="stat" aria-label="' +
    p.stars +
    ' GitHub stars">' +
    icon('star') +
    p.stars.toLocaleString('en-US') +
    '</span></span>'
  );
}
function showProject(p) {
  const release = p.releases[0];
  $('#project-info').innerHTML =
    '<img class="art" src="' +
    p.image +
    '" alt=""><div class="details">' +
    '<h2 id="project-title">' +
    p.title +
    '</h2>' +
    metadata(p) +
    '<p>' +
    p.detail +
    '</p><p>' +
    p.more +
    '</p>' +
    '<div class="actions"><a class="btn primary" href="' +
    root +
    p.name +
    '">' +
    icon('github') +
    'View source</a>' +
    (release
      ? '<a class="btn alt" href="' + root + p.name + '/releases">Releases ' + icon('ne') + '</a>'
      : '') +
    '</div>' +
    (p.link ? '<a class="text-link" href="' + p.link + '">' + p.label + icon('ne') + '</a>' : '') +
    '</div>';
  $('#detail').showModal();
  $('#detail').scrollTop = 0;
}
for (const p of projects) {
  const card = document.createElement('button');
  card.className = 'project';
  card.setAttribute('aria-label', 'Learn about ' + p.title);
  card.setAttribute('aria-haspopup', 'dialog');
  card.innerHTML =
    '<img class="art" src="' +
    p.image +
    '" width="768" height="341" alt="">' +
    '<span class="project-body"><span class="project-line"><span class="name">' +
    p.title +
    '</span>' +
    icon('ne') +
    '</span><span class="summary">' +
    p.short +
    '</span>' +
    metadata(p) +
    '</span>';
  card.onclick = () => showProject(p);
  $('#cards').append(card);
}
const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
function renderFeed() {
  const entries = projects
    .filter((p) => p.releases.length)
    .sort((a, b) => Date.parse(b.releases[0].date) - Date.parse(a.releases[0].date));
  const feed = $('#feed');
  feed.replaceChildren();
  for (const p of entries) {
    const { tag, date, url } = p.releases[0];
    const a = document.createElement('a');
    a.className = 'release';
    a.href = url;
    a.innerHTML =
      '<img src="' +
      p.image +
      '" loading="lazy" alt=""><strong>' +
      p.title +
      '</strong>' +
      '<span class="version">' +
      icon('tag') +
      '<span></span></span><time></time>' +
      icon('ne');
    a.querySelector('.version span').textContent = tag.replace(
      /-preview\.\d+\.(\d+)\.g[a-f0-9]+$/,
      ' preview ' + String.fromCharCode(35) + '$1',
    );
    a.querySelector('time').textContent = dateFormat.format(new Date(date));
    a.querySelector('time').dateTime = date;
    feed.append(a);
  }
  document.querySelectorAll('.project .stat').forEach((e, i) => {
    const count = projects[i].stars;
    e.lastChild.textContent = count.toLocaleString('en-US');
    e.setAttribute('aria-label', count + ' GitHub stars');
  });
}
const cacheKey = 'mihawk-public-releases-v1';
function cached() {
  try {
    return JSON.parse(localStorage.getItem(cacheKey));
  } catch {
    return null;
  }
}
async function readList(endpoint) {
  const r = await fetch(api + endpoint, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(8500),
  });
  if (!r.ok) throw Error('Unavailable');
  const list = await r.json();
  if (!Array.isArray(list)) throw Error('Invalid response');
  return list;
}
function apply(data) {
  for (const p of projects) {
    const entry = data[p.name];
    if (!entry) continue;
    if (Number.isSafeInteger(entry.stars) && entry.stars >= 0) p.stars = entry.stars;
    const release = entry.latest;
    if (
      release &&
      typeof release.tag === 'string' &&
      Number.isFinite(Date.parse(release.date)) &&
      typeof release.url === 'string' &&
      release.url.startsWith(root + p.name + '/releases/tag/')
    ) {
      p.releases = [release];
    }
  }
  renderFeed();
}
const statusLine = $('#status');
async function sync() {
  const button = $('#refresh');
  if (button.disabled) return;
  button.disabled = true;
  statusLine.textContent = 'Checking GitHub for updates…';
  const data = {};
  try {
    const results = await Promise.allSettled([
      readList('users/mihawk-99/repos?type=owner&per_page=100'),
      ...projects.map((p) => readList('repos/mihawk-99/' + p.name + '/releases?per_page=10')),
    ]);
    projects.forEach((p, i) => {
      const stars = results[0].value?.find((r) => r.name === p.name)?.stargazers_count;
      const latest = results[i + 1].value
        ?.filter((r) => !r.draft && r.published_at)
        .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))[0];
      data[p.name] = {
        stars,
        latest: latest && { tag: latest.tag_name, date: latest.published_at, url: latest.html_url },
      };
    });
    apply(data);
    const complete = results.every((r) => r.status === 'fulfilled');
    statusLine.textContent = complete
      ? 'Latest published build for each project on GitHub.'
      : 'Some GitHub data is unavailable. Showing saved releases where needed.';
    if (complete) {
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), data }));
      } catch {}
    }
  } finally {
    button.disabled = false;
  }
}
const saved = cached();
if (saved?.data) apply(saved.data);
else renderFeed();
if (saved?.time && Date.now() - saved.time < 3600000) {
  statusLine.textContent = 'Latest published build for each project on GitHub.';
} else sync();
$('#refresh').onclick = sync;

// Keyboard and pointer controls for the two native dialogs.
const film = $('#cinema'),
  player = $('video');
$('.watch').onclick = () => {
  film.showModal();
  player.currentTime = 0;
  player.play().catch(() => {});
};
film.addEventListener('close', () => player.pause());
document.querySelectorAll('dialog').forEach((d) => {
  d.querySelector('.dismiss').onclick = () => d.close();
  d.addEventListener('click', (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      d.close();
  });
});

const menu = $('.menu'),
  nav = $('nav');
function setMenu(active) {
  nav.classList.toggle('open', active);
  menu.setAttribute('aria-expanded', String(active));
  menu.setAttribute('aria-label', active ? 'Close menu' : 'Open menu');
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
$('header').addEventListener('focusout', (e) => {
  if (!$('header').contains(e.relatedTarget)) setMenu(false);
});
const links = Array.from(nav.querySelectorAll('a'));
function highlight() {
  const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = last
    ? links.at(-1)
    : links.filter((a) => $(a.hash).getBoundingClientRect().top <= innerHeight * 0.33).at(-1) ||
      links[0];
  links.forEach((a) => {
    if (a === active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlight, { passive: true });
window.addEventListener('resize', highlight);
highlight();

// Drifting motes are independent of the still illustration and the original film.
const canvas = $('#sparks'),
  ctx = canvas.getContext('2d');
const button = $('.motion'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduce.matches,
  frame = 0,
  t = 0,
  previous = 0,
  visible = true;
const dots = Array.from({ length: 95 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: 0.45 + Math.random() ** 2 * 1.4,
  phase: Math.random() * 6.28,
  speed: 0.012 + Math.random() * 0.031,
  gold: Math.random() < 0.17,
}));
function resize() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paint();
}
function paint() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'lighter';
  for (const d of dots) {
    const life = (d.y + t * d.speed) % 1;
    const x = (w < 641 ? 0.04 : 0.38) * w + d.x * w * (w < 641 ? 0.95 : 0.62) - life * 48;
    const y = h * (0.91 - 0.83 * life);
    const glow = 0.5 + 0.46 * Math.sin(d.phase + t * 1.6);
    ctx.globalAlpha = (0.3 + glow * 0.6) * Math.sin(life * Math.PI);
    ctx.fillStyle = d.gold ? '#ffc569' : '#58bbff';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(x, y, d.size * (0.58 + glow * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
}
function animate(now) {
  if (now - previous >= 32) {
    t += Math.min(now - previous, 50) / 1000;
    previous = now;
    paint();
  }
  frame = requestAnimationFrame(animate);
}
function updateMotion() {
  cancelAnimationFrame(frame);
  if (!paused && visible && !document.hidden) frame = requestAnimationFrame(animate);
  const label = paused ? 'Play ambient motion' : 'Pause ambient motion';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.innerHTML = paused
    ? icon('play')
    : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="3"/></svg>';
}
button.onclick = () => {
  paused = !paused;
  updateMotion();
};
reduce.addEventListener('change', () => {
  paused = reduce.matches;
  updateMotion();
});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  updateMotion();
}).observe(canvas);
document.addEventListener('visibilitychange', updateMotion);
resize();
updateMotion();
