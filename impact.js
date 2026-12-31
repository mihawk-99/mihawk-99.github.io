'use strict';
(() => {
  const section = document.querySelector('#built-on');
  const get = (id) => section.querySelector('#' + id);
  const metrics = document.querySelectorAll('.metrics a');
  const tabs = section.querySelectorAll('.rank-views a');
  const search = get('rank-search');
  const list = get('rankings');
  const number = (n) => n.toLocaleString('en-US');
  const limit = 10;
  let data, page = 0, all = false, local = true;
  const fields = {
    '#built-on': ['Built on My Work', 'Public repositories that credit me or use my work, ranked by GitHub stars.'],
    '#stars': ['Project stars', 'GitHub stars across the six repositories pinned on my profile.'],
    '#downloads': ['Total Downloads', 'Downloads of GitHub release assets across all my public repositories, including prereleases.'],
    '#community-stars': ['Community stars', 'Total stars across projects that credit my work.'],
    '#community-downloads': ['Community downloads', 'Total downloads across projects that credit my work.'],
  };
  const mode = () => Object.hasOwn(fields, location.hash) ? location.hash : '#built-on';
  const text = (tag, value, cls) => {
    const el = document.createElement(tag);
    el.textContent = value;
    if (cls) el.className = cls;
    return el;
  };

  function render() {
    if (!data) return;
    const current = mode();
    const community = current === '#built-on' || current.startsWith('#community-');
    const downloads = current.endsWith('downloads');
    const key = downloads ? 'downloads' : 'stars';
    const totals = data.downloads;
    const rows = [...(community ? data.community : downloads ? totals : data.projects)];
    rows.sort((a, b) => b[key] - a[key] || a.repo.localeCompare(b.repo, 'en'));
    for (const tab of tabs) {
      if (tab.hash === current) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
    }
    const sum = (items, field) => items.reduce((n, row) => n + row[field], 0);
    const values = {
      '#stars': sum(data.projects, 'stars'),
      '#downloads': sum(totals, 'downloads'),
      '#built-on': data.community.length,
      '#community-stars': sum(data.community, 'stars'),
      '#community-downloads': sum(data.community, 'downloads'),
    };
    for (const metric of metrics) {
      metric.querySelector('strong').textContent = number(values[metric.hash]);
    }
    get('impact-title').textContent = fields[current][0];
    section.querySelector('.section-head a').href = 'https://github.com/mihawk-99/mihawk-99/blob/main/' +
      (current === '#built-on' ? 'BUILT-ON.md' : 'metrics.json');
    const releases = downloads ? sum(rows, 'releases') : 0;
    let note = fields[current][1];
    if (current === '#downloads') {
      note = number(values[current]) + ' asset downloads from ' + number(releases) +
        ' published releases and prereleases across ' + number(data.repositoryCount) +
        ' public repositories. Only projects with releases are listed.';
    } else if (current === '#community-downloads') {
      note = number(values[current]) + ' total downloads across projects that credit my work. ' +
        'Includes all GitHub release assets from ' + number(releases) + ' releases and prereleases in ' +
        number(rows.filter(row => row.releases).length) + ' repositories, even for other platforms or earlier versions.';
    } else if (current === '#community-stars') {
      note = number(values[current]) + ' stars across ' + number(rows.length) +
        ' public repositories that credit my work. Each star belongs to the project that earned it.';
    }
    get('rank-note').textContent = note;
    search.hidden = !community;
    const query = community ? search.value.trim().toLowerCase() : '';
    const matches = rows.map((item, index) => ({item, rank: index + 1}))
      .filter(({item}) => item.repo.toLowerCase().includes(query));
    page = Math.min(page, Math.max(0, Math.ceil(matches.length / limit) - 1));
    const start = all ? 0 : page * limit;
    const end = all ? matches.length : Math.min(start + limit, matches.length);
    const fragment = document.createDocumentFragment();
    for (const {item, rank} of matches.slice(start, end)) {
      const row = document.createElement('li');
      const repo = community ? item.repo : 'mihawk-99/' + item.repo;
      const [owner, name] = repo.split('/');
      const url = 'https://github.com/' + repo;
      const link = text('a', '', 'repo-link');
      link.href = url;
      link.append(text('span', owner + ' / '), text('strong', name));
      const source = text('a', downloads ? 'Releases' : current === '#built-on' ? 'Source' : 'Stargazers', 'text-link');
      source.href = current === '#built-on' ? url + '/blob/' + item.evidence : url + (downloads ? '/releases' : '/stargazers');
      source.setAttribute('aria-label', source.textContent + ' for ' + repo);
      source.insertAdjacentHTML('beforeend', icon('ne'));
      const value = text('span', number(item[key]), 'rank-value');
      value.setAttribute('aria-label', number(item[key]) + ' ' + key);
      value.insertAdjacentHTML('afterbegin', icon(downloads ? 'down' : 'star'));
      row.append(text('span', String(rank).padStart(2,'0'), 'rank-order'), link,
                 text('span', downloads ? number(item.releases) + (item.releases === 1 ? ' release' : ' releases') : item.language || item.name || '', 'language'), source, value);
      fragment.append(row);
    }
    list.replaceChildren(fragment);
    get('range').textContent = (matches.length ? (start+1) + '–' + end + ' of ' + number(matches.length) :
      'No matching repositories') + (local ? ' · Saved snapshot' : '');
    get('pages').hidden = matches.length <= limit;
    get('expand').textContent = all ? 'Show fewer' : 'Show all';
    get('back').hidden = get('forward').hidden = all;
    get('back').disabled = page === 0;
    get('forward').disabled = end === matches.length;
  }
  function move(next) {
    page = next;
    render();
    section.scrollIntoView({block:'start', behavior:'instant'});
  }
  get('back').onclick = () => move(page-1);
  get('forward').onclick = () => move(page+1);
  get('expand').onclick = () => { all = !all; move(0); };
  search.oninput = () => { page = 0; render(); };
  window.addEventListener('hashchange', () => {
    if (!Object.hasOwn(fields, location.hash)) return;
    page = 0;
    all = false;
    search.value = '';
    render();
    section.scrollIntoView({block:'start',behavior:'instant'});
  });

  async function load(url, fallback, headers = {}) {
    const response = await fetch(url, {
      credentials:'omit', referrerPolicy:'no-referrer', headers,
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw Error('Metrics unavailable');
    const result = await response.json();
    if (!result.community?.length || !result.projects?.length || !result.downloads?.length) throw Error('Empty metrics');
    if (!result.community.every(row => Number.isSafeInteger(row.downloads) && Number.isSafeInteger(row.releases))) {
      throw Error('Incomplete community data');
    }
    if (fallback && data) return;
    local = fallback;
    data = result;
    render();
  }
  // Restore the requested section after the cards and web fonts settle.
  if (Object.hasOwn(fields, location.hash)) {
    window.addEventListener('load', () => {
      if (Object.hasOwn(fields, location.hash)) section.scrollIntoView({block:'start',behavior:'instant'});
    }, {once:true});
  }
  const repo = 'mihawk-99/mihawk-99';
  const current = load('https://api.github.com/repos/' + repo + '/contents/metrics.json', false,
    {Accept:'application/vnd.github.raw+json'})
    .catch(() => load('https://raw.githubusercontent.com/' + repo + '/main/metrics.json', false));
  Promise.any([load('metrics.json?v=4', true), current]).catch(() => {
    get('range').textContent = 'Data unavailable. Open Sources for the GitHub list.';
  });
})();
